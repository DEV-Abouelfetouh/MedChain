package repository

import (
	"context"
	"time"

	"gorm.io/gorm"

	"medchain/internal/models"
	"medchain/internal/utils"
)

// AccessRequestRepository abstracts persistence operations for patient access requests.
type AccessRequestRepository interface {
	Create(ctx context.Context, req *models.AccessRequest) error
	GetByID(ctx context.Context, id uint) (*models.AccessRequest, error)
	HasPending(ctx context.Context, patientID, doctorID uint) (bool, error)
	List(ctx context.Context, status string, p utils.Pagination) (utils.Page[models.AccessRequest], error)
	UpdateDecision(ctx context.Context, id uint, status string, decidedByID uint, decidedAt time.Time) (*models.AccessRequest, error)
}

type gormAccessRequestRepository struct {
	db *gorm.DB
}

// NewAccessRequestRepository creates a GORM implementation of AccessRequestRepository.
func NewAccessRequestRepository(db *gorm.DB) AccessRequestRepository {
	return &gormAccessRequestRepository{db: db}
}

func (r *gormAccessRequestRepository) Create(ctx context.Context, req *models.AccessRequest) error {
	return wrapDBError("create access request", conn(ctx, r.db).Create(req).Error)
}

func (r *gormAccessRequestRepository) GetByID(ctx context.Context, id uint) (*models.AccessRequest, error) {
	var ar models.AccessRequest
	if err := conn(ctx, r.db).Preload("Patient").Preload("Doctor").First(&ar, id).Error; err != nil {
		return nil, wrapDBError("get access request", err)
	}
	return &ar, nil
}

func (r *gormAccessRequestRepository) HasPending(ctx context.Context, patientID, doctorID uint) (bool, error) {
	var count int64
	err := conn(ctx, r.db).Model(&models.AccessRequest{}).
		Where("patient_id = ? AND doctor_id = ? AND status = ?", patientID, doctorID, utils.RequestStatusPending).
		Count(&count).Error
	if err != nil {
		return false, wrapDBError("check pending access request", err)
	}
	return count > 0, nil
}

func (r *gormAccessRequestRepository) List(ctx context.Context, status string, p utils.Pagination) (utils.Page[models.AccessRequest], error) {
	q := conn(ctx, r.db).Model(&models.AccessRequest{})
	if status != "" {
		q = q.Where("status = ?", status)
	}
	var total int64
	if err := q.Count(&total).Error; err != nil {
		return utils.Page[models.AccessRequest]{}, wrapDBError("count access requests", err)
	}
	var items []models.AccessRequest
	if err := q.Preload("Patient").Preload("Doctor").
		Order("created_at DESC").Offset(p.Offset()).Limit(p.Limit).
		Find(&items).Error; err != nil {
		return utils.Page[models.AccessRequest]{}, wrapDBError("list access requests", err)
	}
	return utils.NewPage(items, p, total), nil
}

func (r *gormAccessRequestRepository) UpdateDecision(
	ctx context.Context,
	id uint,
	status string,
	decidedByID uint,
	decidedAt time.Time,
) (*models.AccessRequest, error) {
	db := conn(ctx, r.db)
	res := db.Model(&models.AccessRequest{}).
		Where("id = ? AND status = ?", id, utils.RequestStatusPending).
		Updates(map[string]any{
			"status":        status,
			"decided_by_id": decidedByID,
			"decided_at":    decidedAt,
		})
	if res.Error != nil {
		return nil, wrapDBError("update access request decision", res.Error)
	}
	if res.RowsAffected == 0 {
		return nil, utils.ErrStateConflict
	}
	return r.GetByID(ctx, id)
}
