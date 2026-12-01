package services

import (
	"context"
	"errors"
	"strings"
	"time"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/models"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

// AdminService implements super-admin (admin_doctor) operations.
type AdminService struct {
	users    repository.UserRepository
	patients repository.PatientRepository
	requests repository.AccessRequestRepository
	tx       repository.TxManager
}

// NewAdminService constructs an AdminService.
func NewAdminService(
	users repository.UserRepository,
	patients repository.PatientRepository,
	requests repository.AccessRequestRepository,
	tx repository.TxManager,
) *AdminService {
	return &AdminService{
		users:    users,
		patients: patients,
		requests: requests,
		tx:       tx,
	}
}

func (s *AdminService) ensureAdmin(ctx context.Context, actor utils.Actor) error {
	if err := requireRole(actor, utils.RoleAdminDoctor); err != nil {
		return err
	}
	_, err := ensureActiveActor(ctx, s.users, actor)
	return err
}

// CreateDoctor registers a new specialist doctor account.
func (s *AdminService) CreateDoctor(ctx context.Context, actor utils.Actor, req dto.CreateDoctorRequest) (*dto.UserResponse, error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return nil, err
	}
	hash, err := helper.HashPassword(req.Password)
	if err != nil {
		return nil, utils.Internal(err)
	}
	u := &models.User{
		Name:         strings.TrimSpace(req.Name),
		Email:        strings.ToLower(strings.TrimSpace(req.Email)),
		PasswordHash: hash,
		Role:         utils.RoleDoctor,
		Specialty:    strings.TrimSpace(req.Specialty),
		IsActive:     false,
	}
	if err := s.users.Create(ctx, u); err != nil {
		if errors.Is(err, utils.ErrDuplicate) {
			return nil, utils.Conflict("email is already registered")
		}
		return nil, utils.Internal(err)
	}
	resp := dto.ToUserResponse(u)
	return &resp, nil
}

// CreateReceptionist registers a new receptionist account.
func (s *AdminService) CreateReceptionist(ctx context.Context, actor utils.Actor, req dto.CreateReceptionistRequest) (*dto.UserResponse, error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return nil, err
	}
	hash, err := helper.HashPassword(req.Password)
	if err != nil {
		return nil, utils.Internal(err)
	}
	u := &models.User{
		Name:         strings.TrimSpace(req.Name),
		Email:        strings.ToLower(strings.TrimSpace(req.Email)),
		PasswordHash: hash,
		Role:         utils.RoleReceptionist,
		IsActive:     false,
	}
	if err := s.users.Create(ctx, u); err != nil {
		if errors.Is(err, utils.ErrDuplicate) {
			return nil, utils.Conflict("email is already registered")
		}
		return nil, utils.Internal(err)
	}
	resp := dto.ToUserResponse(u)
	return &resp, nil
}

// SetDoctorStatus activates or deactivates a specialist doctor account.
func (s *AdminService) SetDoctorStatus(
	ctx context.Context,
	actor utils.Actor,
	doctorID uint,
	req dto.UpdateDoctorStatusRequest,
) (*dto.UserResponse, error) {
	return s.setAccountStatus(ctx, actor, doctorID, *req.IsActive, "doctor not found", "target user is not a specialist doctor", utils.RoleDoctor)
}

// SetUserStatus activates or deactivates a staff user account (doctor or receptionist).
func (s *AdminService) SetUserStatus(
	ctx context.Context,
	actor utils.Actor,
	userID uint,
	req dto.UpdateUserStatusRequest,
) (*dto.UserResponse, error) {
	return s.setAccountStatus(ctx, actor, userID, *req.IsActive, "user not found", "target user must be a doctor or receptionist", utils.RoleDoctor, utils.RoleReceptionist)
}

