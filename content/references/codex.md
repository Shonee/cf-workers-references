---
schema_version: 1
id: "codex"
title: "OpenAI Codex CLI"
summary: "终端编程 Agent 的安装认证、交互与无头执行、会话恢复、config.toml 及 AGENTS.md 规范。"
category: "cli"
version: "Codex CLI"
lang: "zh-CN"
tags: ["AI", "Codex", "CLI", "MCP"]
aliases: ["codex", "openai codex", "AGENTS.md", "codex exec", "codex resume"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: "2026-12-02"
sources:
  - { id: "repo", url: "https://github.com/openai/codex", label: "openai/codex 仓库" }
  - { id: "docs", url: "https://developers.openai.com/codex/cli/", label: "Codex CLI 文档" }
  - { id: "agents", url: "https://agents.md/", label: "AGENTS.md 规范" }
---

# OpenAI Codex CLI

## 安装与认证

### 安装 Codex CLI 并验证版本
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["repo","docs"]} -->

根据系统选择安装方式，安装后验证可执行版本。

```sh
npm install -g @openai/codex
codex --version
```

| 平台 | 推荐命令 |
| --- | --- |
| macOS / Linux | `curl -fsSL https://chatgpt.com/codex/install.sh \| sh` |
| macOS (Homebrew) | `brew install --cask codex` |
| Windows (WinGet) | `winget install OpenAI.Codex` |

### 登录账号或配置 API Key
<!--ref:card {"id":"auth","kind":"steps","priority":90,"width":"normal","source_ids":["docs"]} -->

首次在项目目录运行 `codex` 可按提示使用 ChatGPT 账号登录；在 CI 或脚本中优先通过环境变量注入密钥。

```sh
export OPENAI_API_KEY="sk-..."
codex
```

### 升级到最新版本
<!--ref:card {"id":"upgrade","kind":"command","priority":80,"width":"normal","source_ids":["repo"]} -->

使用独立脚本或 Homebrew 安装时通过对应包管理器更新，npm 全局安装直接覆盖升级。

```sh
npm install -g @openai/codex@latest
```

## 交互会话与自动化

### 常用启动与执行命令
<!--ref:card {"id":"commands","kind":"command","priority":95,"width":"normal","source_ids":["repo","docs"]} -->

在仓库根目录执行，默认读取当前目录上下文并受沙盒权限约束。

```sh
codex
codex "检查失败的单元测试并给出修复"
```

| 命令 | 用途 |
| --- | --- |
| `codex` | 进入终端交互式对话 UI |
| `codex "<任务>"` | 携带初始任务启动交互会话 |
| `codex exec "<任务>"` | 无头非交互执行，适合脚本与 CI |

### 恢复或分叉历史会话
<!--ref:card {"id":"resume","kind":"command","priority":90,"width":"normal","source_ids":["repo","docs"]} -->

继续未完成的上下文，或从已有会话节点分叉出新对话。

```sh
codex resume --last
codex resume --all
codex fork --last
```

### 无头执行与结构化输出
<!--ref:card {"id":"exec","kind":"example","priority":88,"width":"normal","source_ids":["docs"]} -->

在自动化流水线中用 `codex exec` 输出 JSON/JSONL 事件，并按需恢复上次无头会话。

```sh
codex exec --format jsonl "总结最近三次提交的变更风险"
codex exec --last "继续补齐缺失的回归测试"
```

## 配置、规范与 MCP

### 全局与项目级 config.toml
<!--ref:card {"id":"config","kind":"parameters","priority":95,"width":"normal","source_ids":["repo","docs"]} -->

全局配置位于 `~/.codex/config.toml`（Windows 为 `%USERPROFILE%\.codex\config.toml`），受信任项目可在 `.codex/config.toml` 覆盖。

```toml
model = "gpt-5.3-codex"

[mcp_servers.context7]
command = "npx"
args = ["-y", "@upstash/context7-mcp"]
```

### 用 AGENTS.md 编写仓库规则
<!--ref:card {"id":"agents-md","kind":"note","priority":92,"width":"normal","source_ids":["agents","docs"]} -->

```diagram
仓库根目录 AGENTS.md  ──▶  子目录 AGENTS.md  ──▶  AGENTS.override.md
```

Codex 从仓库根向当前工作目录逐级加载指令文件，适合写明构建命令、目录契约与禁止事项。

### 接入与管理 MCP 服务器
<!--ref:card {"id":"mcp","kind":"command","priority":88,"width":"normal","source_ids":["docs"]} -->

通过 CLI 直接写入 `config.toml` 的 `[mcp_servers.<name>]` 配置节。

```sh
codex mcp add my-server -- npx -y @example/mcp-server
codex mcp add remote-docs --url https://example.com/mcp
```

## 权限与排错

### 审批策略与全自动开关
<!--ref:card {"id":"permissions","kind":"comparison","priority":90,"width":"normal","source_ids":["docs"]} -->

| 参数 | 行为 | 适用场景 |
| --- | --- | --- |
| 默认审批 | 修改文件或执行高风险命令前提示确认 | 日常本地开发 |
| `--model <id>` | 临时覆盖默认推理模型 | 复杂重构或轻量查询 |
| `--yolo` | 跳过文件与 Shell 审批提示 | 仅限受控隔离容器或沙盒 |

### 排查规则未生效或认证失败
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["repo","docs"]} -->

| 现象 | 排查动作 |
| --- | --- |
| 仓库 `AGENTS.md` 未生效 | 确认文件位于仓库根或当前路径的祖先目录，且当前目录属于受信任工作区 |
| 无头模式报未登录 | 交互登录仅对终端有效；`codex exec` 在 CI 中需配置 `OPENAI_API_KEY` |
| MCP 启动失败 | 单独在终端试跑 `--` 后的命令，检查 `PATH` 与 Node 版本 |
