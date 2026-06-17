package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

type TokenClaims struct {
	Sub  uint64 `json:"sub"`
	Exp  int64  `json:"exp"`
	Iat  int64  `json:"iat"`
	Iss  string `json:"iss"`
	Type string `json:"typ"`
}

type TokenManager struct {
	secret []byte
	issuer string
}

func NewTokenManager(secret string, issuer string) TokenManager {
	return TokenManager{
		secret: []byte(secret),
		issuer: issuer,
	}
}

func (m TokenManager) Generate(userID uint64, ttl time.Duration) (string, error) {
	now := time.Now().UTC()
	claims := TokenClaims{
		Sub:  userID,
		Exp:  now.Add(ttl).Unix(),
		Iat:  now.Unix(),
		Iss:  m.issuer,
		Type: "access",
	}

	header := map[string]string{
		"alg": "HS256",
		"typ": "JWT",
	}

	headerJSON, err := json.Marshal(header)
	if err != nil {
		return "", err
	}

	claimsJSON, err := json.Marshal(claims)
	if err != nil {
		return "", err
	}

	encodedHeader := base64.RawURLEncoding.EncodeToString(headerJSON)
	encodedClaims := base64.RawURLEncoding.EncodeToString(claimsJSON)
	unsignedToken := encodedHeader + "." + encodedClaims

	mac := hmac.New(sha256.New, m.secret)
	mac.Write([]byte(unsignedToken))
	signature := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))

	return unsignedToken + "." + signature, nil
}

func (m TokenManager) Parse(token string) (TokenClaims, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 3 {
		return TokenClaims{}, fmt.Errorf("invalid token format")
	}

	unsignedToken := parts[0] + "." + parts[1]
	mac := hmac.New(sha256.New, m.secret)
	mac.Write([]byte(unsignedToken))
	expectedSignature := mac.Sum(nil)

	signature, err := base64.RawURLEncoding.DecodeString(parts[2])
	if err != nil {
		return TokenClaims{}, fmt.Errorf("invalid token signature")
	}

	if !hmac.Equal(signature, expectedSignature) {
		return TokenClaims{}, fmt.Errorf("invalid token signature")
	}

	claimsBytes, err := base64.RawURLEncoding.DecodeString(parts[1])
	if err != nil {
		return TokenClaims{}, fmt.Errorf("invalid token claims")
	}

	var claims TokenClaims
	if err := json.Unmarshal(claimsBytes, &claims); err != nil {
		return TokenClaims{}, fmt.Errorf("invalid token claims")
	}

	if claims.Iss != m.issuer {
		return TokenClaims{}, fmt.Errorf("invalid token issuer")
	}

	if claims.Type != "access" {
		return TokenClaims{}, fmt.Errorf("invalid token type")
	}

	if time.Now().UTC().Unix() > claims.Exp {
		return TokenClaims{}, fmt.Errorf("token expired")
	}

	return claims, nil
}
