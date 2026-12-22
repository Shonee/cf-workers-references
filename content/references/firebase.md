---
schema_version: 1
id: "firebase"
title: "Firebase"
category: "platform"
version: "Firebase CLI / Spark & Blaze"
lang: "zh-CN"
aliases: ["Firebase", "firebase", "Firestore", "Firebase Auth", "Firebase Hosting", "Firebase Studio", "Spark", "Blaze"]
tags: ["google", "firebase", "baas", "firestore", "auth", "hosting", "serverless", "platform"]
summary: "Firebase 应用后端平台速查：Auth/Firestore/Hosting/Functions 套件、Spark 与 Blaze 计费、安全规则、CLI 模拟器工作流及 Firebase Studio 下线迁移提示。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "fb-home", url: "https://firebase.google.com/", label: "Firebase 官网" }
  - { id: "fb-docs", url: "https://firebase.google.com/docs", label: "Firebase 官方文档" }
  - { id: "fb-pricing", url: "https://firebase.google.com/pricing", label: "Firebase 定价与额度" }
---

# Firebase

## 平台定位与核心套件

### BaaS 核心架构与组件全景
<!--ref:card {"id":"core-suite","kind":"note","priority":100,"width":"wide","source_ids":["fb-home","fb-docs"]} -->

```mermaid
flowchart LR
  APP["Web / iOS / Android"] --> AUTH["Auth 身份认证"]
  APP --> DB["Firestore 实时库"]
  APP --> HOST["Hosting / App Hosting"]
  DB -.-> FN["Cloud Functions 触发"]
```

Firebase 是 Google 面向移动与 Web 应用的 **BaaS（后端即服务）套件**，底层直接映射到 `/r/google-cloud/` 项目，可随时无缝升级使用 IAM、BigQuery、Cloud Run 与 Secret Manager。

| 核心模块 | 用途说明 | 适用场景 |
| :--- | :--- | :--- |
| **Authentication** | 邮箱、Google/Apple/GitHub OAuth 与匿名登录 | 免自建账号系统与 JWT 签发 |
| **Cloud Firestore** | 实时同步的 NoSQL 文档数据库，支持离线缓存 | 聊天、看板、协作状态同步 |
| **Hosting / App Hosting** | 全球 CDN 静态托管与 SSR 全栈应用托管 | SPA / Next.js / Flutter Web 发布 |
| **Cloud Functions** | 由 HTTP、Firestore、Auth 事件触发的无服务器函数 | 后端校验、Webhook 与定时任务 |
| **Cloud Storage** | 用户头像、音视频与文件直传对象存储 | 配合安全规则控制读写权限 |

### Firebase Studio 下线时间表与迁移提示
<!--ref:card {"id":"studio-sunset","kind":"note","priority":95,"width":"wide","source_ids":["fb-docs"]} -->

- **重要生命周期公告**：Google 已宣布云端 IDE **Firebase Studio 将于 2027 年 3 月 22 日正式下线（Sunset）**；自 **2026 年 6 月 22 日** 起已停止新用户注册与创建新工作区，存量工作区可继续运行至截止日。
- **官方推荐迁移方向**：
  - 快速 Web 原型与提示词建站：迁往 **Google AI Studio**（`/r/google-ai-studio/`）；
  - 全功能 AI Agent 开发环境：迁往 **Google Antigravity**（`/r/antigravity/`）；
  - 原有 Firebase 后端服务（Auth / Firestore / Hosting / Functions）**不受影响**，仍正常演进。

## 计费方案（Spark vs Blaze）与安全规则

### Spark 免费版与 Blaze 按量付费对比
<!--ref:card {"id":"spark-vs-blaze","kind":"comparison","priority":90,"width":"wide","source_ids":["fb-pricing"]} -->

| 对比维度 | **Spark（免费套餐）** | **Blaze（按量付费）** |
| :--- | :--- | :--- |
| **是否需要绑卡** | 不需要（$0 封顶） | 需要绑定 GCP Billing 结算账号 |
| **免费额度** | 含 Auth、Firestore、Hosting 基础免费配额 | **保留全部免费额度**，仅对超出部分按量收费 |
| **Cloud Functions 外网请求** | 受限（无法调用第三方外部 API） | **完整开放**（需启用 Functions v2 / Node 运行时） |
| **防超额建议** | 适合纯原型与教学 | 务必前往 GCP **Billing → Budgets & alerts** 配低额预警 |

### Firestore 安全规则最小基线
<!--ref:card {"id":"security-rules","kind":"example","priority":88,"width":"wide","source_ids":["fb-docs"]} -->

客户端直连 Firestore 时，安全边界完全由 **Security Rules** 决定（**严禁长期保留测试模式 `allow read, write: if true;`**）：

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 仅允许已登录用户读写自己 uid 名下的文档
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    // 默认拒绝其余所有路径
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

## Firebase CLI 与本地模拟器工作流

### 常用 Firebase CLI 命令速查
<!--ref:card {"id":"cli-commands","kind":"command","priority":86,"width":"wide","source_ids":["fb-docs"]} -->

```bash
# 安装并登录 Firebase CLI
npm install -g firebase-tools
firebase login

# 初始化项目配置（生成 firebase.json 与 .firebaserc）
firebase init

# 启动本地全套模拟器（Auth/Firestore/Functions/Hosting，零线上脏数据与费用）
firebase emulators:start

# 按模块精准部署，避免误覆盖未改动服务
firebase deploy --only hosting
firebase deploy --only firestore:rules,functions
```

| 常用命令 | 作用说明 |
| :--- | :--- |
| `firebase projects:list` | 查看当前账号可访问的所有 Firebase / GCP 项目 |
| `firebase use <alias\|projectId>` | 切换 `dev` / `prod` 多环境项目别名 |
| `firebase hosting:channel:deploy pr-1` | 部署临时预览通道 URL，不污染正式站点 |
| `firebase functions:log` | 查看线上 Cloud Functions 最近运行日志 |

### Hosting 关键配置与 SPA 重定向示例
<!--ref:card {"id":"hosting-config","kind":"example","priority":84,"width":"wide","source_ids":["fb-docs"]} -->

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      { "source": "**", "destination": "/index.html" }
    ]
  }
}
```

- 前端 SPA（React/Vue History 路由）必须配置上述 `rewrites`，否则刷新子路径会直接返回 Hosting 404。

## 排错与官方文档

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["fb-docs","fb-pricing"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| `Missing or insufficient permissions` | 测试期规则过期或 `request.auth.uid` 条件不匹配 | 在本地 Emulator Suite 用 Rules Playground 调试后重新 `deploy --only firestore:rules` |
| Cloud Functions 请求外部 API 超时或被拒 | 仍处于 Spark 免费计划 | 升级 Blaze 计划并设置 GCP 预算告警 |
| 前端刷新 `/dashboard` 返回 404 | `firebase.json` 缺少 SPA `rewrites` | 补齐 `"rewrites": [{ "source": "**", "destination": "/index.html" }]` |
| 找不到新项目里的 Firebase Studio 入口 | Studio 已于 2026-06 停止新建工作区 | 迁至 `/r/google-ai-studio/` 或 `/r/antigravity/` 继续开发 |

### 官方文档与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["fb-home","fb-docs","fb-pricing"]} -->

- [Firebase 官网](https://firebase.google.com/) · [官方文档](https://firebase.google.com/docs) · [定价与免费额度](https://firebase.google.com/pricing)。
- **站内关联速查**：`/r/google-cloud/`（底层 GCP 项目与结算）、`/r/google-ai-studio/`（Web 原型替代）、`/r/antigravity/`（AI IDE 迁移推荐）。
