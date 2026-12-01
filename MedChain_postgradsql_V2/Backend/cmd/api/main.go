package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
	"medchain/internal/config"
	"medchain/internal/database"
	"medchain/internal/handler"
	"medchain/internal/helper"
	"medchain/internal/repository"
	"medchain/internal/router"
	"medchain/internal/services"
	"medchain/internal/utils"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("config error: %v", err)
	}

	if err := utils.RegisterValidators(); err != nil {
		log.Fatalf("validator registration error: %v", err)
	}

	db, err := database.Connect(cfg.DSN(), cfg.GinMode != "release")
	if err != nil {
		log.Fatalf("database connection error: %v", err)
	}

	if err := database.Migrate(db); err != nil {
		log.Fatalf("database migration error: %v", err)
	}

	seedCtx, cancelSeed := context.WithTimeout(context.Background(), 10*time.Second)
	seeded, err := database.SeedSuperAdmin(seedCtx, db, cfg)
	cancelSeed()
	if err != nil {
		log.Fatalf("super admin seed error: %v", err)
	}
	if seeded {
		log.Printf("seeded super admin account: %s", cfg.SeedAdminEmail)
	}

	// repositories 
	txManager := repository.NewTxManager(db)
	userRepo := repository.NewUserRepository(db)
	patientRepo := repository.NewPatientRepository(db)
	sessionRepo := repository.NewSessionRepository(db)
	requestRepo := repository.NewAccessRequestRepository(db)

	// Helpers 
	tokenManager := helper.NewTokenManager(cfg.JWTSecret, cfg.AccessTokenTTL)
// services
	authService := services.NewAuthService(userRepo, tokenManager)
	adminService := services.NewAdminService(userRepo, patientRepo, requestRepo, txManager)
	patientService := services.NewPatientService(userRepo, patientRepo)
	sessionService := services.NewSessionService(userRepo, patientRepo, sessionRepo)
	requestService := services.NewAccessRequestService(userRepo, patientRepo, requestRepo)

	// handlers 
	engine := router.New(router.Dependencies{
		Config:              cfg,
		TokenManager:        tokenManager,
		UserRepo:            userRepo,
		PatientRepo:         patientRepo,
		AuthHandler:         handler.NewAuthHandler(authService),
		AdminHandler:        handler.NewAdminHandler(adminService),
		ReceptionistHandler: handler.NewReceptionistHandler(patientService),
		DoctorHandler:       handler.NewDoctorHandler(patientService, sessionService, requestService),
	})

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           engine,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      15 * time.Second,
		IdleTimeout:       60 * time.Second,
	}

	go func() {
		log.Printf("Clinic Management API listening on :%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server listen error: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("shutting down server gracefully...")

	shutdownCtx, cancelShutdown := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelShutdown()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Printf("graceful shutdown error: %v", err)
	}

	if sqlDB, err := db.DB(); err == nil {
		_ = sqlDB.Close()
	}
	log.Println("server stopped")
}
