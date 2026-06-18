package config

import (
	"fmt"
	"net/url"
	"os"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	AppEnv             string
	GinMode            string
	HTTPAddr           string
	CORSAllowedOrigins []string
	AccessLogEnabled   bool
	Database           DatabaseConfig
}

type DatabaseConfig struct {
	Host            string
	Port            int
	User            string
	Password        string
	Name            string
	Charset         string
	ParseTime       string
	Location        string
	MaxOpenConns    int
	MaxIdleConns    int
	ConnMaxLifetime time.Duration
}

func Load(envFile string) (Config, error) {
	if envFile != "" {
		if err := loadDotEnv(envFile); err != nil {
			return Config{}, err
		}
	}

	cfg := Config{
		AppEnv:             envString("APP_ENV", "development"),
		GinMode:            envString("GIN_MODE", "release"),
		HTTPAddr:           envString("HTTP_ADDR", ":8080"),
		CORSAllowedOrigins: envStringList("CORS_ALLOWED_ORIGINS", []string{"http://localhost:5173", "http://127.0.0.1:5173"}),
		AccessLogEnabled:   envBool("ACCESS_LOG_ENABLED", false),
		Database: DatabaseConfig{
			Host:            envString("DB_HOST", "localhost"),
			Port:            envInt("DB_PORT", 3306),
			User:            envString("DB_USER", "lowcode"),
			Password:        envString("DB_PASSWORD", "lowcode_dev_password"),
			Name:            envString("DB_NAME", "lowcode"),
			Charset:         envString("DB_CHARSET", "utf8mb4"),
			ParseTime:       envString("DB_PARSE_TIME", "true"),
			Location:        envString("DB_LOC", "Local"),
			MaxOpenConns:    envInt("DB_MAX_OPEN_CONNS", 25),
			MaxIdleConns:    envInt("DB_MAX_IDLE_CONNS", 5),
			ConnMaxLifetime: time.Duration(envInt("DB_CONN_MAX_LIFETIME_MINUTES", 30)) * time.Minute,
		},
	}

	return cfg, nil
}

func (cfg DatabaseConfig) DSN() string {
	query := url.Values{}
	query.Set("charset", cfg.Charset)
	query.Set("parseTime", cfg.ParseTime)
	query.Set("loc", cfg.Location)

	return fmt.Sprintf("%s:%s@tcp(%s:%d)/%s?%s",
		cfg.User,
		cfg.Password,
		cfg.Host,
		cfg.Port,
		cfg.Name,
		query.Encode(),
	)
}

func envString(key string, fallback string) string {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}

	return value
}

func envStringList(key string, fallback []string) []string {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}

	parts := strings.Split(value, ",")
	result := make([]string, 0, len(parts))
	for _, part := range parts {
		trimmed := strings.TrimSpace(part)
		if trimmed != "" {
			result = append(result, trimmed)
		}
	}
	if len(result) == 0 {
		return fallback
	}

	return result
}

func envInt(key string, fallback int) int {
	value := strings.TrimSpace(os.Getenv(key))
	if value == "" {
		return fallback
	}

	parsed, err := strconv.Atoi(value)
	if err != nil {
		return fallback
	}

	return parsed
}

func envBool(key string, fallback bool) bool {
	value := strings.ToLower(strings.TrimSpace(os.Getenv(key)))
	if value == "" {
		return fallback
	}

	switch value {
	case "1", "true", "yes", "on":
		return true
	case "0", "false", "no", "off":
		return false
	default:
		return fallback
	}
}
