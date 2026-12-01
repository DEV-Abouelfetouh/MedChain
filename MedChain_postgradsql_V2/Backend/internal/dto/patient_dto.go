package dto

import (
	"time"

	"medchain/internal/models"
	"medchain/internal/utils"
)

// CreatePatientRequest represents Form_1 (demographic registration).
type CreatePatientRequest struct {
	Name       string `json:"name" binding:"required,min=2,max=120"`
	NationalID string `json:"national_id" binding:"required,min=4,max=50"`
	BirthDate  string `json:"birth_date" binding:"required,datetime=2006-01-02"`
	Phone1     string `json:"phone_1" binding:"required,phone"`
	Phone2     string `json:"phone_2" binding:"omitempty,phone"`
}

// OnboardingRequest represents Form_2 (medical onboarding).
type OnboardingRequest struct {
	BloodType         string `json:"blood_type" binding:"required,oneof=A+ A- B+ B- AB+ AB- O+ O-"`
	Allergies         string `json:"allergies" binding:"max=2000"`
	ChronicConditions string `json:"chronic_conditions" binding:"max=2000"`
}

// AssignDoctorRequest is the payload for POST /api/v1/admin/patients/:id/assign.
type AssignDoctorRequest struct {
	DoctorID uint `json:"doctor_id" binding:"required,gt=0"`
}

// PatientBasicResponse contains ONLY Form_1 demographic fields (safe for receptionists).
type PatientBasicResponse struct {
	ID          uint      `json:"id"`
	Name        string    `json:"name"`
	NationalID  string    `json:"national_id"`
	BirthDate   string    `json:"birth_date"`
	Phone1      string    `json:"phone_1"`
	Phone2      string    `json:"phone_2,omitempty"`
	CreatedByID uint      `json:"created_by_id"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
}

// PatientMedicalResponse includes both Form_1 and Form_2 fields (for doctors and admin_doctor).
type PatientMedicalResponse struct {
	ID                  uint      `json:"id"`
	Name                string    `json:"name"`
	NationalID          string    `json:"national_id"`
	BirthDate           string    `json:"birth_date"`
	Phone1              string    `json:"phone_1"`
	Phone2              string    `json:"phone_2,omitempty"`
	BloodType           string    `json:"blood_type,omitempty"`
	Allergies           string    `json:"allergies,omitempty"`
	ChronicConditions   string    `json:"chronic_conditions,omitempty"`
	OnboardingCompleted bool      `json:"onboarding_completed"`
	CreatedByID         uint      `json:"created_by_id"`
	CurrentDoctorID     *uint     `json:"current_doctor_id"`
	CreatedAt           time.Time `json:"created_at"`
	UpdatedAt           time.Time `json:"updated_at"`
}

// ToPatientBasicResponse maps a Patient model to Form_1 basic info only.
func ToPatientBasicResponse(p *models.Patient) PatientBasicResponse {
	if p == nil {
		return PatientBasicResponse{}
	}
	return PatientBasicResponse{
		ID:          p.ID,
		Name:        p.Name,
		NationalID:  p.NationalID,
		BirthDate:   p.BirthDate.Format(utils.DateLayout),
		Phone1:      p.Phone1,
		Phone2:      p.Phone2,
		CreatedByID: p.CreatedByID,
		CreatedAt:   p.CreatedAt,
		UpdatedAt:   p.UpdatedAt,
	}
}

// ToPatientMedicalResponse maps a Patient model to full medical info.
func ToPatientMedicalResponse(p *models.Patient) PatientMedicalResponse {
	if p == nil {
		return PatientMedicalResponse{}
	}
	return PatientMedicalResponse{
		ID:                  p.ID,
		Name:                p.Name,
		NationalID:          p.NationalID,
		BirthDate:           p.BirthDate.Format(utils.DateLayout),
		Phone1:              p.Phone1,
		Phone2:              p.Phone2,
		BloodType:           p.BloodType,
		Allergies:           p.Allergies,
		ChronicConditions:   p.ChronicConditions,
		OnboardingCompleted: p.OnboardingCompleted,
		CreatedByID:         p.CreatedByID,
		CurrentDoctorID:     p.CurrentDoctorID,
		CreatedAt:           p.CreatedAt,
		UpdatedAt:           p.UpdatedAt,
	}
}
