package repository

import (
	"context"
	"errors"

	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"medchain/internal/models"
	"medchain/internal/utils"
)

// PatientRepository abstracts persistence operations for patients and doctor assignments.
type PatientRepository interface {
	Create(ctx context.Context, patient *models.Patient) error
	GetByID(ctx context.Context, id uint) (*models.Patient, error)
	UpdateOnboarding(ctx context.Context, id uint, bloodType, allergies, chronicConditions string) (*models.Patient, error)
	ListAll(ctx context.Context, search string, p utils.Pagination) (utils.Page[models.Patient], error)
	ListByCreator(ctx context.Context, creatorID uint, p utils.Pagination) (utils.Page[models.Patient], error)
	ListByDoctor(ctx context.Context, doctorID uint, p utils.Pagination) (utils.Page[models.Patient], error)
	AssignDoctor(ctx context.Context, patientID, doctorID, assignedByID uint) error
	IsAssignedToDoctor(ctx context.Context, patientID, doctorID uint) (bool, error)
}

type gormPatientRepository struct {
	db *gorm.DB
}

// NewPatientRepository creates a GORM implementation of PatientRepository.
func NewPatientRepository(db *gorm.DB) PatientRepository {
	return &gormPatientRepository{db: db}
}

func (r *gormPatientRepository) Create(ctx context.Context, patient *models.Patient) error {
	return wrapDBError("create patient", conn(ctx, r.db).Create(patient).Error)
}

func (r *gormPatientRepository) GetByID(ctx context.Context, id uint) (*models.Patient, error) {
	var p models.Patient
	if err := conn(ctx, r.db).First(&p, id).Error; err != nil {
		return nil, wrapDBError("get patient by id", err)
	}
	return &p, nil
}

func (r *gormPatientRepository) UpdateOnboarding(
	ctx context.Context,
	id uint,
	bloodType, allergies, chronicConditions string,
) (*models.Patient, error) {
	db := conn(ctx, r.db)
	var p models.Patient
	if err := db.First(&p, id).Error; err != nil {
		return nil, wrapDBError("get patient for onboarding", err)
	}
	updates := map[string]any{
		"blood_type":           bloodType,
		"allergies":            allergies,
		"chronic_conditions":   chronicConditions,
		"onboarding_completed": true,
	}
	if err := db.Model(&p).Updates(updates).Error; err != nil {
		return nil, wrapDBError("update patient onboarding", err)
	}
	p.BloodType = bloodType
	p.Allergies = allergies
	p.ChronicConditions = chronicConditions
	p.OnboardingCompleted = true
	return &p, nil
}

func (r *gormPatientRepository) ListAll(ctx context.Context, search string, p utils.Pagination) (utils.Page[models.Patient], error) {
	q := conn(ctx, r.db).Model(&models.Patient{})
	if search != "" {
		like := "%" + search + "%"
		q = q.Where("name ILIKE ? OR national_id ILIKE ? OR phone_1 ILIKE ?", like, like, like)
	}
	var total int64
	if err := q.Count(&total).Error; err != nil {
		return utils.Page[models.Patient]{}, wrapDBError("count patients", err)
	}
	var items []models.Patient
	if err := q.Order("created_at DESC").Offset(p.Offset()).Limit(p.Limit).Find(&items).Error; err != nil {
		return utils.Page[models.Patient]{}, wrapDBError("list patients", err)
	}
	return utils.NewPage(items, p, total), nil
}

func (r *gormPatientRepository) ListByCreator(ctx context.Context, creatorID uint, p utils.Pagination) (utils.Page[models.Patient], error) {
	q := conn(ctx, r.db).Model(&models.Patient{}).Where("created_by_id = ?", creatorID)
	var total int64
	if err := q.Count(&total).Error; err != nil {
		return utils.Page[models.Patient]{}, wrapDBError("count creator patients", err)
	}
	var items []models.Patient
	if err := q.Order("created_at DESC").Offset(p.Offset()).Limit(p.Limit).Find(&items).Error; err != nil {
		return utils.Page[models.Patient]{}, wrapDBError("list creator patients", err)
	}
	return utils.NewPage(items, p, total), nil
}

func (r *gormPatientRepository) ListByDoctor(ctx context.Context, doctorID uint, p utils.Pagination) (utils.Page[models.Patient], error) {
	q := conn(ctx, r.db).Model(&models.Patient{}).
		Where(
			"current_doctor_id = ? OR EXISTS (SELECT 1 FROM patient_doctors pd WHERE pd.patient_id = patients.id AND pd.doctor_id = ?)",
			doctorID, doctorID,
		)
	var total int64
	if err := q.Count(&total).Error; err != nil {
		return utils.Page[models.Patient]{}, wrapDBError("count doctor patients", err)
	}
	var items []models.Patient
	if err := q.Order("patients.created_at DESC").Offset(p.Offset()).Limit(p.Limit).Find(&items).Error; err != nil {
		return utils.Page[models.Patient]{}, wrapDBError("list doctor patients", err)
	}
	return utils.NewPage(items, p, total), nil
}

func (r *gormPatientRepository) AssignDoctor(ctx context.Context, patientID, doctorID, assignedByID uint) error {
	return conn(ctx, r.db).Transaction(func(tx *gorm.DB) error {
		res := tx.Model(&models.Patient{}).Where("id = ?", patientID).Update("current_doctor_id", doctorID)
		if res.Error != nil {
			return wrapDBError("set current_doctor_id", res.Error)
		}
		if res.RowsAffected == 0 {
			return wrapDBError("patient lookup", gorm.ErrRecordNotFound)
		}

		link := models.PatientDoctor{
			PatientID:    patientID,
			DoctorID:     doctorID,
			AssignedByID: assignedByID,
		}
		err := tx.Clauses(clause.OnConflict{
			Columns:   []clause.Column{{Name: "patient_id"}, {Name: "doctor_id"}},
			DoUpdates: clause.AssignmentColumns([]string{"assigned_by_id"}),
		}).Create(&link).Error
		return wrapDBError("upsert patient_doctor", err)
	})
}

func (r *gormPatientRepository) IsAssignedToDoctor(ctx context.Context, patientID, doctorID uint) (bool, error) {
	db := conn(ctx, r.db)
	var p models.Patient
	if err := db.Select("id", "current_doctor_id").First(&p, patientID).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return false, nil
		}
		return false, wrapDBError("check patient assignment", err)
	}
	if p.CurrentDoctorID != nil && *p.CurrentDoctorID == doctorID {
		return true, nil
	}
	var count int64
	if err := db.Model(&models.PatientDoctor{}).
		Where("patient_id = ? AND doctor_id = ?", patientID, doctorID).
		Count(&count).Error; err != nil {
		return false, wrapDBError("count patient_doctors", err)
	}
	return count > 0, nil
}
