package handler

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"

	"contentup-backend/internal/domain"
	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

func HandleError(c *gin.Context, err error) {
	if err == nil {
		return
	}

	// 1. Handle JSON syntax, EOF and type errors (Bad Request)
	if errors.Is(err, io.EOF) || errors.Is(err, io.ErrUnexpectedEOF) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "invalid json syntax",
			"details": "unexpected end of JSON input or empty body",
		})
		return
	}
	var unmarshalTypeError *json.UnmarshalTypeError
	if errors.As(err, &unmarshalTypeError) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "invalid parameter type",
			"details": fmt.Sprintf("expected type %s for field '%s', got %s",
				unmarshalTypeError.Type.String(),
				unmarshalTypeError.Field,
				unmarshalTypeError.Value,
			),
		})
		return
	}

	var jsonSyntaxError *json.SyntaxError
	if errors.As(err, &jsonSyntaxError) {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":   "invalid json syntax",
			"details": jsonSyntaxError.Error(),
		})
		return
	}

	// 2. Handle structural validation errors (Validation Failed)
	var valErrors validator.ValidationErrors
	if errors.As(err, &valErrors) {
		fields := make(map[string]string)
		for _, fieldErr := range valErrors {
			// Convert Struct field name to JSON field name style (snake_case/lowercase representation)
			fieldName := strings.ToLower(fieldErr.Field())
			fields[fieldName] = formatValidationMessage(fieldErr)
		}
		c.JSON(http.StatusBadRequest, gin.H{
			"error":  "validation failed",
			"fields": fields,
		})
		return
	}

	// 3. Handle Domain errors
	if errors.Is(err, domain.ErrNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	if errors.Is(err, domain.ErrUnauthorized) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": err.Error()})
		return
	}

	if errors.Is(err, domain.ErrForbidden) {
		c.JSON(http.StatusForbidden, gin.H{"error": err.Error()})
		return
	}

	if errors.Is(err, domain.ErrConflict) {
		c.JSON(http.StatusConflict, gin.H{"error": err.Error()})
		return
	}

	if errors.Is(err, domain.ErrBadRequest) {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// For security reasons, do not leak raw internal db or connection errors to the client.
	c.JSON(http.StatusInternalServerError, gin.H{"error": "internal server error"})
}

func formatValidationMessage(err validator.FieldError) string {
	switch err.Tag() {
	case "required":
		return "this field is required"
	case "email":
		return "must be a valid email address"
	case "min":
		return "must be at least " + err.Param() + " characters"
	case "url":
		return "must be a valid URL"
	case "oneof":
		return "must be one of: " + err.Param()
	case "gt":
		return "must be greater than " + err.Param()
	default:
		return "validation failed on '" + err.Tag() + "'"
	}
}
