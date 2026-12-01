package handler

import (
	"github.com/gin-gonic/gin"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/services"
)

// ReceptionistHandler handles receptionist Form_1 patient registration and listing.
type ReceptionistHandler struct {
	patients *services.PatientService
}

// NewReceptionistHandler constructs a ReceptionistHandler.
func NewReceptionistHandler(patients *services.PatientService) *ReceptionistHandler {
	return &ReceptionistHandler{patients: patients}
}

// CreatePatient handles POST /api/v1/patients (Form_1).
func (h *ReceptionistHandler) CreatePatient(c *gin.Context) {
	var req dto.CreatePatientRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.patients.CreateForm1(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "patient registered (Form_1)", res)
}

// ListMyPatients handles GET /api/v1/patients/mine.
func (h *ReceptionistHandler) ListMyPatients(c *gin.Context) {
	pagination := helper.PaginationFrom(c)
	res, err := h.patients.ListMyPatients(c.Request.Context(), helper.ActorFrom(c), pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "created patients retrieved", res)
}
