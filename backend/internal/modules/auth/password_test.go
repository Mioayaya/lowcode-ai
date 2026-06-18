package auth

import "testing"

func TestHashAndVerifyPassword(t *testing.T) {
	hashed, err := HashPassword("password123", 4)
	if err != nil {
		t.Fatalf("HashPassword returned error: %v", err)
	}

	if hashed == "password123" {
		t.Fatal("HashPassword returned plain text password")
	}

	if err := VerifyPassword(hashed, "password123"); err != nil {
		t.Fatalf("VerifyPassword returned error: %v", err)
	}

	if err := VerifyPassword(hashed, "wrong-password"); err == nil {
		t.Fatal("VerifyPassword accepted an invalid password")
	}
}

func TestHashPasswordRejectsWeakPassword(t *testing.T) {
	if _, err := HashPassword("short", 4); err == nil {
		t.Fatal("HashPassword accepted a weak password")
	}
}
