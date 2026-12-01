package handler

import (
	"github.com/gin-gonic/gin"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/services"
)

// AuthHandler handles authentication endpoints.
type AuthHandler struct {
	auth *services.AuthService
}

// NewAuthHandler constructs an AuthHandler.
func NewAuthHandler(auth *services.AuthService) *AuthHandler {
	return &AuthHandler{auth: auth}
}

// Login handles POST /api/v1/auth/login.
func (h *AuthHandler) Login(c *gin.Context) {
	var req dto.LoginRequest
	if !helper.BindJSON(c, &req) {
		return
	}
	res, err := h.auth.Login(c.Request.Context(), req)
	if err != nil {
		helper.Fail(c, err)
		return
	}
	helper.OK(c, "login successful", res)
}
