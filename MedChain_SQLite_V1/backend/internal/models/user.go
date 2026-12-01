package models

import "time"

const (
	RoleAdmin        = "admin"
	RoleDoctor       = "doctor"
	RoleReceptionist = "receptionist"
	StatusActive     = "active"
	StatusInactive   = "inactive"
)

type Admin struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Name         string    `gorm:"size:120;not null" json:"name"`
	NationalID   string    `gorm:"size:14;uniqueIndex;not null" json:"national_id"`
	PasswordHash string    `gorm:"size:120;not null" json:"-"`
	Email        string    `gorm:"size:160" json:"email"`
	Phone        string    `gorm:"size:32" json:"phone"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

type Doctor struct {
	ID             uint      `gorm:"primaryKey" json:"id"`
	Name           string    `gorm:"size:120;not null" json:"name"`
	NationalID     string    `gorm:"size:14;uniqueIndex;not null" json:"national_id"`
	PasswordHash   string    `gorm:"size:120;not null" json:"-"`
	Email          string    `gorm:"size:160" json:"email"`
	Phone          string    `gorm:"size:32" json:"phone"`
	Status         string    `gorm:"size:16;default:active" json:"status"`
	Specialization string    `gorm:"size:120" json:"specialization"`
	Room           string    `gorm:"size:32" json:"room"`
	CreatedAt      time.Time `json:"created_at"`
	UpdatedAt      time.Time `json:"updated_at"`
}

type Receptionist struct {
	ID           uint      `gorm:"primaryKey" json:"id"`
	Name         string    `gorm:"size:120;not null" json:"name"`
	NationalID   string    `gorm:"size:14;uniqueIndex;not null" json:"national_id"`
	PasswordHash string    `gorm:"size:120;not null" json:"-"`
	Email        string    `gorm:"size:160" json:"email"`
	Phone        string    `gorm:"size:32" json:"phone"`
	Status       string    `gorm:"size:16;default:active" json:"status"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}
