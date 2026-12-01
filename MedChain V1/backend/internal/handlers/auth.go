package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"medchain/internal/config"
	"medchain/internal/models"
	"medchain/internal/utils"
)

type AuthHandler struct {
	db  *gorm.DB
	cfg *config.Config
}

func NewAuthHandler(db *gorm.DB, cfg *config.Config) *AuthHandler {
	return &AuthHandler{db: db, cfg: cfg}
}

type LoginRequest struct {
	NationalID string `json:"national_id" binding:"required,len=14"`
	Password   string `json:"password" binding:"required,min=4"`
}

type LoginResponse struct {
	Token string      `json:"token"`
	User  interface{} `json:"user"`
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "national_id (14 digits) and password are required"})
		return
	}
	nid := req.NationalID

	var admin models.Admin
	if err := h.db.Where("national_id = ?", nid).First(&admin).Error; err == nil {
		if bcrypt.CompareHashAndPassword([]byte(admin.PasswordHash), []byte(req.Password)) == nil {
			h.respond(c, admin.ID, models.RoleAdmin, admin.Name, admin)
			return
		}
	}

	var doctor models.Doctor
	if err := h.db.Where("national_id = ?", nid).First(&doctor).Error; err == nil {
		if bcrypt.CompareHashAndPassword([]byte(doctor.PasswordHash), []byte(req.Password)) == nil {
			if doctor.Status != models.StatusActive {
				c.JSON(http.StatusForbidden, gin.H{"error": "your account is inactive, contact an administrator"})
				return
			}
			h.respond(c, doctor.ID, models.RoleDoctor, doctor.Name, doctor)
			return
		}
	}

	var recep models.Receptionist
	if err := h.db.Where("national_id = ?", nid).First(&recep).Error; err == nil {
		if bcrypt.CompareHashAndPassword([]byte(recep.PasswordHash), []byte(req.Password)) == nil {
			if recep.Status != models.StatusActive {
				c.JSON(http.StatusForbidden, gin.H{"error": "your account is inactive, contact an administrator"})
				return
			}
			h.respond(c, recep.ID, models.RoleReceptionist, recep.Name, recep)
			return
		}
	}

	c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid national id or password"})
}

func (h *AuthHandler) respond(c *gin.Context, uid uint, role, name string, user interface{}) {
	token, err := utils.GenerateToken(h.cfg.JWTSecret, uid, role, name)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to issue token"})
		return
	}
	c.JSON(http.StatusOK, LoginResponse{Token: token, User: user})
}
