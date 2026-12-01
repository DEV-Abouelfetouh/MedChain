package main

import (
	"log"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"

	"medchain/internal/config"
	"medchain/internal/database"
	"medchain/internal/handlers"
	"medchain/internal/middleware"
	"medchain/internal/models"
)

func main() {
	cfg := config.Load()

	db, err := database.Init(cfg)
	if err != nil {
		log.Fatalf("database init failed: %v", err)
	}

	r := gin.Default()

	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://127.0.0.1:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	auth := handlers.NewAuthHandler(db, cfg)
	pat := handlers.NewPatientHandler(db)
	staff := handlers.NewStaffHandler(db)
	medLog := handlers.NewMedicalLogHandler(db)
	logReq := handlers.NewLogRequestHandler(db)
	booking := handlers.NewBookingHandler(db)
	notif := handlers.NewNotificationHandler(db)

	api := r.Group("/api")
	{
		api.POST("/login", auth.Login)

		protected := api.Group("")
		protected.Use(middleware.AuthMiddleware(cfg, db))
		{
			// Active doctors list (for booking dropdowns, all authenticated users)
			protected.GET("/doctors", staff.ListActiveDoctors)

			// Notifications
			protected.GET("/notifications", notif.List)
			protected.GET("/notifications/unread-count", notif.UnreadCount)
			protected.PUT("/notifications/:id/read", notif.MarkRead)
			protected.PUT("/notifications/read-all", notif.MarkAllRead)

			// Patients (admin + receptionist only)
			protected.GET("/patients", middleware.RequireRoles(models.RoleAdmin, models.RoleReceptionist), pat.List)
			protected.POST("/patients", middleware.RequireRoles(models.RoleReceptionist, models.RoleAdmin), pat.Create)

			// Patient-specific routes (grouped to avoid Gin wildcard conflicts)
			patientGroup := protected.Group("/patients/:id")
			{
				patientGroup.GET("", pat.Get)
				patientGroup.PUT("", middleware.RequireRoles(models.RoleDoctor, models.RoleAdmin), pat.Update)
				patientGroup.DELETE("", middleware.RequireRoles(models.RoleAdmin), pat.Delete)

				patientGroup.GET("/logs", medLog.List)
				patientGroup.POST("/logs", middleware.RequireRoles(models.RoleDoctor, models.RoleAdmin), medLog.Create)
				patientGroup.PUT("/logs/:logId/toggle-visibility", middleware.RequireRoles(models.RoleAdmin), medLog.ToggleVisibility)

				patientGroup.GET("/bookings", middleware.RequireRoles(models.RoleAdmin), booking.ListByPatient)
			}

			// Log Access Requests
			protected.POST("/log-requests", middleware.RequireRoles(models.RoleDoctor), logReq.Create)
			protected.GET("/log-requests", logReq.List)
			protected.PUT("/log-requests/:requestId/approve", middleware.RequireRoles(models.RoleAdmin), logReq.Approve)
			protected.PUT("/log-requests/:requestId/reject", middleware.RequireRoles(models.RoleAdmin), logReq.Reject)

			// Bookings
			protected.POST("/bookings", middleware.RequireRoles(models.RoleReceptionist, models.RoleAdmin), booking.Create)
			protected.GET("/bookings", booking.List)
			protected.PUT("/bookings/:bookingId/arrive", middleware.RequireRoles(models.RoleReceptionist), booking.Arrive)
			protected.PUT("/bookings/:bookingId/start", middleware.RequireRoles(models.RoleDoctor), booking.StartSession)
			protected.PUT("/bookings/:bookingId/end", middleware.RequireRoles(models.RoleDoctor), booking.EndSession)
			protected.PUT("/bookings/:bookingId/cancel", middleware.RequireRoles(models.RoleReceptionist, models.RoleAdmin), booking.Cancel)

			// Doctor's own sessions
			protected.GET("/doctor/my-sessions", middleware.RequireRoles(models.RoleDoctor), booking.ListMySessions)

			// Staff Management (Admin only)
			adminOnly := protected.Group("/staff", middleware.RequireRoles(models.RoleAdmin))
			{
				adminOnly.GET("/doctors", staff.ListDoctors)
				adminOnly.POST("/doctors", staff.CreateDoctor)
				adminOnly.PUT("/doctors/:id", staff.UpdateDoctor)
				adminOnly.DELETE("/doctors/:id", staff.DeleteDoctor)

				adminOnly.GET("/receptionists", staff.ListReceptionists)
				adminOnly.POST("/receptionists", staff.CreateReceptionist)
				adminOnly.PUT("/receptionists/:id", staff.UpdateReceptionist)
				adminOnly.DELETE("/receptionists/:id", staff.DeleteReceptionist)

				adminOnly.GET("/admins", staff.ListAdmins)
				adminOnly.POST("/admins", staff.CreateAdmin)
				adminOnly.PUT("/admins/:id", staff.UpdateAdmin)
				adminOnly.DELETE("/admins/:id", staff.DeleteAdmin)
			}
		}
	}

	log.Printf("MedChain API listening on :%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal(err)
	}
}
