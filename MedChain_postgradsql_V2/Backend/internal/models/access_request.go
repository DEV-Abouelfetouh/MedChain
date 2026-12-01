package models

import "time"

// AccessRequest represents an open request by a doctor to access/be assigned a patient.
type AccessRequest struct {
	ID          uint       `gorm:"primaryKey"`
	PatientID   uint       `gorm:"index;not null"`
	Patient     *Patient   `gorm:"foreignKey:PatientID;constraint:OnDelete:CASCADE"`
	DoctorID    uint       `gorm:"index;not null"`
	Doctor      *User      `gorm:"foreignKey:DoctorID;constraint:OnDelete:CASCADE"`
	Reason      string     `gorm:"type:text"`
	Status      string     `gorm:"size:15;index;not null"` // pending | approved | rejected
	DecidedByID *uint
	DecidedBy   *User      `gorm:"foreignKey:DecidedByID"`
	DecidedAt   *time.Time
	CreatedAt   time.Time
	UpdatedAt   time.Time
}
