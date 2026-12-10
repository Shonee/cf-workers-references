---
schema_version: 1
id: "wrangler"
title: "Workers 静态资源"
summary: "准备 Wrangler 与本地静态文件，运行第一个站点，验证部署产物和缺失页面的 HTTP 响应。"
category: "cli"
version: "Wrangler 4.x"
lang: "zh-CN"
tags: ["Cloudflare","部署"]
aliases: ["Cloudflare","部署","Workers"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developers.cloudflare.com/workers/static-assets/","label":"技术手册"},{"id":"install","url":"https://developers.cloudflare.com/workers/wrangler/install-and-update/","label":"Wrangler 安装与版本"},{"id":"routing","url":"https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/","label":"静态资源 HTML 路由"},{"id":"api-token","url":"https://developers.cloudflare.com/fundamentals/api/get-started/create-token/","label":"Cloudflare API 令牌文档"}]
---

# Workers 静态资源

## 环境准备与第一个站点

### 区分构建目录与发布工具
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

`HTML / CSS / JS → dist/ → Wrangler 本地预览或部署`。框架项目先构建；练习可以直接创建 HTML。

- `wrangler`：Cloudflare 官方 CLI，用于管理与部署 Workers、Static Assets、R2、KV 与 D1。
- `create-cloudflare`（C3）：`npm create cloudflare@latest`，用于交互式初始化新项目。
- `cloudflared`：独立隧道守护程序，用于将本地端口或内网服务安全暴露到 Cloudflare Zero Trust / Tunnel。
- Cloudflare 账号与 DNS/SSL、Workers 绑定与 Pages 托管分别参见 `/r/cloudflare/`、`/r/cloudflare-workers/` 与 `/r/cloudflare-pages/`。

### 在项目内或全局安装 Wrangler 4
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

先准备受支持的 Node.js 和 npm（本仓库使用 Node.js 24）。团队项目推荐局部安装；也可全局安装或通过 Homebrew 安装：

```sh
# 1) 项目局部安装（推荐团队锁定版本）
npm init -y
npm install --save-dev wrangler@4
npx wrangler --version

# 2) 全局 npm 或 macOS Homebrew 安装
npm install -g wrangler
brew install cloudflare-wrangler
wrangler login
```

确认输出主版本为 4。新建空项目可执行 `npx wrangler init`（或 `npm create cloudflare@latest`），已登录账号后再运行本地开发或发布。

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

### GitHub Actions 自动部署与 API 令牌
<!--ref:card {"id":"ci-deploy","kind":"steps","priority":75,"width":"wide","source_ids":["manual","api-token"]} -->

CI/CD 场景不要使用 Global API Key，应创建最小权限的 API Token 配合 GitHub Actions 使用：

1. 在 Cloudflare Dashboard **Workers & Pages** 右侧栏复制 32 位 `Account ID`（或运行 `npx wrangler whoami`）。
2. 进入 **My Profile → API Tokens → Create Token**，选择 **Edit Cloudflare Workers** 模板，限定当前账户后生成并立即复制令牌。
3. 在 GitHub 仓库 **Settings → Secrets and variables → Actions** 中保存 **Secrets** 与 **Variables**，并在工作流中注入环境变量运行 `npx wrangler deploy`：

```sh
CLOUDFLARE_ACCOUNT_ID="<Account_ID>" CLOUDFLARE_API_TOKEN="<API_Token>" npx wrangler deploy
```

- 本仓库（`site.yml`）使用仓库级 Variable `DEPLOY_WORKERS=true`、Variable `CLOUDFLARE_ACCOUNT_ID` 与 Secret `CLOUDFLARE_DEPLOY_TOKEN`。

## 路由诊断

### 缺失页面为何返回首页或错误内容
<!--ref:card {"id":"verify-fallback","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual","routing"]} -->

未知地址返回首页 → 确认 `assets.not_found_handling` 为 `404-page`，且 `dist/404.html` 存在 → 重启预览并复验（示例端口 8787）。

```sh
curl -i http://localhost:8787/
curl -i http://localhost:8787/no-such-reference-page
```

练习项目的第一条应返回 200 和 Reference demo，第二条应返回 404 和 Page missing。

### Wrangler 常用命令速查
<!--ref:card {"id":"commands","kind":"command","priority":88,"width":"wide","source_ids":["manual"]} -->

| 命令 | 作用 | 说明 |
| --- | --- | --- |
| `npx wrangler dev --local` | 启动本地 Workers 开发预览 | 验证路由、静态资源与 404 页面 |
| `npx wrangler deploy --dry-run` | 预演打包与触发器检查 | 只校验产物与体积，不发布到线上 |
| `npx wrangler deploy` | 上传并发布到 Cloudflare Workers | 配合 CI/CD Token 自动化执行 |
| `npx wrangler whoami` | 查看当前登录账号与 Account ID | 排查账户作用域与权限问题 |
| `npx wrangler deployments list` | 查看历史发布与 Version ID | 核对当前线上运行版本与作者 |
| `npx wrangler tail` | 实时拉取线上 Worker 运行日志 | 排查线上接口异常与控制台输出 |
| `npx wrangler secret put <KEY>` | 安全写入线上加密环境变量 | 切勿将密钥明文写入 `wrangler.jsonc` |
