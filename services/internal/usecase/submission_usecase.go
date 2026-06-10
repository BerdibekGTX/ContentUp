package usecase

import (
	"context"
	"fmt"
	"time"

	"contentup-backend/internal/domain"
	"contentup-backend/internal/repository/redis"
	"github.com/google/uuid"
)

type submissionUsecase struct {
	submissionRepo domain.SubmissionRepository
	campaignRepo   domain.CampaignRepository
	userRepo       domain.UserRepository
	cacheRepo      redis.CacheRepository
	txManager      domain.TxManager
}

func NewSubmissionUsecase(
	submissionRepo domain.SubmissionRepository,
	campaignRepo domain.CampaignRepository,
	userRepo domain.UserRepository,
	cacheRepo redis.CacheRepository,
	txManager domain.TxManager,
) domain.SubmissionUsecase {
	return &submissionUsecase{
		submissionRepo: submissionRepo,
		campaignRepo:   campaignRepo,
		userRepo:       userRepo,
		cacheRepo:      cacheRepo,
		txManager:      txManager,
	}
}

func (u *submissionUsecase) Submit(ctx context.Context, creatorID string, req *domain.SubmitRequest) (*domain.Submission, error) {
	campaign, err := u.campaignRepo.GetByID(ctx, req.CampaignID)
	if err != nil {
		return nil, fmt.Errorf("%w: campaign not found", domain.ErrNotFound)
	}

	if campaign.Status != "active" {
		return nil, fmt.Errorf("%w: campaign is not active", domain.ErrBadRequest)
	}

	// Check if creator already has a pending or approved submission for this campaign
	existingSubmissions, err := u.submissionRepo.ListByCreatorID(ctx, creatorID)
	if err == nil {
		for _, s := range existingSubmissions {
			if s.CampaignID == req.CampaignID && (s.Status == "pending" || s.Status == "approved") {
				return nil, fmt.Errorf("%w: you already have an active submission for this campaign", domain.ErrConflict)
			}
		}
	}

	submission := &domain.Submission{
		ID:           uuid.New().String(),
		CampaignID:   req.CampaignID,
		CreatorID:    creatorID,
		VideoURL:     req.VideoURL,
		Status:       "pending",
		ViewsCount:   0,
		PayoutAmount: 0.0,
		SubmittedAt:  time.Now(),
	}

	if err := u.submissionRepo.Create(ctx, submission); err != nil {
		return nil, err
	}

	return submission, nil
}

func (u *submissionUsecase) ListCreatorSubmissions(ctx context.Context, creatorID string) ([]*domain.Submission, error) {
	return u.submissionRepo.ListByCreatorID(ctx, creatorID)
}

func (u *submissionUsecase) ListCampaignSubmissions(ctx context.Context, brandID string, campaignID string) ([]*domain.Submission, error) {
	campaign, err := u.campaignRepo.GetByID(ctx, campaignID)
	if err != nil {
		return nil, fmt.Errorf("%w: campaign not found", domain.ErrNotFound)
	}
	if campaign.BrandID != brandID {
		return nil, fmt.Errorf("%w: unauthorized to view submissions for this campaign", domain.ErrForbidden)
	}

	return u.submissionRepo.ListByCampaignID(ctx, campaignID)
}

func (u *submissionUsecase) ReviewSubmission(ctx context.Context, brandID string, submissionID string, req *domain.UpdateSubmissionStatusRequest) (*domain.Submission, error) {
	var sub *domain.Submission
	var err error

	txErr := u.txManager.RunInTx(ctx, func(txCtx context.Context) error {
		sub, err = u.submissionRepo.GetByID(txCtx, submissionID)
		if err != nil {
			return fmt.Errorf("%w: submission not found", domain.ErrNotFound)
		}

		if sub.Status != "pending" {
			return fmt.Errorf("%w: submission has already been reviewed", domain.ErrConflict)
		}

		campaign, err := u.campaignRepo.GetByID(txCtx, sub.CampaignID)
		if err != nil {
			return fmt.Errorf("%w: campaign not found", domain.ErrNotFound)
		}

		if campaign.BrandID != brandID {
			return fmt.Errorf("%w: unauthorized to review this submission", domain.ErrForbidden)
		}

		now := time.Now()
		sub.Status = req.Status
		sub.ReviewedAt = &now

		if req.Status == "approved" {
			sub.ViewsCount = req.ViewsCount
			sub.PayoutAmount = req.PayoutAmount

			creator, err := u.userRepo.GetByID(txCtx, sub.CreatorID)
			if err != nil {
				return fmt.Errorf("%w: creator user not found", domain.ErrNotFound)
			}
			creator.Balance += req.PayoutAmount
			creator.UpdatedAt = now
			if err := u.userRepo.Update(txCtx, creator); err != nil {
				return err
			}

			campaign.BudgetCurrent += req.PayoutAmount
			if campaign.BudgetCurrent >= campaign.BudgetLimit {
				campaign.Status = "completed"
			}
			campaign.UpdatedAt = now
			if err := u.campaignRepo.Update(txCtx, campaign); err != nil {
				return err
			}
		}

		if err := u.submissionRepo.Update(txCtx, sub); err != nil {
			return err
		}

		return nil
	})

	if txErr != nil {
		return nil, txErr
	}

	if u.cacheRepo != nil && sub != nil {
		_ = u.cacheRepo.Delete(ctx, fmt.Sprintf("campaign:detail:%s", sub.CampaignID))
		_ = u.cacheRepo.DeletePattern(ctx, "campaign:list:*")
	}

	return sub, nil
}
