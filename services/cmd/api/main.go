package main

import (
	"context"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"contentup-backend/config"
	delivery "contentup-backend/internal/delivery/http"
	"contentup-backend/internal/delivery/http/handler"
	"contentup-backend/internal/repository/postgres"
	"contentup-backend/internal/repository/redis"
	"contentup-backend/internal/usecase"
	"contentup-backend/pkg/email"
)

func main() {
	// Configure structured logging with slog
	var logHandler slog.Handler
	if os.Getenv("GO_ENV") == "production" {
		logHandler = slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelInfo})
	} else {
		logHandler = slog.NewTextHandler(os.Stdout, &slog.HandlerOptions{Level: slog.LevelDebug})
	}
	logger := slog.New(logHandler)
	slog.SetDefault(logger)

	slog.Info("Starting ContentUp backend...")

	cfg, err := config.LoadConfig()
	if err != nil {
		slog.Error("Failed to load config", slog.Any("error", err))
		os.Exit(1)
	}

	ctx := context.Background()

	// Start the async email worker pool
	email.StartEmailWorker(ctx, cfg.SMTPHost, cfg.SMTPPort, cfg.SMTPUser, cfg.SMTPPass, cfg.SMTPFrom)

	pgPool, err := postgres.NewPool(
		ctx,
		cfg.DBHost,
		cfg.DBPort,
		cfg.DBUser,
		cfg.DBPassword,
		cfg.DBName,
		cfg.DBSSLMode,
	)
	if err != nil {
		slog.Error("Failed to connect to PostgreSQL", slog.Any("error", err))
		os.Exit(1)
	}
	slog.Info("Connected to PostgreSQL successfully")

	txManager := postgres.NewPGTxManager(pgPool)

	var cacheRepo redis.CacheRepository
	cacheRepo, err = redis.NewRedisCacheRepository(
		cfg.RedisHost,
		cfg.RedisPort,
		cfg.RedisPassword,
		cfg.RedisDB,
	)
	if err != nil {
		slog.Warn("Redis connection failed. Running without cache.", slog.Any("error", err))
		cacheRepo = nil
	} else {
		slog.Info("Connected to Redis successfully")
	}

	userRepo := postgres.NewPGUserRepository(pgPool)
	campaignRepo := postgres.NewPGCampaignRepository(pgPool)
	submissionRepo := postgres.NewPGSubmissionRepository(pgPool)

	userUC := usecase.NewUserUsecase(userRepo, cfg.JWTSecret, cfg.GoogleClientID)
	campaignUC := usecase.NewCampaignUsecase(campaignRepo, cacheRepo)
	submissionUC := usecase.NewSubmissionUsecase(submissionRepo, campaignRepo, userRepo, cacheRepo, txManager)

	userHandler := handler.NewUserHandler(userUC)
	campaignHandler := handler.NewCampaignHandler(campaignUC)
	submissionHandler := handler.NewSubmissionHandler(submissionUC)

	routerConfig := &delivery.RouterConfig{
		UserHandler:       userHandler,
		CampaignHandler:   campaignHandler,
		SubmissionHandler: submissionHandler,
		JWTSecret:         cfg.JWTSecret,
		AllowedOrigins:    cfg.AllowedOrigins,
	}

	r := delivery.SetupRouter(routerConfig)

	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
	}

	// Setup OS signal listener for Graceful Shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)

	go func() {
		slog.Info("Server listening", slog.String("port", cfg.Port))
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			slog.Error("Failed to start server", slog.Any("error", err))
			os.Exit(1)
		}
	}()

	// Block until a shutdown signal is received
	sig := <-quit
	slog.Info("Shutting down server gracefully...", slog.String("signal", sig.String()))

	shutdownCtx, shutdownCancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer shutdownCancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		slog.Error("Server forced to shutdown", slog.Any("error", err))
		os.Exit(1)
	}

	if cacheRepo != nil {
		slog.Info("Closing Redis connection...")
		if err := cacheRepo.Close(); err != nil {
			slog.Warn("Error closing Redis connection", slog.Any("error", err))
		}
	}

	slog.Info("Closing PostgreSQL connection pool...")
	pgPool.Close()

	slog.Info("Server exited gracefully")
}
