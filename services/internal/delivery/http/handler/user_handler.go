package handler

import (
	"net/http"

	"contentup-backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type UserHandler struct {
	userUsecase domain.UserUsecase
}

func NewUserHandler(userUsecase domain.UserUsecase) *UserHandler {
	return &UserHandler{userUsecase: userUsecase}
}

func (h *UserHandler) SignUp(c *gin.Context) {
	var req domain.SignUpRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	user, err := h.userUsecase.SignUp(c.Request.Context(), &req)
	if err != nil {
		HandleError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "registration successful, verification code sent to your email",
		"user":    user,
	})
}

func (h *UserHandler) Login(c *gin.Context) {
	var req domain.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	user, accessToken, refreshToken, err := h.userUsecase.Login(c.Request.Context(), &req)
	if err != nil {
		HandleError(c, err)
		return
	}

	// Set refresh token in httpOnly Cookie
	c.SetCookie("refresh_token", refreshToken, 30*24*3600, "/api/v1/auth", "", false, true)

	c.JSON(http.StatusOK, gin.H{
		"user":  user,
		"token": accessToken,
	})
}

func (h *UserHandler) GoogleLogin(c *gin.Context) {
	var req domain.GoogleLoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	user, accessToken, refreshToken, err := h.userUsecase.GoogleLogin(c.Request.Context(), &req)
	if err != nil {
		HandleError(c, err)
		return
	}

	// Set refresh token in httpOnly Cookie
	c.SetCookie("refresh_token", refreshToken, 30*24*3600, "/api/v1/auth", "", false, true)

	c.JSON(http.StatusOK, gin.H{
		"user":  user,
		"token": accessToken,
	})
}

type VerifyEmailRequest struct {
	Email string `json:"email" binding:"required,email"`
	Code  string `json:"code" binding:"required,len=6"`
}

func (h *UserHandler) VerifyEmail(c *gin.Context) {
	var req VerifyEmailRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	user, accessToken, refreshToken, err := h.userUsecase.VerifyEmail(c.Request.Context(), req.Email, req.Code)
	if err != nil {
		HandleError(c, err)
		return
	}

	c.SetCookie("refresh_token", refreshToken, 30*24*3600, "/api/v1/auth", "", false, true)

	c.JSON(http.StatusOK, gin.H{
		"user":  user,
		"token": accessToken,
	})
}

type ForgotPasswordRequest struct {
	Email string `json:"email" binding:"required,email"`
}

func (h *UserHandler) ForgotPassword(c *gin.Context) {
	var req ForgotPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	if err := h.userUsecase.ForgotPassword(c.Request.Context(), req.Email); err != nil {
		HandleError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "if the email exists, a password reset link has been sent",
	})
}

type ResetPasswordRequest struct {
	Token    string `json:"token" binding:"required"`
	Password string `json:"password" binding:"required,min=6"`
}

func (h *UserHandler) ResetPassword(c *gin.Context) {
	var req ResetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	if err := h.userUsecase.ResetPassword(c.Request.Context(), req.Token, req.Password); err != nil {
		HandleError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "password reset successful",
	})
}

func (h *UserHandler) RefreshToken(c *gin.Context) {
	cookie, err := c.Cookie("refresh_token")
	if err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Refresh token is missing"})
		return
	}

	accessToken, newRefreshToken, err := h.userUsecase.RefreshToken(c.Request.Context(), cookie)
	if err != nil {
		// Clear the invalid refresh token cookie
		c.SetCookie("refresh_token", "", -1, "/api/v1/auth", "", false, true)
		HandleError(c, err)
		return
	}

	// Set new refresh token in httpOnly Cookie (rolling refresh)
	c.SetCookie("refresh_token", newRefreshToken, 30*24*3600, "/api/v1/auth", "", false, true)

	c.JSON(http.StatusOK, gin.H{
		"token": accessToken,
	})
}

func (h *UserHandler) GetProfile(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	user, err := h.userUsecase.GetProfile(c.Request.Context(), userID.(string))
	if err != nil {
		HandleError(c, err)
		return
	}

	c.JSON(http.StatusOK, user)
}

func (h *UserHandler) UpdateProfile(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req domain.UpdateProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		HandleError(c, err)
		return
	}

	user, err := h.userUsecase.UpdateProfile(c.Request.Context(), userID.(string), &req)
	if err != nil {
		HandleError(c, err)
		return
	}

	c.JSON(http.StatusOK, user)
}
