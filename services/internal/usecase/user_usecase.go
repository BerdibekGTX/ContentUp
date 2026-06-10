package usecase

import (
	"context"
	"crypto/rand"
	"fmt"
	"time"

	"contentup-backend/internal/domain"
	"contentup-backend/pkg/hash"
	"contentup-backend/pkg/oauth"
	"contentup-backend/pkg/token"
	"contentup-backend/pkg/email"
	"github.com/google/uuid"
)

type userUsecase struct {
	userRepo       domain.UserRepository
	jwtSecret      string
	googleClientID string
}

func NewUserUsecase(userRepo domain.UserRepository, jwtSecret string, googleClientID string) domain.UserUsecase {
	return &userUsecase{
		userRepo:       userRepo,
		jwtSecret:      jwtSecret,
		googleClientID: googleClientID,
	}
}

func generateVerificationCode() string {
	b := make([]byte, 6)
	_, _ = rand.Read(b)
	for i := range b {
		b[i] = '0' + (b[i] % 10)
	}
	return string(b)
}

func generateResetToken() string {
	b := make([]byte, 16)
	_, _ = rand.Read(b)
	return fmt.Sprintf("%x", b)
}

func (u *userUsecase) SignUp(ctx context.Context, req *domain.SignUpRequest) (*domain.User, error) {
	existing, err := u.userRepo.GetByEmail(ctx, req.Email)
	if err == nil && existing != nil {
		return nil, fmt.Errorf("%w: user with this email already exists", domain.ErrConflict)
	}

	hashedPassword, err := hash.HashPassword(req.Password)
	if err != nil {
		return nil, err
	}

	code := generateVerificationCode()
	expiresAt := time.Now().Add(30 * time.Minute)

	user := &domain.User{
		ID:                    uuid.New().String(),
		Email:                 req.Email,
		PasswordHash:          hashedPassword,
		Role:                  req.Role,
		Name:                  req.Name,
		Telegram:              req.Telegram,
		Balance:               0.0,
		Verified:              false,
		VerificationCode:      &code,
		VerificationExpiresAt: &expiresAt,
		AvatarURL:             "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
		CreatedAt:             time.Now(),
		UpdatedAt:             time.Now(),
	}

	if err := u.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	// Dispatch email asynchronously
	subject := "Код подтверждения регистрации ContentUp"
	body := fmt.Sprintf(`
		<div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; rounded: 10px;">
			<h2 style="color: #333; text-align: center;">Добро пожаловать в ContentUp!</h2>
			<p>Спасибо за регистрацию. Для подтверждения вашей почты используйте следующий 6-значный код:</p>
			<div style="background-color: #f4f4f5; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; border-radius: 8px; margin: 20px 0; color: #09090b;">
				%s
			</div>
			<p style="color: #666; font-size: 12px; text-align: center;">Код действителен в течение 30 минут. Если вы не запрашивали этот код, просто проигнорируйте это письмо.</p>
		</div>
	`, code)
	email.SendEmailAsync(user.Email, subject, body)

	return user, nil
}

func (u *userUsecase) Login(ctx context.Context, req *domain.LoginRequest) (*domain.User, string, string, error) {
	user, err := u.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, "", "", fmt.Errorf("%w: invalid email or password", domain.ErrUnauthorized)
	}

	if !hash.CheckPasswordHash(req.Password, user.PasswordHash) {
		return nil, "", "", fmt.Errorf("%w: invalid email or password", domain.ErrUnauthorized)
	}

	// Enforce email verification
	if !user.Verified {
		return user, "", "", fmt.Errorf("%w: email not verified", domain.ErrForbidden)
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

func (u *userUsecase) GoogleLogin(ctx context.Context, req *domain.GoogleLoginRequest) (*domain.User, string, string, error) {
	googleUser, err := oauth.VerifyGoogleToken(ctx, req.IDToken, u.googleClientID)
	if err != nil {
		return nil, "", "", err
	}

	user, err := u.userRepo.GetByEmail(ctx, googleUser.Email)
	if err != nil {
		// User doesn't exist, create a new user account (pre-verified since authenticated via Google)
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
			Verified:     true,      // Verified via Google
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

func (u *userUsecase) VerifyEmail(ctx context.Context, emailAddress, code string) (*domain.User, string, string, error) {
	user, err := u.userRepo.GetByEmail(ctx, emailAddress)
	if err != nil {
		return nil, "", "", err
	}

	if user.VerificationCode == nil || *user.VerificationCode != code {
		return nil, "", "", fmt.Errorf("%w: invalid verification code", domain.ErrUnauthorized)
	}

	if user.VerificationExpiresAt == nil || user.VerificationExpiresAt.Before(time.Now()) {
		return nil, "", "", fmt.Errorf("%w: verification code expired", domain.ErrUnauthorized)
	}

	// Update user status
	user.Verified = true
	user.VerificationCode = nil
	user.VerificationExpiresAt = nil
	user.UpdatedAt = time.Now()

	if err := u.userRepo.Update(ctx, user); err != nil {
		return nil, "", "", err
	}

	// Generate login tokens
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

func (u *userUsecase) ForgotPassword(ctx context.Context, emailAddress string) error {
	user, err := u.userRepo.GetByEmail(ctx, emailAddress)
	if err != nil {
		// Prevent user enumeration by returning nil on user not found
		return nil
	}

	tokenStr := generateResetToken()
	expiresAt := time.Now().Add(1 * time.Hour)

	user.ResetToken = &tokenStr
	user.ResetExpiresAt = &expiresAt
	user.UpdatedAt = time.Now()

	if err := u.userRepo.Update(ctx, user); err != nil {
		return err
	}

	// Send reset link
	resetLink := fmt.Sprintf("http://localhost:5173/auth/reset-password?token=%s", tokenStr)
	subject := "Восстановление пароля в ContentUp"
	body := fmt.Sprintf(`
		<div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; rounded: 10px;">
			<h2 style="color: #333; text-align: center;">Сброс пароля</h2>
			<p>Вы получили это письмо, так как мы получили запрос на сброс пароля для вашей учетной записи.</p>
			<p style="text-align: center; margin: 30px 0;">
				<a href="%s" style="background-color: #09090b; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 9999px; font-weight: bold; font-size: 14px;">Сбросить пароль</a>
			</p>
			<p>Если кнопка выше не работает, скопируйте и вставьте следующую ссылку в адресную строку вашего браузера:</p>
			<p style="word-break: break-all; color: #0066cc;"><a href="%s">%s</a></p>
			<hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
			<p style="color: #666; font-size: 12px; text-align: center;">Ссылка действительна в течение 1 часа. Если вы не запрашивали сброс пароля, проигнорируйте это сообщение.</p>
		</div>
	`, resetLink, resetLink, resetLink)
	email.SendEmailAsync(user.Email, subject, body)

	return nil
}

func (u *userUsecase) ResetPassword(ctx context.Context, resetToken, newPassword string) error {
	user, err := u.userRepo.GetByResetToken(ctx, resetToken)
	if err != nil {
		return fmt.Errorf("%w: invalid or expired reset token", domain.ErrUnauthorized)
	}

	if user.ResetExpiresAt == nil || user.ResetExpiresAt.Before(time.Now()) {
		return fmt.Errorf("%w: reset token expired", domain.ErrUnauthorized)
	}

	hashedPassword, err := hash.HashPassword(newPassword)
	if err != nil {
		return err
	}

	user.PasswordHash = hashedPassword
	user.ResetToken = nil
	user.ResetExpiresAt = nil
	user.UpdatedAt = time.Now()

	return u.userRepo.Update(ctx, user)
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
