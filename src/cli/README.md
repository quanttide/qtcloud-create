# qtcloud-create CLI

量潮创意云命令行：读写内容服务的租户 / 类别 / 创意。内容的正本是创意工作档案仓，经 provider 上传；CLI 是把「看、改、传、删」做在命令行上的操作工具。

## 安装

```bash
cargo install --path .
```

## 用法

基址默认正式 API `https://api.quanttide.com/qtcloud-create`（经 API 网关到内容服务）；本地调试用 `QTCLOUD_CREATE_API_BASE` 或 `--base` 指向 `http://localhost:8080`。

```bash
# 看：三级内容全表
qtcloud-create api list tenants
qtcloud-create api list categories
qtcloud-create api list creatives

# 看单条
qtcloud-create api get creatives vibe-coding

# 传：PUT 覆盖写，名字以参数为准（JSON 里的 name 会被覆盖），打印服务端保存后的结果
qtcloud-create api put creatives vibe-coding ./vibe-coding.json

# 删
qtcloud-create api delete creatives vibe-coding
```

对着正式 API 走一遍（不用起服务）：

```bash
# 传、看、删
qtcloud-create api put creatives vibe-coding ./vibe-coding.json
qtcloud-create api list creatives
qtcloud-create api delete creatives vibe-coding
```

## 退出码

| 码 | 含义 |
|:--:|------|
| 0 | 跑通 |
| 1 | 请求失败（含 404、422） |
| 2 | 用法或输入错（未知资源、JSON 读不出） |

## 开发

```bash
cargo build
cargo test
cargo clippy --all-targets -- -D warnings
```
