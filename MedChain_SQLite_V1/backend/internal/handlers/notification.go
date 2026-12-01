package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"medchain/internal/models"
)

type NotificationHandler struct{ db *gorm.DB }

func NewNotificationHandler(db *gorm.DB) *NotificationHandler {
	return &NotificationHandler{db: db}
}

func CreateNotification(db *gorm.DB, userID uint, ntype, title, message string, relatedID *uint) {
	n := models.Notification{
		UserID:    userID,
		Type:      ntype,
		Title:     title,
		Message:   message,
		RelatedID: relatedID,
	}
	db.Create(&n)
}

func (h *NotificationHandler) List(c *gin.Context) {
	userID := c.GetUint("userID")
	var items []models.Notification
	h.db.Where("user_id = ?", userID).Order("created_at desc").Limit(30).Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *NotificationHandler) UnreadCount(c *gin.Context) {
	userID := c.GetUint("userID")
	var count int64
	h.db.Model(&models.Notification{}).Where("user_id = ? AND read = ?", userID, false).Count(&count)
	c.JSON(http.StatusOK, gin.H{"count": count})
}

func (h *NotificationHandler) MarkRead(c *gin.Context) {
	userID := c.GetUint("userID")
	id := c.Param("id")
	h.db.Model(&models.Notification{}).
		Where("id = ? AND user_id = ?", id, userID).
		Update("read", true)
	c.JSON(http.StatusOK, gin.H{"message": "marked"})
}

func (h *NotificationHandler) MarkAllRead(c *gin.Context) {
	userID := c.GetUint("userID")
	h.db.Model(&models.Notification{}).
		Where("user_id = ? AND read = ?", userID, false).
		Update("read", true)
	c.JSON(http.StatusOK, gin.H{"message": "all marked"})
}
