package main

import (
	"context"
	"log"
	"net/http"
	"time"

	"contentup-backend/config"
	delivery "contentup-backend/internal/delivery/http"
	"contentup-backend/internal/delivery/http/handler"
	"contentup-backend/internal/repository/postgres"
	"contentup-backend/internal/repository/redis"
	"contentup-backend/internal/usecase"
)

func main() {
	log.Println("Starting ContentUp backend...")

	cfg, err := config.LoadConfig()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	ctx := context.Background()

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
		log.Fatalf("Failed to connect to PostgreSQL: %v", err)
	}
	defer pgPool.Close()
	log.Println("Connected to PostgreSQL successfully")

	if err := postgres.Migrate(ctx, pgPool); err != nil {
		log.Fatalf("Failed to run DB migrations: %v", err)
	}
	log.Println("Database migrations applied successfully")

	var cacheRepo redis.CacheRepository
	cacheRepo, err = redis.NewRedisCacheRepository(
		cfg.RedisHost,
		cfg.RedisPort,
		cfg.RedisPassword,
		cfg.RedisDB,
	)
	if err != nil {
		log.Printf("WARNING: Redis connection failed: %v. Running without cache.", err)
		cacheRepo = nil
	} else {
		log.Println("Connected to Redis successfully")
	}

	userRepo := postgres.NewPGUserRepository(pgPool)
	campaignRepo := postgres.NewPGCampaignRepository(pgPool)
	submissionRepo := postgres.NewPGSubmissionRepository(pgPool)

	userUC := usecase.NewUserUsecase(userRepo, cfg.JWTSecret)
	campaignUC := usecase.NewCampaignUsecase(campaignRepo, cacheRepo)
	submissionUC := usecase.NewSubmissionUsecase(submissionRepo, campaignRepo, userRepo)

	userHandler := handler.NewUserHandler(userUC)
	campaignHandler := handler.NewCampaignHandler(campaignUC)
	submissionHandler := handler.NewSubmissionHandler(submissionUC)

	routerConfig := &delivery.RouterConfig{
		UserHandler:       userHandler,
		CampaignHandler:   campaignHandler,
		SubmissionHandler: submissionHandler,
		JWTSecret:         cfg.JWTSecret,
	}

	r := delivery.SetupRouter(routerConfig)

	srv := &http.Server{
		Addr:         ":" + cfg.Port,
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
	}

	log.Printf("Server listening on port %s", cfg.Port)
	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		log.Fatalf("Failed to start server: %v", err)
	}
}
