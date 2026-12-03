---
schema_version: 1
id: "copilot-cli"
title: "GitHub Copilot CLI"
summary: "从 gh 扩展演进为独立终端 AI 编程代理：Homebrew/npm 安装、/login 认证、代码修改、PR 委托与快捷操作。"
category: "cli"
version: "GitHub Copilot CLI（独立版）"
lang: "zh-CN"
tags: ["AI", "GitHub", "Copilot", "CLI", "Agent"]
aliases: ["copilot", "copilot-cli", "github copilot cli", "gh copilot"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "install", url: "https://docs.github.com/en/copilot/how-tos/copilot-cli/cli-getting-started", label: "Copilot CLI 官方入门" }
  - { id: "repo", url: "https://github.com/github/copilot-cli", label: "github/copilot-cli 仓库" }
---

# GitHub Copilot CLI

## 定位演进与安装

### 从 gh-copilot 扩展到独立代理
<!--ref:card {"id":"evolution","kind":"note","priority":95,"width":"normal","source_ids":["install","repo"]} -->

早期终端体验依赖 `gh extension install github/gh-copilot` 作为 GitHub CLI 插件提供命令建议；现在的 **GitHub Copilot CLI** 已演进为独立安装的多步 AI 终端代理（可执行读取代码、改写文件、运行测试与委托 GitHub 任务），不强制依赖 `gh`。

### 安装与版本验证
<!--ref:card {"id":"install-steps","kind":"steps","priority":90,"width":"wide","source_ids":["install","repo"]} -->

```bash
# macOS / Linux（Homebrew Cask）
brew install --cask copilot-cli

# 或跨平台 npm（需 Node.js 22+）
npm install -g @github/copilot

# 验证可执行文件
copilot --version
```

- 在目标项目目录直接运行 `copilot` 启动交互会话，首次进入按提示执行 `/login` 完成 GitHub 账号与 Copilot 订阅授权。

## 交互会话与常见工作流

### 日常命令、快捷前缀与权限确认
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["install","repo"]} -->

| 入口 / 参数 | 作用 | 示例 |
| --- | --- | --- |
| `copilot` | 在当前目录启动交互式 Agent 会话 | `copilot` |
| `copilot -p "<prompt>"` | 非交互模式执行单次提示并输出 | `copilot -p "总结当前 git diff"` |
| `/login` | 交互会话内完成 GitHub 登录授权 | `/login` |
| `/model` | 查看或切换当前会话使用的底层模型 | `/model` |
| `/mcp` | 检查或添加 MCP Server 工具连接 | `/mcp` |
| `/delegate` | 将长任务或 PR 修改委托到云端会话继续执行 | `/delegate` |
| `!命令` | 直接在会话中透传执行本地 Shell 命令 | `!npm test` |
| `@文件或目录` | 在提示词中精准引用仓库文件上下文 | `@src/app.ts 排查报错` |

## 排查

### 旧版 gh copilot 与新版 copilot 命令混淆
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["install"]} -->

- 若提示缺少 Copilot 订阅授权，先在 GitHub 账号设置确认已开通个人或组织级 Copilot 席位并启用 Copilot CLI 策略。
- 运行 `which copilot` 确保调用的是独立新版 `copilot` 二进制，而不是旧版 `gh copilot suggest` 别名。
