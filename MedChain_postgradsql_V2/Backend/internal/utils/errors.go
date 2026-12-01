package utils

import (
	"errors"
	"net/http"
)

// Sentinel errors returned (wrapped) by repositories.
var (
	ErrNotFound      = errors.New("record not found")
	ErrDuplicate     = errors.New("duplicate record")
	ErrStateConflict = errors.New("record state conflict")
)

// AppError is an error that maps directly onto an HTTP response.
type AppError struct {
	Code    int
	Message string
	Fields  map[string]string
	Err     error // underlying cause, logged but never exposed
}

func (e *AppError) Error() string {
	if e.Err != nil {
		return e.Message + ": " + e.Err.Error()
	}
	return e.Message
}

func (e *AppError) Unwrap() error { return e.Err }

func BadRequest(msg string) *AppError   { return &AppError{Code: http.StatusBadRequest, Message: msg} }
func Unauthorized(msg string) *AppError { return &AppError{Code: http.StatusUnauthorized, Message: msg} }
func Forbidden(msg string) *AppError    { return &AppError{Code: http.StatusForbidden, Message: msg} }
func NotFound(msg string) *AppError     { return &AppError{Code: http.StatusNotFound, Message: msg} }
func Conflict(msg string) *AppError     { return &AppError{Code: http.StatusConflict, Message: msg} }

// Validation builds a 422 error with field-level messages.
func Validation(fields map[string]string) *AppError {
	return &AppError{Code: http.StatusUnprocessableEntity, Message: "validation failed", Fields: fields}
}

// Internal wraps an unexpected error; the cause is hidden from clients.
func Internal(err error) *AppError {
	return &AppError{Code: http.StatusInternalServerError, Message: "internal server error", Err: err}
}

// AsAppError extracts an *AppError from err's chain.
func AsAppError(err error) (*AppError, bool) {
	var ae *AppError
	if errors.As(err, &ae) {
		return ae, true
	}
	return nil, false
}
