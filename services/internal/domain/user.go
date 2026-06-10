package domain

import (
	"context"
	"time"
)

type SocialNetwork struct {
	ID        string    `json:"id"`
	UserID    string    `json:"user_id"`
	Platform  string    `json:"platform"` // e.g. "tiktok", "instagram", "youtube"
	Username  string    `json:"username"` // username handle or link
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

type User struct {
	ID             string          `json:"id"`
	Email          string          `json:"email"`
	PasswordHash   string          `json:"-"`
	Role           string          `json:"role"` // "creator" or "brand"
	Name           string          `json:"name"`
	Telegram       string          `json:"telegram"`
	WalletInfo     string          `json:"wallet_info"`
	Balance        float64         `json:"balance"`
	Verified       bool            `json:"verified"`
	AvatarURL      string          `json:"avatar_url"`
	Gender         string          `json:"gender"`
	DOB            string          `json:"dob"`
	Phone          string          `json:"phone"`
	Specialization string          `json:"specialization"`
	Socials               []SocialNetwork `json:"socials"`
	VerificationCode      *string         `json:"-"`
	VerificationExpiresAt *time.Time      `json:"-"`
	ResetToken            *string         `json:"-"`
	ResetExpiresAt        *time.Time      `json:"-"`
	CreatedAt             time.Time       `json:"created_at"`
	UpdatedAt             time.Time       `json:"updated_at"`
}

type SignUpRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Role     string `json:"role" binding:"required,oneof=creator brand"`
	Name     string `json:"name"`
	Telegram string `json:"telegram"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type GoogleLoginRequest struct {
	IDToken string `json:"id_token" binding:"required"`
}

type SocialNetworkPayload struct {
	Platform string `json:"platform" binding:"required"`
	Username string `json:"username" binding:"required"`
}

type UpdateProfileRequest struct {
	Name           string                 `json:"name"`
	Telegram       string                 `json:"telegram"`
	WalletInfo     string                 `json:"wallet_info"`
	Gender         string                 `json:"gender"`
	DOB            string                 `json:"dob"`
	Phone          string                 `json:"phone"`
	Specialization string                 `json:"specialization"`
	Socials        []SocialNetworkPayload `json:"socials"`
}

type UserRepository interface {
	Create(ctx context.Context, user *User) error
	GetByID(ctx context.Context, id string) (*User, error)
	GetByEmail(ctx context.Context, email string) (*User, error)
	GetByResetToken(ctx context.Context, token string) (*User, error)
	Update(ctx context.Context, user *User) error
}

type UserUsecase interface {
	SignUp(ctx context.Context, req *SignUpRequest) (user *User, err error)
	Login(ctx context.Context, req *LoginRequest) (user *User, accessToken string, refreshToken string, err error)
	GoogleLogin(ctx context.Context, req *GoogleLoginRequest) (user *User, accessToken string, refreshToken string, err error)
	VerifyEmail(ctx context.Context, email, code string) (user *User, accessToken string, refreshToken string, err error)
	ForgotPassword(ctx context.Context, email string) error
	ResetPassword(ctx context.Context, token, newPassword string) error
	GetProfile(ctx context.Context, id string) (*User, error)
	UpdateProfile(ctx context.Context, id string, req *UpdateProfileRequest) (*User, error)
	RefreshToken(ctx context.Context, refreshTokenString string) (accessToken string, refreshToken string, err error)
}
