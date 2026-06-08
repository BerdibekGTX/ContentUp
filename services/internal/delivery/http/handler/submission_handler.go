package handler

import (
	"net/http"

	"contentup-backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type SubmissionHandler struct {
	submissionUsecase domain.SubmissionUsecase
}

func NewSubmissionHandler(submissionUsecase domain.SubmissionUsecase) *SubmissionHandler {
	return &SubmissionHandler{submissionUsecase: submissionUsecase}
}

func (h *SubmissionHandler) Submit(c *gin.Context) {
	creatorID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req domain.SubmitRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	submission, err := h.submissionUsecase.Submit(c.Request.Context(), creatorID.(string), &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, submission)
}

func (h *SubmissionHandler) ListCreatorSubmissions(c *gin.Context) {
	creatorID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	submissions, err := h.submissionUsecase.ListCreatorSubmissions(c.Request.Context(), creatorID.(string))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, submissions)
}

func (h *SubmissionHandler) ListCampaignSubmissions(c *gin.Context) {
	brandID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	campaignID := c.Param("id")

	submissions, err := h.submissionUsecase.ListCampaignSubmissions(c.Request.Context(), brandID.(string), campaignID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, submissions)
}

func (h *SubmissionHandler) Review(c *gin.Context) {
	brandID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}
	submissionID := c.Param("id")

	var req domain.UpdateSubmissionStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	submission, err := h.submissionUsecase.ReviewSubmission(c.Request.Context(), brandID.(string), submissionID, &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, submission)
}
