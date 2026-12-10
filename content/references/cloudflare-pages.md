---
schema_version: 1
id: "cloudflare-pages"
title: "Cloudflare Pages"
summary: "Cloudflare Pages Git 自动构建、Direct Upload、_redirects/_headers、Pages Functions、外部 DNS 域名与迁移 Workers 指南。"
category: "platform"
version: "Cloudflare Pages"
lang: "zh-CN"
tags: ["Cloudflare", "Pages", "静态托管", "Functions", "迁移"]
aliases: ["cloudflare pages", "pages functions", "_redirects", "_headers", "direct upload", "pages.dev"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-10"
last_verified_at: null
sources:
  - { id: "pages", url: "https://developers.cloudflare.com/pages/", label: "Cloudflare Pages 文档" }
  - { id: "functions", url: "https://developers.cloudflare.com/pages/functions/", label: "Pages Functions 文档" }
  - { id: "domains", url: "https://developers.cloudflare.com/pages/configuration/custom-domains/", label: "Pages 自定义域名" }
  - { id: "migrate", url: "https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/", label: "迁移至 Workers 指南" }
  - { id: "limits", url: "https://developers.cloudflare.com/pages/platform/limits/", label: "Pages 平台限制文档" }
  - { id: "billing", url: "https://developers.cloudflare.com/billing/", label: "Cloudflare 账单与用量文档" }
  - { id: "newsnow", url: "https://github.com/newsnext/newsnow", label: "newsnext/newsnow" }
  - { id: "temp-email", url: "https://github.com/dreamhunter2333/cloudflare_temp_email", label: "cloudflare_temp_email" }
  - { id: "webstudio", url: "https://github.com/webstudio-is/webstudio", label: "webstudio-is/webstudio" }
  - { id: "repo", url: "https://github.com/Shonee/cf-workers-references", label: "Shonee/cf-workers-references" }
---

# Cloudflare Pages

## Git 自动托管、Direct Upload 与 Functions

### Git 驱动的多分支预览流水线
<!--ref:card {"id":"deploy-flow","kind":"note","priority":95,"width":"normal","source_ids":["pages"]} -->

```mermaid
flowchart LR
  Push["Git Push / PR"] --> Build["Pages 云端构建"]
  Build --> Preview["分支 Preview URL"]
  Build --> Prod["生产分支发布"]
```

- 每个非生产分支与 Pull Request 自动获得独立的 `<hash>.<project>.pages.dev` 预览地址；生产分支构建通过后自动更新主域名。

### 两种部署接入方式
<!--ref:card {"id":"deploy-modes","kind":"steps","priority":92,"width":"normal","source_ids":["pages"]} -->

1. **Git 集成（控制台自动构建）**：进入 **Workers & Pages → Create → Pages → Connect to Git**，授权 GitHub/GitLab 仓库，设置框架预设、`Build command`（如 `npm run build`）与 `Build output directory`（如 `dist`）。
2. **Direct Upload（CI 或本地直传产物）**：当需要自建 CI 测试流程或避免云端重装依赖时，本地/CI 构建出 `dist/` 后执行：

```sh
npx wrangler pages deploy dist --project-name my-site
```

- 多环境环境变量可在项目 **Settings → Variables and Secrets** 按 **Production / Preview** 分别配置。

### _redirects、_headers 与 Pages Functions
<!--ref:card {"id":"routing-functions","kind":"example","priority":90,"width":"wide","source_ids":["pages","functions"]} -->

将 `_redirects` 与 `_headers` 放进输出目录（如 `dist/`）即可声明静态重定向与响应头；若需服务端接口，在项目根目录新建 `functions/` 目录按文件路径自动映射路由：

```text
# dist/_redirects
/old-blog/*  https://example.com/posts/:splat  301

# dist/_headers
/assets/*
  Cache-Control: public, max-age=31536000, immutable
```

```js
// functions/api/hello.js -> 自动暴露 GET /api/hello
export async function onRequest(context) {
  const value = await context.env.MY_KV?.get('greeting');
  return Response.json({ message: value || 'hello from pages functions' });
}
```

## 自定义域名与迁移至 Workers

### 绑定自定义域名与外部 DNS 支持
<!--ref:card {"id":"custom-domains","kind":"steps","priority":94,"width":"wide","source_ids":["domains"]} -->

1. 在 Pages 项目进入 **Custom domains → Set up a custom domain**，输入域名（如 `docs.example.com`）。
2. **域名已在当前 Cloudflare 账号**：控制台会自动帮你新增 `CNAME` 解析记录指向 `<project>.pages.dev` 并自动完成 SSL 签发。
3. **域名仍在外部 DNS 服务商（Pages 独有优势）**：若无法将域名 NS 迁入 Cloudflare，只要在原 DNS 服务商为子域名添加 `CNAME` 指向 `<project>.pages.dev`（根域名需 DNS 厂商支持 CNAME 扁平化 / ALIAS），验证通过后即可接入。
4. 若域名久未生效，检查外部 DNS 是否存在旧 `A` 记录冲突、CAA 证书限制，或确保 Pages 侧 CNAME 目标拼写无误。

### 留守 Pages 还是迁移到 Workers Static Assets
<!--ref:card {"id":"migrate-workers","kind":"comparison","priority":92,"width":"wide","source_ids":["migrate"]} -->

Cloudflare 官方现已将 **Workers + Static Assets** 作为新项目的推荐主线；存量 Pages 项目可继续稳定运行，无需强制迁移。

| 决策要点 | 继续使用 Pages | 迁移到 Workers Static Assets |
| --- | --- | --- |
| 适用情景 | 已有站点运行稳定；或域名 NS 必须留在外部 DNS 服务商 | 全新全栈项目、需要 Durable Objects / Workflows / Cron / 多绑定整合 |
| 零停机切换域名的 3 步顺序 | 1. 先在 Workers 完成部署并在 `*.workers.dev` 验收可用 | 2. 删除旧 Pages 自定义域名并清理冲突 `CNAME` → 3. 立即为 Worker 添加该 Custom Domain |

## Pages 生态开源项目案例

### 典型 Pages 开源项目案例
<!--ref:card {"id":"oss-cases","kind":"example","priority":88,"width":"full","source_ids":["newsnow","temp-email","webstudio","repo"]} -->

| 开源项目 | 定位与场景 | Pages 落地架构与参考点 |
| --- | --- | --- |
| [newsnext/newsnow](https://github.com/newsnext/newsnow) | 高颜值实时热点新闻聚合站 | 一键接入 Cloudflare Pages 与 D1 数据库，配合 GitHub OAuth 同步个人关注列表 |
| [dreamhunter2333/cloudflare_temp_email](https://github.com/dreamhunter2333/cloudflare_temp_email) | 免费临时邮箱系统 | Pages 前端控制台 + Workers/Email Routing + D1 存储邮件，支持 Telegram 通知 |
| [webstudio-is/webstudio](https://github.com/webstudio-is/webstudio) | 开源可视化建站平台 | 支持导出静态站点与直连发布到 Cloudflare Pages / Workers |
| [Shonee/cf-workers-references](https://github.com/Shonee/cf-workers-references) | 本项目兼容模式 | 除默认 Workers Static Assets 外，亦内置 `deploy:pages` 脚本直接将 `dist/` 发布到 Pages |

## 免费与付费额度及查看入口

### Pages 免费/付费限额与用量查询位置
<!--ref:card {"id":"pages-limits","kind":"parameters","priority":90,"width":"full","source_ids":["limits","billing"]} -->

以下配额以 [Cloudflare Pages 平台限制](https://developers.cloudflare.com/pages/platform/limits/) 与控制台实时显示为准：

| 配额维度 | Free 套餐 | 付费套餐（Pro / Business / Workers Paid） |
| --- | --- | --- |
| 静态访问请求与带宽 | **不限请求次数与全球带宽** | **不限请求次数与全球带宽** |
| 每月构建次数与并发 | **500 次构建 / 月** · 1 并发构建 | Pro **5,000 次 / 月**（5 并发）；Business **20,000 次 / 月**（20 并发） |
| 单站点文件数量与大小 | 最多 **20,000 个文件**；单文件最大 **25 MiB** | 配置后最高可支持 **100,000 个文件**；单文件仍限 **25 MiB**（大资源建议放 R2） |
| Pages Functions 动态请求 | 计入账号 **Workers Free（10 万次/天、10ms CPU）** | 升级 **Workers Paid（$5/月起）** 后共享 1,000 万次/月请求额度 |
| 预览历史保留策略 | 保留最近 100 次部署或 30 天 | 保留最近 100 次部署或 30 天 |

- **查看入口**：在 **Workers & Pages → 目标 Pages 项目 → Deployments / Metrics** 查看当月构建消耗、部署记录与 Functions 调用量；在 **Manage Account → Billing → Subscriptions / Billable Usage** 查看付费订阅与明细。
