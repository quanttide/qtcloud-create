# CHANGELOG

## [0.1.0-alpha.4] - 2026-12-06

### Changed

- 构建期注入正式 API 地址（`https://api.quanttide.com/qtcloud-create`，经网关到内容服务），线上操作台可读内容、可提交

## [0.1.0-alpha.3] - 2026-12-06

### Changed

- 线上页标题改为「量潮创意云 Studio」，描述与 manifest 名同步（原为工程名 `qtcloud_create_studio`）

## [0.1.0-alpha.2] - 2026-12-06

### Added

- 发布管线 `deploy-studio.yml`（`studio/*` tag → Flutter Web 构建 → OSS 桶 `qtcloud-create-studio` → CDN `studio.create.cloud.quanttide.com`）与一次性域配置脚本 `scripts/configure-studio-cdn.sh`

## [0.1.0-alpha.1] - 2026-12-06

### Added

- 初始化 `src/studio`（Flutter，仅 web 平台）：一条创意的操作台——左栏改文档、右栏即时预览、点提交写回内容服务
- 契约 `lib/models/creative.dart`：Tenant / Category / Creative / Document / Section，与 provider 及 Lite 的 models 一一对应
- 文档 Markdown 约定 `lib/services/creative_md.dart`：`#` 标题、`##` 段标题、段落按空行分、`-` 无序条目、`1.` 有序条目；空段、三级标题、空文档当场报错
- 内容服务客户端 `lib/services/api.dart`：`dart:io` 直连，读 `creatives` / `categories`，提交走 `PUT /creatives/{name}`；基址由 `--dart-define=API_BASE` 给定
- 提交前解析全部文档，有问题不提交并列出清单；提交失败把服务端错误原样摆出来
