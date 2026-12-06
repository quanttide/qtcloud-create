# CHANGELOG

所有显著变更都将记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.0.0/)。

---

## [Unreleased]

- 构建期接上正式 API（`https://api.quanttide.com/qtcloud-create`，经网关到内容服务）：`VITE_API_BASE` 由发布流水线注入，页面取线上内容
- 数据源接上 provider：新增 `provider.ts`（构建期 `VITE_API_BASE`）与 `content.ts`（provider 优先、静态载荷兜底），取数失败不白屏
- 契约改名：交付单元 `Unit` → 创意 `Creative`（`models/creative.ts`、`data/creatives/`、`pages/Creative.tsx`），接口路径 `/creatives`
- 下架原始漫画八页（`public/works/` 整目录删除），上架交付单元的文档：租户 → 类别 → 交付单元三级，契约换成 `models/category.ts`、`models/unit.ts`（含 Document / Section），页面由 `pages/Comic.tsx` 换成 `pages/Unit.tsx`
- 上架量潮科技 / 量潮课堂 / 编程课宣传片：创意简报与导演阐述两篇全文直排；不上树的是操作过程（改动经过、执行日志）
- 改名「量潮创意云 Lite」（顶栏与页面标题、meta 描述同步），删掉页尾「关于」文字提示与 `pages/About.tsx`
- 改为直接展示：单页直出两章原始分格八页（源自 `quanttide-context-of-creative-work` 的 `profile/panels/`，字节一致），去掉租户 → 工作区 → 素材三层导航与页签
- ~~上架《职场言情》咖啡厅重逢漫画初稿（7 格，源自 `brochure/photo.jpeg`）~~ 已撤下：那是宣传册成片，改上原始分格
- 初始化 `src/lite/`：按 qtclass Lite 惯例的只读展示——契约静态先行（`models/workspace.ts`、`models/tenant.ts`）、一文件一对象载荷、微信式顶栏
