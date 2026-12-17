---
schema_version: 1
id: "github-actions"
title: "GitHub Actions"
summary: "GitHub Actions CI/CD 速查：Workflow 核心概念、触发与矩阵语法、缓存与 Artifact 传递、OIDC 无密钥安全基线及 gh 排错。"
category: "workflow"
version: "GitHub Actions (YAML v1)"
lang: "zh-CN"
tags: ["GitHub", "CI/CD", "自动化", "工作流", "DevOps"]
aliases: ["github-actions", "actions", "ci", "cd", "workflow", "GITHUB_TOKEN"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-17"
last_verified_at: null
sources:
  - { id: "gh-actions-docs", url: "https://docs.github.com/en/actions", label: "GitHub Actions 官方文档" }
  - { id: "gh-reusable-workflows", url: "https://docs.github.com/en/actions/sharing-automations/reusing-workflows", label: "Reusable Workflows 官方文档" }
  - { id: "app-token-action", url: "https://github.com/actions/create-github-app-token", label: "actions/create-github-app-token" }
---

# GitHub Actions

## 核心概念与工作流结构

### Event → Workflow → Job → Step → Runner 模型
<!--ref:card {"id":"core-model","kind":"note","priority":98,"width":"wide","source_ids":["gh-actions-docs"]} -->

```mermaid
flowchart LR
  E[Event 触发事件] --> W["Workflow (.yml)"]
  W --> J[Job 并行作业]
  J -->|Run & Uses| S[Step 顺序步骤]
  J -.运行于.-> R["Runner 托管/自建机"]
```

- **默认执行特性**：同一个 Workflow 下的多个 `jobs` **默认并行**在各自隔离的新 Runner 上运行（不共享本地磁盘），跨 Job 传递构建产物必须使用 `actions/upload-artifact` 与 `download-artifact`。
- **关键区分**：产品叫 **GitHub Actions**，每个 `.github/workflows/*.yml` 文件是一个 **Workflow**，其中 `uses:` 引用的可复用组件是一个 **Action**。

### 标准 CI 验证与自动发布双 Job 模板
<!--ref:card {"id":"workflow-template","kind":"example","priority":100,"width":"wide","source_ids":["gh-actions-docs"]} -->

```yaml
name: CI and Deploy
on:
  push:
    branches: [main]
  pull_request:

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true           # 同分支连推自动取消排队中的旧构建

permissions:
  contents: read                     # 最小权限原则：默认仅给只读

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci && npm test && npm run build
      - uses: actions/upload-artifact@v4
        with:
          name: site-dist
          path: dist/

  deploy:
    needs: verify
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/download-artifact@v4
        with: { name: site-dist, path: dist/ }
      - run: echo "Deploy dist/ cleanly"
```

## 高频语法、缓存与安全基线

### Trigger 触发器、矩阵、并发与权限关键词速查表
<!--ref:card {"id":"yaml-keywords","kind":"parameters","priority":98,"width":"wide","source_ids":["gh-actions-docs"]} -->

| YAML 字段 | 用途说明 | 常用写法与注意点 |
| --- | --- | --- |
| `on.push.paths` / `pull_request` | 按分支/路径触发过滤 | 只改 `docs/**` 时可排除跑重型测试或用 `paths-ignore` |
| `on.workflow_dispatch` | 面板或 `gh workflow run` 手动触发 | 支持声明 `inputs` 下拉选项与布尔参数 |
| `on.schedule` | UTC 时区 Cron 定时任务 | 写法如 `cron: '0 1 * * *'`（注意 **UTC 比北京时间晚 8 小时**） |
| `strategy.matrix` | 多系统/多语言版本矩阵并发 | 加 `fail-fast: false` 避免一个版本挂掉中断全部观察 |
| `needs` 与 `if` | 声明 Job 前后依赖与执行门禁 | 检查上游成功并限制仅主分支发布 |
| `secrets` / `vars` | 敏感密钥 vs 普通环境配置变量 | Secret 日志自动打码；非敏感开关放 `vars` 方便排障查看 |

### 依赖缓存与最小权限安全基线
<!--ref:card {"id":"security-cache","kind":"note","priority":92,"width":"wide","source_ids":["gh-actions-docs"]} -->

- **零配置缓存**：优先直接用 `actions/setup-node`（`cache: 'npm' \| 'pnpm'`）、`setup-java`（`cache: 'maven'`）与 `setup-python`（`cache: 'pip'`）内置缓存开关；手动自定义缓存用 `actions/cache@v4`。
- **安全三条红线**：① 顶层设置 `permissions: contents: read`（按需仅在单 Job 提权）；② 云端部署（AWS/GCP/Azure）优先使用 **OIDC 短期联邦令牌（`id-token: write`）** 替代长期 Static Key；③ PR 中**严禁**把 `${{ github.event.pull_request.title }}` 等不可信外部文本直接内插进 `run:`（防命令注入，须先绑定到 `env:`）。

## 工作流复用、环境审批与高级集成

### Reusable Workflows（`workflow_call`）与 Composite Actions
<!--ref:card {"id":"reusable-workflows","kind":"example","priority":78,"width":"wide","source_ids":["gh-reusable-workflows"]} -->

多仓库或同仓多服务不要到处复制 `.yml`：多步骤复用推荐 **Composite Action**，整条 Job 级含 Runner/Secrets 复用使用 **`on: workflow_call`**：

```yaml
# 被调用方：.github/workflows/_reusable-build.yml
on:
  workflow_call:
    inputs:
      node-version: { required: false, type: string, default: "22" }
    secrets:
      deploy-token: { required: true }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: echo "Build with Node ${{ inputs.node-version }}"
```

```yaml
# 调用方 CI
jobs:
  call-build:
    uses: ./.github/workflows/_reusable-build.yml
    with:
      node-version: "22"
    secrets:
      deploy-token: ${{ secrets.CLOUDFLARE_DEPLOY_TOKEN }}
```

### Environments 部署审批门禁与 App Token 联动
<!--ref:card {"id":"environments-and-app-token","kind":"note","priority":76,"width":"wide","source_ids":["gh-actions-docs","app-token-action"]} -->

- **Environments（环境保护规则）**：在 Job 上指定 `environment: production`，即可在仓库 Settings → Environments 配置 **Required reviewers（上线人工审批）**、Wait timer（冷却等待时间）以及限定只允许 `main`/`master` 分支使用生产环境 Secrets。
- **突破 `GITHUB_TOKEN` 无法链式触发 CI 的限制**：默认 `GITHUB_TOKEN` 新建或推送的 PR **不会**再次触发 `pull_request` 工作流；在流水线内改用 `actions/create-github-app-token@v1` 获取 GitHub App Token 后推送或开 PR，即可正常拉起校验门禁（详情与权限清单见 `/r/github-apps/`）。

## CLI 调试与排错

### 用 `gh` 查看日志、重跑作业与状态排查
<!--ref:card {"id":"gh-debugging","kind":"command","priority":94,"width":"wide","source_ids":["gh-actions-docs"]} -->

```sh
# 查看最近流水线执行列表与实时跟踪执行结果
gh run list --limit 10
gh run watch <run-id> --exit-status

# 只拉取失败 Step 的精准报错日志，或基于原输入重跑失败作业
gh run view <run-id> --log-failed
gh run rerun <run-id> --failed
```

### 高频故障、跳过与权限报错排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["gh-actions-docs"]} -->

| 现象 / 报错 | 常见根因 | 解决办法 |
| --- | --- | --- |
| 默认 `GITHUB_TOKEN` 创建的 PR 或推送未触发其他 Workflow | GitHub 防循环机制阻止同一令牌链式触发流水线 | 需要自动触发下游 checks 时，改用 **GitHub App Installation Token** 或 PAT |
| `deploy` 作业显示 `skipped (0s)` | `if:` 条件不满足、分支名不是 `main`/`master` 或缺失 Environment 审批 | 检查 `if:` 表达式与 Repository Variable 开关值 |
| `Resource not accessible by integration`（403） | Workflow 或 Job 的 `permissions:` 权限不足 | 为对应 Job 显式补充如 `pull-requests: write` 或 `contents: write` |
| Cron 定时任务比设定时间晚数十分钟甚至跳过 | 整点/半点并发高峰期 GitHub Runner 排队抖动 | 错开整点触发（如 `17 2 * * *`）；连续多天无活动仓库约 60 天会自动停用 Cron |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["gh-actions-docs","gh-reusable-workflows","app-token-action"]} -->

- [GitHub Actions 官方文档](https://docs.github.com/en/actions)：Workflow 语法、Runner 规格、安全加固、OIDC 集成与 Marketplace Actions 指南。
- [Reusable Workflows 官方文档](https://docs.github.com/en/actions/sharing-automations/reusing-workflows)：跨文件/跨仓库工作流调用、Inputs/Outputs 与 Secrets 传递约束。
- [actions/create-github-app-token](https://github.com/actions/create-github-app-token)：在 CI 中安全签发短效 GitHub App Installation Token。
- **关联速查**：`gh` 命令行操作流水线见 `/r/gh-cli/`；GitHub 平台与 Issue/PR 治理见 `/r/github/`；Pages 静态发布见 `/r/github-pages/`；GitHub App 开发与鉴权见 `/r/github-apps/`；Playwright 浏览器 CI 见 `/r/playwright/`。
