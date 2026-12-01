package repository

import (
	"context"

	"gorm.io/gorm"

	"medchain/internal/models"
	"medchain/internal/utils"
)

// SessionRepository abstracts persistence operations for clinical visits (sessions).
type SessionRepository interface {
	Create(ctx context.Context, session *models.Session) error
	GetByID(ctx context.Context, id uint) (*models.Session, error)
	ListByPatient(ctx context.Context, patientID uint, p utils.Pagination) (utils.Page[models.Session], error)
	UpdateNotes(ctx context.Context, id uint, notes string) (*models.Session, error)
}

type gormSessionRepository struct {
	db *gorm.DB
}

// NewSessionRepository creates a GORM implementation of SessionRepository.
func NewSessionRepository(db *gorm.DB) SessionRepository {
	return &gormSessionRepository{db: db}
}

func (r *gormSessionRepository) Create(ctx context.Context, session *models.Session) error {
	return wrapDBError("create session", conn(ctx, r.db).Create(session).Error)
}

func (r *gormSessionRepository) GetByID(ctx context.Context, id uint) (*models.Session, error) {
	var s models.Session
	if err := conn(ctx, r.db).First(&s, id).Error; err != nil {
		return nil, wrapDBError("get session by id", err)
	}
	return &s, nil
}

func (r *gormSessionRepository) ListByPatient(ctx context.Context, patientID uint, p utils.Pagination) (utils.Page[models.Session], error) {
	q := conn(ctx, r.db).Model(&models.Session{}).Where("patient_id = ?", patientID)
	var total int64
	if err := q.Count(&total).Error; err != nil {
		return utils.Page[models.Session]{}, wrapDBError("count sessions", err)
	}
	var items []models.Session
	if err := q.Order("date DESC, id DESC").Offset(p.Offset()).Limit(p.Limit).Find(&items).Error; err != nil {
		return utils.Page[models.Session]{}, wrapDBError("list sessions", err)
	}
	return utils.NewPage(items, p, total), nil
}

func (r *gormSessionRepository) UpdateNotes(ctx context.Context, id uint, notes string) (*models.Session, error) {
	db := conn(ctx, r.db)
	var s models.Session
	if err := db.First(&s, id).Error; err != nil {
		return nil, wrapDBError("get session for notes update", err)
	}
	if err := db.Model(&s).Update("notes", notes).Error; err != nil {
		return nil, wrapDBError("update session notes", err)
	}
	s.Notes = notes
	return &s, nil
}
