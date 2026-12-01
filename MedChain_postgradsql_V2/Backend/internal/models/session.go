package models

import "time"

// Session represents a clinical visit/consultation between a Doctor and a Patient.
type Session struct {
	ID                      uint       `gorm:"primaryKey"`
	SessionType             string     `gorm:"size:100;not null"`
	Status                  string     `gorm:"size:10;not null"` // low | md | hi
	Notes                   string     `gorm:"type:text"`
	Medicine                string     `gorm:"type:text"`
	Date                    time.Time  `gorm:"type:date;not null"`
	EstimatedTimeToMedicine string     `gorm:"size:100"`
	NextSession             *time.Time `gorm:"type:date"`
	PatientID               uint       `gorm:"index;not null"`
	Patient                 *Patient   `gorm:"foreignKey:PatientID;constraint:OnDelete:CASCADE"`
	DoctorID                uint       `gorm:"index;not null"`
	Doctor                  *User      `gorm:"foreignKey:DoctorID"`
	CreatedAt               time.Time
	UpdatedAt               time.Time
}
