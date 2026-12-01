package middleware

import (
	"errors"
	"slices"
	"strings"

	"github.com/gin-gonic/gin"

	"medchain/internal/helper"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

// Auth validates Bearer JWT tokens and ensures the underlying staff account is active.
func Auth(tokens *helper.TokenManager, users repository.UserRepository) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := strings.TrimSpace(c.GetHeader("Authorization"))
		if header == "" {
			helper.Fail(c, utils.Unauthorized("missing authorization header"))
			c.Abort()
			return
		}

		parts := strings.SplitN(header, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "Bearer") || strings.TrimSpace(parts[1]) == "" {
			helper.Fail(c, utils.Unauthorized("invalid authorization header format"))
			c.Abort()
			return
		}

		claims, err := tokens.Parse(strings.TrimSpace(parts[1]))
		if err != nil {
			helper.Fail(c, utils.Unauthorized("invalid or expired token"))
			c.Abort()
			return
		}

		user, err := users.GetByID(c.Request.Context(), claims.UserID)
		if err != nil {
			if errors.Is(err, utils.ErrNotFound) {
				helper.Fail(c, utils.Unauthorized("user no longer exists"))
			} else {
				helper.Fail(c, utils.Internal(err))
			}
			c.Abort()
			return
		}

		if !user.IsActive {
			helper.Fail(c, utils.Forbidden("account is inactive"))
			c.Abort()
			return
		}

		c.Set(utils.CtxUserID, user.ID)
		c.Set(utils.CtxRole, user.Role)
		c.Next()
	}
}

// RoleRequired restricts route access to one of the specified roles.
func RoleRequired(roles ...string) gin.HandlerFunc {
	return func(c *gin.Context) {
		actor := helper.ActorFrom(c)
		if actor.ID == 0 || actor.Role == "" {
			helper.Fail(c, utils.Unauthorized("authentication required"))
			c.Abort()
			return
		}
		if !slices.Contains(roles, actor.Role) {
			helper.Fail(c, utils.Forbidden("forbidden: insufficient role permissions"))
			c.Abort()
			return
		}
		c.Next()
	}
}
