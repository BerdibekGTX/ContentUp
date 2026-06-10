package usecase

import (
	"context"
	"fmt"
	"time"

	"contentup-backend/internal/domain"
	"contentup-backend/pkg/hash"
	"contentup-backend/pkg/oauth"
	"contentup-backend/pkg/token"
	"github.com/google/uuid"
)

type userUsecase struct {
	userRepo  domain.UserRepository
	jwtSecret string
}

func NewUserUsecase(userRepo domain.UserRepository, jwtSecret string) domain.UserUsecase {
	return &userUsecase{
		userRepo:  userRepo,
		jwtSecret: jwtSecret,
	}
}

func (u *userUsecase) SignUp(ctx context.Context, req *domain.SignUpRequest) (*domain.User, string, string, error) {
	existing, err := u.userRepo.GetByEmail(ctx, req.Email)
	if err == nil && existing != nil {
		return nil, "", "", fmt.Errorf("%w: user with this email already exists", domain.ErrConflict)
	}

	hashedPassword, err := hash.HashPassword(req.Password)
	if err != nil {
		return nil, "", "", err
	}

	user := &domain.User{
		ID:           uuid.New().String(),
		Email:        req.Email,
		PasswordHash: hashedPassword,
		Role:         req.Role,
		Name:         req.Name,
		Telegram:     req.Telegram,
		Balance:      0.0,
		Verified:     false,
		AvatarURL:    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
		CreatedAt:    time.Now(),
		UpdatedAt:    time.Now(),
	}

	if err := u.userRepo.Create(ctx, user); err != nil {
		return nil, "", "", err
	}

	accessToken, err := token.GenerateToken(user.ID, user.Role, "access", u.jwtSecret, 15*time.Minute)
	if err != nil {
		return nil, "", "", err
	}

	refreshToken, err := token.GenerateToken(user.ID, user.Role, "refresh", u.jwtSecret, 30*24*time.Hour)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}

func (u *userUsecase) Login(ctx context.Context, req *domain.LoginRequest) (*domain.User, string, string, error) {
	user, err := u.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, "", "", fmt.Errorf("%w: invalid email or password", domain.ErrUnauthorized)
	}

	if !hash.CheckPasswordHash(req.Password, user.PasswordHash) {
		return nil, "", "", fmt.Errorf("%w: invalid email or password", domain.ErrUnauthorized)
	}

	accessToken, err := token.GenerateToken(user.ID, user.Role, "access", u.jwtSecret, 15*time.Minute)
	if err != nil {
		return nil, "", "", err
	}

	refreshToken, err := token.GenerateToken(user.ID, user.Role, "refresh", u.jwtSecret, 30*24*time.Hour)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}

func (u *userUsecase) GetProfile(ctx context.Context, id string) (*domain.User, error) {
	return u.userRepo.GetByID(ctx, id)
}

func (u *userUsecase) UpdateProfile(ctx context.Context, id string, req *domain.UpdateProfileRequest) (*domain.User, error) {
	user, err := u.userRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if req.Name != "" {
		user.Name = req.Name
	}
	if req.Telegram != "" {
		user.Telegram = req.Telegram
	}
	if req.WalletInfo != "" {
		user.WalletInfo = req.WalletInfo
	}
	if req.Gender != "" {
		user.Gender = req.Gender
	}
	if req.DOB != "" {
		user.DOB = req.DOB
	}
	if req.Phone != "" {
		user.Phone = req.Phone
	}
	if req.Specialization != "" {
		user.Specialization = req.Specialization
	}

	if req.Socials != nil {
		var newSocials []domain.SocialNetwork
		for _, s := range req.Socials {
			newSocials = append(newSocials, domain.SocialNetwork{
				ID:        uuid.New().String(),
				UserID:    user.ID,
				Platform:  s.Platform,
				Username:  s.Username,
				CreatedAt: time.Now(),
				UpdatedAt: time.Now(),
			})
		}
		user.Socials = newSocials
	}
	user.UpdatedAt = time.Now()

	if err := u.userRepo.Update(ctx, user); err != nil {
		return nil, err
	}

	return user, nil
}

func (u *userUsecase) GoogleLogin(ctx context.Context, req *domain.GoogleLoginRequest) (*domain.User, string, string, error) {
	googleUser, err := oauth.VerifyGoogleToken(ctx, req.IDToken)
	if err != nil {
		return nil, "", "", err
	}

	user, err := u.userRepo.GetByEmail(ctx, googleUser.Email)
	if err != nil {
		// User doesn't exist, create a new user account
		hashedPassword, err := hash.HashPassword(uuid.New().String())
		if err != nil {
			return nil, "", "", err
		}

		user = &domain.User{
			ID:           uuid.New().String(),
			Email:        googleUser.Email,
			PasswordHash: hashedPassword,
			Role:         "creator", // Default role
			Name:         googleUser.Name,
			Telegram:     "",        // Trigger onboarding on the frontend
			Balance:      0.0,
			Verified:     false,
			AvatarURL:    googleUser.Picture,
			CreatedAt:    time.Now(),
			UpdatedAt:    time.Now(),
		}

		if err := u.userRepo.Create(ctx, user); err != nil {
			return nil, "", "", err
		}
	}

	accessToken, err := token.GenerateToken(user.ID, user.Role, "access", u.jwtSecret, 15*time.Minute)
	if err != nil {
		return nil, "", "", err
	}

	refreshToken, err := token.GenerateToken(user.ID, user.Role, "refresh", u.jwtSecret, 30*24*time.Hour)
	if err != nil {
		return nil, "", "", err
	}

	return user, accessToken, refreshToken, nil
}

func (u *userUsecase) RefreshToken(ctx context.Context, refreshTokenString string) (string, string, error) {
	claims, err := token.ValidateToken(refreshTokenString, u.jwtSecret)
	if err != nil {
		return "", "", fmt.Errorf("%w: invalid refresh token", domain.ErrUnauthorized)
	}

	if claims.TokenType != "refresh" {
		return "", "", fmt.Errorf("%w: invalid token type", domain.ErrUnauthorized)
	}

	user, err := u.userRepo.GetByID(ctx, claims.UserID)
	if err != nil {
		return "", "", fmt.Errorf("%w: user not found", domain.ErrUnauthorized)
	}

	newAccess, err := token.GenerateToken(user.ID, user.Role, "access", u.jwtSecret, 15*time.Minute)
	if err != nil {
		return "", "", err
	}

	newRefresh, err := token.GenerateToken(user.ID, user.Role, "refresh", u.jwtSecret, 30*24*time.Hour)
	if err != nil {
		return "", "", err
	}

	return newAccess, newRefresh, nil
}
