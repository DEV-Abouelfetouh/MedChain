package dto

import "medchain/internal/utils"

// Response is the standard API JSON envelope returned by all endpoints.
type Response struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    any    `json:"data"`
	Errors  any    `json:"errors"`
}

// PaginatedData wraps a slice of DTO items with pagination metadata.
type PaginatedData[T any] struct {
	Items []T            `json:"items"`
	Meta  utils.PageMeta `json:"meta"`
}

// NewPaginated builds a PaginatedData from items and PageMeta.
func NewPaginated[T any](items []T, meta utils.PageMeta) PaginatedData[T] {
	if items == nil {
		items = []T{}
	}
	return PaginatedData[T]{Items: items, Meta: meta}
}