func (s *AdminService) setAccountStatus(
	ctx context.Context,
	actor utils.Actor,
	userID uint,
	isActive bool,
	notFoundMsg string,
	invalidRoleMsg string,
	allowedRoles ...string,
) (*dto.UserResponse, error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return nil, err
	}
	target, err := s.users.GetByID(ctx, userID)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound(notFoundMsg)
		}
		return nil, utils.Internal(err)
	}
	roleAllowed := false
	for _, r := range allowedRoles {
		if target.Role == r {
			roleAllowed = true
			break
		}
	}
	if !roleAllowed {
		return nil, utils.BadRequest(invalidRoleMsg)
	}

	updated, err := s.users.UpdateActiveStatus(ctx, userID, isActive)
	if err != nil {
		return nil, utils.Internal(err)
	}
	resp := dto.ToUserResponse(updated)
	return &resp, nil
}

// ListStaff returns a paginated, filterable list of doctors and receptionists.
func (s *AdminService) ListStaff(
	ctx context.Context,
	actor utils.Actor,
	role string,
	isActive *bool,
	search string,
	p utils.Pagination,
) (dto.PaginatedData[dto.UserResponse], error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return dto.PaginatedData[dto.UserResponse]{}, err
	}

	normRole := strings.TrimSpace(role)
	if normRole == "all" {
		normRole = ""
	}
	if normRole != "" && normRole != utils.RoleDoctor && normRole != utils.RoleReceptionist {
		return dto.PaginatedData[dto.UserResponse]{}, utils.BadRequest("role must be doctor or receptionist")
	}

	page, err := s.users.ListStaff(ctx, repository.StaffFilter{
		Role:     normRole,
		IsActive: isActive,
		Search:   strings.TrimSpace(search),
	}, p)
	if err != nil {
		return dto.PaginatedData[dto.UserResponse]{}, utils.Internal(err)
	}

	items := make([]dto.UserResponse, 0, len(page.Items))
	for i := range page.Items {
		items = append(items, dto.ToUserResponse(&page.Items[i]))
	}
	return dto.NewPaginated(items, page.Meta), nil
}

// ListPatients returns a paginated, searchable list of all patients with medical details.
func (s *AdminService) ListPatients(
	ctx context.Context,
	actor utils.Actor,
	search string,
	p utils.Pagination,
) (dto.PaginatedData[dto.PatientMedicalResponse], error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return dto.PaginatedData[dto.PatientMedicalResponse]{}, err
	}
	page, err := s.patients.ListAll(ctx, search, p)
	if err != nil {
		return dto.PaginatedData[dto.PatientMedicalResponse]{}, utils.Internal(err)
	}
	items := make([]dto.PatientMedicalResponse, 0, len(page.Items))
	for i := range page.Items {
		items = append(items, dto.ToPatientMedicalResponse(&page.Items[i]))
	}
	return dto.NewPaginated(items, page.Meta), nil
}

// CreatePatient allows admin_doctor to register a patient (Form_1).
func (s *AdminService) CreatePatient(
	ctx context.Context,
	actor utils.Actor,
	req dto.CreatePatientRequest,
) (*dto.PatientMedicalResponse, error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return nil, err
	}
	birthDate, err := utils.ParseDate(req.BirthDate)
	if err != nil {
		return nil, utils.Validation(map[string]string{"birth_date": "must be a valid date in YYYY-MM-DD format"})
	}
	patient := &models.Patient{
		Name:                strings.TrimSpace(req.Name),
		NationalID:          strings.TrimSpace(req.NationalID),
		BirthDate:           birthDate,
		Phone1:              strings.TrimSpace(req.Phone1),
		Phone2:              strings.TrimSpace(req.Phone2),
		OnboardingCompleted: false,
		CreatedByID:         actor.ID,
	}
	if err := s.patients.Create(ctx, patient); err != nil {
		if errors.Is(err, utils.ErrDuplicate) {
			return nil, utils.Conflict("patient with this national_id already exists")
		}
		return nil, utils.Internal(err)
	}
	resp := dto.ToPatientMedicalResponse(patient)
	return &resp, nil
}

