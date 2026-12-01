package services

import (
	"context"
	"errors"
	"slices"

	"medchain/internal/models"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

func requireAuthenticated(actor utils.Actor) error {
	if actor.ID == 0 || actor.Role == "" {
		return utils.Unauthorized("authentication required")
	}
	return nil
}

func requireRole(actor utils.Actor, allowed ...string) error {
	if err := requireAuthenticated(actor); err != nil {
		return err
	}
	if !slices.Contains(allowed, actor.Role) {
		return utils.Forbidden("forbidden: insufficient role permissions")
	}
	return nil
}

// ensureActiveActor loads the actor from UserRepository, verifying role consistency and active state.
func ensureActiveActor(ctx context.Context, users repository.UserRepository, actor utils.Actor) (*models.User, error) {
	if err := requireAuthenticated(actor); err != nil {
		return nil, err
	}
	u, err := users.GetByID(ctx, actor.ID)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.Unauthorized("authenticated user not found")
		}
		return nil, utils.Internal(err)
	}
	if u.Role != actor.Role {
		return nil, utils.Forbidden("role mismatch")
	}
	if !u.IsActive {
		return nil, utils.Forbidden("account is inactive")
	}
	return u, nil
}

// ensurePatientMedicalAccess enforces medical-record access rules:
// - admin_doctor: full access to any existing patient
// - doctor (active): access ONLY to patients assigned to them (404 otherwise)
// - receptionist / others: 403 forbidden
func ensurePatientMedicalAccess(
	ctx context.Context,
	users repository.UserRepository,
	patients repository.PatientRepository,
	actor utils.Actor,
	patientID uint,
) (*models.Patient, error) {
	if err := requireRole(actor, utils.RoleAdminDoctor, utils.RoleDoctor); err != nil {
		return nil, err
	}
	if _, err := ensureActiveActor(ctx, users, actor); err != nil {
		return nil, err
	}

	if actor.Role == utils.RoleDoctor {
		assigned, err := patients.IsAssignedToDoctor(ctx, patientID, actor.ID)
		if err != nil {
			return nil, utils.Internal(err)
		}
		if !assigned {
			return nil, utils.NotFound("patient not found")
		}
	}

	p, err := patients.GetByID(ctx, patientID)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.NotFound("patient not found")
		}
		return nil, utils.Internal(err)
	}
	return p, nil
}
