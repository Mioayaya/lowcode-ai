package auth

import (
	"strings"
	"testing"
	"time"
)

func TestTokenManagerGenerateAndParse(t *testing.T) {
	manager := NewTokenManager("test-secret", "test-issuer")

	token, err := manager.Generate(42, time.Hour)
	if err != nil {
		t.Fatalf("Generate returned error: %v", err)
	}

	claims, err := manager.Parse(token)
	if err != nil {
		t.Fatalf("Parse returned error: %v", err)
	}

	if claims.Sub != 42 {
		t.Fatalf("expected subject 42, got %d", claims.Sub)
	}
}

func TestTokenManagerRejectsTamperedToken(t *testing.T) {
	manager := NewTokenManager("test-secret", "test-issuer")

	token, err := manager.Generate(42, time.Hour)
	if err != nil {
		t.Fatalf("Generate returned error: %v", err)
	}

	tampered := token[:len(token)-1] + "x"
	if _, err := manager.Parse(tampered); err == nil {
		t.Fatal("Parse accepted a tampered token")
	}
}

func TestTokenManagerRejectsExpiredToken(t *testing.T) {
	manager := NewTokenManager("test-secret", "test-issuer")

	token, err := manager.Generate(42, -time.Hour)
	if err != nil {
		t.Fatalf("Generate returned error: %v", err)
	}

	if _, err := manager.Parse(token); err == nil || !strings.Contains(err.Error(), "expired") {
		t.Fatalf("expected expired token error, got %v", err)
	}
}
