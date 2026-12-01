package dto

import (
	"time"

	"medchain/internal/models"
)

// CreateAccessRequestDTO is the optional payload for POST /api/v1/doctor/patients/:id/request-access.
type CreateAccessRequestDTO struct {
	Reason string `json:"reason" binding:"max=1000"`
}

// DecideAccessRequestDTO is the payload for PATCH /api/v1/admin/requests/:id.
type DecideAccessRequestDTO struct {
	Approve string `json:"approve" binding:"required,oneof=yes no Yes No YES NO"`
}

// AccessRequestResponse exposes an open/decided patient access request.
type AccessRequestResponse struct {
	ID          uint       `json:"id"`
	PatientID   uint       `json:"patient_id"`
	PatientName string     `json:"patient_name,omitempty"`
	DoctorID    uint       `json:"doctor_id"`
	DoctorName  string     `json:"doctor_name,omitempty"`
	Reason      string     `json:"reason"`
	Status      string     `json:"status"`
	DecidedByID *uint      `json:"decided_by_id"`
	DecidedAt   *time.Time `json:"decided_at"`
	CreatedAt   time.Time  `json:"created_at"`
	UpdatedAt   time.Time  `json:"updated_at"`
}

// ToAccessRequestResponse converts models.AccessRequest to AccessRequestResponse.
func ToAccessRequestResponse(r *models.AccessRequest) AccessRequestResponse {
	if r == nil {
		return AccessRequestResponse{}
	}
	resp := AccessRequestResponse{
		ID:          r.ID,
		PatientID:   r.PatientID,
		DoctorID:    r.DoctorID,
		Reason:      r.Reason,
		Status:      r.Status,
		DecidedByID: r.DecidedByID,
		DecidedAt:   r.DecidedAt,
		CreatedAt:   r.CreatedAt,
		UpdatedAt:   r.UpdatedAt,
	}
	if r.Patient != nil {
		resp.PatientName = r.Patient.Name
	}
	if r.Doctor != nil {
		resp.DoctorName = r.Doctor.Name
	}
	return resp
}
