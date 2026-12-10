---
schema_version: 1
id: "cloudflare-workers"
title: "Cloudflare Workers"
summary: "Cloudflare Workers 核心模型、Workers Static Assets 全栈托管、Bindings 生态、Custom Domains 路由与开源案例。"
category: "platform"
version: "Workers Runtime"
lang: "zh-CN"
tags: ["Cloudflare", "Workers", "Bindings", "R2", "D1"]
aliases: ["cloudflare workers", "workers static assets", "bindings", "kv", "d1", "r2", "durable objects"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-10"
last_verified_at: null
sources:
  - { id: "workers", url: "https://developers.cloudflare.com/workers/", label: "Cloudflare Workers 文档" }
  - { id: "assets", url: "https://developers.cloudflare.com/workers/static-assets/", label: "Workers Static Assets" }
  - { id: "bindings", url: "https://developers.cloudflare.com/workers/runtime-apis/bindings/", label: "Workers Bindings 文档" }
  - { id: "domains", url: "https://developers.cloudflare.com/workers/configuration/routing/custom-domains/", label: "Workers 自定义域名" }
  - { id: "wrangler", url: "https://developers.cloudflare.com/workers/wrangler/", label: "Wrangler CLI 文档" }
  - { id: "pricing", url: "https://developers.cloudflare.com/workers/platform/pricing/", label: "Workers 定价与配额" }
  - { id: "limits", url: "https://developers.cloudflare.com/workers/platform/limits/", label: "Workers 平台限制" }
  - { id: "billing", url: "https://developers.cloudflare.com/billing/", label: "Cloudflare 账单与用量文档" }
  - { id: "hono", url: "https://github.com/honojs/hono", label: "honojs/hono" }
  - { id: "workerd", url: "https://github.com/cloudflare/workerd", label: "cloudflare/workerd" }
  - { id: "opennext", url: "https://github.com/opennextjs/opennextjs-cloudflare", label: "opennextjs-cloudflare" }
  - { id: "r2explorer", url: "https://github.com/G4brym/R2-Explorer", label: "G4brym/R2-Explorer" }
  - { id: "repo", url: "https://github.com/Shonee/cf-workers-references", label: "Shonee/cf-workers-references" }
---

# Cloudflare Workers

## 核心模型、全栈托管与 Bindings

### V8 Isolate 执行流与特点
<!--ref:card {"id":"request-flow","kind":"note","priority":95,"width":"normal","source_ids":["workers","assets"]} -->

```mermaid
flowchart LR
  Req["HTTP 请求"] --> Assets["Static Assets"]
  Assets --> Fetch["Worker fetch()"]
  Fetch --> Store["KV / D1 / R2 / AI"]
```

- **轻量化隔离**：基于 V8 Isolate 而非传统容器虚拟机，在边缘节点启动开销极低，按请求与实际 CPU 计算时间计费。
- **前后端统一托管**：静态文件命中 `assets.directory` 时直接由边缘免费返回，动态 `/api/*` 请求无缝回落到 Worker 脚本执行。

### 最小 Worker 与 Static Assets 配置
<!--ref:card {"id":"fullstack-config","kind":"example","priority":92,"width":"normal","source_ids":["workers","assets","wrangler"]} -->

在 `wrangler.jsonc` 同时声明入口脚本、静态目录与绑定（详细命令行操作见 `/r/wrangler/`）：

```jsonc
{
  "name": "full-stack-app",
  "main": "src/index.ts",
  "compatibility_date": "2026-06-01",
  "assets": { "directory": "./dist", "binding": "ASSETS" },
  "kv_namespaces": [{ "binding": "CACHE", "id": "<kv-id>" }]
}
```

```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ping') return Response.json({ ok: true });
    return env.ASSETS.fetch(request);
  },
};
```

### 核心 Bindings 能力速查表
<!--ref:card {"id":"bindings-matrix","kind":"parameters","priority":96,"width":"wide","source_ids":["bindings"]} -->

Bindings 在构建与配置期将存储/AI 资源安全挂载到 `env.<BINDING>`，运行时无需硬编码连接串或秘钥。

| Binding 类型 | `env` 访问能力与典型场景 | 适用特征 |
| --- | --- | --- |
| **Workers KV** | `env.KV.get/put()` — 边缘全局缓存、配置与会话只读分发 | 读多写少、最终一致性 |
| **Cloudflare D1** | `env.DB.prepare(...)` — 关系型业务表与结构化查询 | Serverless SQLite，配合 Drizzle/Kysely |
| **Cloudflare R2** | `env.BUCKET.get/put()` — 用户上传、静态媒体与大文件存储 | 兼容 S3 API，免除公网出口流量费 |
| **Durable Objects** | `env.ROOM.get(id)` — 协同编辑、WebSocket 聊天室、限流器 | 单实例强一致状态 + 内置 SQLite |
| **Queues / Workflows** | 异步任务解耦、削峰批量消费与多步骤持久化重试 | 长耗时与高可靠后台编排 |
| **Workers AI / Service Bindings** | 原生边缘推理调用或低延迟私有互调另一个 Worker | AI 能力集成与微服务拆分 |

## 自定义域名、密钥与线上排错

### Custom Domains 与 Routes 对比
<!--ref:card {"id":"routing-domains","kind":"comparison","priority":92,"width":"wide","source_ids":["domains"]} -->

| 访问方式 | 配置位置 | 域名归属与证书管理 | 推荐场景 |
| --- | --- | --- | --- |
| **Custom Domains** | `Settings → Domains & Routes` 或 `routes: [{"pattern": "app.example.com", "custom_domain": true}]` | **要求域名在同一账号的 Cloudflare Zone 内**，自动建内部记录与签发证书，Worker 本身即为源站 | 对外正式服务域名、API 子域 |
| **Workers Routes** | `example.com/api/*` 路由匹配模式 | 挂载于已有橙云 DNS 记录之上，只接管命中路径并可继续回源 | 为已有源站灰度增加边缘拦截、鉴权或 API 挂载 |
| **`*.workers.dev`** | 账号默认分配子域名 | 无需自有域名即可访问与测试 | 开发预览、CI 验证阶段 |

- 注意：如果你的域名 DNS 解析必须留在其他厂商（无法迁入 Cloudflare NS），Workers Custom Domains 将无法直接绑定，可评估改用 Cloudflare Pages 或迁移域名区域。

### 密钥注入、日志观测与常见故障
<!--ref:card {"id":"secrets-debug","kind":"troubleshooting","priority":94,"width":"wide","source_ids":["workers","wrangler"]} -->

- **本地开发**：敏感变量写在项目根目录 `.dev.vars`（切勿提交 Git），由 `wrangler dev` 自动注入 `env`。
- **线上加密**：执行 `npx wrangler secret put API_KEY` 写入加密密钥，切勿明文写进 `wrangler.jsonc`。

| 报错 / 现象 | 常见原因与排查方式 |
| --- | --- |
| `Error 1101: Worker threw exception` | 运行 `npx wrangler tail` 实时查看报错堆栈，常见为 `env.BINDING` 未绑定或空指针访问 |
| 第三方 Node.js 包导入报错 | 在 `wrangler.jsonc` 的 `compatibility_flags` 添加 `["nodejs_compat"]` |
| 报错 `Exceeds CPU time limit` | 检查是否出现死循环或同步大 JSON/正则解析，长任务拆入 `Queues` / `Workflows` |
| 环境变量线上 `undefined` | 区分了 `preview` 与默认环境，或在 Dashboard 中新增 Secret 后未触发对应版本关联 |

## Workers 生态开源项目案例

### 典型 Workers 开源架构案例
<!--ref:card {"id":"oss-cases","kind":"example","priority":88,"width":"full","source_ids":["hono","workerd","opennext","r2explorer","repo"]} -->

| 开源项目 | 项目定位 | 架构组合与核心参考点 |
| --- | --- | --- |
| [honojs/hono](https://github.com/honojs/hono) | Web 标准高性能边缘框架 | 零依赖轻量路由、Zod OpenAPI 中间件、RPC 类型共享，几乎成为 Workers API 事实标准 |
| [cloudflare/workerd](https://github.com/cloudflare/workerd) | JavaScript / Wasm Workers 运行时 | 理解 V8 Isolate 模型、Compatibility Date 兼容性开关与 C++ 底座实现 |
| [opennextjs/opennextjs-cloudflare](https://github.com/opennextjs/opennextjs-cloudflare) | Next.js 官方生态 Workers 适配器 | 演示复杂 App Router SSR、增量缓存与 Static Assets/R2 在 Workers 上的落地方式 |
| [G4brym/R2-Explorer](https://github.com/G4brym/R2-Explorer) | 自建 R2 云盘与文件浏览面板 | Hono + Workers + R2 Binding 实现上传、预览、Basic Auth 与 Web UI |
| [Shonee/cf-workers-references](https://github.com/Shonee/cf-workers-references) | 本站点速查手册 | 纯静态 Astro + Pagefind 中文分词检索打包进 Workers Static Assets，零服务端运行成本 |

## 免费与付费额度及用量查询

### Workers Free 与 Paid 核心额度及关联存储
<!--ref:card {"id":"free-vs-paid","kind":"comparison","priority":90,"width":"full","source_ids":["pricing","limits","billing"]} -->

以下额度与定价以 [Cloudflare Workers 官方定价](https://developers.cloudflare.com/workers/platform/pricing/) 和控制台实时显示为准：

| 资源项 | Workers Free（$0 / 月） | Workers Paid（$5 / 月起） |
| --- | --- | --- |
| 请求次数与超额策略 | **10 万次 / 天**（UTC 重置，跨全部 Worker 累计，超额报错） | 含 **1,000 万次 / 月**，超出按 $0.30 / 百万次计费；支持设 Spending Limit |
| 单次 CPU 与内存限制 | 每次请求最多 **10 ms** CPU（128 MB 内存） | 含 **3,000 万 ms CPU / 月**（超出 $0.02 / 百万 ms），单次最高可设 **5 分钟** |
| 子请求 / 脚本 / Cron | 50 次子请求/请求 · 最多 100 个脚本 · 5 个 Cron | 10,000 次子请求/请求 · 最多 500 个脚本 · 1,000 个 Cron |
| 静态资源托管（Assets） | 静态文件命中直出**不消耗 Worker 请求额度** | 静态文件直出免费，仅动态 Worker 脚本与绑定调用计费 |
| 关联存储免费额度（按账户） | **KV**：10 万读/1 千写/天 + 1 GB · **D1**：500 万读行/10 万写行/天 + 5 GB（10 库） · **R2**：10 GB/月 + 100 万 A 类 / 1,000 万 B 类（**零出口流量费**） | **KV** 含 1,000 万读/100 万写 · **D1** 含 250 亿读行/5,000 万写行 · **R2** 同享免费额度后按 $0.0185/GB-月起计费 |

- **查看路径**：在 **Workers & Pages → 目标 Worker → Metrics** 查看单脚本请求、错误率与 CPU P99；在 **Manage Account → Billing → Billable Usage** 查看全账户每日计费明细，并在 Workers 概览页开启 **Workers Spending Limit** 控制预算上限。
