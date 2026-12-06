package store

import (
	"bytes"
	"io"
	"strings"

	"github.com/aliyun/aliyun-oss-go-sdk/oss"
)

// OSS 是对象存储后端：一张表一个对象（{table}.json），与本地文件后端同构。
// 生产（FC 容器）用它——容器回收后数据还在。凭证由环境变量注入（QTCLOUD_OSS_*）。
type OSS struct {
	bucket *oss.Bucket
}

// OSSConfig 对象存储连接配置。
type OSSConfig struct {
	Endpoint        string
	Bucket          string
	AccessKeyID     string
	AccessKeySecret string
}

// NewOSS 创建对象存储后端。
func NewOSS(cfg OSSConfig) (*OSS, error) {
	endpoint := strings.TrimPrefix(strings.TrimPrefix(cfg.Endpoint, "https://"), "http://")
	client, err := oss.New(endpoint, cfg.AccessKeyID, cfg.AccessKeySecret)
	if err != nil {
		return nil, err
	}
	bucket, err := client.Bucket(cfg.Bucket)
	if err != nil {
		return nil, err
	}
	return &OSS{bucket: bucket}, nil
}

// Save 覆盖写一张表（seed-oss 用它装内容进桶）。
func (o *OSS) Save(table string, data []byte) error {
	return o.save(table, data)
}

// load 读一张表；对象不存在返回 nil（视为空表）。
func (o *OSS) load(table string) ([]byte, error) {
	body, err := o.bucket.GetObject(table + ".json")
	if err != nil {
		if ossErr, ok := err.(oss.ServiceError); ok && ossErr.StatusCode == 404 {
			return nil, nil
		}
		return nil, err
	}
	defer func() { _ = body.Close() }()
	return io.ReadAll(body)
}

// save 覆盖写一张表。
func (o *OSS) save(table string, data []byte) error {
	return o.bucket.PutObject(table+".json", bytes.NewReader(data))
}
