package dto

import (
	"time"

	"medchain/internal/models"
)

// CreateDoctorRequest is the payload for POST /api/v1/admin/doctors.
type CreateDoctorRequest struct {
	Name      string `json:"name" binding:"required,min=2,max=120"`
	Email     string `json:"email" binding:"required,email,max=190"`
	Password  string `json:"password" binding:"required,min=8,max=72"`
	Specialty string `json:"specialty" binding:"required,min=2,max=120"`
}

// CreateReceptionistRequest is the payload for POST /api/v1/admin/receptionists.
type CreateReceptionistRequest struct {
	Name     string `json:"name" binding:"required,min=2,max=120"`
	Email    string `json:"email" binding:"required,email,max=190"`
	Password string `json:"password" binding:"required,min=8,max=72"`
}

// UpdateDoctorStatusRequest is the payload for PATCH /api/v1/admin/doctors/:id/status.
type UpdateDoctorStatusRequest struct {
	IsActive *bool `json:"is_active" binding:"required"`
}

// UpdateUserStatusRequest is the payload for PATCH /api/v1/admin/users/:id/status.
type UpdateUserStatusRequest struct {
	IsActive *bool `json:"is_active" binding:"required"`
}

// UserResponse exposes safe staff user fields without password hashes.
type UserResponse struct {
	ID        uint      `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Role      string    `json:"role"`
	Specialty string    `json:"specialty,omitempty"`
	IsActive  bool      `json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// ToUserResponse maps models.User to UserResponse.
func ToUserResponse(u *models.User) UserResponse {
	if u == nil {
		return UserResponse{}
	}
	return UserResponse{
		ID:        u.ID,
		Name:      u.Name,
		Email:     u.Email,
		Role:      u.Role,
		Specialty: u.Specialty,
		IsActive:  u.IsActive,
		CreatedAt: u.CreatedAt,
		UpdatedAt: u.UpdatedAt,
	}
}
