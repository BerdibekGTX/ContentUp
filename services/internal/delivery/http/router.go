package http

import (
	"contentup-backend/internal/delivery/http/handler"
	"contentup-backend/internal/delivery/http/middleware"
	"github.com/gin-gonic/gin"
)

type RouterConfig struct {
	UserHandler       *handler.UserHandler
	CampaignHandler   *handler.CampaignHandler
	SubmissionHandler *handler.SubmissionHandler
	JWTSecret         string
	AllowedOrigins    []string
}

func SetupRouter(cfg *RouterConfig) *gin.Engine {
	r := gin.New()
	r.Use(middleware.LoggerMiddleware())
	r.Use(middleware.RecoveryMiddleware())
	r.Use(middleware.TrimJSONStringsMiddleware())

	// CORS Middleware
	r.Use(func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		allowed := false
		if origin != "" {
			for _, o := range cfg.AllowedOrigins {
				if o == origin || o == "*" {
					allowed = true
					break
				}
			}
		}

		if allowed {
			c.Writer.Header().Set("Access-Control-Allow-Origin", origin)
			c.Writer.Header().Set("Access-Control-Allow-Credentials", "true")
		}

		c.Writer.Header().Set("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Writer.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS, GET, PUT, PATCH, DELETE")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	})

	api := r.Group("/api/v1")
	{
		// Public Auth
		auth := api.Group("/auth")
		{
			auth.POST("/signup", cfg.UserHandler.SignUp)
			auth.POST("/login", cfg.UserHandler.Login)
			auth.POST("/google", cfg.UserHandler.GoogleLogin)
			auth.POST("/refresh", cfg.UserHandler.RefreshToken)
			auth.POST("/verify", cfg.UserHandler.VerifyEmail)
			auth.POST("/forgot-password", cfg.UserHandler.ForgotPassword)
			auth.POST("/reset-password", cfg.UserHandler.ResetPassword)
		}

		// Authenticated Routes
		authorized := api.Group("")
		authorized.Use(middleware.AuthMiddleware(cfg.JWTSecret))
		{
			// Users/Profile
			authorized.GET("/profile", cfg.UserHandler.GetProfile)
			authorized.PUT("/profile", cfg.UserHandler.UpdateProfile)
			authorized.PUT("/profile/complete", cfg.UserHandler.UpdateProfile)

			// Campaigns
			authorized.GET("/campaigns", cfg.CampaignHandler.List)
			authorized.GET("/campaigns/:id", cfg.CampaignHandler.GetByID)
			
			// Brand Only to Create Campaigns
			authorized.POST("/campaigns", middleware.RoleMiddleware("brand"), cfg.CampaignHandler.Create)

			// Submissions
			authorized.POST("/submissions", middleware.RoleMiddleware("creator"), cfg.SubmissionHandler.Submit)
			authorized.GET("/submissions/my", middleware.RoleMiddleware("creator"), cfg.SubmissionHandler.ListCreatorSubmissions)
			authorized.GET("/campaigns/:id/submissions", middleware.RoleMiddleware("brand"), cfg.SubmissionHandler.ListCampaignSubmissions)
			authorized.PATCH("/submissions/:id/review", middleware.RoleMiddleware("brand"), cfg.SubmissionHandler.Review)
		}
	}

	return r
}
