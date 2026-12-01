package handlers

import (
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"medchain/internal/models"
)

type BookingHandler struct{ db *gorm.DB }

func NewBookingHandler(db *gorm.DB) *BookingHandler {
	return &BookingHandler{db: db}
}

type BookingInput struct {
	PatientID      uint   `json:"patient_id" binding:"required"`
	DoctorID       uint   `json:"doctor_id" binding:"required"`
	Specialization string `json:"specialization"`
	BookingTime    string `json:"booking_time" binding:"required"`
}

type BookingWithInfo struct {
	ID                      uint    `json:"id"`
	PatientID               uint    `json:"patient_id"`
	DoctorID                uint    `json:"doctor_id"`
	Specialization          string  `json:"specialization"`
	BookingTime             string  `json:"booking_time"`
	Status                  string  `json:"status"`
	ArrivedAt               *string `json:"arrived_at"`
	StartedAt               *string `json:"started_at"`
	EndedAt                 *string `json:"ended_at"`
	CreatedByReceptionistID *uint   `json:"created_by_receptionist_id"`
	CreatedAt               string  `json:"created_at"`
	PatientName             string  `json:"patient_name"`
	PatientNationalID       string  `json:"patient_national_id"`
	DoctorName              string  `json:"doctor_name"`
	DoctorSpecialization    string  `json:"doctor_specialization"`
	DoctorRoom              string  `json:"doctor_room"`
}

func (h *BookingHandler) Create(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleReceptionist && role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only receptionists and admins can create bookings"})
		return
	}

	receptionistID := c.GetUint("userID")
	var in BookingInput
	if err := c.ShouldBindJSON(&in); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "patient_id, doctor_id, and booking_time are required"})
		return
	}

	bookingTime, err := time.Parse(time.RFC3339, in.BookingTime)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid booking_time format (use RFC3339)"})
		return
	}

	var doctor models.Doctor
	if err := h.db.First(&doctor, in.DoctorID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "doctor not found"})
		return
	}
	if doctor.Status != models.StatusActive {
		c.JSON(http.StatusBadRequest, gin.H{"error": "doctor is not active"})
		return
	}

	// DUPLICATE CHECK
	var activeCount int64
	h.db.Model(&models.Booking{}).
		Where("patient_id = ? AND doctor_id = ? AND status IN ?",
			in.PatientID, in.DoctorID,
			[]string{models.BookingStatusBooked, models.BookingStatusWaiting, models.BookingStatusInSession}).
		Count(&activeCount)
	if activeCount > 0 {
		c.JSON(http.StatusConflict, gin.H{
			"error": "This patient already has an active booking with this doctor. Please wait until it is completed or cancelled.",
		})
		return
	}

	if in.Specialization == "" {
		in.Specialization = doctor.Specialization
	}

	booking := models.Booking{
		PatientID:               in.PatientID,
		DoctorID:                in.DoctorID,
		Specialization:          in.Specialization,
		BookingTime:             bookingTime,
		Status:                  models.BookingStatusBooked,
		CreatedByReceptionistID: &receptionistID,
	}

	if err := h.db.Create(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create booking"})
		return
	}

	var patient models.Patient
	h.db.First(&patient, in.PatientID)
	CreateNotification(h.db, in.DoctorID, models.NotifyBookingCreated,
		"New Booking",
		fmt.Sprintf("New booking for patient %s on %s.", patient.Name, bookingTime.Format("Jan 02, 15:04")),
		&booking.ID)

	c.JSON(http.StatusCreated, booking)
}

func (h *BookingHandler) List(c *gin.Context) {
	role := c.GetString("userRole")
	var bookings []models.Booking

	if role == models.RoleDoctor {
		doctorID := c.GetUint("userID")
		h.db.Where("doctor_id = ?", doctorID).Order("booking_time desc").Find(&bookings)
	} else if role == models.RoleReceptionist {
		patientID := c.Query("patient_id")
		if patientID != "" {
			h.db.Where("patient_id = ?", patientID).Order("booking_time desc").Find(&bookings)
		} else {
			h.db.Order("booking_time desc").Find(&bookings)
		}
	} else {
		h.db.Order("booking_time desc").Find(&bookings)
	}

	result := make([]BookingWithInfo, 0, len(bookings))
	for _, b := range bookings {
		var p models.Patient
		var d models.Doctor
		h.db.First(&p, b.PatientID)
		h.db.First(&d, b.DoctorID)

		info := BookingWithInfo{
			ID: b.ID, PatientID: b.PatientID, DoctorID: b.DoctorID,
			Specialization:          b.Specialization,
			BookingTime:             b.BookingTime.Format(time.RFC3339),
			Status:                  b.Status,
			CreatedByReceptionistID: b.CreatedByReceptionistID,
			CreatedAt:               b.CreatedAt.Format(time.RFC3339),
			PatientName:             p.Name, PatientNationalID: p.NationalID,
			DoctorName: d.Name, DoctorSpecialization: d.Specialization, DoctorRoom: d.Room,
		}
		if b.ArrivedAt != nil { s := b.ArrivedAt.Format(time.RFC3339); info.ArrivedAt = &s }
		if b.StartedAt != nil { s := b.StartedAt.Format(time.RFC3339); info.StartedAt = &s }
		if b.EndedAt != nil { s := b.EndedAt.Format(time.RFC3339); info.EndedAt = &s }
		result = append(result, info)
	}
	c.JSON(http.StatusOK, result)
}

