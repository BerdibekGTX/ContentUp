package postgres

import (
	"context"
	"fmt"

	"contentup-backend/db/migrations"
	"github.com/jackc/pgx/v5/pgxpool"
)

func Migrate(ctx context.Context, pool *pgxpool.Pool) error {
	_, err := pool.Exec(ctx, migrations.InitSchemaSQL)
	if err != nil {
		return fmt.Errorf("failed to run database migration: %w", err)
	}

	return nil
}
