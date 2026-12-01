package handler

import (
	"github.com/gin-gonic/gin"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/services"
)

// DoctorHandler handles specialist doctor clinical endpoints (/api/v1/doctor/*).
type DoctorHandler struct {
	patients *services.PatientService
	sessions *services.SessionService
	requests *services.AccessRequestService
}

// NewDoctorHandler constructs a DoctorHandler.
func NewDoctorHandler(
	patients *services.PatientService,
	sessions *services.SessionService,
	requests *services.AccessRequestService,
) *DoctorHandler {
	return &DoctorHandler{
		patients: patients,
		sessions: sessions,
		requests: requests,
	}
}

// ListAssignedPatients handles GET /api/v1/doctor/patients.
func (h *DoctorHandler) ListAssignedPatients(c *gin.Context) {
	pagination := helper.PaginationFrom(c)
	res, err := h.patients.ListDoctorPatients(c.Request.Context(), helper.ActorFrom(c), pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "assigned patients retrieved", res)
}

// GetPatient handles GET /api/v1/doctor/patients/:id.
func (h *DoctorHandler) GetPatient(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	res, err := h.patients.GetPatientForDoctor(c.Request.Context(), helper.ActorFrom(c), patientID)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "patient retrieved", res)
}

// CompleteOnboarding handles PUT /api/v1/doctor/patients/:id/onboarding (Form_2).
func (h *DoctorHandler) CompleteOnboarding(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.OnboardingRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.patients.CompleteOnboarding(c.Request.Context(), helper.ActorFrom(c), patientID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "patient onboarding completed (Form_2)", res)
}

// CreateSession handles POST /api/v1/doctor/patients/:id/sessions.
func (h *DoctorHandler) CreateSession(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.CreateSessionRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.sessions.CreateSession(c.Request.Context(), helper.ActorFrom(c), patientID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "session created", res)
}

// ListSessions handles GET /api/v1/doctor/patients/:id/sessions.
func (h *DoctorHandler) ListSessions(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	pagination := helper.PaginationFrom(c)
	res, err := h.sessions.ListPatientSessions(c.Request.Context(), helper.ActorFrom(c), patientID, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "patient sessions retrieved", res)
}

// UpdateSessionNotes handles PATCH /api/v1/doctor/sessions/:id/notes.
func (h *DoctorHandler) UpdateSessionNotes(c *gin.Context) {
	sessionID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.UpdateSessionNotesRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.sessions.UpdateNotes(c.Request.Context(), helper.ActorFrom(c), sessionID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "session notes updated", res)
}

// RequestAccess handles POST /api/v1/doctor/patients/:id/request-access.
func (h *DoctorHandler) RequestAccess(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.CreateAccessRequestDTO
	if !helper.BindOptionalJSON(c, &req) {
		return
	}
	res, err := h.requests.CreateAccessRequest(c.Request.Context(), helper.ActorFrom(c), patientID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "access request submitted", res)
}
