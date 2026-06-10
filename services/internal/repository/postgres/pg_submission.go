package postgres

import (
	"context"
	"errors"
	"fmt"

	"contentup-backend/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type pgSubmissionRepository struct {
	pool *pgxpool.Pool
}

func NewPGSubmissionRepository(pool *pgxpool.Pool) domain.SubmissionRepository {
	return &pgSubmissionRepository{pool: pool}
}

func (r *pgSubmissionRepository) Create(ctx context.Context, s *domain.Submission) error {
	query := `
		INSERT INTO submissions (id, campaign_id, creator_id, video_url, status, views_count, payout_amount, submitted_at, reviewed_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
	`
	_, err := getExecutor(ctx, r.pool).Exec(ctx, query,
		s.ID, s.CampaignID, s.CreatorID, s.VideoURL, s.Status,
		s.ViewsCount, s.PayoutAmount, s.SubmittedAt, s.ReviewedAt,
	)
	return err
}

func (r *pgSubmissionRepository) GetByID(ctx context.Context, id string) (*domain.Submission, error) {
	query := `
		SELECT s.id, s.campaign_id, s.creator_id, s.video_url, s.status, s.views_count, s.payout_amount, s.submitted_at, s.reviewed_at,
		       c.title AS campaign_title, u.name AS creator_name
		FROM submissions s
		JOIN campaigns c ON s.campaign_id = c.id
		JOIN users u ON s.creator_id = u.id
		WHERE s.id = $1
	`
	s := &domain.Submission{}
	err := getExecutor(ctx, r.pool).QueryRow(ctx, query, id).Scan(
		&s.ID, &s.CampaignID, &s.CreatorID, &s.VideoURL, &s.Status, &s.ViewsCount, &s.PayoutAmount, &s.SubmittedAt, &s.ReviewedAt,
		&s.CampaignTitle, &s.CreatorName,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, fmt.Errorf("%w: submission not found", domain.ErrNotFound)
		}
		return nil, fmt.Errorf("submission repository: get submission by id: %w", err)
	}
	return s, nil
}

func (r *pgSubmissionRepository) ListByCreatorID(ctx context.Context, creatorID string) ([]*domain.Submission, error) {
	query := `
		SELECT s.id, s.campaign_id, s.creator_id, s.video_url, s.status, s.views_count, s.payout_amount, s.submitted_at, s.reviewed_at,
		       c.title AS campaign_title, u.name AS creator_name
		FROM submissions s
		JOIN campaigns c ON s.campaign_id = c.id
		JOIN users u ON s.creator_id = u.id
		WHERE s.creator_id = $1
		ORDER BY s.submitted_at DESC
	`
	rows, err := getExecutor(ctx, r.pool).Query(ctx, query, creatorID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var submissions []*domain.Submission
	for rows.Next() {
		s := &domain.Submission{}
		err := rows.Scan(
			&s.ID, &s.CampaignID, &s.CreatorID, &s.VideoURL, &s.Status, &s.ViewsCount, &s.PayoutAmount, &s.SubmittedAt, &s.ReviewedAt,
			&s.CampaignTitle, &s.CreatorName,
		)
		if err != nil {
			return nil, err
		}
		submissions = append(submissions, s)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return submissions, nil
}

func (r *pgSubmissionRepository) ListByCampaignID(ctx context.Context, campaignID string) ([]*domain.Submission, error) {
	query := `
		SELECT s.id, s.campaign_id, s.creator_id, s.video_url, s.status, s.views_count, s.payout_amount, s.submitted_at, s.reviewed_at,
		       c.title AS campaign_title, u.name AS creator_name
		FROM submissions s
		JOIN campaigns c ON s.campaign_id = c.id
		JOIN users u ON s.creator_id = u.id
		WHERE s.campaign_id = $1
		ORDER BY s.submitted_at DESC
	`
	rows, err := getExecutor(ctx, r.pool).Query(ctx, query, campaignID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var submissions []*domain.Submission
	for rows.Next() {
		s := &domain.Submission{}
		err := rows.Scan(
			&s.ID, &s.CampaignID, &s.CreatorID, &s.VideoURL, &s.Status, &s.ViewsCount, &s.PayoutAmount, &s.SubmittedAt, &s.ReviewedAt,
			&s.CampaignTitle, &s.CreatorName,
		)
		if err != nil {
			return nil, err
		}
		submissions = append(submissions, s)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}
	return submissions, nil
}

func (r *pgSubmissionRepository) Update(ctx context.Context, s *domain.Submission) error {
	query := `
		UPDATE submissions
		SET status = $1, views_count = $2, payout_amount = $3, reviewed_at = $4
		WHERE id = $5
	`
	_, err := getExecutor(ctx, r.pool).Exec(ctx, query,
		s.Status, s.ViewsCount, s.PayoutAmount, s.ReviewedAt, s.ID,
	)
	return err
}
