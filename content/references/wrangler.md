---
schema_version: 1
id: "wrangler"
title: "Workers 静态资源"
summary: "准备 Wrangler 与本地静态文件，运行第一个站点，验证部署产物和缺失页面的 HTTP 响应。"
category: "platform"
version: "Wrangler 4.x"
lang: "zh-CN"
tags: ["Cloudflare","部署"]
aliases: ["Cloudflare","部署","Workers"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developers.cloudflare.com/workers/static-assets/","label":"技术手册"},{"id":"install","url":"https://developers.cloudflare.com/workers/wrangler/install-and-update/","label":"Wrangler 安装与版本"},{"id":"routing","url":"https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/","label":"静态资源 HTML 路由"}]
---

# Workers 静态资源

## 环境准备与第一个站点

### 区分构建目录与发布工具
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

静态资源是可直接返回给浏览器的 HTML、CSS、脚本等文件。Wrangler 读取配置中的目录，为这些文件提供本地预览或部署。使用 Astro 等框架时先构建站点；练习时可以直接写两个 HTML 文件。

### 在项目内安装 Wrangler 4
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

先准备受支持的 Node.js 和 npm（本仓库使用 Node.js 24）。在空练习目录中运行以下命令；已有 package.json 时跳过第一条。

```sh
npm init -y
npm install --save-dev wrangler@4
npx wrangler --version
```

确认输出主版本为 4。后续命令都从这个目录运行，以使用项目安装的版本。

### 创建可以直接预览的静态文件
<!--ref:card {"id":"first-site","kind":"steps","priority":85,"width":"normal","source_ids":["manual"]} -->

在练习项目用 POSIX shell 执行；Windows 也可用编辑器创建同名文件。以下命令会写入练习目录的 dist。

```sh
mkdir -p dist
printf '<h1>Reference demo</h1>\n' > dist/index.html
printf '<h1>Page missing</h1>\n' > dist/404.html
```

把下组「指定资源目录」的 JSON 保存为根目录的 `wrangler.jsonc`。运行 `npx wrangler dev --local`，打开终端显示的地址，应看到 Reference demo。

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

## 进阶：发布前检查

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

## 路由诊断

### 缺失页面为何返回首页或错误内容
<!--ref:card {"id":"verify-fallback","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual","routing"]} -->

若访问不存在的地址却显示首页，核对 `assets.not_found_handling` 是否为 `404-page`，同时确认实际发布目录中存在 404.html。保存配置并重新开始本地预览。按终端给出的端口测试（下例为 8787）：

```sh
curl -i http://localhost:8787/
curl -i http://localhost:8787/no-such-reference-page
```

练习项目的第一条应返回 200 和 Reference demo，第二条应返回 404 和 Page missing。
