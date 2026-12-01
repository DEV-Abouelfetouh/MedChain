package middleware

import (
	"github.com/gin-gonic/gin"

	"medchain/internal/helper"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

// PatientAccessGuard ensures doctors can only access patients assigned to them (returning 404 otherwise),
// grants admin_doctor full access, and blocks receptionists with 403 Forbidden.
func PatientAccessGuard(patients repository.PatientRepository, paramName string) gin.HandlerFunc {
	return func(c *gin.Context) {
		actor := helper.ActorFrom(c)
		if actor.ID == 0 || actor.Role == "" {
			helper.Fail(c, utils.Unauthorized("authentication required"))
			c.Abort()
			return
		}

		switch actor.Role {
		case utils.RoleAdminDoctor:
			c.Next()
			return
		case utils.RoleDoctor:
			patientID, ok := helper.ParseID(c, paramName)
			if !ok {
				c.Abort()
				return
			}
			assigned, err := patients.IsAssignedToDoctor(c.Request.Context(), patientID, actor.ID)
			if err != nil {
				helper.Fail(c, utils.Internal(err))
				c.Abort()
				return
			}
			if !assigned {
				helper.Fail(c, utils.NotFound("patient not found"))
				c.Abort()
				return
			}
			c.Next()
		default:
			helper.Fail(c, utils.Forbidden("forbidden: medical access denied"))
			c.Abort()
		}
	}
}
