package domain

import (
	"context"
	"time"
)

type Campaign struct {
	ID            string    `json:"id"`
	BrandID       string    `json:"brand_id"`
	BrandName     string    `json:"brand_name,omitempty"`     // populated from User relation
	BrandLogo     string    `json:"brand_logo,omitempty"`     // populated from User relation (AvatarURL)
	BrandVerified bool      `json:"brand_verified,omitempty"` // populated from User relation (Verified)
	Title         string    `json:"title"`
	Description   string    `json:"description"`
	Category      string    `json:"category"` // gaming, finance, clipping, product
	Status        string    `json:"status"`   // active, completed
	BudgetLimit   float64   `json:"budget_limit"`
	BudgetCurrent float64   `json:"budget_current"`
	CreatorsCount int       `json:"creators_count"` // total creators who participated
	Rate          string    `json:"rate"`           // e.g. "$1.50/1K"
	Platforms     []string  `json:"platforms"`      // youtube, tiktok, instagram
	CoverURL      string    `json:"cover_url"`
	Requirements  []string  `json:"requirements"`
	CreatedAt     time.Time `json:"created_at"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type CreateCampaignRequest struct {
	Title        string   `json:"title" binding:"required"`
	Description  string   `json:"description" binding:"required"`
	Category     string   `json:"category" binding:"required"`
	BudgetLimit  float64  `json:"budget_limit" binding:"required,gt=0"`
	Rate         string   `json:"rate" binding:"required"`
	Platforms    []string `json:"platforms" binding:"required,min=1"`
	CoverURL     string   `json:"cover_url"`
	Requirements []string `json:"requirements"`
}

type CampaignFilters struct {
	Platform string
	Category string
	Status   string
	Query    string
}

type CampaignRepository interface {
	Create(ctx context.Context, campaign *Campaign) error
	GetByID(ctx context.Context, id string) (*Campaign, error)
	List(ctx context.Context, filters *CampaignFilters) ([]*Campaign, error)
	Update(ctx context.Context, campaign *Campaign) error
}

type CampaignUsecase interface {
	CreateCampaign(ctx context.Context, brandID string, req *CreateCampaignRequest) (*Campaign, error)
	GetCampaignByID(ctx context.Context, id string) (*Campaign, error)
	ListCampaigns(ctx context.Context, filters *CampaignFilters) ([]*Campaign, error)
}
