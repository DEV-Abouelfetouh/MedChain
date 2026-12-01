package models

import "time"

const (
	RequestStatusPending  = "pending"
	RequestStatusApproved = "approved"
	RequestStatusRejected = "rejected"
)

type LogAccessRequest struct {
	ID                uint       `gorm:"primaryKey" json:"id"`
	PatientID         uint       `gorm:"index;not null" json:"patient_id"`
	DoctorID          uint       `gorm:"index;not null" json:"doctor_id"`
	Reason            string     `gorm:"type:text;not null" json:"reason"`
	Status            string     `gorm:"size:16;default:pending" json:"status"`
	ReviewedByAdminID *uint      `gorm:"index" json:"reviewed_by_admin_id"`
	CreatedAt         time.Time  `json:"created_at"`
	ReviewedAt        *time.Time `json:"reviewed_at"`
}
