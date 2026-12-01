package models

import "time"

const (
	BookingStatusBooked    = "booked"
	BookingStatusWaiting   = "waiting"
	BookingStatusInSession = "in_session"
	BookingStatusCompleted = "completed"
	BookingStatusCancelled = "cancelled"
)

type Booking struct {
	ID                      uint       `gorm:"primaryKey" json:"id"`
	PatientID               uint       `gorm:"index;not null" json:"patient_id"`
	DoctorID                uint       `gorm:"index;not null" json:"doctor_id"`
	Specialization          string     `gorm:"size:120" json:"specialization"`
	BookingTime             time.Time  `gorm:"not null" json:"booking_time"`
	Status                  string     `gorm:"size:16;default:booked" json:"status"`
	ArrivedAt               *time.Time `json:"arrived_at"`
	StartedAt               *time.Time `json:"started_at"`
	EndedAt                 *time.Time `json:"ended_at"`
	CreatedByReceptionistID *uint      `gorm:"index" json:"created_by_receptionist_id"`
	CreatedAt               time.Time  `json:"created_at"`
	UpdatedAt               time.Time  `json:"updated_at"`
}
