package handler

import (
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/services"
	"medchain/internal/utils"
)

type AdminHandler struct {
	admin *services.AdminService
}

func NewAdminHandler(admin *services.AdminService) *AdminHandler {
	return &AdminHandler{admin: admin}
}

func (h *AdminHandler) CreateDoctor(c *gin.Context) {
	var req dto.CreateDoctorRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.CreateDoctor(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "doctor created successfully", res)
}

func (h *AdminHandler) CreateReceptionist(c *gin.Context) {
	var req dto.CreateReceptionistRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.CreateReceptionist(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "receptionist created successfully", res)
}

func (h *AdminHandler) UpdateDoctorStatus(c *gin.Context) {
	doctorID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.UpdateDoctorStatusRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.SetDoctorStatus(c.Request.Context(), helper.ActorFrom(c), doctorID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "doctor status updated", res)
}

func (h *AdminHandler) UpdateUserStatus(c *gin.Context) {
	userID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.UpdateUserStatusRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.SetUserStatus(c.Request.Context(), helper.ActorFrom(c), userID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "user status updated", res)
}

func (h *AdminHandler) ListRequests(c *gin.Context) {
	status := c.Query("status")
	pagination := helper.PaginationFrom(c)
	res, err := h.admin.ListRequests(c.Request.Context(), helper.ActorFrom(c), status, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "access requests retrieved", res)
}

func (h *AdminHandler) DecideRequest(c *gin.Context) {
	requestID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.DecideAccessRequestDTO
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.DecideRequest(c.Request.Context(), helper.ActorFrom(c), requestID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "access request updated", res)
}

func (h *AdminHandler) ListPatients(c *gin.Context) {
	search := helper.SearchQuery(c)
	pagination := helper.PaginationFrom(c)
	res, err := h.admin.ListPatients(c.Request.Context(), helper.ActorFrom(c), search, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "patients retrieved", res)
}

func (h *AdminHandler) CreatePatient(c *gin.Context) {
	var req dto.CreatePatientRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.CreatePatient(c.Request.Context(), helper.ActorFrom(c), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.Created(c, "patient created successfully", res)
}

func (h *AdminHandler) AssignDoctor(c *gin.Context) {
	patientID, ok := helper.ParseID(c, "id")
	if !ok {
		return
	}
	var req dto.AssignDoctorRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.admin.AssignDoctor(c.Request.Context(), helper.ActorFrom(c), patientID, req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "doctor assigned to patient", res)
}


func parseOptionalBoolQuery(c *gin.Context, key string) (*bool, bool) {
	raw := strings.TrimSpace(c.Query(key))
	if raw == "" {
		return nil, true
	}
	v, err := strconv.ParseBool(raw)
	if err != nil {
		helper.Fail(c, utils.BadRequest(key+" must be true or false"))
		return nil, false
	}
	return &v, true
}

func (h *AdminHandler) ListDoctors(c *gin.Context) {
	isActive, ok := parseOptionalBoolQuery(c, "is_active")
	if !ok {
		return
	}
	search := helper.SearchQuery(c)
	pagination := helper.PaginationFrom(c)
	res, err := h.admin.ListStaff(c.Request.Context(), helper.ActorFrom(c), utils.RoleDoctor, isActive, search, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "doctors retrieved", res)
}

func (h *AdminHandler) ListStaff(c *gin.Context) {
	role := strings.TrimSpace(c.Query("role"))
	isActive, ok := parseOptionalBoolQuery(c, "is_active")
	if !ok {
		return
	}

	search := helper.SearchQuery(c)
	pagination := helper.PaginationFrom(c)
	res, err := h.admin.ListStaff(c.Request.Context(), helper.ActorFrom(c), role, isActive, search, pagination)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "staff retrieved", res)
}
