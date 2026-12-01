package config

import (
	"fmt"
	"os"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

// Config holds typed application configuration loaded from environment variables.
type Config struct {
	Port    string
	GinMode string

	DBHost     string
	DBUser     string
	DBPassword string
	DBPort     string
	DBName     string
	DBSSLMode  string

	JWTSecret       string
	AccessTokenTTL  time.Duration
	RefreshTokenTTL time.Duration

	AllowedOrigins []string

	SeedAdminName     string
	SeedAdminEmail    string
	SeedAdminPassword string
}

// Load reads .env 
func Load() (*Config, error) {
	_ = godotenv.Load(".env")
	_ = godotenv.Load("../../.env")

	cfg := &Config{
		Port:       getEnv("PORT", "8080"),
		GinMode:    getEnv("GIN_MODE", "dev"),
		DBHost:     getEnv("DB_HOST", "localhost"),
		DBUser:     getEnv("DB_USER", "postgres"),
		DBPassword: getEnv("DB_PASSWORD", ""),
		DBPort:     getEnv("DB_PORT", "5432"),
		DBName:     getEnv("DB_NAME", "postgres"),
		DBSSLMode:  firstEnv([]string{"DB_SSLMODE", "DBSSLMODE"}, "disable"),

		JWTSecret: getEnv("JWT_SECRET", "hazem-mahmoud"),

		SeedAdminName:     getEnv("SEED_ADMIN_NAME", "Admin Doctor"),
		SeedAdminEmail:    strings.ToLower(getEnv("SEED_ADMIN_EMAIL", "hazem@gmail.com")),
		SeedAdminPassword: getEnv("SEED_ADMIN_PASSWORD", "password"),
	}

	for _, o := range strings.Split(getEnv("ALLOWED_ORIGINS", "*"), ",") {
		if o = strings.TrimSpace(o); o != "" {
			cfg.AllowedOrigins = append(cfg.AllowedOrigins, o)
		}
	}

	var err error
	if cfg.AccessTokenTTL, err = time.ParseDuration(getEnv("ACCESS_TOKEN_TTL", "15m")); err != nil {
		return nil, fmt.Errorf("invalid ACCESS_TOKEN_TTL: %w", err)
	}
	if cfg.RefreshTokenTTL, err = time.ParseDuration(getEnv("REFRESH_TOKEN_TTL", "168h")); err != nil {
		return nil, fmt.Errorf("invalid REFRESH_TOKEN_TTL: %w", err)
	}

	if cfg.JWTSecret == "" {
		return nil, fmt.Errorf("missing required JWT_SECRET")
	}
	if cfg.DBUser == "" || cfg.DBHost == "" || cfg.DBPort == "" || cfg.DBName == "" {
		return nil, fmt.Errorf("missing required database configuration")
	}
	if cfg.SeedAdminEmail == "" || len(cfg.SeedAdminPassword) < 8 {
		return nil, fmt.Errorf("SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (min 8 chars) are required")
	}

	return cfg, nil
}

// DSN connection string
func (c *Config) DSN() string {
	return fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s TimeZone=UTC",
		c.DBHost, c.DBUser, c.DBPassword, c.DBName, c.DBPort, c.DBSSLMode,
	)
}

func getEnv(key, fallback string) string {
	if v, ok := os.LookupEnv(key); ok && strings.TrimSpace(v) != "" {
		return strings.TrimSpace(v)
	}
	return fallback
}

func firstEnv(keys []string, fallback string) string {
	for _, k := range keys {
		if v := getEnv(k, ""); v != "" {
			return v
		}
	}
	return fallback
}
