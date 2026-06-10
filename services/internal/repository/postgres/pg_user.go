package postgres

import (
	"context"
	"errors"
	"fmt"

	"contentup-backend/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type pgUserRepository struct {
	pool *pgxpool.Pool
}

func NewPGUserRepository(pool *pgxpool.Pool) domain.UserRepository {
	return &pgUserRepository{pool: pool}
}

func (r *pgUserRepository) Create(ctx context.Context, u *domain.User) error {
	tx, err := r.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	// Insert user
	query := `
		INSERT INTO users (id, email, password_hash, role, name, telegram, wallet_info, balance, verified, avatar_url, gender, dob, phone, specialization, verification_code, verification_expires_at, reset_token, reset_expires_at, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
	`
	_, err = tx.Exec(ctx, query,
		u.ID, u.Email, u.PasswordHash, u.Role, u.Name, u.Telegram,
		u.WalletInfo, u.Balance, u.Verified, u.AvatarURL,
		u.Gender, u.DOB, u.Phone, u.Specialization,
		u.VerificationCode, u.VerificationExpiresAt, u.ResetToken, u.ResetExpiresAt,
		u.CreatedAt, u.UpdatedAt,
	)
	if err != nil {
		return err
	}

	// Insert socials if any
	for _, s := range u.Socials {
		socialQuery := `
			INSERT INTO social_networks (id, user_id, platform, username, created_at, updated_at)
			VALUES ($1, $2, $3, $4, $5, $6)
		`
		_, err = tx.Exec(ctx, socialQuery, s.ID, u.ID, s.Platform, s.Username, s.CreatedAt, s.UpdatedAt)
		if err != nil {
			return err
		}
	}

	return tx.Commit(ctx)
}

func (r *pgUserRepository) GetByID(ctx context.Context, id string) (*domain.User, error) {
	query := `
		SELECT id, email, password_hash, role, name, telegram, wallet_info, balance, verified, avatar_url, gender, dob, phone, specialization, verification_code, verification_expires_at, reset_token, reset_expires_at, created_at, updated_at
		FROM users
		WHERE id = $1
	`
	u := &domain.User{}
	err := getExecutor(ctx, r.pool).QueryRow(ctx, query, id).Scan(
		&u.ID, &u.Email, &u.PasswordHash, &u.Role, &u.Name, &u.Telegram,
		&u.WalletInfo, &u.Balance, &u.Verified, &u.AvatarURL,
		&u.Gender, &u.DOB, &u.Phone, &u.Specialization,
		&u.VerificationCode, &u.VerificationExpiresAt, &u.ResetToken, &u.ResetExpiresAt,
		&u.CreatedAt, &u.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, fmt.Errorf("%w: user not found", domain.ErrNotFound)
		}
		return nil, fmt.Errorf("user repository: get user by id: %w", err)
	}

	// Fetch socials
	socials, err := r.getSocials(ctx, u.ID)
	if err != nil {
		return nil, fmt.Errorf("user repository: get socials for user %s: %w", u.ID, err)
	}
	u.Socials = socials

	return u, nil
}

func (r *pgUserRepository) GetByEmail(ctx context.Context, email string) (*domain.User, error) {
	query := `
		SELECT id, email, password_hash, role, name, telegram, wallet_info, balance, verified, avatar_url, gender, dob, phone, specialization, verification_code, verification_expires_at, reset_token, reset_expires_at, created_at, updated_at
		FROM users
		WHERE email = $1
	`
	u := &domain.User{}
	err := getExecutor(ctx, r.pool).QueryRow(ctx, query, email).Scan(
		&u.ID, &u.Email, &u.PasswordHash, &u.Role, &u.Name, &u.Telegram,
		&u.WalletInfo, &u.Balance, &u.Verified, &u.AvatarURL,
		&u.Gender, &u.DOB, &u.Phone, &u.Specialization,
		&u.VerificationCode, &u.VerificationExpiresAt, &u.ResetToken, &u.ResetExpiresAt,
		&u.CreatedAt, &u.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, fmt.Errorf("%w: user not found", domain.ErrNotFound)
		}
		return nil, fmt.Errorf("user repository: get user by email: %w", err)
	}

	// Fetch socials
	socials, err := r.getSocials(ctx, u.ID)
	if err != nil {
		return nil, fmt.Errorf("user repository: get socials for user %s: %w", u.ID, err)
	}
	u.Socials = socials

	return u, nil
}

