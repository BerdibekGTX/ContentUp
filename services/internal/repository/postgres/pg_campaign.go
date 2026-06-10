package postgres

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"contentup-backend/internal/domain"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type pgCampaignRepository struct {
	pool *pgxpool.Pool
}

func NewPGCampaignRepository(pool *pgxpool.Pool) domain.CampaignRepository {
	return &pgCampaignRepository{pool: pool}
}

func (r *pgCampaignRepository) Create(ctx context.Context, c *domain.Campaign) error {
	query := `
		INSERT INTO campaigns (id, brand_id, title, description, category, status, budget_limit, budget_current, rate, platforms, cover_url, requirements, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
	`
	_, err := getExecutor(ctx, r.pool).Exec(ctx, query,
		c.ID, c.BrandID, c.Title, c.Description, c.Category, c.Status,
		c.BudgetLimit, c.BudgetCurrent, c.Rate, c.Platforms, c.CoverURL, c.Requirements,
		c.CreatedAt, c.UpdatedAt,
	)
	return err
}

func (r *pgCampaignRepository) GetByID(ctx context.Context, id string) (*domain.Campaign, error) {
	query := `
		SELECT c.id, c.brand_id, c.title, c.description, c.category, c.status, 
		       c.budget_limit, c.budget_current, c.rate, c.platforms, c.cover_url, c.requirements,
		       c.created_at, c.updated_at,
		       u.name AS brand_name, u.avatar_url AS brand_logo, u.verified AS brand_verified
		FROM campaigns c
		JOIN users u ON c.brand_id = u.id
		WHERE c.id = $1
	`
	c := &domain.Campaign{}
	err := getExecutor(ctx, r.pool).QueryRow(ctx, query, id).Scan(
		&c.ID, &c.BrandID, &c.Title, &c.Description, &c.Category, &c.Status,
		&c.BudgetLimit, &c.BudgetCurrent, &c.Rate, &c.Platforms, &c.CoverURL, &c.Requirements,
		&c.CreatedAt, &c.UpdatedAt,
		&c.BrandName, &c.BrandLogo, &c.BrandVerified,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, fmt.Errorf("%w: campaign not found", domain.ErrNotFound)
		}
		return nil, fmt.Errorf("campaign repository: get campaign by id: %w", err)
	}

	// Calculate count of creators who submitted for this campaign
	countQuery := `SELECT COUNT(DISTINCT creator_id) FROM submissions WHERE campaign_id = $1`
	_ = getExecutor(ctx, r.pool).QueryRow(ctx, countQuery, id).Scan(&c.CreatorsCount)

	return c, nil
}

func (r *pgCampaignRepository) List(ctx context.Context, filters *domain.CampaignFilters) ([]*domain.Campaign, error) {
	query := `
		SELECT c.id, c.brand_id, c.title, c.description, c.category, c.status, 
		       c.budget_limit, c.budget_current, c.rate, c.platforms, c.cover_url, c.requirements,
		       c.created_at, c.updated_at,
		       u.name AS brand_name, u.avatar_url AS brand_logo, u.verified AS brand_verified,
		       COALESCE(sub.creators_count, 0) AS creators_count
		FROM campaigns c
		JOIN users u ON c.brand_id = u.id
		LEFT JOIN (
			SELECT campaign_id, COUNT(DISTINCT creator_id) AS creators_count
			FROM submissions
			GROUP BY campaign_id
		) sub ON c.id = sub.campaign_id
	`

	var args []interface{}
	var conditions []string
	argIndex := 1

	if filters.Platform != "" {
		conditions = append(conditions, fmt.Sprintf("$%d = ANY(c.platforms)", argIndex))
		args = append(args, filters.Platform)
		argIndex++
	}

	if filters.Category != "" && filters.Category != "all" {
		conditions = append(conditions, fmt.Sprintf("c.category = $%d", argIndex))
		args = append(args, filters.Category)
		argIndex++
	}

	if filters.Status != "" && filters.Status != "all" {
		conditions = append(conditions, fmt.Sprintf("c.status = $%d", argIndex))
		args = append(args, filters.Status)
		argIndex++
	}

	if filters.Query != "" {
		conditions = append(conditions, fmt.Sprintf("(LOWER(c.title) LIKE LOWER($%d) OR LOWER(c.description) LIKE LOWER($%d) OR LOWER(u.name) LIKE LOWER($%d))", argIndex, argIndex, argIndex))
		args = append(args, "%"+filters.Query+"%")
		argIndex++
	}

	if len(conditions) > 0 {
		query += " WHERE " + strings.Join(conditions, " AND ")
	}

	query += " ORDER BY c.created_at DESC"

	rows, err := getExecutor(ctx, r.pool).Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var campaigns []*domain.Campaign
	for rows.Next() {
		c := &domain.Campaign{}
		err := rows.Scan(
			&c.ID, &c.BrandID, &c.Title, &c.Description, &c.Category, &c.Status,
			&c.BudgetLimit, &c.BudgetCurrent, &c.Rate, &c.Platforms, &c.CoverURL, &c.Requirements,
			&c.CreatedAt, &c.UpdatedAt,
			&c.BrandName, &c.BrandLogo, &c.BrandVerified,
			&c.CreatorsCount,
		)
		if err != nil {
			return nil, err
		}
		campaigns = append(campaigns, c)
	}

	if err = rows.Err(); err != nil {
		return nil, err
	}

	return campaigns, nil
}

func (r *pgCampaignRepository) Update(ctx context.Context, c *domain.Campaign) error {
	query := `
		UPDATE campaigns
		SET title = $1, description = $2, category = $3, status = $4, budget_limit = $5, budget_current = $6, rate = $7, platforms = $8, cover_url = $9, requirements = $10, updated_at = $11
		WHERE id = $12
	`
	_, err := getExecutor(ctx, r.pool).Exec(ctx, query,
		c.Title, c.Description, c.Category, c.Status, c.BudgetLimit, c.BudgetCurrent, c.Rate, c.Platforms, c.CoverURL, c.Requirements, c.UpdatedAt, c.ID,
	)
	return err
}
