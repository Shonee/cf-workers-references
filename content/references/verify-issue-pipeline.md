---
schema_version: 1
id: verify-issue-pipeline
title: Redis CLI
summary: 连接 Redis 服务、读写键值与过期时间管理的常用命令速查。
lang: zh-CN
category: cli
tags:
  - Redis
  - CLI
aliases: []
version: Redis 7.x
status: draft
visibility: public
updated_at: 2026-12-05
last_verified_at: null
sources:
  - id: issue-3
    url: https://github.com/Shonee/cf-workers-references/issues/3
    label: "Issue #3"
---

# Redis CLI

## 基础操作

### 检测服务连通性
<!--ref:card {"id":"ping","kind":"command","priority":95,"width":"normal","source_ids":["issue-3"]} -->

执行以下命令检查连接是否正常。

```sh
redis-cli ping
```

### 读写带过期时间的键值并检查剩余 TTL
<!--ref:card {"id":"set-get-ttl","kind":"command","priority":90,"width":"normal","source_ids":["issue-3"]} -->

执行以下命令设置键值、读取键值并检查剩余 TTL。

```sh
redis-cli set demo:key "hello" EX 60
redis-cli get demo:key
redis-cli ttl demo:key
```
