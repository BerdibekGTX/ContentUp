package domain

import (
	"context"
	"time"
)

type Submission struct {
	ID            string     `json:"id"`
	CampaignID    string     `json:"campaign_id"`
	CampaignTitle string     `json:"campaign_title,omitempty"` // populated from Campaign relation
	CreatorID     string     `json:"creator_id"`
	CreatorName   string     `json:"creator_name,omitempty"` // populated from User relation
	VideoURL      string     `json:"video_url"`
	Status        string     `json:"status"` // "pending", "approved", "rejected"
	ViewsCount    int        `json:"views_count"`
	PayoutAmount  float64    `json:"payout_amount"`
	SubmittedAt   time.Time  `json:"submitted_at"`
	ReviewedAt    *time.Time `json:"reviewed_at,omitempty"`
}

type SubmitRequest struct {
	CampaignID string `json:"campaign_id" binding:"required"`
	VideoURL   string `json:"video_url" binding:"required,url"`
}

type UpdateSubmissionStatusRequest struct {
	Status       string  `json:"status" binding:"required,oneof=approved rejected"`
	ViewsCount   int     `json:"views_count"`
	PayoutAmount float64 `json:"payout_amount"`
}

type SubmissionRepository interface {
	Create(ctx context.Context, submission *Submission) error
	GetByID(ctx context.Context, id string) (*Submission, error)
	ListByCreatorID(ctx context.Context, creatorID string) ([]*Submission, error)
	ListByCampaignID(ctx context.Context, campaignID string) ([]*Submission, error)
	Update(ctx context.Context, submission *Submission) error
}

type SubmissionUsecase interface {
	Submit(ctx context.Context, creatorID string, req *SubmitRequest) (*Submission, error)
	ListCreatorSubmissions(ctx context.Context, creatorID string) ([]*Submission, error)
	ListCampaignSubmissions(ctx context.Context, brandID string, campaignID string) ([]*Submission, error)
	ReviewSubmission(ctx context.Context, brandID string, submissionID string, req *UpdateSubmissionStatusRequest) (*Submission, error)
}
