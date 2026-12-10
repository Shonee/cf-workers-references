---
schema_version: 1
id: "vercel"
title: "Vercel"
summary: "Vercel 账号体系、Git 自动部署、环境变量分层、自定义域名 DNS/SSL 配置、平台能力矩阵与开源项目案例速查。"
category: "platform"
version: "Vercel Platform"
lang: "zh-CN"
tags: ["Vercel", "部署", "域名", "DNS", "Serverless"]
aliases: ["vercel", "vercel domains", "vercel dns", "A 记录", "CNAME", "Hobby", "Pro"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-10"
last_verified_at: null
sources:
  - { id: "docs", url: "https://vercel.com/docs", label: "Vercel 官方文档" }
  - { id: "domains", url: "https://vercel.com/docs/domains/working-with-domains/add-a-domain", label: "Vercel 官方域名配置" }
  - { id: "env", url: "https://vercel.com/docs/environment-variables", label: "Vercel 环境变量文档" }
  - { id: "cli", url: "https://vercel.com/docs/cli", label: "Vercel CLI 文档" }
  - { id: "pricing", url: "https://vercel.com/pricing", label: "Vercel 官方定价与套餐" }
  - { id: "limits", url: "https://vercel.com/docs/limits", label: "Vercel 平台限额说明" }
  - { id: "usage", url: "https://vercel.com/docs/pricing/manage-and-optimize-usage", label: "Vercel 用量与消费管理" }
  - { id: "nextjs", url: "https://github.com/vercel/next.js", label: "vercel/next.js" }
  - { id: "ai", url: "https://github.com/vercel/ai", label: "vercel/ai (AI SDK)" }
  - { id: "calcom", url: "https://github.com/calcom/cal.com", label: "calcom/cal.com" }
  - { id: "dub", url: "https://github.com/dubinc/dub", label: "dubinc/dub" }
  - { id: "lobechat", url: "https://github.com/lobehub/lobe-chat", label: "lobehub/lobe-chat" }
  - { id: "umami", url: "https://github.com/umami-software/umami", label: "umami-software/umami" }
---

# Vercel

## 账号、项目导入与自动部署

### 账号注册与空间层级
<!--ref:card {"id":"account-plans","kind":"note","priority":95,"width":"normal","source_ids":["docs"]} -->

支持使用 **GitHub、GitLab、Bitbucket** 第三方 OAuth 或邮箱注册登录；绑定 Git 提供商后即可直接导入私有或公开仓库。

- **Hobby（免费个人版）**：适合个人开源项目、作品集与非商业实验站点；不支持多人协作席位。
- **Pro（团队/商用版）**：按席位与用量计费，适合企业/商业应用、团队协作、更高构建并发与访问控制。
- **层级关系**：`Team / Account` → `Project`（对应代码仓库与构建配置）→ `Environment`（Development / Preview / Production）。

### Git 仓库导入与自动发布
<!--ref:card {"id":"git-import","kind":"steps","priority":92,"width":"normal","source_ids":["docs"]} -->

1. 登录 [Vercel Dashboard](https://vercel.com/docs)，点击 **Add New... → Project** 授权并选择 Git 仓库。
2. 平台自动识别 **Framework Preset**（Next.js、Astro、Vite、Nuxt、SvelteKit 等）并填充默认 `Build Command` 与 `Output Directory`。
3. 如为 Monorepo，可在 **Root Directory** 指定子包目录并按需配置忽略构建命令。
4. 点击 **Deploy**：此后每次向 Feature 分支或 Pull Request 提交都会生成独立 **Preview URL**，合并至默认分支自动发布生产环境。

### 环境变量分层与 vercel.json
<!--ref:card {"id":"env-config","kind":"parameters","priority":90,"width":"wide","source_ids":["env","docs"]} -->

在 **Settings → Environment Variables** 添加密钥或配置项时，需勾选生效环境；**修改变量后必须重新部署（Redeploy）才能生效**。

| 配置范围 / 约束 | 说明与常见注意点 |
| --- | --- |
| `Development` | 供本地 `vercel env pull .env.local` 拉取使用 |
| `Preview` | 所有 PR / 非生产分支共享（支持按 Git 分支覆盖） |
| `Production` | 仅默认生产分支生效，建议单独配置生产密钥与库地址 |
| 体积限制 | Node.js / Python / Go 运行时总量上限 64 KB；Edge 运行时与 Middleware 单变量上限 5 KB |

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "redirects": [
    { "source": "/old-docs", "destination": "/docs", "permanent": true }
  ],
  "rewrites": [
    { "source": "/api/:path*", "destination": "https://api.example.com/:path*" }
  ]
}
```

## 自定义域名与 DNS 配置

### 添加域名与自动签发证书流程
<!--ref:card {"id":"domain-flow","kind":"steps","priority":96,"width":"wide","source_ids":["domains"]} -->

```mermaid
flowchart LR
  Add["控制台添加域名"] --> Dns["DNS 配置解析"]
  Dns --> Verify["验证记录所有权"]
  Verify --> Ssl["自动签发 SSL"]
```

1. 进入项目 **Settings → Domains**，输入域名（如 `example.com` 或 `www.example.com`）并点击 **Add**。
2. 按需绑定对应环境（通常为 **Production**），并推荐把根域名与 `www` **同时添加**，将其中一个设置为 **307/308 重定向到另一个**，避免单边无法访问。
3. 前往域名 DNS 服务商添加控制台提示的解析记录，生效后自动完成 Let's Encrypt HTTPS 证书签发。

### DNS 解析记录对照表
<!--ref:card {"id":"dns-records","kind":"parameters","priority":95,"width":"wide","source_ids":["domains"]} -->

| 域名类型 | 常见记录类型 | 主机记录 / 填写示例（以控制台实际提示为准） | 说明与注意事项 |
| --- | --- | --- | --- |
| 根域名（Apex） | `A` | `@` → `76.76.21.21` | DNS 协议标准不支持根域配 `CNAME`，需填控制台给出的 IPv4 |
| 子域名（Subdomain） | `CNAME` | `www` / `docs` → `cname.vercel-dns.com`（或项目专属 CNAME） | 支持任意三级及以下前缀 |
| 通配符域名（Wildcard） | `CNAME` / DNS-01 | `*` → 按控制台提示配 CNAME 委托或切至 Vercel NS | 签发泛域名证书需通过 DNS 质询 |
| 托管 Nameservers（NS） | `NS` | 在域名注册商改用 Vercel 提供的 NS 地址 | 改 NS 前务必先导出迁移原有的 `MX`、`TXT` 记录，防止邮箱中断 |

### 域名校验与常见问题排查
<!--ref:card {"id":"domain-troubleshoot","kind":"troubleshooting","priority":92,"width":"full","source_ids":["domains","cli"]} -->

| 异常现象 | 排查要点与解决办法 |
| --- | --- |
| 提示域名已被其他 Vercel 账号占用 | 按控制台提示在 DNS 新增 `_vercel` 前缀的 `TXT` 记录（值为 `vc-domain-verify=...`）证明所有权，验证后生效 |
| 长期显示 `Invalid Configuration` | 核对目标值是否与控制台一致；若使用外部 CDN/代理，确认没有把多条冗余 `A` 记录混合保留 |
| 搭配 Cloudflare DNS 出现重定向循环 | 若在 Cloudflare 侧开启橙云代理（Proxied），SSL 模式须设为 **Full (Strict)**；或者改为**灰云（DNS Only）**直接走 Vercel 边缘与证书 |
| 仅 `www` 可访问而根域名失败 | 在 **Settings → Domains** 同时添加 `example.com` 与 `www.example.com`，为辅助域名开启重定向到主域名 |

## 平台能力矩阵与开源项目案例

### 平台生态与 CLI 协作
<!--ref:card {"id":"platform-ecosystem","kind":"comparison","priority":88,"width":"wide","source_ids":["docs","cli"]} -->

- **计算与中间件**：Vercel Functions（支持 Fluid Compute、Node.js / Python / Go）、Routing Middleware（边缘请求拦截/重写）、Workflow & Queues（异步任务）。
- **存储与集成**：内置 Vercel Blob（对象存储）、Global Config（低延迟配置），并通过 Marketplace 一键挂载 Neon Postgres、Supabase、Upstash Redis。
- **AI 工具链**：Vercel AI SDK、AI Gateway（多模型路由、预算与可观测性）。
- **命令行工具**：登录授权、拉取环境变量、本地仿真 `vercel dev` 与命令行发布参见 `/r/vercel-cli/`。

### 典型开源项目案例
<!--ref:card {"id":"oss-cases","kind":"example","priority":85,"width":"wide","source_ids":["nextjs","ai","calcom","dub","lobechat","umami"]} -->

| 开源项目 | 定位与场景 | 应用的 Vercel 核心能力 |
| --- | --- | --- |
| [vercel/next.js](https://github.com/vercel/next.js) | React 全栈框架 | App Router、ISR/PPR、Streaming SSR 与 Image Optimization 原生宿主 |
| [vercel/ai](https://github.com/vercel/ai) | TypeScript AI 应用开发套件 | 流式对话响应、AI Gateway 路由与多模型 Tool Calling |
| [calcom/cal.com](https://github.com/calcom/cal.com) | 开源日程预约基础设施 | Next.js 全栈路由、环境变量分层与团队协作 Preview 部署 |
| [dubinc/dub](https://github.com/dubinc/dub) | 开源短链与归因分析平台 | Routing Middleware 低延迟跳转 + 多租户自定义域名 |
| [lobehub/lobe-chat](https://github.com/lobehub/lobe-chat) | 开源多模型 AI 聊天工作台 | Vercel 一键 Fork 部署、Edge/Serverless API 代理与插件系统 |
| [umami-software/umami](https://github.com/umami-software/umami) | 隐私友好的 Web 统计分析 | Next.js 仪表盘与 API 路由搭配托管 Postgres 一键部署 |

## 套餐权限、用量额度与查询入口

### Hobby / Pro / Enterprise 权限与核心额度对照
<!--ref:card {"id":"plans-quotas","kind":"comparison","priority":90,"width":"wide","source_ids":["pricing","limits"]} -->

以下额度与价格以 [Vercel 定价页](https://vercel.com/pricing) 和控制台实时显示为准：

| 对比维度 | Hobby（$0 / 月） | Pro（$20 / 部署席位 / 月） | Enterprise（定制合同） |
| --- | --- | --- | --- |
| 适用与商用权限 | **仅限个人非商业用途**，不支持多人付费协作 | 支持商业与团队协作（含免费只读 Viewer 席位） | 企业级合规、SAML/SCIM、99.99% SLA 与专属支持 |
| 月度额度与超额策略 | 含 **100 GB** Fast Data Transfer 与 10 GB Origin Transfer；**超额后暂停服务至下个 30 天周期重置**，不扣费 | 含 **$20 月度用量抵扣**及 Flat Rate CDN/按量计费；可配消费封顶防天价账单 | 按合同定制并发、流量、托管 WAF 与多区容灾 |
| 函数与构建能力 | 固定函数调用、Active CPU 与构建配额 | Fluid Compute 默认 300s（可扩至 800s），并发构建可扩展 | 自定义函数时长、独立网络与高并发隔离池 |

### 查看实时用量、账单与防超额设置
<!--ref:card {"id":"usage-entry","kind":"steps","priority":88,"width":"wide","source_ids":["usage","cli"]} -->

1. **查看实时资源消耗**：登录控制台，左上角切换到目标 **Account / Team** → 左侧栏进入 **Usage**，按滚动 30 天周期查看 Fast Data Transfer、函数调用次数、CPU 时长与构建分钟数，并可按 Project 或 Region 下钻。
2. **查看套餐权限与发票**：进入 **Settings → Billing**，确认当前是 Hobby 还是 Pro、已分配席位、月度 $20 抵扣余量及历史账单。
3. **开启超额保护（Pro 强烈建议）**：在 **Settings → Billing → Spend Management** 设置月度费用预警阈值、Webhook 告警或达到上限自动暂停项目（Auto-pause）。
4. **CLI 快速核对**：运行 `vercel whoami` 确认当前团队上下文后，执行 `vercel billing usage` 查看最近用量周期统计。