// AssignDoctor assigns an active specialist doctor to a patient.
func (s *AdminService) AssignDoctor(
	ctx context.Context,
	actor utils.Actor,
	patientID uint,
	req dto.AssignDoctorRequest,
) (*dto.PatientMedicalResponse, error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return nil, err
	}
	doc, err := s.users.GetByID(ctx, req.DoctorID)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound("doctor not found")
		}
		return nil, utils.Internal(err)
	}
	if doc.Role != utils.RoleDoctor {
		return nil, utils.BadRequest("specified user is not a doctor")
	}
	if !doc.IsActive {
		return nil, utils.Conflict("cannot assign an inactive doctor")
	}

	if err := s.patients.AssignDoctor(ctx, patientID, doc.ID, actor.ID); err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound("patient not found")
		}
		return nil, utils.Internal(err)
	}

	updated, err := s.patients.GetByID(ctx, patientID)
	if err != nil {
		return nil, utils.Internal(err)
	}
	resp := dto.ToPatientMedicalResponse(updated)
	return &resp, nil
}

// ListRequests lists patient access requests (optionally filtered by status).
func (s *AdminService) ListRequests(
	ctx context.Context,
	actor utils.Actor,
	status string,
	p utils.Pagination,
) (dto.PaginatedData[dto.AccessRequestResponse], error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return dto.PaginatedData[dto.AccessRequestResponse]{}, err
	}
	status = strings.ToLower(strings.TrimSpace(status))
	if status != "" &&
		status != utils.RequestStatusPending &&
		status != utils.RequestStatusApproved &&
		status != utils.RequestStatusRejected {
		return dto.PaginatedData[dto.AccessRequestResponse]{}, utils.Validation(map[string]string{
			"status": "must be one of: pending, approved, rejected",
		})
	}

	page, err := s.requests.List(ctx, status, p)
	if err != nil {
		return dto.PaginatedData[dto.AccessRequestResponse]{}, utils.Internal(err)
	}
	items := make([]dto.AccessRequestResponse, 0, len(page.Items))
	for i := range page.Items {
		items = append(items, dto.ToAccessRequestResponse(&page.Items[i]))
	}
	return dto.NewPaginated(items, page.Meta), nil
}

// DecideRequest approves ("yes") or rejects ("no") a doctor's open access request.
// Approval atomically updates the request status and assigns the doctor to the patient.
func (s *AdminService) DecideRequest(
	ctx context.Context,
	actor utils.Actor,
	requestID uint,
	req dto.DecideAccessRequestDTO,
) (*dto.AccessRequestResponse, error) {
	if err := s.ensureAdmin(ctx, actor); err != nil {
		return nil, err
	}

	approve := strings.EqualFold(strings.TrimSpace(req.Approve), "yes")
	newStatus := utils.RequestStatusRejected
	if approve {
		newStatus = utils.RequestStatusApproved
	}

	var decided *models.AccessRequest
	err := s.tx.WithinTransaction(ctx, func(txCtx context.Context) error {
		ar, err := s.requests.GetByID(txCtx, requestID)
		if err != nil {
			if errors.Is(err, utils.ErrNotFound) {
				return utils.NotFound("access request not found")
			}
			return utils.Internal(err)
		}
		if ar.Status != utils.RequestStatusPending {
			return utils.Conflict("access request has already been decided")
		}

		if approve {
			doc, err := s.users.GetByID(txCtx, ar.DoctorID)
			if err != nil {
				if errors.Is(err, utils.ErrNotFound) {
					return utils.NotFound("requesting doctor not found")
				}
				return utils.Internal(err)
			}
			if !doc.IsActive {
				return utils.Conflict("cannot approve request for an inactive doctor")
			}
		}

		updated, err := s.requests.UpdateDecision(txCtx, requestID, newStatus, actor.ID, time.Now().UTC())
		if err != nil {
			if errors.Is(err, utils.ErrStateConflict) {
				return utils.Conflict("access request has already been decided")
			}
			return utils.Internal(err)
		}

		if approve {
			if err := s.patients.AssignDoctor(txCtx, ar.PatientID, ar.DoctorID, actor.ID); err != nil {
				if errors.Is(err, utils.ErrNotFound) {
					return utils.NotFound("patient not found")
				}
				return utils.Internal(err)
			}
		}
		decided = updated
		return nil
	})
	if err != nil {
		return nil, err
	}

	resp := dto.ToAccessRequestResponse(decided)
	return &resp, nil
}
