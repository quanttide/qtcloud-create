# CHANGELOG

## [0.1.0-alpha.1] - 2026-12-06

### Added

- 服务骨架：`cmd/server` 起租户 → 类别 → 创意三级内容 API（List / Get / Create / Put / Delete），CORS 全放行，`/healthz` 健康检查
- 实体契约 `internal/domain`：`Tenant`、`Category`、`Creative`（含 `Document` / `Section`），字段与 Lite 的 `models/*.ts` 一一对应
- 存储 `internal/store`：内存后端（默认）与本地文件后端（`QTCLOUD_CREATE_STORE=local`），四个动作换后端不惊动 handler 与前端
- 上传通道：`PUT /{resource}/{name}` 覆盖写，`cmd/seed` 把 `seed/` 下的 JSON 批量上传，可重复跑
- 首条内容：量潮科技 → 量潮课堂 → 编程课宣传片（创意简报、导演阐述两篇）
