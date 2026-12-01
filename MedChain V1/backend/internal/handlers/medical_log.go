package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"medchain/internal/models"
)

type MedicalLogHandler struct{ db *gorm.DB }

func NewMedicalLogHandler(db *gorm.DB) *MedicalLogHandler {
	return &MedicalLogHandler{db: db}
}

type MedicalLogInput struct {
	LogType     string `json:"log_type" binding:"required"`
	Title       string `json:"title" binding:"required"`
	Description string `json:"description"`
	BookingID   *uint  `json:"booking_id"`
}

func (h *MedicalLogHandler) List(c *gin.Context) {
	role := c.GetString("userRole")
	if role == models.RoleReceptionist {
		c.JSON(http.StatusForbidden, gin.H{"error": "receptionists cannot view medical logs"})
		return
	}

	patientID := c.Param("id")
	var logs []models.MedicalLog

	if role == models.RoleAdmin {
		h.db.Where("patient_id = ?", patientID).Order("created_at desc").Find(&logs)
	} else if role == models.RoleDoctor {
		doctorID := c.GetUint("userID")
		var req models.LogAccessRequest
		hasAccess := h.db.Where("patient_id = ? AND doctor_id = ? AND status = ?",
			patientID, doctorID, models.RequestStatusApproved).First(&req).Error == nil

		if hasAccess {
			h.db.Where("patient_id = ?", patientID).Order("created_at desc").Find(&logs)
		} else {
			h.db.Where("patient_id = ? AND visible_to_doctor = ?", patientID, true).Order("created_at desc").Find(&logs)
		}
	}
	c.JSON(http.StatusOK, logs)
}

func (h *MedicalLogHandler) Create(c *gin.Context) {
	role := c.GetString("userRole")
	patientID := c.Param("id")

	var in MedicalLogInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "log_type and title are required"})
		return
	}

	if !models.ValidLogTypes[in.LogType] {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid log type"})
		return
	}

	log := models.MedicalLog{
		PatientID:       parseUint(patientID),
		LogType:         in.LogType,
		Title:           in.Title,
		Description:     in.Description,
		BookingID:       in.BookingID,
		VisibleToDoctor: role == models.RoleDoctor,
	}

	if role == models.RoleDoctor {
		doctorID := c.GetUint("userID")
		log.AuthorDoctorID = &doctorID
	} else if role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only doctors and admins can create medical logs"})
		return
	}

	if err := h.db.Create(&log).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create log"})
		return
	}
	c.JSON(http.StatusCreated, log)
}

func (h *MedicalLogHandler) ToggleVisibility(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only admins can toggle visibility"})
		return
	}

	logID := c.Param("logId")
	var log models.MedicalLog
	if err := h.db.First(&log, logID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "log not found"})
		return
	}

	log.VisibleToDoctor = !log.VisibleToDoctor
	if err := h.db.Save(&log).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update log"})
		return
	}
	c.JSON(http.StatusOK, log)
}

func parseUint(s string) uint {
	var id uint
	for _, c := range s {
		if c >= '0' && c <= '9' {
			id = id*10 + uint(c-'0')
		}
	}
	return id
}
