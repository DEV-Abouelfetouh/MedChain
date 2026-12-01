package utils

// Roles.
const (
	RoleAdminDoctor  = "admin_doctor"
	RoleDoctor       = "doctor"
	RoleReceptionist = "receptionist"
)

// Session status (urgency) values.
const (
	SessionStatusLow = "low"
	SessionStatusMd  = "md"
	SessionStatusHi  = "hi"
)

// Access request statuses.
const (
	RequestStatusPending  = "pending"
	RequestStatusApproved = "approved"
	RequestStatusRejected = "rejected"
)

// Gin context keys.
const (
	CtxUserID = "auth_user_id"
	CtxRole   = "auth_role"
)

// DateLayout is the accepted layout for all date inputs.
const DateLayout = "2006-01-02"

// Actor is the authenticated principal passed from the transport layer to services.
type Actor struct {
	ID   uint
	Role string
}

// IsMedicalRole reports whether the role may access medical data.
func IsMedicalRole(role string) bool {
	return role == RoleAdminDoctor || role == RoleDoctor
}
