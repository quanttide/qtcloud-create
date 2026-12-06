# qtcloud-create

量潮创意工作台——租户、工作区、素材/资源的三级浏览与管理。

## 结构

| 路径 | 说明 |
|------|------|
| `src/studio` | 操作台（Flutter）：一条创意的左编辑右预览，点提交写回内容服务 |
| `src/lite` | Lite 只读展示站（按 qtclass `src/lite` 惯例）：团队组织创意工作时一屏看一条创意的关键信息（租户 → 类别 → 创意），无层级导航 |
| `src/site` | 产品主页（React + Vite）：一句话、功能四张卡、四个入口 |
| `src/provider` | 内容服务端（Go）：租户 → 类别 → 创意三级内容的读接口与上传通道，Lite 由它取数 |
| `src/cli` | 命令行（Rust）：对着 provider 做 list / get / put / delete，改内容走这条路 |
| `.github/workflows/deploy-lite.yml` | 发布 Lite：`lite/*` tag → 构建 → OSS 桶 `qtcloud-create-lite` → CDN `lite.create.cloud.quanttide.com` |
| `.github/workflows/deploy-site.yml` | 发布主页：`site/*` tag → 构建 → OSS 桶 `qtcloud-create-site` → CDN `create.cloud.quanttide.com`（主域） |
| `.github/workflows/deploy-studio.yml` | 发布操作台：`studio/*` tag → Flutter Web 构建 → OSS 桶 `qtcloud-create-studio` → CDN `studio.create.cloud.quanttide.com` |
| `.github/workflows/deploy-provider.yml` | 发布内容服务：`provider/*` tag → 镜像推 ACR → Terraform 部署 FC → 装内容进桶 |
| `.github/workflows/build-cli.yml` | 发布命令行：`cli/*` tag → 三平台构建 → 二进制挂 GitHub Release |
| `scripts/configure-lite-cdn.sh` | Lite 站点基础设施一次性配置（CDN 域名、私有回源三件套、证书、DNS），幂等可重跑 |
| `scripts/configure-site-cdn.sh` | 站点（产品主页）的同款配置 |
| `scripts/configure-studio-cdn.sh` | 操作台（Flutter Web）的同款配置 |
| `docs/intro` | 是什么：定位、三级结构、边界 |
| `docs/user-guide` | 怎么用：操作与约定 |
| `docs/dev-guide` | 怎么开发：架构原则与加功能的判断 |
| `ROADMAP.md` | 阶段路线：探索期 → 验证期 → 正式期 |

## 许可

[Apache 2.0](LICENSE)
