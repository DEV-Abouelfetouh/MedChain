package database

import (
	"log"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"medchain/internal/config"
	"medchain/internal/models"
)

func Init(cfg *config.Config) (*gorm.DB, error) {
	db, err := gorm.Open(sqlite.Open(cfg.DBPath), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Silent),
	})
	if err != nil {
		return nil, err
	}

	err = db.AutoMigrate(
		&models.Admin{},
		&models.Doctor{},
		&models.Receptionist{},
		&models.Patient{},
		&models.MedicalLog{},
		&models.LogAccessRequest{},
		&models.Booking{},
		&models.Notification{},
	)
	if err != nil {
		return nil, err
	}

	seed(db, cfg)
	return db, nil
}

func seed(db *gorm.DB, cfg *config.Config) {
	var count int64
	db.Model(&models.Admin{}).Count(&count)
	if count > 0 {
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(cfg.AdminPass), bcrypt.DefaultCost)
	if err != nil {
		log.Printf("WARN: could not hash seed password: %v", err)
		return
	}

	admin := models.Admin{
		Name:         "System Administrator",
		NationalID:   cfg.AdminNID,
		PasswordHash: string(hash),
		Email:        "admin@medchain.local",
		Phone:        "+200000000000",
	}
	if res := db.Create(&admin); res.Error != nil {
		log.Printf("WARN: failed to seed admin: %v", res.Error)
		return
	}
	log.Printf("Seeded default admin (National ID %s)", cfg.AdminNID)
}
