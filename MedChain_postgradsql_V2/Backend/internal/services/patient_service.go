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

// PatientService implements two-step patient registration (Form_1) and medical onboarding (Form_2).
type PatientService struct {
	users    repository.UserRepository
	patients repository.PatientRepository
}

// NewPatientService constructs a PatientService.
func NewPatientService(users repository.UserRepository, patients repository.PatientRepository) *PatientService {
	return &PatientService{users: users, patients: patients}
}

// CreateForm1 creates a patient with demographic fields (Form_1).
// Allowed for receptionist and admin_doctor only.
func (s *PatientService) CreateForm1(
	ctx context.Context,
	actor utils.Actor,
	req dto.CreatePatientRequest,
) (*dto.PatientBasicResponse, error) {
	if err := requireRole(actor, utils.RoleReceptionist, utils.RoleAdminDoctor); err != nil {
		return nil, err
	}
	if _, err := ensureActiveActor(ctx, s.users, actor); err != nil {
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

	resp := dto.ToPatientBasicResponse(patient)
	return &resp, nil
}

// ListMyPatients returns basic demographic info ONLY for patients created by the calling receptionist.
func (s *PatientService) ListMyPatients(
	ctx context.Context,
	actor utils.Actor,
	p utils.Pagination,
) (dto.PaginatedData[dto.PatientBasicResponse], error) {
	if err := requireRole(actor, utils.RoleReceptionist, utils.RoleAdminDoctor); err != nil {
		return dto.PaginatedData[dto.PatientBasicResponse]{}, err
	}
	if _, err := ensureActiveActor(ctx, s.users, actor); err != nil {
		return dto.PaginatedData[dto.PatientBasicResponse]{}, err
	}

	page, err := s.patients.ListByCreator(ctx, actor.ID, p)
	if err != nil {
		return dto.PaginatedData[dto.PatientBasicResponse]{}, utils.Internal(err)
	}
	items := make([]dto.PatientBasicResponse, 0, len(page.Items))
	for i := range page.Items {
		items = append(items, dto.ToPatientBasicResponse(&page.Items[i]))
	}
	return dto.NewPaginated(items, page.Meta), nil
}

// ListDoctorPatients returns patients assigned to the calling doctor (or all patients for admin_doctor).
func (s *PatientService) ListDoctorPatients(
	ctx context.Context,
	actor utils.Actor,
	p utils.Pagination,
) (dto.PaginatedData[dto.PatientMedicalResponse], error) {
	if err := requireRole(actor, utils.RoleDoctor, utils.RoleAdminDoctor); err != nil {
		return dto.PaginatedData[dto.PatientMedicalResponse]{}, err
	}
	if _, err := ensureActiveActor(ctx, s.users, actor); err != nil {
		return dto.PaginatedData[dto.PatientMedicalResponse]{}, err
	}

	var (
		page utils.Page[models.Patient]
		err  error
	)
	if actor.Role == utils.RoleAdminDoctor {
		page, err = s.patients.ListAll(ctx, "", p)
	} else {
		page, err = s.patients.ListByDoctor(ctx, actor.ID, p)
	}
	if err != nil {
		return dto.PaginatedData[dto.PatientMedicalResponse]{}, utils.Internal(err)
	}

	items := make([]dto.PatientMedicalResponse, 0, len(page.Items))
	for i := range page.Items {
		items = append(items, dto.ToPatientMedicalResponse(&page.Items[i]))
	}
	return dto.NewPaginated(items, page.Meta), nil
}

// GetPatientForDoctor returns full medical info for an assigned patient (404 if unassigned).
func (s *PatientService) GetPatientForDoctor(
	ctx context.Context,
	actor utils.Actor,
	patientID uint,
) (*dto.PatientMedicalResponse, error) {
	p, err := ensurePatientMedicalAccess(ctx, s.users, s.patients, actor, patientID)
	if err != nil {
		return nil, err
	}
	resp := dto.ToPatientMedicalResponse(p)
	return &resp, nil
}

// CompleteOnboarding submits Form_2 medical fields and sets onboarding_completed = true.
// Requires Form_1 patient record to exist and caller to be assigned doctor or admin_doctor.
func (s *PatientService) CompleteOnboarding(
	ctx context.Context,
	actor utils.Actor,
	patientID uint,
	req dto.OnboardingRequest,
) (*dto.PatientMedicalResponse, error) {
	if _, err := ensurePatientMedicalAccess(ctx, s.users, s.patients, actor, patientID); err != nil {
		return nil, err
	}

	updated, err := s.patients.UpdateOnboarding(
		ctx,
		patientID,
		strings.TrimSpace(req.BloodType),
		strings.TrimSpace(req.Allergies),
		strings.TrimSpace(req.ChronicConditions),
	)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound("patient not found (Form_1 must be completed first)")
		}
		return nil, utils.Internal(err)
	}
	resp := dto.ToPatientMedicalResponse(updated)
	return &resp, nil
}
