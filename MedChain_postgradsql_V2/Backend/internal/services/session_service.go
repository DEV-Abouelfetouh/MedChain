package services

import (
	"context"
	"errors"
	"strings"
	"time"

	"medchain/internal/dto"
	"medchain/internal/models"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

// SessionService manages clinical sessions (visits) and session notes.
type SessionService struct {
	users    repository.UserRepository
	patients repository.PatientRepository
	sessions repository.SessionRepository
}

// NewSessionService constructs a SessionService.
func NewSessionService(
	users repository.UserRepository,
	patients repository.PatientRepository,
	sessions repository.SessionRepository,
) *SessionService {
	return &SessionService{
		users:    users,
		patients: patients,
		sessions: sessions,
	}
}

// CreateSession records a new clinical visit for an assigned patient (or any patient for admin_doctor).
func (s *SessionService) CreateSession(
	ctx context.Context,
	actor utils.Actor,
	patientID uint,
	req dto.CreateSessionRequest,
) (*dto.SessionResponse, error) {
	if _, err := ensurePatientMedicalAccess(ctx, s.users, s.patients, actor, patientID); err != nil {
		return nil, err
	}

	visitDate, err := utils.ParseDate(req.Date)
	if err != nil {
		return nil, utils.Validation(map[string]string{"date": "must be a valid date in YYYY-MM-DD format"})
	}

	var nextSession *time.Time
	if req.NextSession != nil && strings.TrimSpace(*req.NextSession) != "" {
		ns, err := utils.ParseDate(*req.NextSession)
		if err != nil {
			return nil, utils.Validation(map[string]string{"next_session": "must be a valid date in YYYY-MM-DD format"})
		}
		if ns.Before(visitDate) {
			return nil, utils.Validation(map[string]string{"next_session": "cannot be earlier than session date"})
		}
		nextSession = &ns
	}

	session := &models.Session{
		SessionType:             strings.TrimSpace(req.SessionType),
		Status:                  req.Status,
		Notes:                   strings.TrimSpace(req.Notes),
		Medicine:                strings.TrimSpace(req.Medicine),
		Date:                    visitDate,
		EstimatedTimeToMedicine: strings.TrimSpace(req.EstimatedTimeToMedicine),
		NextSession:             nextSession,
		PatientID:               patientID,
		DoctorID:                actor.ID,
	}

	if err := s.sessions.Create(ctx, session); err != nil {
		return nil, utils.Internal(err)
	}
	resp := dto.ToSessionResponse(session)
	return &resp, nil
}

// ListPatientSessions returns paginated sessions for a patient (404 if doctor is not assigned).
func (s *SessionService) ListPatientSessions(
	ctx context.Context,
	actor utils.Actor,
	patientID uint,
	p utils.Pagination,
) (dto.PaginatedData[dto.SessionResponse], error) {
	if _, err := ensurePatientMedicalAccess(ctx, s.users, s.patients, actor, patientID); err != nil {
		return dto.PaginatedData[dto.SessionResponse]{}, err
	}

	page, err := s.sessions.ListByPatient(ctx, patientID, p)
	if err != nil {
		return dto.PaginatedData[dto.SessionResponse]{}, utils.Internal(err)
	}

	items := make([]dto.SessionResponse, 0, len(page.Items))
	for i := range page.Items {
		items = append(items, dto.ToSessionResponse(&page.Items[i]))
	}
	return dto.NewPaginated(items, page.Meta), nil
}

// UpdateNotes updates the clinical notes of an existing session.
// Doctors may only edit notes for sessions belonging to patients currently assigned to them.
func (s *SessionService) UpdateNotes(
	ctx context.Context,
	actor utils.Actor,
	sessionID uint,
	req dto.UpdateSessionNotesRequest,
) (*dto.SessionResponse, error) {
	if err := requireRole(actor, utils.RoleDoctor, utils.RoleAdminDoctor); err != nil {
		return nil, err
	}
	if _, err := ensureActiveActor(ctx, s.users, actor); err != nil {
		return nil, err
	}

	existing, err := s.sessions.GetByID(ctx, sessionID)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound("session not found")
		}
		return nil, utils.Internal(err)
	}

	if actor.Role == utils.RoleDoctor {
		assigned, err := s.patients.IsAssignedToDoctor(ctx, existing.PatientID, actor.ID)
		if err != nil {
			return nil, utils.Internal(err)
		}
		if !assigned {
			return nil, utils.NotFound("session not found")
		}
	}

	updated, err := s.sessions.UpdateNotes(ctx, sessionID, strings.TrimSpace(req.Notes))
	if err != nil {
		return nil, utils.Internal(err)
	}
	resp := dto.ToSessionResponse(updated)
	return &resp, nil
}
