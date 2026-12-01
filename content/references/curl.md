---
schema_version: 1
id: "curl"
title: "curl"
summary: "查看响应头、区分 HTTP 错误，并给请求设置超时。"
category: "workflow"
version: "curl 7.32+"
lang: "zh-CN"
tags: ["HTTP","请求"]
aliases: ["HTTP","请求","网络"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://curl.se/docs/manpage.html","label":"技术手册"}]
---

# curl

## 请求与响应

### 只获取响应头
<!--ref:card {"id":"headers","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

发送 HEAD 请求，可用于查看缓存和重定向信息。

```sh
curl --head https://example.com
```

### 只输出状态码
<!--ref:card {"id":"status","kind":"command","priority":80,"width":"normal","source_ids":["manual"]} -->

丢弃正文并输出最终响应的 HTTP 状态码。示例适用于 POSIX shell。

```sh
curl -sS -o /dev/null -w '%{http_code}\n' https://example.com
```

## 超时与排错

### 限制请求耗时
<!--ref:card {"id":"timeout","kind":"parameters","priority":95,"width":"normal","source_ids":["manual"]} -->

连接阶段最多 3 秒，整个操作最多 10 秒。

```sh
curl --connect-timeout 3 --max-time 10 https://example.com
```

### 让 HTTP 错误可检测
<!--ref:card {"id":"fail","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["manual"]} -->

常见的 4xx 和 5xx 响应会使 --fail 返回非零退出码。

```sh
curl --fail --silent --show-error https://example.com
```
