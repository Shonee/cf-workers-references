---
schema_version: 1
id: "compose"
title: "Docker Compose"
summary: "从服务状态、实时日志到配置展开，检查一个 Compose 项目。"
category: "platform"
version: "Docker Compose CLI（v2 / v5）"
lang: "zh-CN"
tags: ["容器","container"]
aliases: ["容器","container","docker-compose"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://docs.docker.com/reference/cli/docker/compose/","label":"技术手册"}]
---

# Docker Compose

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
