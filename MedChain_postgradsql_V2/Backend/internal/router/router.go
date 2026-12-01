package router

import (
	"github.com/gin-gonic/gin"
	"medchain/internal/config"
	"medchain/internal/handler"
	"medchain/internal/helper"
	"medchain/internal/middleware"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

type Dependencies struct {
	Config              *config.Config
	TokenManager        *helper.TokenManager
	UserRepo            repository.UserRepository
	PatientRepo         repository.PatientRepository
	AuthHandler         *handler.AuthHandler
	AdminHandler        *handler.AdminHandler
	ReceptionistHandler *handler.ReceptionistHandler
	DoctorHandler       *handler.DoctorHandler
}

func New(deps Dependencies) *gin.Engine {
	gin.SetMode(deps.Config.GinMode)

	r := gin.New()
	r.Use(
		middleware.Recovery(),
		middleware.Logger(),
		middleware.CORS(deps.Config.AllowedOrigins),
	)

	r.NoRoute(func(c *gin.Context) {
		helper.Fail(c, utils.NotFound("endpoint not found"))
	})

	v1 := r.Group("/api/v1")

	// Public auth routes
	auth := v1.Group("/auth")
	{
		auth.POST("/login", deps.AuthHandler.Login)
	}

	// Authenticated routes
	protected := v1.Group("")
	protected.Use(middleware.Auth(deps.TokenManager, deps.UserRepo))

	// Admin Doctor routes
	admin := protected.Group("/admin")
	admin.Use(middleware.RoleRequired(utils.RoleAdminDoctor))
	{
		admin.GET("/staff", deps.AdminHandler.ListStaff)
		admin.GET("/doctors", deps.AdminHandler.ListDoctors)
		admin.POST("/doctors", deps.AdminHandler.CreateDoctor)
		admin.POST("/receptionists", deps.AdminHandler.CreateReceptionist)
		admin.PATCH("/doctors/:id/status", deps.AdminHandler.UpdateDoctorStatus)
		admin.PATCH("/users/:id/status", deps.AdminHandler.UpdateUserStatus)
		admin.GET("/requests", deps.AdminHandler.ListRequests)
		admin.PATCH("/requests/:id", deps.AdminHandler.DecideRequest)
		admin.GET("/patients", deps.AdminHandler.ListPatients)
		admin.POST("/patients", deps.AdminHandler.CreatePatient)
		admin.POST("/patients/:id/assign", deps.AdminHandler.AssignDoctor)
	}

	// Receptionist routes
	patients := protected.Group("/patients")
	patients.Use(middleware.RoleRequired(utils.RoleReceptionist, utils.RoleAdminDoctor))
	{
		patients.POST("", deps.ReceptionistHandler.CreatePatient)
		patients.GET("/mine", deps.ReceptionistHandler.ListMyPatients)
	}

	// Doctor routes 
	doctor := protected.Group("/doctor")
	doctor.Use(middleware.RoleRequired(utils.RoleDoctor, utils.RoleAdminDoctor))
	{
		doctor.GET("/patients", deps.DoctorHandler.ListAssignedPatients)
		patientGuard := middleware.PatientAccessGuard(deps.PatientRepo, "id")
		doctor.GET("/patients/:id", patientGuard, deps.DoctorHandler.GetPatient)
		doctor.PUT("/patients/:id/onboarding", patientGuard, deps.DoctorHandler.CompleteOnboarding)
		doctor.POST("/patients/:id/sessions", patientGuard, deps.DoctorHandler.CreateSession)
		doctor.GET("/patients/:id/sessions", patientGuard, deps.DoctorHandler.ListSessions)
		doctor.PATCH("/sessions/:id/notes", deps.DoctorHandler.UpdateSessionNotes)
		doctor.POST("/patients/:id/request-access", middleware.RoleRequired(utils.RoleDoctor), deps.DoctorHandler.RequestAccess)
	}

	return r
}
