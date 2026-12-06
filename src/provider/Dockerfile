# 创意云 provider：多阶段构建，镜像只跑服务、不带内容数据。
# 内容由 seed 上传（本地文件或对象存储后端），服务启动时读出——
# 数据不进镜像：改内容不需要重建镜像，也不会有两份事实源。

FROM golang:1.26-alpine AS build

WORKDIR /src

ARG GOPROXY=https://goproxy.cn,direct
ENV GOPROXY=${GOPROXY}

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/create-server ./cmd/server
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/create-seed ./cmd/seed
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/create-seed-oss ./cmd/seed-oss

FROM alpine:3.20

RUN addgroup -S app && adduser -S -G app app
COPY --from=build /out/create-server /usr/local/bin/create-server
COPY --from=build /out/create-seed /usr/local/bin/create-seed
COPY --from=build /out/create-seed-oss /usr/local/bin/create-seed-oss

USER app
EXPOSE 8080

# 启动即服务：内容由 seed 上传，容器不 seed、不改数据
CMD ["/usr/local/bin/create-server"]
