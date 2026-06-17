package auth

import "testing"

func TestNormalizeLoginAccountPrefersAccount(t *testing.T) {
	account := normalizeLoginAccount(LoginRequest{
		Account:  "  admin@example.com  ",
		Username: "admin",
	})

	if account != "admin@example.com" {
		t.Fatalf("expected account to be normalized, got %q", account)
	}
}

func TestNormalizeLoginAccountFallsBackToUsername(t *testing.T) {
	account := normalizeLoginAccount(LoginRequest{
		Username: "  admin  ",
	})

	if account != "admin" {
		t.Fatalf("expected username fallback to be normalized, got %q", account)
	}
}
