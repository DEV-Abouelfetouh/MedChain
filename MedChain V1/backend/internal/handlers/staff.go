package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"medchain/internal/models"
	"medchain/internal/utils"
)

type StaffHandler struct{ db *gorm.DB }

func NewStaffHandler(db *gorm.DB) *StaffHandler { return &StaffHandler{db: db} }

type StaffInput struct {
	Name           string `json:"name" binding:"required"`
	NationalID     string `json:"national_id" binding:"required"`
	Password       string `json:"password"`
	Email          string `json:"email"`
	Phone          string `json:"phone"`
	Status         string `json:"status"`
	Specialization string `json:"specialization"`
	Room           string `json:"room"`
}

func parseAndValidateNID(nid string) error {
	if _, _, _, err := utils.ParseNationalID(nid); err != nil {
		return err
	}
	return nil
}

func (h *StaffHandler) ListDoctors(c *gin.Context) {
	var items []models.Doctor
	h.db.Order("name asc").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *StaffHandler) CreateDoctor(c *gin.Context) {
	var in StaffInput
	if err := c.ShouldBindJSON(&in); err != nil || in.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name, national_id and password are required"})
		return
	}
	if err := parseAndValidateNID(in.NationalID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"})
		return
	}
	status := in.Status
	if status != models.StatusInactive {
		status = models.StatusActive
	}
	hash, _ := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	d := models.Doctor{
		Name: strings.TrimSpace(in.Name), NationalID: in.NationalID, PasswordHash: string(hash),
		Email: in.Email, Phone: in.Phone, Status: status,
		Specialization: in.Specialization, Room: in.Room,
	}
	if err := h.db.Create(&d).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "could not create doctor (duplicate national id?)"}); return
	}
	c.JSON(http.StatusCreated, d)
}

func (h *StaffHandler) UpdateDoctor(c *gin.Context) {
	var d models.Doctor
	if err := h.db.First(&d, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "doctor not found"}); return
	}
	var in StaffInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"}); return
	}
	if in.NationalID != "" && in.NationalID != d.NationalID {
		if err := parseAndValidateNID(in.NationalID); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"}); return
		}
		d.NationalID = in.NationalID
	}
	if strings.TrimSpace(in.Name) != "" {
		d.Name = strings.TrimSpace(in.Name)
	}
	if in.Email != "" {
		d.Email = in.Email
	}
	if in.Phone != "" {
		d.Phone = in.Phone
	}
	if in.Specialization != "" {
		d.Specialization = in.Specialization
	}
	if in.Room != "" {
		d.Room = in.Room
	}
	if in.Status == models.StatusActive || in.Status == models.StatusInactive {
		d.Status = in.Status
	}
	if in.Password != "" {
		hash, _ := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
		d.PasswordHash = string(hash)
	}
	if err := h.db.Save(&d).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"}); return
	}
	c.JSON(http.StatusOK, d)
}

func (h *StaffHandler) DeleteDoctor(c *gin.Context) {
	if err := h.db.Delete(&models.Doctor{}, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "delete failed"}); return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *StaffHandler) ListReceptionists(c *gin.Context) {
	var items []models.Receptionist
	h.db.Order("name asc").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *StaffHandler) CreateReceptionist(c *gin.Context) {
	var in StaffInput
	if err := c.ShouldBindJSON(&in); err != nil || in.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name, national_id and password are required"}); return
	}
	if err := parseAndValidateNID(in.NationalID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"}); return
	}
	status := in.Status
	if status != models.StatusInactive {
		status = models.StatusActive
	}
	hash, _ := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	r := models.Receptionist{
		Name: strings.TrimSpace(in.Name), NationalID: in.NationalID, PasswordHash: string(hash),
		Email: in.Email, Phone: in.Phone, Status: status,
	}
	if err := h.db.Create(&r).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "could not create receptionist (duplicate national id?)"}); return
	}
	c.JSON(http.StatusCreated, r)
}

func (h *StaffHandler) UpdateReceptionist(c *gin.Context) {
	var r models.Receptionist
	if err := h.db.First(&r, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "receptionist not found"}); return
	}
	var in StaffInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"}); return
	}
	if in.NationalID != "" && in.NationalID != r.NationalID {
		if err := parseAndValidateNID(in.NationalID); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"}); return
		}
		r.NationalID = in.NationalID
	}
	if strings.TrimSpace(in.Name) != "" {
		r.Name = strings.TrimSpace(in.Name)
	}
	if in.Email != "" {
		r.Email = in.Email
	}
	if in.Phone != "" {
		r.Phone = in.Phone
	}
	if in.Status == models.StatusActive || in.Status == models.StatusInactive {
		r.Status = in.Status
	}
	if in.Password != "" {
		hash, _ := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
		r.PasswordHash = string(hash)
	}
	if err := h.db.Save(&r).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"}); return
	}
	c.JSON(http.StatusOK, r)
}

func (h *StaffHandler) DeleteReceptionist(c *gin.Context) {
	if err := h.db.Delete(&models.Receptionist{}, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "delete failed"}); return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func (h *StaffHandler) ListAdmins(c *gin.Context) {
	var items []models.Admin
	h.db.Order("name asc").Find(&items)
	c.JSON(http.StatusOK, items)
}

func (h *StaffHandler) CreateAdmin(c *gin.Context) {
	var in StaffInput
	if err := c.ShouldBindJSON(&in); err != nil || in.Password == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name, national_id and password are required"}); return
	}
	if err := parseAndValidateNID(in.NationalID); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"}); return
	}
	hash, _ := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
	a := models.Admin{
		Name: strings.TrimSpace(in.Name), NationalID: in.NationalID, PasswordHash: string(hash),
		Email: in.Email, Phone: in.Phone,
	}
	if err := h.db.Create(&a).Error; err != nil {
		c.JSON(http.StatusConflict, gin.H{"error": "could not create admin (duplicate national id?)"}); return
	}
	c.JSON(http.StatusCreated, a)
}

func (h *StaffHandler) UpdateAdmin(c *gin.Context) {
	var a models.Admin
	if err := h.db.First(&a, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "admin not found"}); return
	}
	var in StaffInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"}); return
	}
	if in.NationalID != "" && in.NationalID != a.NationalID {
		if err := parseAndValidateNID(in.NationalID); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"}); return
		}
		a.NationalID = in.NationalID
	}
	if strings.TrimSpace(in.Name) != "" {
		a.Name = strings.TrimSpace(in.Name)
	}
	if in.Email != "" {
		a.Email = in.Email
	}
	if in.Phone != "" {
		a.Phone = in.Phone
	}
	if in.Password != "" {
		hash, _ := bcrypt.GenerateFromPassword([]byte(in.Password), bcrypt.DefaultCost)
		a.PasswordHash = string(hash)
	}
	if err := h.db.Save(&a).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "update failed"}); return
	}
	c.JSON(http.StatusOK, a)
}

func (h *StaffHandler) DeleteAdmin(c *gin.Context) {
	currentID := c.GetUint("userID")
	targetID := c.Param("id")
	if targetID == "0" || (currentID != 0 && targetID == strconv.Itoa(int(currentID))) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "you cannot delete your own admin account"})
		return
	}
	if err := h.db.Delete(&models.Admin{}, targetID).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "delete failed"}); return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

// ListActiveDoctors returns only active doctors for booking dropdowns.
// Accessible to all authenticated users.
func (h *StaffHandler) ListActiveDoctors(c *gin.Context) {
	var items []models.Doctor
	h.db.Where("status = ?", models.StatusActive).Order("name asc").Find(&items)
	c.JSON(http.StatusOK, items)
}
