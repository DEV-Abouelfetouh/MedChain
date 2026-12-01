package helper

import (
	"errors"
	"io"
	"log"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"

	"medchain/internal/dto"
	"medchain/internal/utils"
)

// Success writes a successful JSON envelope.
func Success(c *gin.Context, status int, message string, data any) {
	c.JSON(status, dto.Response{
		Success: true,
		Message: message,
		Data:    data,
		Errors:  nil,
	})
}

// OK writes a 200 OK JSON envelope.
func OK(c *gin.Context, message string, data any) {
	Success(c, http.StatusOK, message, data)
}

// Created writes a 201 Created JSON envelope.
func Created(c *gin.Context, message string, data any) {
	Success(c, http.StatusCreated, message, data)
}

// Fail maps an error to an HTTP status code and writes the standard error envelope.
func Fail(c *gin.Context, err error) {
	ae, ok := utils.AsAppError(err)
	if !ok {
		ae = utils.Internal(err)
	}
	if ae.Code >= http.StatusInternalServerError {
		log.Printf("ERROR %s %s: %v", c.Request.Method, c.Request.URL.Path, ae.Err)
	}
	var errs any
	if len(ae.Fields) > 0 {
		errs = ae.Fields
	}
	c.JSON(ae.Code, dto.Response{
		Success: false,
		Message: ae.Message,
		Data:    nil,
		Errors:  errs,
	})
}

// BindJSON binds and validates a required JSON body, writing 422/400 on error.
func BindJSON(c *gin.Context, dst any) bool {
	if err := c.ShouldBindJSON(dst); err != nil {
		if fields, ok := utils.FieldErrors(err); ok {
			Fail(c, utils.Validation(fields))
		} else {
			Fail(c, utils.BadRequest("invalid JSON request body"))
		}
		return false
	}
	return true
}

// BindOptionalJSON binds JSON when a body is present, allowing an empty body (EOF).
func BindOptionalJSON(c *gin.Context, dst any) bool {
	if c.Request.Body == nil || c.Request.ContentLength == 0 {
		return true
	}
	if err := c.ShouldBindJSON(dst); err != nil {
		if errors.Is(err, io.EOF) {
			return true
		}
		if fields, ok := utils.FieldErrors(err); ok {
			Fail(c, utils.Validation(fields))
		} else {
			Fail(c, utils.BadRequest("invalid JSON request body"))
		}
		return false
	}
	return true
}

// ParseID extracts a positive integer path parameter or writes 400 Bad Request.
func ParseID(c *gin.Context, name string) (uint, bool) {
	id, err := strconv.ParseUint(c.Param(name), 10, 64)
	if err != nil || id == 0 {
		Fail(c, utils.BadRequest("invalid "+name+" parameter"))
		return 0, false
	}
	return uint(id), true
}

// PaginationFrom extracts page and limit query parameters.
func PaginationFrom(c *gin.Context) utils.Pagination {
	page, _ := strconv.Atoi(c.Query("page"))
	limit, _ := strconv.Atoi(c.Query("limit"))
	return utils.NewPagination(page, limit)
}

// SearchQuery extracts ?q= or ?search= query strings.
func SearchQuery(c *gin.Context) string {
	q := c.Query("q")
	if q == "" {
		q = c.Query("search")
	}
	return strings.TrimSpace(q)
}

// ActorFrom extracts the authenticated principal from gin.Context.
func ActorFrom(c *gin.Context) utils.Actor {
	idVal, _ := c.Get(utils.CtxUserID)
	roleVal, _ := c.Get(utils.CtxRole)
	uid, _ := idVal.(uint)
	role, _ := roleVal.(string)
	return utils.Actor{ID: uid, Role: role}
}
