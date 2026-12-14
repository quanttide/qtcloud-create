# CHANGELOG

## [0.1.0-alpha.3] - 2026-12-14

### 修复

- 健康检查路径统一为 `GET /healthz`（原 `/health`）。
- 重新部署换新 OSS 凭证：线上实例启动即退出（`CAExited`），根因是函数环境变量里留的是已轮换的旧 AK，OSS store 初始化失败后 `log.Fatalf` 直接结束进程。

## [0.1.0-alpha.2] - 2026-12-06

### Added

- 对象存储后端（`QTCLOUD_CREATE_STORE=oss`）：内容落 OSS 桶 `qtcloud-create-provider`，`tenants.json` / `categories.json` / `creatives.json` 各一个对象；容器回收数据仍在
- `cmd/seed-oss`：把 `seed/` 直接装进内容桶，部署流水线用它装内容，不过 HTTP
- 部署管线 `deploy-provider.yml`（`provider/*` tag → 镜像推 ACR → terraform apply 到 FC 3.0 → 装内容）与 `manifests/terraform`（FC 函数、HTTP 触发器、RAM 角色、内容桶）

## [0.1.0-alpha.1] - 2026-12-06

### Added

- 服务骨架：`cmd/server` 起租户 → 类别 → 创意三级内容 API（List / Get / Create / Put / Delete），CORS 全放行，`/healthz` 健康检查
- 实体契约 `internal/domain`：`Tenant`、`Category`、`Creative`（含 `Document` / `Section`），字段与 Lite 的 `models/*.ts` 一一对应
- 存储 `internal/store`：内存后端（默认）与本地文件后端（`QTCLOUD_CREATE_STORE=local`），四个动作换后端不惊动 handler 与前端
- 上传通道：`PUT /{resource}/{name}` 覆盖写，`cmd/seed` 把 `seed/` 下的 JSON 批量上传，可重复跑
- 首条内容：量潮科技 → 量潮课堂 → 编程课宣传片（创意简报、导演阐述两篇）
