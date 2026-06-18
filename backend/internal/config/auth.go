package config

import "time"

type AuthConfig struct {
	JWTSecret            string
	JWTIssuer            string
	JWTExpirationMinutes int
	PasswordCost         int
}

func (cfg Config) Auth() AuthConfig {
	return AuthConfig{
		JWTSecret:            envString("JWT_SECRET", "lowcode-dev-secret"),
		JWTIssuer:            envString("JWT_ISSUER", "lowcode-backend"),
		JWTExpirationMinutes: envInt("JWT_EXPIRATION_MINUTES", 120),
		PasswordCost:         envInt("PASSWORD_COST", 12),
	}
}

func (cfg AuthConfig) JWTExpiration() time.Duration {
	return time.Duration(cfg.JWTExpirationMinutes) * time.Minute
}