func (h *BookingHandler) Arrive(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleReceptionist {
		c.JSON(http.StatusForbidden, gin.H{"error": "only receptionists can mark arrivals"})
		return
	}

	bookingID := c.Param("bookingId")
	var booking models.Booking
	if err := h.db.First(&booking, bookingID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "booking not found"})
		return
	}

	if booking.Status != models.BookingStatusBooked {
		c.JSON(http.StatusBadRequest, gin.H{"error": "booking is not in 'booked' status"})
		return
	}

	now := time.Now()
	booking.Status = models.BookingStatusWaiting
	booking.ArrivedAt = &now

	if err := h.db.Save(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update booking"})
		return
	}

	CreateNotification(h.db, booking.DoctorID, models.NotifyBookingArrived,
		"Patient Arrived",
		"A patient has arrived and is waiting for your session.",
		&booking.ID)

	c.JSON(http.StatusOK, booking)
}

func (h *BookingHandler) StartSession(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "only doctors can start sessions"})
		return
	}

	doctorID := c.GetUint("userID")
	bookingID := c.Param("bookingId")

	var booking models.Booking
	if err := h.db.First(&booking, bookingID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "booking not found"})
		return
	}

	if booking.DoctorID != doctorID {
		c.JSON(http.StatusForbidden, gin.H{"error": "you can only start your own sessions"})
		return
	}

	if booking.Status != models.BookingStatusBooked && booking.Status != models.BookingStatusWaiting {
		c.JSON(http.StatusBadRequest, gin.H{"error": "booking is not in 'booked' or 'waiting' status"})
		return
	}

	now := time.Now()
	booking.Status = models.BookingStatusInSession
	booking.StartedAt = &now

	if err := h.db.Save(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to start session"})
		return
	}
	c.JSON(http.StatusOK, booking)
}

func (h *BookingHandler) EndSession(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "only doctors can end sessions"})
		return
	}

	doctorID := c.GetUint("userID")
	bookingID := c.Param("bookingId")

	var booking models.Booking
	if err := h.db.First(&booking, bookingID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "booking not found"})
		return
	}

	if booking.DoctorID != doctorID {
		c.JSON(http.StatusForbidden, gin.H{"error": "you can only end your own sessions"})
		return
	}

	if booking.Status != models.BookingStatusInSession {
		c.JSON(http.StatusBadRequest, gin.H{"error": "booking is not in 'in_session' status"})
		return
	}

	var logCount int64
	h.db.Model(&models.MedicalLog{}).
		Where("patient_id = ? AND author_doctor_id = ? AND created_at >= ?",
			booking.PatientID, doctorID, *booking.StartedAt).
		Count(&logCount)

	if logCount == 0 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "You must create a new medical log for this patient before ending the session",
		})
		return
	}

	now := time.Now()
	booking.Status = models.BookingStatusCompleted
	booking.EndedAt = &now

	if err := h.db.Save(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to end session"})
		return
	}

	CreateNotification(h.db, doctorID, models.NotifyBookingEnded,
		"Session Completed",
		"Session ended successfully. Medical log recorded.",
		&booking.ID)

	c.JSON(http.StatusOK, booking)
}

