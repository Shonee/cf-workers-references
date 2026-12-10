---
schema_version: 1
id: "vercel-cli"
title: "Vercel CLI"
summary: "Vercel 官方命令行工具：登录关联项目、拉取环境变量、本地仿真开发、预构建发布与生产晋级回滚速查。"
category: "cli"
version: "Vercel CLI (vc / vercel)"
lang: "zh-CN"
tags: ["Vercel", "Serverless", "部署", "CLI", "Next.js"]
aliases: ["vercel", "vc", "vercel cli", "vercel env", "vercel deploy", "vercel dev"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "cli", url: "https://vercel.com/docs/cli", label: "Vercel CLI 官方文档" }
---

# Vercel CLI

## 安装、登录与关联项目

### 安装与初始化链路
<!--ref:card {"id":"install-link","kind":"steps","priority":95,"width":"normal","source_ids":["cli"]} -->

```bash
# 全局安装 Vercel CLI（安装后同时提供 vercel 与简写 vc）
npm install -g vercel

# 登录账号并在项目根目录绑定远程 Vercel Project
vercel login
vercel link
```

- 绑定完成后会在本地生成 `.vercel/project.json`（应加入 `.gitignore`），记录 `projectId` 与 `orgId`。
- 账号注册、控制台 Git 导入与自定义域名 DNS/SSL 细则参见 `/r/vercel/`。

## 环境变量、本地开发与发布

### 拉取环境变量与本地运行
<!--ref:card {"id":"dev-env","kind":"command","priority":90,"width":"wide","source_ids":["cli"]} -->

```bash
# 将云端 development 环境变量拉取到本地 .env.local
vercel env pull .env.local

# 启动本地仿真开发服务器（含路由重写与 Serverless 函数）
vercel dev
```

### 预览部署、生产发布与回滚
<!--ref:card {"id":"deploy-cmds","kind":"command","priority":90,"width":"normal","source_ids":["cli"]} -->

```bash
# 部署预览环境（Preview URL）
vercel deploy

# 直接部署并绑定生产域名
vercel deploy --prod

# 实时查看线上函数运行日志
vercel logs <deployment-url>

# 快速回滚至上一个已发布生产版本
vercel rollback
```

### 高频子命令速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["cli"]} -->

| 命令 | 用途 | 常用示例 |
| --- | --- | --- |
| `vercel login / whoami` | 登录授权或确认当前账号与 Team | `vercel whoami` |
| `vercel link` | 将当前目录关联到 Vercel 项目 | `vercel link` |
| `vercel env pull / ls / add` | 同步或管理云端环境变量 | `vercel env pull .env.local` |
| `vercel dev` | 本地模拟 Vercel 运行时与环境变量 | `vercel dev` |
| `vercel build` | 按 Vercel 构建规则在本地产出 `.vercel/output` | `vercel build --prod` |
| `vercel deploy` | 上传并创建预览部署（加 `--prod` 进生产） | `vercel deploy --prod` |
| `vercel logs` | 查看指定部署的实时或历史日志 | `vercel logs <url>` |
| `vercel domains add / ls` | 为项目绑定自定义域名或查看域名状态 | `vercel domains add example.com` |
| `vercel promote / rollback` | 将预览晋级为生产或触发快速回滚 | `vercel rollback` |

## 排查

### 本地与云端环境变量或构建产物不一致
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["cli"]} -->

- 云端新增了环境变量但本地缺失时，重新执行 `vercel env pull --environment=preview .env.local` 刷新配置。
- CI 需要自行构建后再上传产物时，使用 `vercel build --prod` 配合 `vercel deploy --prebuilt --prod` 避免云端重复打包。
