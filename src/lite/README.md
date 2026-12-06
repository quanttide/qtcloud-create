# 量潮创意云 Lite

量潮创意工作的只读展示站：**打开就看交付单元的文档**，不做层级导航，页尾不留文字提示。按 `qtclass` 的 `src/lite` 惯例初始化（契约静态先行、一文件一对象、微信式顶栏），只换载体不改写文字。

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
├── models/unit.ts       # 交付单元契约（含 Document / Section）
├── pages/Unit.tsx       # 单页：单元下的文档竖排直出（页尾无文字提示）
├── components/AppBar.tsx
└── routes.ts            # 路由路径的唯一来源：只有根路径
```

## 数据面

三级：**租户 → 类别 → 交付单元**，单元下按文档分篇（如创意简报、导演阐述）。

契约静态先行：页面只认 `models/` 的形状，数据源当前为仓内静态载荷；provider 接通后换数据源，页面不动。不设发布态——目录即语义，磁盘上没有目录，界面上就不出现（`docs/dev-guide` 原则 2）。

文字照抄事实源：交付单元的内容正本是领域档案仓里该单元目录下的文档，这里按文档逐篇抄成载荷（段落进 `paragraphs`，条目进 `items`，一级段标题进 `heading`）。代价是同一段文字存两处，改字必须两边一起改——这是「只换载体」的代价，不是待办。

## 上线

部署与 tag 归 `quanttide-site-release`，本目录不自行落版本、不自行打 tag；发布走 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`。