func (h *BookingHandler) Cancel(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleReceptionist && role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only receptionists and admins can cancel bookings"})
		return
	}

	bookingID := c.Param("bookingId")
	var booking models.Booking
	if err := h.db.First(&booking, bookingID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "booking not found"})
		return
	}

	if role == models.RoleReceptionist {
		if booking.Status != models.BookingStatusBooked {
			c.JSON(http.StatusBadRequest, gin.H{"error": "receptionists can only cancel bookings in 'booked' status"})
			return
		}
	} else if role == models.RoleAdmin {
		if booking.Status == models.BookingStatusInSession || booking.Status == models.BookingStatusCompleted {
			c.JSON(http.StatusBadRequest, gin.H{"error": "cannot cancel a session that has already started or completed"})
			return
		}
	}

	booking.Status = models.BookingStatusCancelled
	if err := h.db.Save(&booking).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to cancel booking"})
		return
	}

	var patient models.Patient
	h.db.First(&patient, booking.PatientID)
	CreateNotification(h.db, booking.DoctorID, models.NotifyBookingCanceled,
		"Booking Cancelled",
		fmt.Sprintf("Booking for patient %s has been cancelled.", patient.Name),
		&booking.ID)

	c.JSON(http.StatusOK, booking)
}

func (h *BookingHandler) ListByPatient(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleAdmin {
		c.JSON(http.StatusForbidden, gin.H{"error": "only admins can access this"})
		return
	}

	patientID := c.Param("id")
	var bookings []models.Booking
	h.db.Where("patient_id = ?", patientID).Order("booking_time desc").Find(&bookings)

	result := make([]BookingWithInfo, 0, len(bookings))
	for _, b := range bookings {
		var d models.Doctor
		h.db.First(&d, b.DoctorID)

		info := BookingWithInfo{
			ID: b.ID, PatientID: b.PatientID, DoctorID: b.DoctorID,
			Specialization: b.Specialization,
			BookingTime:    b.BookingTime.Format(time.RFC3339),
			Status:         b.Status,
			CreatedAt:      b.CreatedAt.Format(time.RFC3339),
			DoctorName:     d.Name, DoctorSpecialization: d.Specialization, DoctorRoom: d.Room,
		}
		if b.ArrivedAt != nil { s := b.ArrivedAt.Format(time.RFC3339); info.ArrivedAt = &s }
		if b.StartedAt != nil { s := b.StartedAt.Format(time.RFC3339); info.StartedAt = &s }
		if b.EndedAt != nil { s := b.EndedAt.Format(time.RFC3339); info.EndedAt = &s }
		result = append(result, info)
	}
	c.JSON(http.StatusOK, result)
}

type BookingWithPatient struct {
	ID                uint    `json:"id"`
	PatientID         uint    `json:"patient_id"`
	DoctorID          uint    `json:"doctor_id"`
	Specialization    string  `json:"specialization"`
	BookingTime       string  `json:"booking_time"`
	Status            string  `json:"status"`
	ArrivedAt         *string `json:"arrived_at"`
	StartedAt         *string `json:"started_at"`
	EndedAt           *string `json:"ended_at"`
	PatientName       string  `json:"patient_name"`
	PatientNationalID string  `json:"patient_national_id"`
	PatientAge        int     `json:"patient_age"`
	PatientGender     string  `json:"patient_gender"`
	PatientPhone      string  `json:"patient_phone"`
}

func (h *BookingHandler) ListMySessions(c *gin.Context) {
	role := c.GetString("userRole")
	if role != models.RoleDoctor {
		c.JSON(http.StatusForbidden, gin.H{"error": "only doctors can access this"})
		return
	}

	doctorID := c.GetUint("userID")
	var bookings []models.Booking
	h.db.Where("doctor_id = ?", doctorID).Order("booking_time desc").Find(&bookings)

	result := make([]BookingWithPatient, 0, len(bookings))
	for _, b := range bookings {
		var p models.Patient
		if err := h.db.First(&p, b.PatientID).Error; err == nil {
			enriched := BookingWithPatient{
				ID: b.ID, PatientID: b.PatientID, DoctorID: b.DoctorID,
				Specialization:    b.Specialization,
				BookingTime:       b.BookingTime.Format(time.RFC3339),
				Status:            b.Status,
				PatientName:       p.Name,
				PatientNationalID: p.NationalID,
				PatientAge:        p.Age,
				PatientGender:     p.Gender,
				PatientPhone:      p.Phone,
			}
			if b.ArrivedAt != nil { s := b.ArrivedAt.Format(time.RFC3339); enriched.ArrivedAt = &s }
			if b.StartedAt != nil { s := b.StartedAt.Format(time.RFC3339); enriched.StartedAt = &s }
			if b.EndedAt != nil { s := b.EndedAt.Format(time.RFC3339); enriched.EndedAt = &s }
			result = append(result, enriched)
		}
	}
	c.JSON(http.StatusOK, result)
}
