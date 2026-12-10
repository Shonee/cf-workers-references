---
schema_version: 1
id: "cloudflare"
title: "Cloudflare"
summary: "Cloudflare 账号与 API Token 体系、域名接入与橙云/灰云代理、SSL/TLS 模式排查、Workers/Pages 选型与开源案例。"
category: "platform"
version: "Cloudflare Platform"
lang: "zh-CN"
tags: ["Cloudflare", "DNS", "SSL", "CDN", "选型"]
aliases: ["cloudflare", "cf", "dns", "ssl", "橙云", "灰云", "525", "526"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-10"
last_verified_at: null
sources:
  - { id: "docs", url: "https://developers.cloudflare.com/", label: "Cloudflare 开发者文档" }
  - { id: "dns", url: "https://developers.cloudflare.com/dns/", label: "Cloudflare DNS 文档" }
  - { id: "ssl", url: "https://developers.cloudflare.com/ssl/", label: "Cloudflare SSL/TLS 文档" }
  - { id: "tokens", url: "https://developers.cloudflare.com/fundamentals/api/get-started/create-token/", label: "API Token 文档" }
  - { id: "plans", url: "https://www.cloudflare.com/plans/", label: "Cloudflare 官方套餐比较" }
  - { id: "billing", url: "https://developers.cloudflare.com/billing/", label: "Cloudflare 账单与用量文档" }
  - { id: "workers-pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", label: "Workers 定价文档" }
  - { id: "workers", url: "https://developers.cloudflare.com/workers/", label: "Cloudflare Workers 文档" }
  - { id: "pages-migrate", url: "https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/", label: "Pages 迁移到 Workers" }
  - { id: "hono", url: "https://github.com/honojs/hono", label: "honojs/hono" }
  - { id: "workerd", url: "https://github.com/cloudflare/workerd", label: "cloudflare/workerd" }
  - { id: "opennext", url: "https://github.com/opennextjs/opennextjs-cloudflare", label: "opennextjs-cloudflare" }
  - { id: "newsnow", url: "https://github.com/newsnext/newsnow", label: "newsnext/newsnow" }
  - { id: "r2explorer", url: "https://github.com/G4brym/R2-Explorer", label: "G4brym/R2-Explorer" }
  - { id: "repo", url: "https://github.com/Shonee/cf-workers-references", label: "Shonee/cf-workers-references" }
---

# Cloudflare

## 账号、凭据与产品矩阵

### 注册登录与 Account / Zone 模型
<!--ref:card {"id":"account-setup","kind":"steps","priority":95,"width":"normal","source_ids":["docs"]} -->

1. 前往 [Cloudflare Dashboard](https://developers.cloudflare.com/) 使用邮箱注册登录；可开启双因素认证（2FA / Passkey）提升账户安全。
2. 理解两层作用域：**Account**（管理 Workers、Pages、R2、D1 等开发者资源，拥有 32 位 `Account ID`）与 **Zone**（即已接入的一个域名区域，拥有独立 `Zone ID`）。
3. 进入任意 **Workers & Pages** 概览页右侧边栏即可复制 `Account ID`，或在本地运行 `npx wrangler whoami` 查看。

### 最小权限 API Token 创建规范
<!--ref:card {"id":"api-tokens","kind":"note","priority":92,"width":"normal","source_ids":["tokens"]} -->

自动化脚本与 CI/CD **禁止使用 Global API Key**，应通过 **My Profile → API Tokens → Create Token** 按模板创建最小权限 Token：

- **Edit Cloudflare Workers**：仅授权指定 Account，用于 CI/CD 执行 `wrangler deploy` 发布 Workers 与静态资源。
- **Workers AI Custom Token**：仅勾选 `Account / Workers AI / Read & Edit`，与部署 Token 隔离。
- **Edit zone DNS**：仅授权指定 Zone，供 Certbot / ACME 等工具自动签发证书写 `TXT` 记录。

### 核心平台能力速查
<!--ref:card {"id":"product-map","kind":"parameters","priority":90,"width":"wide","source_ids":["docs","workers"]} -->

| 能力域 | 核心产品 / 服务 | 典型用途 |
| --- | --- | --- |
| 边缘计算与静态托管 | Workers + Static Assets、Pages | 全球无冷启动接口、SPA/SSG 静态站点与全栈应用 |
| 存储与状态 | KV、D1、R2、Durable Objects、Hyperdrive | 键值缓存、Serverless SQLite、零出口费对象存储、强一致协调 |
| 异步与 AI | Queues、Workflows、Cron Triggers、Workers AI、AI Gateway | 队列削峰、可重试长流程、定时任务与模型推理网关 |
| 网络与安全 | DNS、CDN Cache、SSL/TLS、WAF、Turnstile、Zero Trust Tunnel | 权威解析、全球加速、防 DDoS、人机验证与内网穿透 |
| 邮件与域名 | Email Routing、Email Service、Cloudflare Registrar | 免费域名邮箱转发与成本价域名注册托管 |

## 域名接入、DNS 代理与 SSL/TLS

### 边缘请求链路示意
<!--ref:card {"id":"edge-flow","kind":"note","priority":94,"width":"normal","source_ids":["dns","ssl"]} -->

```mermaid
flowchart LR
  Visitor["访客 HTTPS"] --> Edge["Cloudflare 边缘"]
  Edge --> Policy["DNS / 安全策略"]
  Policy --> Target["源站或 Worker"]
```

- 仅当 DNS 记录处于**橙云（Proxied）**状态时，流量才经过 Cloudflare 边缘 CDN、WAF 与 Redirect Rules；**灰云（DNS Only）**则仅返回真实解析结果，直接访问源站。

### 域名接入（Add a Site）与代理开关
<!--ref:card {"id":"dns-proxy","kind":"steps","priority":92,"width":"normal","source_ids":["dns"]} -->

1. 在控制台点击 **Add a site** 输入根域名（如 `example.com`），选择 Free 或对应套餐，Cloudflare 自动扫描现有解析记录。
2. 核对并补全 `A`/`AAAA`/`CNAME`/`MX` 记录，确认邮件或验证类记录保持**灰云**，Web 域名按需开启**橙云**。
3. 前往原域名注册商把 **Nameservers（NS）** 替换为 Cloudflare 分配的两台域名服务器，等待状态变为 **Active**。

### SSL/TLS 加密模式与错误排查
<!--ref:card {"id":"ssl-modes","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["ssl"]} -->

| 加密模式 / 错误 | 机制与常见成因 | 处理建议 |
| --- | --- | --- |
| `Off` / `Flexible` | 边缘到源站走明文 HTTP；源站强制跳转 HTTPS 时触发死循环 | **生产环境不要选 Flexible**，改用 `Full (Strict)` |
| `Full` vs `Full (Strict)` | `Full` 接受自签证书；`Full (Strict)` 校验公共 CA 或 Cloudflare Origin CA | 源站配置有效证书或免费的 15 年 Origin CA 后固定选 **Full (Strict)** |
| `ERR_TOO_MANY_REDIRECTS` | Flexible 模式下源站自身开启了 HTTP→HTTPS 301 重定向 | 立即切换 SSL 模式为 **Full (Strict)** |
| `525` / `526` 握手失败 | `525` 为源站未开启 443 HTTPS；`526` 为严格模式下源站证书过期或不匹配 | 为源站签发正确域名证书，或核对 443 端口监听状态 |
| `522 Connection Timed Out` | Cloudflare 边缘回源超时 | 检查源站防火墙是否拦截了 Cloudflare 回源 IP 段 |

## Workers 与 Pages 选型及开源案例

### Workers 与 Pages 选型决策
<!--ref:card {"id":"workers-vs-pages","kind":"comparison","priority":92,"width":"wide","source_ids":["workers","pages-migrate"]} -->

| 对比维度 | Cloudflare Workers（含 Static Assets） | Cloudflare Pages（含 Pages Functions） |
| --- | --- | --- |
| 官方定位 | **新项目首选**，平台新特性持续投入主线 | 适合纯静态站与既有项目稳态维护 |
| 前后端一体能力 | 原生支持 `assets` 静态资源 + 完整 Workers 能力（DO / Workflows / Cron 等） | 静态输出 + `/functions` 目录路由（底层仍运行于 Workers） |
| 自定义域名限制 | 要求域名位于**同一 Cloudflare 账号的 Zone** 内 | 既支持账号内 Zone，也支持**外部 DNS 服务商通过 CNAME 接入** |
| 深入学习入口 | 平台架构与绑定见 `/r/cloudflare-workers/`，CLI 见 `/r/wrangler/` | 构建托管与迁移指南见 `/r/cloudflare-pages/` |

### 代表开源项目案例
<!--ref:card {"id":"oss-cases","kind":"example","priority":88,"width":"wide","source_ids":["hono","workerd","opennext","newsnow","r2explorer","repo"]} -->

| 开源项目 | 定位与场景 | 使用的 Cloudflare 组件 |
| --- | --- | --- |
| [honojs/hono](https://github.com/honojs/hono) | 超轻量 Web 标准路由框架 | Workers 原生默认生态，零冷启动 API 与全栈路由 |
| [cloudflare/workerd](https://github.com/cloudflare/workerd) | Cloudflare 开源的 Workers 运行时引擎 | V8 Isolate 沙箱与 Web Standards 底层执行模型 |
| [opennextjs/opennextjs-cloudflare](https://github.com/opennextjs/opennextjs-cloudflare) | Next.js 部署到 Workers 适配器 | Workers + Static Assets + R2 / Durable Objects |
| [Shonee/cf-workers-references](https://github.com/Shonee/cf-workers-references) | 本项目：中文开发者速查静态站 | Astro 构建 + Workers Static Assets + GitHub Actions CI/CD |
| [newsnext/newsnow](https://github.com/newsnext/newsnow) | 实时热点资讯聚合阅读器 | Cloudflare Pages + D1 Serverless SQLite |
| [G4brym/R2-Explorer](https://github.com/G4brym/R2-Explorer) | 类网盘体验的 R2 文件管理器 | Workers + R2 Bucket Bindings（零出口带宽费） |

## 套餐体系、免费额度与查询入口

### 站点网络套餐与开发者平台套餐区分
<!--ref:card {"id":"plans-tiers","kind":"comparison","priority":90,"width":"wide","source_ids":["plans","workers-pricing"]} -->

Cloudflare 实际采用**两套独立计费模型**（价格与配额以 [Cloudflare 定价页](https://www.cloudflare.com/plans/) 与控制台实时显示为准）：

| 计费体系（作用域） | 免费版权限与典型边界 | 付费档位与新增核心能力 |
| --- | --- | --- |
| **站点网络（按单个域名 Zone）** | **Free（$0）**：权威 DNS、不限流量基础 CDN、自动 DDoS 防护、通用 SSL 与基础托管 WAF | **Pro（$20–25/月）**：图像优化与自定义 WAF；**Business（$200–250/月）**：100% SLA、支持 CNAME 部分接入与自定义证书；**Enterprise**：SSO/RBAC 与定制协议 |
| **开发者平台（按整个 Account）** | **Workers Free（$0）**：10 万请求/天、10ms CPU/次，含 KV/D1/R2 基础免费额度与 Pages 500 次构建/月 | **Workers Paid（$5/月起）**：含 1,000 万请求/月与 3,000 万 CPU ms，解锁更大容量与按量扩展；细项额度见 `/r/cloudflare-workers/` 与 `/r/cloudflare-pages/` |

### 在哪里查看套餐状态、日度用量与设置告警
<!--ref:card {"id":"usage-billing-entry","kind":"steps","priority":88,"width":"wide","source_ids":["billing"]} -->

1. **域名网络套餐**：在控制台进入具体域名，查看 **Overview** 右侧栏或 **Active Subscriptions** 卡片，可随时升级/取消单个 Zone 订阅。
2. **账号订阅与日度用量**：左上角进入 **Manage Account → Billing**：
   - **Subscriptions / Invoices**：查看当前账户绑定了哪些付费订阅（如 Workers Paid、R2）与历史账单；
   - **Billable Usage**：按天拆解查看 Workers、D1、KV、R2、Images 等按量计费项目的真实消耗与估算费用。
3. **产品级实时用量**：在 **Workers & Pages → Overview / Metrics** 及 **Storage & Databases → R2 / D1 / KV** 对应详情页直接看请求数、CPU 耗时与存储占用。
4. **费用告警与硬熔断**：在 **Notifications → Add → Billing** 设置账单金额预警；在 **Workers Paid** 中可设置 **Workers Spending Limit**，达上限后自动停止超额调用以防突发流量扣费。
