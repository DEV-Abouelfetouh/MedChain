package config

import "os"

type Config struct {
	Port      string
	DBPath    string
	JWTSecret string
	AdminNID  string
	AdminPass string
}

func Load() *Config {
	return &Config{
		Port:      getEnv("PORT", "8080"),
		DBPath:    getEnv("MEDCHAIN_DB", "medchain.db"),
		JWTSecret: getEnv("JWT_SECRET", "change-me-in-production-please"),
		AdminNID:  getEnv("ADMIN_NATIONAL_ID", "10000000000001"),
		AdminPass: getEnv("ADMIN_PASSWORD", "admin123"),
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
