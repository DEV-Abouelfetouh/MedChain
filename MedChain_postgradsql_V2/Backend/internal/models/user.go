package models

import "time"

// User represents all clinic staff (admin_doctor, doctor, receptionist)
// stored in a single `users` table differentiated by Role.
type User struct {
	ID           uint      `gorm:"primaryKey"`
	Name         string    `gorm:"size:120;not null"`
	Email        string    `gorm:"size:190;uniqueIndex;not null"`
	PasswordHash string    `gorm:"size:100;not null" json:"-"`
	Role         string    `gorm:"size:30;index;not null"`
	Specialty    string    `gorm:"size:120"`
	IsActive     bool      `gorm:"not null;default:true"`
	CreatedAt    time.Time
	UpdatedAt    time.Time
}
