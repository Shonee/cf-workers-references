---
schema_version: 1
id: "gh-cli"
title: "GitHub CLI"
summary: "GitHub 官方命令行工具（gh）：安装认证、仓库克隆、Pull Request、Issue、Actions 运行日志与 API 调用。"
category: "cli"
version: "gh 2.x"
lang: "zh-CN"
tags: ["GitHub", "Git", "CLI", "PR", "CI"]
aliases: ["gh", "github cli", "gh auth", "gh pr", "gh run", "gh issue"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "site", url: "https://cli.github.com/", label: "GitHub CLI 官网" }
  - { id: "manual", url: "https://cli.github.com/manual/", label: "GitHub CLI 官方手册" }
---

# GitHub CLI

## 安装与认证

### 安装 gh 并完成登录
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["site","manual"]} -->

```bash
# macOS Homebrew 安装
brew install gh

# 验证版本
gh --version

# 交互式登录（支持 HTTPS / SSH 与 Git 凭据托管）
gh auth login
gh auth status
```

## 常用研发命令

### Pull Request 与 Issue 日常流
<!--ref:card {"id":"pr-issue","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

```bash
# 克隆仓库或初始化分支后创建 PR
gh repo clone owner/repo
gh pr create --fill
gh pr view --web

# 列表查看 PR / Issue 与检出同事的 PR 到本地
gh pr list
gh pr checkout 123
gh issue list --assignee "@me"
```

### Actions 流水线跟踪与日志排障
<!--ref:card {"id":"actions","kind":"example","priority":90,"width":"wide","source_ids":["manual"]} -->

```bash
# 查看最近的工作流运行状态
gh run list --limit 10

# 实时跟踪正在执行的 CI
gh run watch

# 只打印某个运行里失败的日志
gh run view <run-id> --log-failed
```

### 高频子命令速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["manual"]} -->

| 命令 | 用途 | 常用示例 |
| --- | --- | --- |
| `gh auth login / status` | 登录账号并查看当前令牌权限与托管主机 | `gh auth status` |
| `gh repo clone / view` | 克隆仓库或查看/在浏览器打开仓库主页 | `gh repo view --web` |
| `gh pr create / list / merge` | 创建、筛选、检出或合并 Pull Request | `gh pr merge --squash` |
| `gh issue create / list` | 创建或筛选当前仓库 Issue | `gh issue list -s open` |
| `gh run list / watch / view` | 列出、实时观察并拉取 GitHub Actions 日志 | `gh run view --log-failed` |
| `gh release create / list` | 查看版本发布或上传构建产物 | `gh release list` |
| `gh api <endpoint>` | 直接调用 GitHub REST / GraphQL API | `gh api user` |
| `gh secret set` | 从终端安全写入仓库/环境 Secret | `gh secret set DEPLOY_TOKEN` |

## 排查

### 身份权限或 CI 令牌冲突
<!--ref:card {"id":"auth-debug","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["manual"]} -->

- 当环境变量里设置了 `GH_TOKEN` 或 `GITHUB_TOKEN` 时，`gh` 会优先使用环境变量而非 `gh auth login` 保存的凭据；可用 `gh auth status` 确认当前生效来源。
- 调用缺少 scope 的接口失败时，运行 `gh auth refresh -s <scope>` 补充权限，而无需重新配置全部登录项。
