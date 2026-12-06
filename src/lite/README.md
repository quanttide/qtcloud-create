# 量潮创意云 Lite

量潮创意工作的只读展示站：团队组织创意工作时，**打开就看交付单元的关键信息**——创意简报与导演阐述两篇全文直排。不上树的是操作过程（怎么改的、谁在什么时候做了什么），那是日志与提交历史的事。按 `qtclass` 的 `src/lite` 惯例初始化（契约静态先行、一文件一对象、微信式顶栏），只换载体不改写文字。

## 开发

```bash
npm install
npm run dev      # 本地预览
npm run build    # tsc + vite 构建
npm run lint
npm test
```

## 结构

```
data/tenants/            # 租户载荷（一文件一租户）
data/categories/         # 类别载荷（一文件一类别，挂在租户下）
data/units/              # 交付单元载荷（一文件一单元，documents 按阅读顺序列篇目）
src/
├── models/tenant.ts     # 租户契约：创意项目属于谁
├── models/category.ts   # 类别契约：租户下的业务类别（qtclass）
├── models/creative.ts       # 交付单元契约（含 Document / Section）
├── pages/Unit.tsx       # 单页：单元下的文档全文直排（页尾无文字提示）
├── components/AppBar.tsx
└── routes.ts            # 路由路径的唯一来源：只有根路径
```

## 数据面

三级：**租户 → 类别 → 创意**（一条片子就是一条 creative）。一条创意下按文档分篇（创意简报、导演阐述），一篇文档 = 一串带标题的段，段内是段落或条目。

契约静态先行：页面只认 `models/` 的形状。数据源已接上 provider（同仓 `src/provider`）：构建期设置 `VITE_API_BASE` 即从服务端取 `creatives`、`categories`，未设置或取数失败则退回仓内静态载荷，页面不白屏、不改契约。不设发布态——目录即语义，磁盘上没有目录，界面上就不出现（`docs/dev-guide` 原则 2）。

内容上传一律经 provider（`src/provider` 的 `PUT /creatives/{name}`，`cmd/seed` 批量推送），Lite 只读。

文字照抄事实源：文档的正本是领域档案仓里该单元目录下的两篇 md，这里按段抄成载荷（段落进 `paragraphs`，条目进 `items`，段标题进 `heading`）。代价是同一段文字存两处，改字必须两边一起改——这是只换载体的代价，不是待办。

## 上线

部署与 tag 归 `quanttide-site-release`，本目录不自行落版本、不自行打 tag；发布走 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`。
