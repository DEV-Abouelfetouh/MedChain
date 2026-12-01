package models

import "time"

// Patient stores both Form_1 (demographic registration) and Form_2 (medical onboarding).
type Patient struct {
	ID         uint      `gorm:"primaryKey"`
	Name       string    `gorm:"size:120;not null"`
	NationalID string    `gorm:"column:national_id;size:50;uniqueIndex;not null"`
	BirthDate  time.Time `gorm:"type:date;not null"`
	Phone1     string    `gorm:"column:phone_1;size:20;not null"`
	Phone2     string    `gorm:"column:phone_2;size:20"`

	// Form_2 onboarding fields
	BloodType           string `gorm:"size:5"`
	Allergies           string `gorm:"type:text"`
	ChronicConditions   string `gorm:"type:text"`
	OnboardingCompleted bool   `gorm:"not null;default:false"`

	CreatedByID     uint  `gorm:"index;not null"`
	CreatedBy       *User `gorm:"foreignKey:CreatedByID"`
	CurrentDoctorID *uint `gorm:"index"`
	CurrentDoctor   *User `gorm:"foreignKey:CurrentDoctorID"`

	CreatedAt time.Time
	UpdatedAt time.Time
}

// PatientDoctor links patients to assigned doctors (many-to-many join with metadata).
type PatientDoctor struct {
	ID           uint      `gorm:"primaryKey"`
	PatientID    uint      `gorm:"not null;uniqueIndex:idx_patient_doctor"`
	DoctorID     uint      `gorm:"not null;uniqueIndex:idx_patient_doctor;index"`
	AssignedByID uint      `gorm:"not null"`
	Patient      *Patient  `gorm:"foreignKey:PatientID;constraint:OnDelete:CASCADE"`
	Doctor       *User     `gorm:"foreignKey:DoctorID;constraint:OnDelete:CASCADE"`
	AssignedBy   *User     `gorm:"foreignKey:AssignedByID"`
	CreatedAt    time.Time
}
