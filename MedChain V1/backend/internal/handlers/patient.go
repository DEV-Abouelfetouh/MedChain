package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"medchain/internal/models"
	"medchain/internal/utils"
)

type PatientHandler struct{ db *gorm.DB }

func NewPatientHandler(db *gorm.DB) *PatientHandler { return &PatientHandler{db: db} }

type BasicPayload struct {
	ID                       uint   `json:"id"`
	Name                     string `json:"name"`
	NationalID               string `json:"national_id"`
	BirthDate                string `json:"birth_date"`
	Age                      int    `json:"age"`
	Gender                   string `json:"gender"`
	Phone                    string `json:"phone"`
	EmergencyContactName     string `json:"emergency_contact_name"`
	EmergencyContactPhone    string `json:"emergency_contact_phone"`
	EmergencyContactRelation string `json:"emergency_contact_relation"`
	CreatedAt                string `json:"created_at"`
}

type FullPayload struct {
	BasicPayload
	BloodType       string   `json:"blood_type"`
	Allergies       []string `json:"allergies"`
	ChronicDiseases []string `json:"chronic_diseases"`
	Notes           string   `json:"notes"`
	CreatedBy       string   `json:"created_by"`
	UpdatedAt       string   `json:"updated_at"`
}

type PatientInput struct {
	Name                     string   `json:"name" binding:"required"`
	NationalID               string   `json:"national_id" binding:"required"`
	Phone                    string   `json:"phone"`
	BloodType                string   `json:"blood_type"`
	Allergies                []string `json:"allergies"`
	ChronicDiseases          []string `json:"chronic_diseases"`
	Notes                    string   `json:"notes"`
	EmergencyContactName     string   `json:"emergency_contact_name"`
	EmergencyContactPhone    string   `json:"emergency_contact_phone"`
	EmergencyContactRelation string   `json:"emergency_contact_relation"`
}

var validBloodTypes = map[string]bool{
	"A+": true, "A-": true, "B+": true, "B-": true,
	"AB+": true, "AB-": true, "O+": true, "O-": true, "Unknown": true,
}

func (h *PatientHandler) List(c *gin.Context) {
	role := c.GetString("userRole")
	if role == models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "doctors must use /api/doctor/my-sessions to view their patients"})
		return
	}
	q := strings.TrimSpace(c.Query("q"))

	var patients []models.Patient
	tx := h.db.Order("created_at desc")
	if q != "" {
		like := "%" + q + "%"
		tx = tx.Where("name LIKE ? OR national_id LIKE ? OR phone LIKE ?", like, like, like)
	}
	if err := tx.Find(&patients).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to load patients"})
		return
	}

	if role == models.RoleReceptionist {
		out := make([]BasicPayload, 0, len(patients))
		for _, p := range patients {
			out = append(out, toBasic(p))
		}
		c.JSON(http.StatusOK, out)
		return
	}

	out := make([]FullPayload, 0, len(patients))
	for _, p := range patients {
		out = append(out, toFull(p))
	}
	c.JSON(http.StatusOK, out)
}

func (h *PatientHandler) Get(c *gin.Context) {
	role := c.GetString("userRole")
	id := c.Param("id")
	var p models.Patient
	if err := h.db.First(&p, id).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "patient not found"})
		return
	}
	if role == models.RoleReceptionist {
		c.JSON(http.StatusOK, toBasic(p))
		return
	}
	c.JSON(http.StatusOK, toFull(p))
}

