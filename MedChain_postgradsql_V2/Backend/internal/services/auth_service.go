package services

import (
	"context"
	"errors"

	"medchain/internal/dto"
	"medchain/internal/helper"
	"medchain/internal/repository"
	"medchain/internal/utils"
)

// AuthService handles staff authentication.
type AuthService struct {
	users  repository.UserRepository
	tokens *helper.TokenManager
}

// NewAuthService constructs an AuthService.
func NewAuthService(users repository.UserRepository, tokens *helper.TokenManager) *AuthService {
	return &AuthService{users: users, tokens: tokens}
}

// Login authenticates a staff member and issues a signed JWT.
// Doctors with is_active = false are rejected with 403 Forbidden.
func (s *AuthService) Login(ctx context.Context, req dto.LoginRequest) (*dto.LoginResponse, error) {
	user, err := s.users.GetByEmail(ctx, req.Email)
	if err != nil {
		if errors.Is(err, utils.ErrNotFound) {
			return nil, utils.Unauthorized("invalid email or password")
		}
		return nil, utils.Internal(err)
	}

	if !helper.CheckPassword(user.PasswordHash, req.Password) {
		return nil, utils.Unauthorized("invalid email or password")
	}

	if !user.IsActive {
		return nil, utils.Forbidden("account is inactive")
	}

	token, exp, err := s.tokens.Generate(user.ID, user.Role)
	if err != nil {
		return nil, utils.Internal(err)
	}

	return &dto.LoginResponse{
		AccessToken: token,
		TokenType:   "Bearer",
		ExpiresAt:   exp,
		User:        dto.ToUserResponse(user),
	}, nil
}
