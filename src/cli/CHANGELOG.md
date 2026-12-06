# CHANGELOG

## [0.1.0-alpha.3] - 2026-12-06

### Changed

- 默认基址改为正式 API `https://api.quanttide.com/qtcloud-create`（经 API 网关到内容服务）；本地调试用 `QTCLOUD_CREATE_API_BASE` 覆盖

## [0.1.0-alpha.2] - 2026-12-06

### Added

- 发布管线 `build-cli.yml`（`cli/*` tag → 三平台构建 → 二进制挂到 GitHub Release；配了 `CRATES_API_TOKEN` 时同时发 crates.io）

## [0.1.0-alpha.1] - 2026-12-06

### Added

- 初始化 `src/cli`：`qtcloud-create` 命令，`api` 子命令提供 list / get / put / delete 四个动作
- 接入 provider：三条资源路径 `tenants` / `categories` / `creatives`，基址由 `QTCLOUD_CREATE_API_BASE` 或 `--base` 给定，默认本机 `:8080`
- 上传与 provider 的 `cmd/seed` 等价：`PUT /{resource}/{name}` 覆盖写，名字以命令参数为准，打印服务端保存后的实体
- 退出码：0 跑通、1 请求失败、2 用法或输入错
