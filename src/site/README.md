# 量潮创意云站点（site）

产品主页。React + TypeScript + Vite。

定位：**一句话、几件功能、几个入口**。不摆版本号，不列内容清单——看内容去 Lite，改内容去 Studio。

## 开发

```bash
npm install
npm run dev      # 本地起服务
npm run test     # 组件测试（vitest + testing-library）
npm run lint
npm run build    # 产物在 dist/，发布时上传 OSS
```

## 页面结构

三节，没有页脚：

1. **首屏**——一句话 + 唯一主行动「去看看」，指向 Lite
2. **它能做什么**——四张卡：按三级组织、一条创意一条记录、编辑完就提交、一个来源供三处用
3. **从哪儿进**——Lite（在线链接）、Studio（`flutter run`）、CLI（`cargo install`）、Provider（API 路径）

页面不取内容服务的任何数据，没有构建期注入。

## 发布

推送 `site/*` tag 触发 [deploy-site.yml](../../.github/workflows/deploy-site.yml)：构建 → 上传 OSS 桶 `qtcloud-create-site` → 刷新 CDN `site.create.cloud.quanttide.com`。域名与证书由 `../../scripts/configure-site-cdn.sh` 一次性配置。
