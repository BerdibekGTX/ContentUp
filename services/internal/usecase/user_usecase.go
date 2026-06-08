package usecase

import (
	"context"
	"errors"
	"time"

	"contentup-backend/internal/domain"
	"contentup-backend/pkg/hash"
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

func (u *userUsecase) SignUp(ctx context.Context, req *domain.SignUpRequest) (*domain.User, string, error) {
	existing, err := u.userRepo.GetByEmail(ctx, req.Email)
	if err == nil && existing != nil {
		return nil, "", errors.New("user with this email already exists")
	}

	hashedPassword, err := hash.HashPassword(req.Password)
	if err != nil {
		return nil, "", err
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
		return nil, "", err
	}

	tokenString, err := token.GenerateToken(user.ID, user.Role, u.jwtSecret, 24*time.Hour)
	if err != nil {
		return nil, "", err
	}

	return user, tokenString, nil
}

func (u *userUsecase) Login(ctx context.Context, req *domain.LoginRequest) (*domain.User, string, error) {
	user, err := u.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, "", errors.New("invalid email or password")
	}

	if !hash.CheckPasswordHash(req.Password, user.PasswordHash) {
		return nil, "", errors.New("invalid email or password")
	}

	tokenString, err := token.GenerateToken(user.ID, user.Role, u.jwtSecret, 24*time.Hour)
	if err != nil {
		return nil, "", err
	}

	return user, tokenString, nil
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