func (h *PatientHandler) Create(c *gin.Context) {
	role := c.GetString("userRole")
	if role == models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "doctors cannot register patients"})
		return
	}

	var in PatientInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name and national_id are required"})
		return
	}

	birthDate, age, gender, err := utils.ParseNationalID(in.NationalID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"})
		return
	}

	p := models.Patient{
		Name:                     strings.TrimSpace(in.Name),
		NationalID:               in.NationalID,
		BirthDate:                birthDate,
		Age:                      age,
		Gender:                   gender,
		Phone:                    in.Phone,
		EmergencyContactName:     in.EmergencyContactName,
		EmergencyContactPhone:    in.EmergencyContactPhone,
		EmergencyContactRelation: in.EmergencyContactRelation,
		BloodType:                "Unknown",
		CreatedBy:                role,
	}

	if role == models.RoleAdmin {
		if in.BloodType != "" {
			if !validBloodTypes[in.BloodType] {
				c.JSON(http.StatusBadRequest, gin.H{"error": "invalid blood type"})
				return
			}
			p.BloodType = in.BloodType
		}
		p.Allergies = marshalList(in.Allergies)
		p.ChronicDiseases = marshalList(in.ChronicDiseases)
		p.Notes = in.Notes
	}

	if err := h.db.Create(&p).Error; err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "unique") {
			c.JSON(http.StatusConflict, gin.H{"error": "a patient with this national id already exists"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create patient"})
		return
	}

	if role == models.RoleReceptionist {
		c.JSON(http.StatusCreated, toBasic(p))
		return
	}
	c.JSON(http.StatusCreated, toFull(p))
}

func (h *PatientHandler) Update(c *gin.Context) {
	role := c.GetString("userRole")
	if role == models.RoleReceptionist {
		c.JSON(http.StatusForbidden, gin.H{"error": "receptionists cannot edit patient records"})
		return
	}

	var p models.Patient
	if err := h.db.First(&p, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "patient not found"})
		return
	}

	var in PatientInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	if role == models.RoleAdmin {
		if strings.TrimSpace(in.Name) != "" {
			p.Name = strings.TrimSpace(in.Name)
		}
		if in.NationalID != "" && in.NationalID != p.NationalID {
			bd, ag, gn, err := utils.ParseNationalID(in.NationalID)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "invalid Egyptian national id"})
				return
			}
			p.NationalID, p.BirthDate, p.Age, p.Gender = in.NationalID, bd, ag, gn
		}
		p.Phone = in.Phone
		p.EmergencyContactName = in.EmergencyContactName
		p.EmergencyContactPhone = in.EmergencyContactPhone
		p.EmergencyContactRelation = in.EmergencyContactRelation
	}

	if in.BloodType != "" {
		if !validBloodTypes[in.BloodType] {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid blood type"})
			return
		}
		p.BloodType = in.BloodType
	}
	p.Allergies = marshalList(in.Allergies)
	p.ChronicDiseases = marshalList(in.ChronicDiseases)
	p.Notes = in.Notes

	if err := h.db.Save(&p).Error; err != nil {
		if strings.Contains(strings.ToLower(err.Error()), "unique") {
			c.JSON(http.StatusConflict, gin.H{"error": "national id already in use"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update patient"})
		return
	}

	c.JSON(http.StatusOK, toFull(p))
}

func (h *PatientHandler) Delete(c *gin.Context) {
	if err := h.db.Delete(&models.Patient{}, c.Param("id")).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete patient"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "deleted"})
}

func toBasic(p models.Patient) BasicPayload {
	return BasicPayload{
		ID: p.ID, Name: p.Name, NationalID: p.NationalID,
		BirthDate: p.BirthDate, Age: p.Age, Gender: p.Gender, Phone: p.Phone,
		EmergencyContactName:     p.EmergencyContactName,
		EmergencyContactPhone:    p.EmergencyContactPhone,
		EmergencyContactRelation: p.EmergencyContactRelation,
		CreatedAt:                p.CreatedAt.Format("2006-01-02"),
	}
}

func toFull(p models.Patient) FullPayload {
	return FullPayload{
		BasicPayload:    toBasic(p),
		BloodType:       p.BloodType,
		Allergies:       unmarshalList(p.Allergies),
		ChronicDiseases: unmarshalList(p.ChronicDiseases),
		Notes:           p.Notes,
		CreatedBy:       p.CreatedBy,
		UpdatedAt:       p.UpdatedAt.Format("2006-01-02"),
	}
}

func marshalList(list []string) string {
	if len(list) == 0 {
		return "[]"
	}
	b, _ := json.Marshal(list)
	return string(b)
}

func unmarshalList(s string) []string {
	if s == "" {
		return []string{}
	}
	var out []string
	if err := json.Unmarshal([]byte(s), &out); err != nil {
		return []string{}
	}
	return out
}
