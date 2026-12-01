package database

import (
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
	"medchain/internal/config"
	"medchain/internal/helper"
	"medchain/internal/models"
	"medchain/internal/utils"
	"context"
	"fmt"
	"time"
)

// Connect opens and verifies the PostgreSQL connection pool via GORM.
func Connect(dsn string, debug bool) (*gorm.DB, error) {
	level := logger.Warn
	if debug {
		level = logger.Info
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger:         logger.Default.LogMode(level),
		TranslateError: true,
	})
	if err != nil {
		return nil, fmt.Errorf("cannot connect to database: %w", err)
	}

	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("access sql.DB: %w", err)
	}
	sqlDB.SetMaxOpenConns(25)
	sqlDB.SetMaxIdleConns(5)
	sqlDB.SetConnMaxIdleTime(10 * time.Minute)
	sqlDB.SetConnMaxLifetime(30 * time.Minute)

	if err := sqlDB.Ping(); err != nil {
		return nil, fmt.Errorf("cannot ping database: %w", err)
	}
	return db, nil
}

// Migrate runs AutoMigrate for all clinic domain entities.
func Migrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&models.User{},
		&models.Patient{},
		&models.PatientDoctor{},
		&models.Session{},
		&models.AccessRequest{},
	)
}

// SeedSuperAdmin creates the initial admin_doctor account if none exists.
func SeedSuperAdmin(ctx context.Context, db *gorm.DB, cfg *config.Config) (bool, error) {
	var count int64
	if err := db.WithContext(ctx).
		Model(&models.User{}).
		Where("role = ?", utils.RoleAdminDoctor).
		Count(&count).Error; err != nil {
		return false, fmt.Errorf("count super admins: %w", err)
	}
	if count > 0 {
		return false, nil
	}

	hash, err := helper.HashPassword(cfg.SeedAdminPassword)
	if err != nil {
		return false, err
	}

	admin := &models.User{
		Name:         cfg.SeedAdminName,
		Email:        cfg.SeedAdminEmail,
		PasswordHash: hash,
		Role:         utils.RoleAdminDoctor,
		Specialty:    "General Administration",
		IsActive:     true,
	}
	if err := db.WithContext(ctx).Create(admin).Error; err != nil {
		return false, fmt.Errorf("seed super admin: %w", err)
	}
	return true, nil
}
