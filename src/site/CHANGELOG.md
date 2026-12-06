# CHANGELOG

## [0.1.0-alpha.3] - 2026-12-06

### Changed

- 主页改挂主域 `create.cloud.quanttide.com`（原 `site.create.cloud.quanttide.com` 撤下）：产品首页就是主域首页，不另开 site 子域

## [0.1.0-alpha.2] - 2026-12-06

### Changed

- 入口一节改成「怎么用上它」：网页版（打开就用）、桌面操作台与命令行版（随发版提供安装包）——不再出现 `flutter run`、`cargo install`、API 路径这类开发者信息

### Added

- 发布管线 `deploy-site.yml`（`site/*` tag → OSS 桶 `qtcloud-create-site` → CDN `site.create.cloud.quanttide.com`）与一次性域配置脚本 `scripts/configure-site-cdn.sh`

## [0.1.0-alpha.1] - 2026-12-06

### Added

- 初始化 `src/site`（React + TypeScript + Vite）：产品主页三节——首屏一句话与主行动、它能做什么四张卡、从哪儿进四个入口
- 入口给到可用的路径：Lite 在线链接、Studio 的 `flutter run -d chrome`、CLI 的 `cargo install --path src/cli`、Provider 的 `GET /creatives`
- 组件测试四条：首屏与主行动指向、功能四件、入口齐全、不摆版本号
