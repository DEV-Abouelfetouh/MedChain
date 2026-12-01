package models

import "time"

type Patient struct {
	ID                       uint      `gorm:"primaryKey" json:"id"`
	Name                     string    `gorm:"size:120;not null" json:"name"`
	NationalID               string    `gorm:"size:14;uniqueIndex;not null" json:"national_id"`
	BirthDate                string    `gorm:"size:10" json:"birth_date"`
	Age                      int       `json:"age"`
	Gender                   string    `gorm:"size:8" json:"gender"`
	Phone                    string    `gorm:"size:32" json:"phone"`
	BloodType                string    `gorm:"size:8;default:'Unknown'" json:"blood_type"`
	Allergies                string    `gorm:"type:text" json:"allergies"`
	ChronicDiseases          string    `gorm:"type:text" json:"chronic_diseases"`
	Notes                    string    `gorm:"type:text" json:"notes"`
	EmergencyContactName     string    `gorm:"size:120" json:"emergency_contact_name"`
	EmergencyContactPhone    string    `gorm:"size:32" json:"emergency_contact_phone"`
	EmergencyContactRelation string    `gorm:"size:64" json:"emergency_contact_relation"`
	CreatedBy                string    `gorm:"size:16" json:"created_by"`
	CreatedAt                time.Time `json:"created_at"`
	UpdatedAt                time.Time `json:"updated_at"`
}
