package middleware

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
)

// TrimJSONStringsMiddleware recursively trims leading and trailing whitespaces from all string values in incoming JSON requests.
func TrimJSONStringsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if c.Request.Method == http.MethodGet || c.Request.Method == http.MethodDelete {
			c.Next()
			return
		}

		contentType := c.ContentType()
		if !strings.Contains(strings.ToLower(contentType), "application/json") {
			c.Next()
			return
		}

		if c.Request.Body == nil {
			c.Next()
			return
		}

		bodyBytes, err := io.ReadAll(c.Request.Body)
		if err != nil {
			c.Next()
			return
		}

		if len(bodyBytes) == 0 {
			c.Request.Body = io.NopCloser(bytes.NewReader(bodyBytes))
			c.Next()
			return
		}

		var data interface{}
		if err := json.Unmarshal(bodyBytes, &data); err != nil {
			// Restore the original body so that Gin's Bind/ShouldBindJSON returns proper syntax errors
			c.Request.Body = io.NopCloser(bytes.NewReader(bodyBytes))
			c.Next()
			return
		}

		data = trimStrings(data)

		trimmedBytes, err := json.Marshal(data)
		if err != nil {
			c.Request.Body = io.NopCloser(bytes.NewReader(bodyBytes))
			c.Next()
			return
		}

		c.Request.Body = io.NopCloser(bytes.NewReader(trimmedBytes))
		c.Next()
	}
}

func trimStrings(val interface{}) interface{} {
	switch v := val.(type) {
	case string:
		return strings.TrimSpace(v)
	case map[string]interface{}:
		for k, mapVal := range v {
			v[k] = trimStrings(mapVal)
		}
		return v
	case []interface{}:
		for i, arrVal := range v {
			v[i] = trimStrings(arrVal)
		}
		return v
	default:
		return v
	}
}
