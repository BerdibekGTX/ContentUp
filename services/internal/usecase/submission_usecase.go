package usecase

import (
	"context"
	"errors"
	"time"

	"contentup-backend/internal/domain"
	"github.com/google/uuid"
)

type submissionUsecase struct {
	submissionRepo domain.SubmissionRepository
	campaignRepo   domain.CampaignRepository
	userRepo       domain.UserRepository
}

func NewSubmissionUsecase(
	submissionRepo domain.SubmissionRepository,
	campaignRepo domain.CampaignRepository,
	userRepo domain.UserRepository,
) domain.SubmissionUsecase {
	return &submissionUsecase{
		submissionRepo: submissionRepo,
		campaignRepo:   campaignRepo,
		userRepo:       userRepo,
	}
}

func (u *submissionUsecase) Submit(ctx context.Context, creatorID string, req *domain.SubmitRequest) (*domain.Submission, error) {
	campaign, err := u.campaignRepo.GetByID(ctx, req.CampaignID)
	if err != nil {
		return nil, errors.New("campaign not found")
	}

	if campaign.Status != "active" {
		return nil, errors.New("campaign is not active")
	}

	// Check if creator already has a pending or approved submission for this campaign
	existingSubmissions, err := u.submissionRepo.ListByCreatorID(ctx, creatorID)
	if err == nil {
		for _, s := range existingSubmissions {
			if s.CampaignID == req.CampaignID && (s.Status == "pending" || s.Status == "approved") {
				return nil, errors.New("you already have an active submission for this campaign")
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
		return nil, errors.New("campaign not found")
	}
	if campaign.BrandID != brandID {
		return nil, errors.New("unauthorized to view submissions for this campaign")
	}

	return u.submissionRepo.ListByCampaignID(ctx, campaignID)
}

func (u *submissionUsecase) ReviewSubmission(ctx context.Context, brandID string, submissionID string, req *domain.UpdateSubmissionStatusRequest) (*domain.Submission, error) {
	sub, err := u.submissionRepo.GetByID(ctx, submissionID)
	if err != nil {
		return nil, errors.New("submission not found")
	}

	if sub.Status != "pending" {
		return nil, errors.New("submission has already been reviewed")
	}

	campaign, err := u.campaignRepo.GetByID(ctx, sub.CampaignID)
	if err != nil {
		return nil, errors.New("campaign not found")
	}

	if campaign.BrandID != brandID {
		return nil, errors.New("unauthorized to review this submission")
	}

	now := time.Now()
	sub.Status = req.Status
	sub.ReviewedAt = &now

	if req.Status == "approved" {
		sub.ViewsCount = req.ViewsCount
		sub.PayoutAmount = req.PayoutAmount

		creator, err := u.userRepo.GetByID(ctx, sub.CreatorID)
		if err != nil {
			return nil, errors.New("creator user not found")
		}
		creator.Balance += req.PayoutAmount
		creator.UpdatedAt = now
		if err := u.userRepo.Update(ctx, creator); err != nil {
			return nil, err
		}

		campaign.BudgetCurrent += req.PayoutAmount
		if campaign.BudgetCurrent >= campaign.BudgetLimit {
			campaign.Status = "completed"
		}
		campaign.UpdatedAt = now
		if err := u.campaignRepo.Update(ctx, campaign); err != nil {
			return nil, err
		}
	}

	if err := u.submissionRepo.Update(ctx, sub); err != nil {
		return nil, err
	}

	return sub, nil
}
