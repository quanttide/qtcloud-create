variable "region" {
  description = "阿里云地域"
  type        = string
  default     = "cn-hangzhou"
}

variable "project" {
  description = "项目名（资源命名前缀）"
  type        = string
  default     = "qtcloud-create"
}

variable "environment" {
  description = "环境：dev / prod"
  type        = string
  default     = "prod"
}

variable "image" {
  description = "FC 容器镜像（ACR 地址）。由 CI 注入"
  type        = string
}

variable "oss_data_bucket" {
  description = "provider 运行时内容数据 OSS 桶（私有；tenants.json / categories.json / creatives.json）"
  type        = string
  default     = "qtcloud-create-provider"
}

variable "oss_endpoint" {
  description = "阿里云 OSS Endpoint（provider 运行时 QTCLOUD_OSS_ENDPOINT）"
  type        = string
  default     = "oss-cn-hangzhou.aliyuncs.com"
}

variable "oss_access_key_id" {
  description = "provider 访问数据桶的 AccessKeyId（注入 FC 环境变量）"
  type        = string
  sensitive   = true
}

variable "oss_access_key_secret" {
  description = "provider 访问数据桶的 AccessKeySecret（注入 FC 环境变量）"
  type        = string
  sensitive   = true
}

variable "fc_memory" {
  description = "FC 函数内存（MB）"
  type        = number
  default     = 512
}

variable "fc_timeout" {
  description = "FC 函数超时（秒）"
  type        = number
  default     = 30
}
