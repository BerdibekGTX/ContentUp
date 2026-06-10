package usecase

import (
	"context"
	"fmt"
	"time"

	"contentup-backend/internal/domain"
	"contentup-backend/internal/repository/redis"
	"github.com/google/uuid"
)

type campaignUsecase struct {
	campaignRepo domain.CampaignRepository
	cacheRepo    redis.CacheRepository
}

func NewCampaignUsecase(campaignRepo domain.CampaignRepository, cacheRepo redis.CacheRepository) domain.CampaignUsecase {
	return &campaignUsecase{
		campaignRepo: campaignRepo,
		cacheRepo:    cacheRepo,
	}
}

func (u *campaignUsecase) CreateCampaign(ctx context.Context, brandID string, req *domain.CreateCampaignRequest) (*domain.Campaign, error) {
	c := &domain.Campaign{
		ID:            uuid.New().String(),
		BrandID:       brandID,
		Title:         req.Title,
		Description:   req.Description,
		Category:      req.Category,
		Status:        "active",
		BudgetLimit:   req.BudgetLimit,
		BudgetCurrent: 0,
		Rate:          req.Rate,
		Platforms:     req.Platforms,
		CoverURL:      req.CoverURL,
		Requirements:  req.Requirements,
		CreatedAt:     time.Now(),
		UpdatedAt:     time.Now(),
	}

	if c.CoverURL == "" {
		c.CoverURL = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop"
	}

	if err := u.campaignRepo.Create(ctx, c); err != nil {
		return nil, err
	}

	if u.cacheRepo != nil {
		_ = u.cacheRepo.DeletePattern(ctx, "campaign:list:*")
	}

	return c, nil
}

func (u *campaignUsecase) GetCampaignByID(ctx context.Context, id string) (*domain.Campaign, error) {
	cacheKey := fmt.Sprintf("campaign:detail:%s", id)
	var cachedCampaign domain.Campaign
	if u.cacheRepo != nil {
		err := u.cacheRepo.Get(ctx, cacheKey, &cachedCampaign)
		if err == nil {
			return &cachedCampaign, nil
		}
	}

	c, err := u.campaignRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	if u.cacheRepo != nil {
		_ = u.cacheRepo.Set(ctx, cacheKey, c, 5*time.Minute)
	}

	return c, nil
}

func (u *campaignUsecase) ListCampaigns(ctx context.Context, filters *domain.CampaignFilters) ([]*domain.Campaign, error) {
	// Cache campaigns list for 30 seconds to prevent hammering the DB while keeping data fresh
	cacheKey := fmt.Sprintf("campaign:list:%s:%s:%s:%s", filters.Platform, filters.Category, filters.Status, filters.Query)
	var cachedList []*domain.Campaign
	if u.cacheRepo != nil {
		err := u.cacheRepo.Get(ctx, cacheKey, &cachedList)
		if err == nil {
			return cachedList, nil
		}
	}

	campaigns, err := u.campaignRepo.List(ctx, filters)
	if err != nil {
		return nil, err
	}

	if u.cacheRepo != nil {
		_ = u.cacheRepo.Set(ctx, cacheKey, campaigns, 30*time.Second)
	}

	return campaigns, nil
}
