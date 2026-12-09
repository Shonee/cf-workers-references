---
schema_version: 1
id: "compose"
title: "Docker Compose"
summary: "从安装 Compose 和启动第一个服务，到检查容器状态、跟踪日志和处理端口冲突。"
category: "cli"
version: "Docker Compose CLI（v2 / v5）"
lang: "zh-CN"
tags: ["容器","container"]
aliases: ["容器","container","docker-compose"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://docs.docker.com/reference/cli/docker/compose/","label":"技术手册"},{"id":"install","url":"https://docs.docker.com/compose/install/","label":"Compose 安装方式"},{"id":"quick","url":"https://docs.docker.com/compose/gettingstarted/","label":"Compose 入门"},{"id":"ports","url":"https://docs.docker.com/reference/compose-file/services/#ports","label":"服务端口映射"}]
---

# Docker Compose

## 安装与第一个服务

### 从配置文件到服务容器
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["quick"]} -->

`compose.yaml` 定义服务及镜像。后续在同一练习目录执行；`web` 是示例服务名。

### 安装 Compose 并检查引擎
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

- macOS（Homebrew）：执行 `brew install --cask docker-desktop` 安装并启动桌面端，或单独安装 CLI 插件 `brew install docker-compose`。
- Windows：安装并启动 Docker Desktop。
- Linux：已有 Engine 且已配置 Docker apt 源时，执行 `sudo apt install docker-compose-plugin`。其他发行版见[安装指南](https://docs.docker.com/compose/install/)。

```sh
docker compose version
docker info
```

`version` 应显示插件版本，`info` 应包含 Server。连接失败时先启动 Docker 引擎。

### 在本机启动一个网页服务
<!--ref:card {"id":"first-service","kind":"steps","priority":85,"width":"normal","source_ids":["quick","ports"]} -->

新建文件 `compose.yaml`，写入以下内容。示例只将端口绑定在本机。

```yaml
services:
  web:
    image: nginx:alpine
    ports:
      - "127.0.0.1:8080:80"
```

在文件所在目录运行，首次拉取镜像需要联网。访问 `http://127.0.0.1:8080` 应看到 nginx 欢迎页。

```sh
docker compose up -d
docker compose ps
```

练习结束，在同一目录执行 `docker compose down` 清理这次练习的容器和网络。

## 运行状态

### 列出全部服务容器
<!--ref:card {"id":"status","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

在项目目录运行。加上 --all 可看到已停止的容器。

```sh
docker compose ps --all
```

### 跟踪最近日志
<!--ref:card {"id":"logs","kind":"command","priority":80,"width":"normal","source_ids":["manual"]} -->

先读取最近 80 行，再持续输出。按 Ctrl+C 结束跟踪。

```sh
docker compose logs --tail 80 --follow
```

## 配置与诊断

### 检查最终配置
<!--ref:card {"id":"config","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual"]} -->

合并配置文件、解析变量并输出最终模型。分享结果前检查是否含敏感值。

```sh
docker compose config
```

### 列出服务名称
<!--ref:card {"id":"services","kind":"command","priority":80,"width":"normal","source_ids":["manual"]} -->

查到服务名后，可将它作为 logs 的最后一个参数以缩小范围。

```sh
docker compose config --services
```

## 进阶操作与解决方案

### 只查看一个服务的近期日志
<!--ref:card {"id":"service-log","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

访问示例网页后，在项目目录运行。服务名来自 YAML 的 `services`，访问记录中应能看到 GET 请求。

```sh
docker compose logs --since 10m --tail 20 web
```

### 解决宿主机端口已占用
<!--ref:card {"id":"port-conflict","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["ports","manual"]} -->

`port is already allocated` → 将映射改为 `127.0.0.1:8081:80` → 重新应用并确认宿主机端口：

```sh
docker compose up -d web
docker compose port web 80
```

输出应为 `127.0.0.1:8081`，再用这个新端口访问。

### Docker Compose 常用命令速查
<!--ref:card {"id":"commands","kind":"command","priority":88,"width":"wide","source_ids":["manual"]} -->

| 命令 | 作用 | 说明 |
| --- | --- | --- |
| `docker compose up -d` | 后台创建并启动服务 | 加 `--build` 强制重新构建镜像 |
| `docker compose down` | 停止并移除容器与网络 | 加 `-v` 同时清理匿名/命名卷 |
| `docker compose ps` | 查看服务容器状态 | 加 `-a` 包含已退出容器 |
| `docker compose logs -f` | 持续跟踪服务日志 | 末尾加服务名只看单服务（如 `web`） |
| `docker compose exec <svc> sh` | 进入运行中容器终端 | 可替换为 `bash` 或执行单条命令 |
| `docker compose restart` | 重启已创建的容器 | 仅修改挂载配置时使用，改 YAML 需用 `up -d` |
| `docker compose pull` | 拉取最新远端镜像 | 随后执行 `up -d` 平滑重建 |
| `docker compose config` | 校验并展开合并后配置 | 排查 `.env` 变量插值问题 |
