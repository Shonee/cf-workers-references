---
schema_version: 1
id: "nextjs"
title: "Next.js"
summary: "Next.js 15/16 App Router、Server/Client Components 边界、数据缓存与 Server Actions、Standalone Docker 部署及排错速查。"
category: "web"
version: "Next.js 15 / 16 (App Router)"
lang: "zh-CN"
tags: ["Next.js", "React", "TypeScript", "全栈", "App Router"]
aliases: ["nextjs", "next", "App Router", "RSC", "Server Actions", "next.config"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "next-docs", url: "https://nextjs.org/docs", label: "Next.js 官方文档" }
---

# Next.js

## 初始化、App Router 结构与渲染边界

### 创建工程与 `App Router` 核心约定文件
<!--ref:card {"id":"init-app-router","kind":"steps","priority":100,"width":"wide","source_ids":["next-docs"]} -->

```sh
# 创建 TypeScript + ESLint + Tailwind + App Router 标准工程
npx create-next-app@latest my-next-app --ts --tailwind --eslint --app --src-dir
cd my-next-app && npm run dev
```

```text
src/app/
├── layout.tsx          # 根布局（必填 <html><body>，嵌套路由自动共享不重建状态）
├── page.tsx            # 路由首页 UI（默认 Server Component）
├── loading.tsx         # Suspense 自动加载态骨架屏
├── error.tsx           # 局部错误边界（必须是 'use client'）
├── not-found.tsx       # 404 页面（由 notFound() 触发）
└── api/health/route.ts # HTTP Route Handler（GET/POST）
```

### Server Components vs `'use client'` 交互岛渲染流
<!--ref:card {"id":"rsc-boundary","kind":"note","priority":98,"width":"wide","source_ids":["next-docs"]} -->

```mermaid
flowchart LR
  R[请求进入] --> S["Server Component 查库/鉴权"]
  S --> P{需浏览器状态?}
  P -->|否| H[直接流式输出纯 HTML]
  P -->|是| C["下沉至最小 'use client' 交互岛"]
  C --> H
```

- **默认一切皆 Server Component**：可直接读数据库、`process.env` 私有密钥，且组件代码**不打入前端 JS Bundle**。
- **最小化 `'use client'`**：只在需要 `useState`、`useEffect`、`onClick` 或访问 `window` 时于叶子组件顶部声明 `'use client'`，把父级数据作为可序列化 Props 传入。

## 数据获取、Server Actions 与缓存策略

### 服务端直取、Server Actions 表单与失效重验证
<!--ref:card {"id":"data-and-actions","kind":"example","priority":95,"width":"wide","source_ids":["next-docs"]} -->

```tsx
// app/posts/actions.ts
'use server';
import { revalidatePath } from 'next/cache';

export async function createPost(formData: FormData) {
  const title = String(formData.get('title') ?? '').trim();
  if (!title) throw new Error('Title required');
  await db.insertPost({ title });
  revalidatePath('/posts'); // 变更后精确刷新路由缓存
}
```

- **Route Handler (`route.ts`)**：对外暴露 Webhook、OAuth 回调或 REST JSON API（与外部系统交互优先用 `route.ts`，内部表单/写操作优先用 Server Actions）。

### 高频 CLI、`next.config.ts` 与缓存行为速查表
<!--ref:card {"id":"cli-and-config","kind":"parameters","priority":96,"width":"wide","source_ids":["next-docs"]} -->

| 配置 / 命令 | 含义与行为说明 | 适用场景 |
| --- | --- | --- |
| `next dev --turbopack` | 启动极速热更新开发服务器 | 本地开发调试 |
| `next build && next start` | 生产编译与 Node.js 服务启动 | 常规服务器 / 容器运行 |
| `output: 'standalone'` | 仅输出运行所需最小 `.next/standalone` | **Docker 自托管强烈推荐**（镜像可压至 ~150 MB） |
| `output: 'export'` | 构建纯静态 HTML/CSS/JS 到 `out/` | GitHub Pages / Cloudflare Pages（禁用动态 Server 功能） |
| `export const dynamic = 'force-dynamic'` | 路由级声明禁用静态预渲染，每次请求实时计算 | 依赖 Cookie/Header 的实时后台页面 |
| `revalidatePath()` / `revalidateTag()` | 按路径或数据标签主动清除服务端缓存 | 写操作成功后同步刷新页面 |

## 自托管部署与环境变量边界

### Standalone Docker 多阶段生产镜像清单
<!--ref:card {"id":"docker-standalone","kind":"example","priority":90,"width":"wide","source_ids":["next-docs"]} -->

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]
```

### 运行环境与部署平台能力对比
<!--ref:card {"id":"deploy-options","kind":"comparison","priority":88,"width":"wide","source_ids":["next-docs"]} -->

| 部署路线 | 支持完整动态 RSC/Actions | 注意事项 |
| --- | --- | --- |
| **Vercel（零配置）** | 完整原生支持 | 见 `/r/vercel/`；多实例预览与边缘优化开箱即用 |
| **Node.js / Docker Standalone** | 完整支持 | 自建多副本时注意替换内存缓存与外置图片优化 CDN |
| **Cloudflare Workers / OpenNext** | 通过适配器支持 | 需兼容 Edge/Workers 运行时与外部存储绑定 |
| **Static Export (`out/`)** | **不支持动态后端** | 仅适合官网、文档站、纯前端工具页 |

## 排错与官方参考资料

### 高频 Hydration、环境变量与构建报错排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["next-docs"]} -->

| 现象 / 报错 | 常见原因 | 解决办法 |
| --- | --- | --- |
| `Hydration failed because the initial UI does not match` | 客户端首次渲染与服务端不一致（如用了 `Date.now()`、`Math.random()` 或浏览器插件篡改 DOM） | 把仅客户端依赖放入 `useEffect` 后更新，或包裹 `suppressHydrationWarning` |
| 浏览器端读取 `process.env.API_URL` 为 `undefined` | 客户端只暴露 `NEXT_PUBLIC_` 前缀变量 | 公开非敏感配置加 `NEXT_PUBLIC_`；私有密钥留在 Server Component / Route Handler |
| Build 阶段报 `Dynamic server usage: cookies / headers` | 试图把读取请求头/Cookie 的页面当作全静态页面预渲染 | 检查调用链，或显式标记 `export const dynamic = 'force-dynamic'` |
| `Error: Event handlers cannot be passed to Client Component props` | 在未写 `'use client'` 的 Server 组件里传了函数 `onClick={...}` | 把事件逻辑封装到 `'use client'` 子组件中，Server 组件只传纯数据 Props |

### 官方文档与相关速查
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["next-docs"]} -->

- [Next.js 官方文档](https://nextjs.org/docs)：App Router、Caching、Server Actions、`next.config.ts` 与 Self-Hosting 权威指南。
- **关联速查**：Vercel 部署托管见 `/r/vercel/`；Node.js 运行时调优见 `/r/nodejs/`；端到端 E2E 测试见 `/r/playwright/`。