func (r *pgUserRepository) GetByResetToken(ctx context.Context, token string) (*domain.User, error) {
	query := `
		SELECT id, email, password_hash, role, name, telegram, wallet_info, balance, verified, avatar_url, gender, dob, phone, specialization, verification_code, verification_expires_at, reset_token, reset_expires_at, created_at, updated_at
		FROM users
		WHERE reset_token = $1
	`
	u := &domain.User{}
	err := getExecutor(ctx, r.pool).QueryRow(ctx, query, token).Scan(
		&u.ID, &u.Email, &u.PasswordHash, &u.Role, &u.Name, &u.Telegram,
		&u.WalletInfo, &u.Balance, &u.Verified, &u.AvatarURL,
		&u.Gender, &u.DOB, &u.Phone, &u.Specialization,
		&u.VerificationCode, &u.VerificationExpiresAt, &u.ResetToken, &u.ResetExpiresAt,
		&u.CreatedAt, &u.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, fmt.Errorf("%w: user not found", domain.ErrNotFound)
		}
		return nil, fmt.Errorf("user repository: get user by reset token: %w", err)
	}

	// Fetch socials
	socials, err := r.getSocials(ctx, u.ID)
	if err != nil {
		return nil, fmt.Errorf("user repository: get socials for user %s: %w", u.ID, err)
	}
	u.Socials = socials

	return u, nil
}

func (r *pgUserRepository) Update(ctx context.Context, u *domain.User) error {
	exec := getExecutor(ctx, r.pool)
	
	_, isTx := exec.(pgx.Tx)
	var localTx pgx.Tx
	var err error
	
	if !isTx {
		localTx, err = r.pool.Begin(ctx)
		if err != nil {
			return err
		}
		defer localTx.Rollback(ctx)
		exec = localTx
	}

	// 1. Update user
	query := `
		UPDATE users
		SET name = $1, telegram = $2, wallet_info = $3, balance = $4, verified = $5, avatar_url = $6, gender = $7, dob = $8, phone = $9, specialization = $10, verification_code = $11, verification_expires_at = $12, reset_token = $13, reset_expires_at = $14, password_hash = $15, updated_at = $16
		WHERE id = $17
	`
	_, err = exec.Exec(ctx, query,
		u.Name, u.Telegram, u.WalletInfo, u.Balance, u.Verified, u.AvatarURL,
		u.Gender, u.DOB, u.Phone, u.Specialization,
		u.VerificationCode, u.VerificationExpiresAt, u.ResetToken, u.ResetExpiresAt,
		u.PasswordHash, u.UpdatedAt, u.ID,
	)
	if err != nil {
		return err
	}

	// 2. Delete existing socials
	_, err = exec.Exec(ctx, `DELETE FROM social_networks WHERE user_id = $1`, u.ID)
	if err != nil {
		return err
	}

	// 3. Insert new socials
	for _, s := range u.Socials {
		socialQuery := `
			INSERT INTO social_networks (id, user_id, platform, username, created_at, updated_at)
			VALUES ($1, $2, $3, $4, $5, $6)
		`
		_, err = exec.Exec(ctx, socialQuery, s.ID, u.ID, s.Platform, s.Username, s.CreatedAt, s.UpdatedAt)
		if err != nil {
			return err
		}
	}

	if !isTx {
		return localTx.Commit(ctx)
	}
	return nil
}

func (r *pgUserRepository) getSocials(ctx context.Context, userID string) ([]domain.SocialNetwork, error) {
	query := `
		SELECT id, user_id, platform, username, created_at, updated_at
		FROM social_networks
		WHERE user_id = $1
	`
	rows, err := getExecutor(ctx, r.pool).Query(ctx, query, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var socials []domain.SocialNetwork
	for rows.Next() {
		var s domain.SocialNetwork
		err := rows.Scan(&s.ID, &s.UserID, &s.Platform, &s.Username, &s.CreatedAt, &s.UpdatedAt)
		if err != nil {
			return nil, err
		}
		socials = append(socials, s)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return socials, nil
}
