package handler

import (
	"net/http"

	"contentup-backend/internal/domain"
	"github.com/gin-gonic/gin"
)

type CampaignHandler struct {
	campaignUsecase domain.CampaignUsecase
}

func NewCampaignHandler(campaignUsecase domain.CampaignUsecase) *CampaignHandler {
	return &CampaignHandler{campaignUsecase: campaignUsecase}
}

func (h *CampaignHandler) Create(c *gin.Context) {
	brandID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req domain.CreateCampaignRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	campaign, err := h.campaignUsecase.CreateCampaign(c.Request.Context(), brandID.(string), &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, campaign)
}

func (h *CampaignHandler) GetByID(c *gin.Context) {
	id := c.Param("id")

	campaign, err := h.campaignUsecase.GetCampaignByID(c.Request.Context(), id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, campaign)
}

func (h *CampaignHandler) List(c *gin.Context) {
	filters := &domain.CampaignFilters{
		Platform: c.Query("platform"),
		Category: c.Query("category"),
		Status:   c.Query("status"),
		Query:    c.Query("query"),
	}

	campaigns, err := h.campaignUsecase.ListCampaigns(c.Request.Context(), filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, campaigns)
}
