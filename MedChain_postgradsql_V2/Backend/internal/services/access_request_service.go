package services

import (
	"context"
	"errors"
	"strings"

	"medchain/internal/dto"
	"medchain/internal/models"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

// AccessRequestService allows active doctors to request access to unassigned patients.
type AccessRequestService struct {
	users    repository.UserRepository
	patients repository.PatientRepository
	requests repository.AccessRequestRepository
}

// NewAccessRequestService constructs an AccessRequestService.
func NewAccessRequestService(
	users repository.UserRepository,
	patients repository.PatientRepository,
	requests repository.AccessRequestRepository,
) *AccessRequestService {
	return &AccessRequestService{
		users:    users,
		patients: patients,
		requests: requests,
	}
}

// CreateAccessRequest opens a pending request for a doctor to be assigned to patientID.
func (s *AccessRequestService) CreateAccessRequest(
	ctx context.Context,
	actor utils.Actor,
	patientID uint,
	req dto.CreateAccessRequestDTO,
) (*dto.AccessRequestResponse, error) {
	if err := requireRole(actor, utils.RoleDoctor); err != nil {
		return nil, err
	}
	doc, err := ensureActiveActor(ctx, s.users, actor)
	if err != nil {
		return nil, err
	}

	patient, err := s.patients.GetByID(ctx, patientID)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound("patient not found")
		}
		return nil, utils.Internal(err)
	}

	assigned, err := s.patients.IsAssignedToDoctor(ctx, patientID, actor.ID)
	if err != nil {
		return nil, utils.Internal(err)
	}
	if assigned {
		return nil, utils.Conflict("patient is already assigned to you")
	}

	pending, err := s.requests.HasPending(ctx, patientID, actor.ID)
	if err != nil {
		return nil, utils.Internal(err)
	}
	if pending {
		return nil, utils.Conflict("an open request already exists for this patient")
	}

	ar := &models.AccessRequest{
		PatientID: patient.ID,
		Patient:   patient,
		DoctorID:  doc.ID,
		Doctor:    doc,
		Reason:    strings.TrimSpace(req.Reason),
		Status:    utils.RequestStatusPending,
	}
	if err := s.requests.Create(ctx, ar); err != nil {
		return nil, utils.Internal(err)
	}

	resp := dto.ToAccessRequestResponse(ar)
	return &resp, nil
}
