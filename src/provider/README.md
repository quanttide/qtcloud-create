# qtcloud-create-provider

量潮创意云内容服务端：租户 → 类别 → 创意，三级内容由它下发，也由它接收上传。Lite 通过它取数。

## 技术栈

- Go 1.26+，纯标准库 `net/http`，无外部依赖
- 存储后端：`memory`（默认，重启即丢）与 `local`（落 `{dir}/{table}.json`）；对象存储待部署形态定下来再接

## 运行

```bash
# 内存后端
go run ./cmd/server

# 落文件（本地端到端核对用）
QTCLOUD_CREATE_STORE=local QTCLOUD_CREATE_STORE_DIR=./data go run ./cmd/server

# 上传内容（PUT 覆盖写，可重复跑）
go run ./cmd/seed -base http://localhost:8080 -dir ./seed
```

环境变量：

| 变量 | 默认 | 说明 |
|------|------|------|
| `LISTEN_ADDR` | `:8080` | 监听地址 |
| `QTCLOUD_CREATE_STORE` | `memory` | `memory` 或 `local` |
| `QTCLOUD_CREATE_STORE_DIR` | `./data` | `local` 后端的目录 |

## 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/tenants` `/categories` `/creatives` | 列表，按名字升序 |
| GET | `/tenants/{name}` 等 | 单条，缺则 404 |
| POST | `/tenants` `/categories` `/creatives` | 新增，重名 409 |
| PUT | `/tenants/{name}` 等 | 上传（覆盖写，名字以路径为准） |
| DELETE | `/tenants/{name}` 等 | 删除，缺则 404 |
| GET | `/healthz` | 健康检查 |

名字即 id，与档案仓的目录同名。CORS 全放行——Lite 与服务不同源，前端直接取数。

## 正式入口

公网经 API 网关统一入口：`https://api.quanttide.com/qtcloud-create`（路径前缀 `/qtcloud-create` → 本服务的 `/tenants`、`/categories`、`/creatives`）。网关 API 定义在 quanttide-platform 的 `scripts/api-gateway/deploy.sh`。

## 测试

```bash
go test ./... -count=1 -cover
```

## 与档案仓的关系

内容正本是创意工作档案仓里的目录（`quanttide-tech/qtclass/vibe-coding/` 这一类）；`seed/` 是上传用的快照，服务端只存副本，不产生第二份正本。
