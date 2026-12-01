---
schema_version: 1
id: "wrangler"
title: "Workers 静态资源"
summary: "配置静态资源目录，在本地核对 404 并预演部署。"
category: "platform"
version: "Wrangler 4.x"
lang: "zh-CN"
tags: ["Cloudflare","部署"]
aliases: ["Cloudflare","部署","Workers"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developers.cloudflare.com/workers/static-assets/","label":"技术手册"}]
---

# Workers 静态资源

## 资源与路由

### 指定资源目录
<!--ref:card {"id":"assets","kind":"example","priority":95,"width":"wide","source_ids":["manual"]} -->

将配置放在项目根目录。dist 中需要包含构建后的页面和 404.html。

```json
{
  "name": "reference-site",
  "compatibility_date": "2026-06-01",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "404-page"
  }
}
```

### 启动本地 Worker
<!--ref:card {"id":"local","kind":"command","priority":80,"width":"normal","source_ids":["manual"]} -->

先构建 dist，再在另一个终端请求本地地址。

```sh
npx wrangler dev --local
```

## 发布检查

### 核对未知路由
<!--ref:card {"id":"missing","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual"]} -->

响应应为 404，并显示项目自己的错误页面。

```sh
curl -i http://localhost:8787/missing-page
```

### 预演部署
<!--ref:card {"id":"dry-run","kind":"command","priority":80,"width":"normal","source_ids":["manual"]} -->

显示部署准备结果，不上传到生产环境。资源路由仍需用本地服务验证。

```sh
npx wrangler deploy --dry-run
```
