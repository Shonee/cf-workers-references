---
schema_version: 1
id: "compose"
title: "Docker Compose"
summary: "从安装 Compose 和启动第一个服务，到检查容器状态、跟踪日志和处理端口冲突。"
category: "platform"
version: "Docker Compose CLI（v2 / v5）"
lang: "zh-CN"
tags: ["容器","container"]
aliases: ["容器","container","docker-compose"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://docs.docker.com/reference/cli/docker/compose/","label":"技术手册"},{"id":"install","url":"https://docs.docker.com/compose/install/","label":"Compose 安装方式"},{"id":"quick","url":"https://docs.docker.com/compose/gettingstarted/","label":"Compose 入门"},{"id":"ports","url":"https://docs.docker.com/reference/compose-file/services/#ports","label":"服务端口映射"}]
---

# Docker Compose

## 安装与第一个服务

### 从配置文件到服务容器
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["quick"]} -->

Compose 用一个 YAML 文件描述一组服务。服务名是日后查状态和日志用的名字，镜像定义要启动的软件。以下示例在独立练习目录里操作，使用同一份 `compose.yaml`。

### 安装 Compose 并检查引擎
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

macOS / Windows 安装并启动 Docker Desktop，其中包含 Compose。Linux 已有 Docker Engine 时，按 [官方安装页](https://docs.docker.com/compose/install/) 选择 Compose 插件。配置好 Docker 的 apt 软件源后可运行 `sudo apt install docker-compose-plugin`。

```sh
docker compose version
docker info
```

第一条验证插件；第二条应输出 Server 信息。如果只显示客户端信息并报连接错误，先启动 Docker Desktop 或 Linux 的 Docker 服务。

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

若启动时提示 `port is already allocated`，把示例映射改为 `127.0.0.1:8081:80`，保留容器端口 80。在同一目录重新应用配置，然后查询实际地址。

```sh
docker compose up -d web
docker compose port web 80
```

输出应为 `127.0.0.1:8081`，再用这个新端口访问。
