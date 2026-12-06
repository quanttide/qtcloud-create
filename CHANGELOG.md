# CHANGELOG

所有显著变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)。

版本遵循语义化版本规范：0.0.x（探索期）→ 0.x.y（验证期）→ x.y.z（正式期）

---

- provider 补对象存储后端与 `cmd/seed-oss`，新增 `deploy-provider.yml` 与 `manifests/terraform`（FC 3.0 + 内容桶 + RAM 角色）
- 新增 `build-cli.yml`：`cli/*` tag → 三平台二进制 → GitHub Release
- 上线管线补齐：`deploy-site.yml`（site/*）、`deploy-studio.yml`（studio/*），各配一次性域配置脚本 `scripts/configure-site-cdn.sh`、`configure-studio-cdn.sh`；site 与 studio 的 OSS 桶、CDN 域名、证书、DNS 已建好
- site 入口一节改成「怎么用上它」：只讲访问与安装方式，去掉命令、路径、环境变量这类开发者信息
- 主页域改挂主域 `create.cloud.quanttide.com`，撤下 `site.create.cloud.quanttide.com`
- 新增 `src/site`（React + TypeScript + Vite）：产品主页——首屏一句话与主行动、功能四张卡、Lite / Studio / CLI / Provider 四个入口
- 新增 `src/studio`（Flutter）：一条创意的操作台——左栏改文档、右栏即时预览、提交走 `PUT /creatives/{name}`；文档 Markdown 约定与解析当场报错
- 新增 `src/cli`（Rust，`qtcloud-create`）：`api` 子命令 list / get / put / delete，接入 provider 三条资源路径，退出码 0 跑通 / 1 请求失败 / 2 用法错
- 新增 `src/provider`（Go，纯标准库）：租户 → 类别 → 创意三级内容 API 与上传通道（`PUT /creatives/{name}`），内存/本地文件两种存储后端，`cmd/seed` 批量上传
- Lite 接上 provider：构建期 `VITE_API_BASE` 取数，取不到退回静态载荷；契约改名 Unit → Creative，接口路径 `/creatives`
- Lite 下架原始漫画、改放交付单元的关键信息：租户 → 类别 → 交付单元三级，量潮科技 / 量潮课堂 / 编程课宣传片（立意、受众、结构、验收、篇目），全文不上树
- Lite 改名「量潮创意云」并删掉页尾文字提示：顶栏与 `<title>` 同步，`pages/About.tsx` 移除

- 改为直接展示：撤下宣传册成片与租户 → 工作区 → 素材三层导航，单页直出两章原始分格八页（`public/works/`，字节与 `data/context/profile/panels/` 一致），「关于」接在页尾不另开页

- qtcloud-create 上线 Lite：新增 `deploy-lite.yml`（`lite/*` tag 触发）与站点基础设施（OSS 桶 `qtcloud-create-lite`、CDN `lite.create.cloud.quanttide.com`、单域名证书与 DNS）

- 初始化 `src/lite/`：按 qtclass Lite 惯例的只读陈列站（租户 → 工作区 → 素材三级导航、契约静态先行），上架《职场言情》咖啡厅重逢漫画初稿

- 初始化 `src/studio/`：工作台界面骨架（工作区列表、迭代时间线、素材面板与生成画布）

- 定位收敛：工作台只要租户、工作区、素材/资源三级，去掉时间线等其余设计

- 新增 `docs/intro`、`docs/user-guide`、`docs/dev-guide`（三视角）与 `ROADMAP.md`

## [Unreleased]
- 许可证改为 Apache 2.0（原 CC BY 4.0）：LICENSE 与 README 许可行同步

- 初始化仓骨架（README、CHANGELOG、LICENSE）
