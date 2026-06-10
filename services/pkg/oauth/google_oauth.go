package oauth

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"
)

type GoogleUser struct {
	Email         string `json:"email"`
	EmailVerified bool   `json:"email_verified"`
	Name          string `json:"name"`
	Picture       string `json:"picture"`
	Audience      string `json:"aud"`
}

func (g *GoogleUser) UnmarshalJSON(data []byte) error {
	type Alias GoogleUser
	aux := &struct {
		EmailVerified interface{} `json:"email_verified"`
		*Alias
	}{
		Alias: (*Alias)(g),
	}

	if err := json.Unmarshal(data, &aux); err != nil {
		return err
	}

	if aux.EmailVerified != nil {
		switch v := aux.EmailVerified.(type) {
		case bool:
			g.EmailVerified = v
		case string:
			g.EmailVerified = (v == "true")
		default:
			return fmt.Errorf("invalid type for email_verified: %T", v)
		}
	}

	return nil
}

func VerifyGoogleToken(ctx context.Context, token string, googleClientID string) (*GoogleUser, error) {
	// 1. Mock token support for local development/testing
	if strings.HasPrefix(token, "mock-") || strings.HasPrefix(token, "test-") {
		email := strings.TrimPrefix(token, "mock-")
		email = strings.TrimPrefix(email, "test-")
		if !strings.Contains(email, "@") {
			email = email + "@gmail.com"
		}
		name := strings.Split(email, "@")[0]
		// Capitalize name
		if len(name) > 0 {
			name = strings.ToUpper(name[:1]) + name[1:]
		}
		return &GoogleUser{
			Email:         email,
			EmailVerified: true,
			Name:          name,
			Picture:       "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
			Audience:      googleClientID,
		}, nil
	}

	// 2. Validate token against Google TokenInfo API
	url := fmt.Sprintf("https://oauth2.googleapis.com/tokeninfo?id_token=%s", token)
	req, err := http.NewRequestWithContext(ctx, "GET", url, nil)
	if err != nil {
		return nil, fmt.Errorf("failed to create http request: %w", err)
	}

	client := &http.Client{Timeout: 5 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("google tokeninfo request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, errors.New("invalid google token: tokeninfo returned non-200 status")
	}

	var googleUser GoogleUser
	if err := json.NewDecoder(resp.Body).Decode(&googleUser); err != nil {
		return nil, fmt.Errorf("failed to decode google user data: %w", err)
	}

	if !googleUser.EmailVerified {
		return nil, errors.New("google email is not verified")
	}

	// Validate client ID to prevent Token Substitution Attack
	if googleClientID != "" && googleUser.Audience != googleClientID {
		return nil, fmt.Errorf("token audience mismatch: expected %s, got %s", googleClientID, googleUser.Audience)
	}

	return &googleUser, nil
}
