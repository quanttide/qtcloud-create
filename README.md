# qtcloud-create

量潮创意工作台——租户、工作区、素材/资源的三级浏览与管理。

## 结构

| 路径 | 说明 |
|------|------|
| `src/studio` | 工作台界面（初始化骨架）：租户 → 工作区 → 素材/资源三级浏览 |
| `src/lite` | Lite 只读展示站（按 qtclass `src/lite` 惯例）：团队组织创意工作时一屏看交付单元的关键信息（租户 → 类别 → 交付单元），无层级导航 |
| `.github/workflows/deploy-lite.yml` | 发布 Lite：`lite/*` tag → 构建 → OSS 桶 `qtcloud-create-lite` → CDN `lite.create.cloud.quanttide.com` |
| `scripts/configure-lite-cdn.sh` | 站点基础设施一次性配置（CDN 域名、私有回源三件套、证书、DNS），幂等可重跑 |
| `docs/intro` | 是什么：定位、三级结构、边界 |
| `docs/user-guide` | 怎么用：操作与约定 |
| `docs/dev-guide` | 怎么开发：架构原则与加功能的判断 |
| `ROADMAP.md` | 阶段路线：探索期 → 验证期 → 正式期 |

## 许可

[Apache 2.0](LICENSE)
