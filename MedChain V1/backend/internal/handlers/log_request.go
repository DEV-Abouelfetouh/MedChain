package handlers

import (
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"medchain/internal/models"
)

type LogRequestHandler struct{ db *gorm.DB }

func NewLogRequestHandler(db *gorm.DB) *LogRequestHandler {
	return &LogRequestHandler{db: db}
}

type LogRequestInput struct {
	PatientID uint   `json:"patient_id" binding:"required"`
	Reason    string `json:"reason" binding:"required"`
}

func (h *LogRequestHandler) Create(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "only doctors can request log access"})
		return
	}

	doctorID := c.GetUint("userID")
	var in LogRequestInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "patient_id and reason are required"})
		return
	}

	if strings.TrimSpace(in.Reason) == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "reason cannot be empty"})
		return
	}

	var existing models.LogAccessRequest
	if h.db.Where("patient_id = ? AND doctor_id = ? AND status = ?",
		in.PatientID, doctorID, models.RequestStatusPending).First(&existing).Error == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "you already have a pending request for this patient"})
		return
	}

	req := models.LogAccessRequest{
		PatientID: in.PatientID,
		DoctorID:  doctorID,
		Reason:    in.Reason,
		Status:    models.RequestStatusPending,
	}

	if err := h.db.Create(&req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create request"})
		return
	}
	c.JSON(http.StatusCreated, req)
}

func (h *LogRequestHandler) List(c *gin.Context) {
	role := c.GetString("userRole")
	var requests []models.LogAccessRequest

	if role == models.RoleAdmin {
		h.db.Order("created_at desc").Find(&requests)
	} else if role == models.RoleDoctor {
		doctorID := c.GetUint("userID")
		h.db.Where("doctor_id = ?", doctorID).Order("created_at desc").Find(&requests)
	} else {
		c.JSON(http.StatusForbidden, gin.H{"error": "insufficient permissions"})
		return
	}
	c.JSON(http.StatusOK, requests)
}

func (h *LogRequestHandler) Approve(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only admins can approve requests"})
		return
	}

	adminID := c.GetUint("userID")
	requestID := c.Param("requestId")

	var req models.LogAccessRequest
	if err := h.db.First(&req, requestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "request not found"})
		return
	}

	if req.Status != models.RequestStatusPending {
		c.JSON(http.StatusBadRequest, gin.H{"error": "request is not pending"})
		return
	}

	now := time.Now()
	req.Status = models.RequestStatusApproved
	req.ReviewedByAdminID = &adminID
	req.ReviewedAt = &now

	if err := h.db.Save(&req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to approve request"})
		return
	}
	c.JSON(http.StatusOK, req)
}

func (h *LogRequestHandler) Reject(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only admins can reject requests"})
		return
	}

	adminID := c.GetUint("userID")
	requestID := c.Param("requestId")

	var req models.LogAccessRequest
	if err := h.db.First(&req, requestID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "request not found"})
		return
	}

	if req.Status != models.RequestStatusPending {
		c.JSON(http.StatusBadRequest, gin.H{"error": "request is not pending"})
		return
	}

	now := time.Now()
	req.Status = models.RequestStatusRejected
	req.ReviewedByAdminID = &adminID
	req.ReviewedAt = &now

	if err := h.db.Save(&req).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to reject request"})
		return
	}
	c.JSON(http.StatusOK, req)
}
