---
schema_version: 1
id: "docker-cli"
title: "Docker CLI"
summary: "容器与镜像全生命周期核心命令：镜像构建打标、容器运行进入、日志实时查看、网络卷检查与磁盘清理。"
category: "cli"
version: "Docker Engine / CLI 24+"
lang: "zh-CN"
tags: ["Docker", "容器", "镜像", "DevOps", "CLI"]
aliases: ["docker", "docker run", "docker build", "docker ps", "docker exec", "docker logs"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: null
sources:
  - { id: "cli", url: "https://docs.docker.com/reference/cli/docker/", label: "Docker CLI 官方参考" }
  - { id: "build", url: "https://docs.docker.com/reference/cli/docker/buildx/build/", label: "docker build 手册" }
---

# Docker CLI

## 核心工作流与安装确认

### macOS（Homebrew）安装与状态验证
<!--ref:card {"id":"install","kind":"steps","priority":98,"width":"normal","source_ids":["cli"]} -->

macOS 可直接通过 Homebrew 安装 Docker Desktop，或用轻量方案 `docker` CLI + `colima`：

```bash
# 方案 1：安装完整 Docker Desktop（含 GUI 与引擎）
brew install --cask docker-desktop

# 方案 2：轻量命令行组合（无需 Docker Desktop）
brew install docker colima
colima start

# 验证客户端与守护进程均已就绪
docker --version && docker info
```

### 镜像、容器与运行态流转
<!--ref:card {"id":"lifecycle","kind":"note","priority":95,"width":"normal","source_ids":["cli"]} -->

```mermaid
flowchart LR
  Dockerfile["Dockerfile"] -->|docker build| Image["本地镜像"]
  Image -->|docker run| Container["运行中容器"]
  Container -->|docker exec / logs| Debug["调试与日志"]
```

- 验证守护进程状态：`docker version` 与 `docker info`；Windows / macOS 确保 Docker Desktop 或 Colima 已启动。

## 镜像与容器常用操作

### 镜像构建、拉取与推送
<!--ref:card {"id":"images","kind":"command","priority":90,"width":"normal","source_ids":["cli","build"]} -->

```bash
# 使用当前目录 Dockerfile 构建并打标
docker build -t app:v1 .

# 多架构构建并推送（Buildx）
docker buildx build --platform linux/amd64,linux/arm64 -t org/app:v1 --push .

# 查看与清理本地镜像
docker images
docker rmi app:v1
```

### 运行、进入终端与实时日志
<!--ref:card {"id":"containers","kind":"command","priority":95,"width":"wide","source_ids":["cli"]} -->

```bash
# 后台启动容器并映射端口与目录
docker run -d --name api -p 8080:8080 -v "$PWD:/app" --restart unless-stopped nginx:alpine

# 查看运行中容器（加 -a 包含已退出容器）
docker ps -a

# 实时跟踪最近 100 行日志
docker logs -f --tail 100 api

# 进入容器交互式 Shell
docker exec -it api sh
```

### 高频核心命令速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["cli"]} -->

| 命令 | 用途 | 常用参数 / 示例 |
| --- | --- | --- |
| `docker build` | 从 Dockerfile 构建镜像 | `docker build -t img:tag .` |
| `docker run` | 创建并启动新容器 | `-d` 后台、`-p 宿主机:容器`、`--rm` 退出删除 |
| `docker ps` | 查看容器列表与端口映射 | `docker ps -a` 显示全部状态 |
| `docker exec` | 在已运行容器内执行命令 | `docker exec -it <id> sh` |
| `docker logs` | 拉取或持续跟踪容器标准输出 | `docker logs -f --tail 200 <id>` |
| `docker inspect` | 查看容器/镜像/网络底层 JSON 元数据 | `docker inspect <id>` |
| `docker compose` | 多容器编排（详见 Docker Compose 专页） | `docker compose up -d` |
| `docker system df / prune` | 查看磁盘占用或清理悬空资源 | `docker system prune -f` |

## 排查

### 守护进程未连接或磁盘膨胀
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["cli"]} -->

- `Cannot connect to the Docker daemon`：检查 Docker Desktop / Colima 是否启动，或确认 `DOCKER_HOST` / `docker context ls` 指向正确的 socket。
- 构建缓存与退出容器长期占满磁盘：先用 `docker system df` 定位大头，再执行 `docker container prune`、`docker image prune` 或 `docker builder prune` 按类别释放空间。
