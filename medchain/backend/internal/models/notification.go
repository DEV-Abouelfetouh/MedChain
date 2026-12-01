package models

import "time"

const (
	NotifyBookingCreated  = "booking_created"
	NotifyBookingArrived  = "booking_arrived"
	NotifyBookingStarted  = "booking_started"
	NotifyBookingEnded    = "booking_ended"
	NotifyBookingCanceled = "booking_canceled"
)

type Notification struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"index;not null" json:"user_id"`
	Type      string    `gorm:"size:32" json:"type"`
	Title     string    `gorm:"size:200" json:"title"`
	Message   string    `gorm:"type:text" json:"message"`
	Read      bool      `gorm:"default:false" json:"read"`
	RelatedID *uint     `gorm:"index" json:"related_id"`
	CreatedAt time.Time `json:"created_at"`
}
