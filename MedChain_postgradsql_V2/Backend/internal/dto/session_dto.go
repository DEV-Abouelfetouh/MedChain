package dto

import (
	"time"

	"medchain/internal/models"
	"medchain/internal/utils"
)

// CreateSessionRequest is the payload for POST /api/v1/doctor/patients/:id/sessions.
type CreateSessionRequest struct {
	SessionType             string  `json:"session_type" binding:"required,min=2,max=100"`
	Status                  string  `json:"status" binding:"required,oneof=low md hi"`
	Notes                   string  `json:"notes" binding:"max=5000"`
	Medicine                string  `json:"medicine" binding:"max=2000"`
	Date                    string  `json:"date" binding:"required,datetime=2006-01-02"`
	EstimatedTimeToMedicine string  `json:"estimated_time_to_medicine" binding:"max=100"`
	NextSession             *string `json:"next_session" binding:"omitempty,datetime=2006-01-02"`
}

// UpdateSessionNotesRequest is the payload for PATCH /api/v1/doctor/sessions/:id/notes.
type UpdateSessionNotesRequest struct {
	Notes string `json:"notes" binding:"required,min=1,max=5000"`
}

// SessionResponse exposes a clinical session DTO.
type SessionResponse struct {
	ID                      uint      `json:"id"`
	SessionType             string    `json:"session_type"`
	Status                  string    `json:"status"`
	Notes                   string    `json:"notes"`
	Medicine                string    `json:"medicine"`
	Date                    string    `json:"date"`
	EstimatedTimeToMedicine string    `json:"estimated_time_to_medicine"`
	NextSession             *string   `json:"next_session"`
	PatientID               uint      `json:"patient_id"`
	DoctorID                uint      `json:"doctor_id"`
	CreatedAt               time.Time `json:"created_at"`
	UpdatedAt               time.Time `json:"updated_at"`
}

// ToSessionResponse converts models.Session to SessionResponse.
func ToSessionResponse(s *models.Session) SessionResponse {
	if s == nil {
		return SessionResponse{}
	}
	var next *string
	if s.NextSession != nil {
		formatted := s.NextSession.Format(utils.DateLayout)
		next = &formatted
	}
	return SessionResponse{
		ID:                      s.ID,
		SessionType:             s.SessionType,
		Status:                  s.Status,
		Notes:                   s.Notes,
		Medicine:                s.Medicine,
		Date:                    s.Date.Format(utils.DateLayout),
		EstimatedTimeToMedicine: s.EstimatedTimeToMedicine,
		NextSession:             next,
		PatientID:               s.PatientID,
		DoctorID:                s.DoctorID,
		CreatedAt:               s.CreatedAt,
		UpdatedAt:               s.UpdatedAt,
	}
}
