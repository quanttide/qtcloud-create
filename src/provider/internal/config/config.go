// Package config 提供集中化环境变量配置。
package config

import "os"

// Config 服务端全部配置。
type Config struct {
	Addr string // 监听地址，默认 ":8080"
	// Store 存储后端：memory（默认，重启即丢）或 local（落文件）
	Store string
	// StoreDir 本地文件后端的目录（Store=local 时生效）
	StoreDir string
}

// Load 从环境变量加载配置，缺失时使用默认值。
func Load() *Config {
	return &Config{
		Addr:     getEnv("LISTEN_ADDR", ":8080"),
		Store:    getEnv("QTCLOUD_CREATE_STORE", "memory"),
		StoreDir: getEnv("QTCLOUD_CREATE_STORE_DIR", "./data"),
	}
}

// StorePath 本地文件后端的目录；memory 后端返回空串。
func (c *Config) StorePath() string {
	if c.Store == "local" {
		return c.StoreDir
	}
	return ""
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
