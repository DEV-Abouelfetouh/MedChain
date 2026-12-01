package models

import "time"

const (
	LogTypeReport       = "Report"
	LogTypeXRay         = "X-Ray"
	LogTypeLabResult    = "Lab Result"
	LogTypePrescription = "Prescription"
	LogTypeScan         = "Scan"
	LogTypeSurgeryNote  = "Surgery Note"
	LogTypeOther        = "Other"
)

var ValidLogTypes = map[string]bool{
	LogTypeReport: true, LogTypeXRay: true, LogTypeLabResult: true,
	LogTypePrescription: true, LogTypeScan: true, LogTypeSurgeryNote: true, LogTypeOther: true,
}

type MedicalLog struct {
	ID              uint      `gorm:"primaryKey" json:"id"`
	PatientID       uint      `gorm:"index;not null" json:"patient_id"`
	AuthorDoctorID  *uint     `gorm:"index" json:"author_doctor_id"`
	LogType         string    `gorm:"size:32;not null" json:"log_type"`
	Title           string    `gorm:"size:200;not null" json:"title"`
	Description     string    `gorm:"type:text" json:"description"`
	VisibleToDoctor bool      `gorm:"default:false" json:"visible_to_doctor"`
	BookingID       *uint     `gorm:"index" json:"booking_id"`
	CreatedAt       time.Time `json:"created_at"`
	UpdatedAt       time.Time `json:"updated_at"`
}
