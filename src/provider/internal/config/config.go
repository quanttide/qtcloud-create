// Package config 提供集中化环境变量配置。
package config

import "os"

// Config 服务端全部配置。
type Config struct {
	Addr string // 监听地址，默认 ":8080"
	// Store 存储后端：memory（默认，重启即丢）、local（落文件）或 oss（对象存储）
	Store string
	// StoreDir 本地文件后端的目录（Store=local 时生效）
	StoreDir string
	// OSS 对象存储后端（Store=oss 时生效）：数据落 {bucket}/{table}.json
	OSSEndpoint        string
	OSSBucket          string
	OSSAccessKeyID     string
	OSSAccessKeySecret string
}

// Load 从环境变量加载配置，缺失时使用默认值。
func Load() *Config {
	return &Config{
		Addr:     getEnv("LISTEN_ADDR", ":8080"),
		Store:    getEnv("QTCLOUD_CREATE_STORE", "memory"),
		StoreDir: getEnv("QTCLOUD_CREATE_STORE_DIR", "./data"),

		OSSEndpoint:        getEnv("QTCLOUD_OSS_ENDPOINT", "oss-cn-hangzhou.aliyuncs.com"),
		OSSBucket:          getEnv("QTCLOUD_OSS_BUCKET", "qtcloud-create-provider"),
		OSSAccessKeyID:     os.Getenv("QTCLOUD_OSS_ACCESS_KEY_ID"),
		OSSAccessKeySecret: os.Getenv("QTCLOUD_OSS_ACCESS_KEY_SECRET"),
	}
}

// StorePath 本地文件后端的目录；memory 与 oss 后端返回空串。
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
