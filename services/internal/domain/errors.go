package domain

import "errors"

var (
	ErrNotFound     = errors.New("resource not found")
	ErrUnauthorized = errors.New("unauthorized access")
	ErrForbidden    = errors.New("action forbidden")
	ErrConflict     = errors.New("resource conflict")
	ErrBadRequest   = errors.New("bad request parameters")
)
