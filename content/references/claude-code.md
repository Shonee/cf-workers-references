---
schema_version: 1
id: "claude-code"
title: "Claude Code"
summary: "Anthropic 终端 AI 编程代理：安装更新、-p 无头输出、会话恢复、CLAUDE.md 规范、Hooks 与 MCP 配置速查。"
category: "cli"
version: "Claude Code CLI"
lang: "zh-CN"
tags: ["AI", "Claude", "CLI", "Agent", "MCP"]
aliases: ["claude", "claude code", "claude-code", "CLAUDE.md", "claude -p"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "docs", url: "https://code.claude.com/docs/en/overview", label: "Claude Code 官方文档" }
  - { id: "cli-ref", url: "https://code.claude.com/docs/en/cli-reference", label: "Claude Code CLI 参考" }
---

# Claude Code

## 安装与启动

### 安装与环境诊断
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["docs"]} -->

```bash
# macOS / Linux 官方安装脚本
curl -fsSL https://claude.ai/install.sh | bash

# 或 macOS Homebrew Cask
brew install --cask claude-code

# 验证版本与运行健康检查
claude --version
claude doctor
```

## 交互、脚本模式与扩展

### 无头管道、JSON 输出与会话接续
<!--ref:card {"id":"headless","kind":"example","priority":90,"width":"wide","source_ids":["cli-ref"]} -->

```bash
# 在当前仓库启动交互会话
claude

# 无头模式执行并将工作流接入管道
git diff | claude -p "用中文列出潜在空指针与回归风险"

# 结构化 JSON 输出（方便 CI 脚本或二次解析）
claude -p "总结未提交修改" --output-format json

# 继续上次会话或交互挑选历史会话
claude -c
claude -r
```

### 高频命令、标志与斜杠指令速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["docs","cli-ref"]} -->

| 命令 / 参数 | 作用 | 示例 |
| --- | --- | --- |
| `claude` | 进入交互式终端代理会话 | `claude` |
| `claude -p "<prompt>"` | Print / 无头单次执行并退出 | `claude -p "检查 package.json"` |
| `claude -c / --continue` | 继续当前目录最近一次会话 | `claude -c` |
| `claude -r / --resume` | 恢复指定 ID 或列表选择的历史会话 | `claude -r` |
| `claude mcp add` | 注册 stdio 或 HTTP 类型 MCP Server | `claude mcp add context7 -- npx ...` |
| `claude doctor` | 检查安装路径、认证与自动更新状态 | `claude doctor` |
| `/init` | 扫描当前仓库生成 `CLAUDE.md` 项目记忆 | `/init` |
| `/compact` | 压缩上下文以降低 Token 消耗 | `/compact` |
| `/clear` | 彻底重置当前会话上下文 | `/clear` |

## 排查

### 权限确认频繁或上下文过长
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["docs","cli-ref"]} -->

- 将常用只读命令加入项目 `.claude/settings.json` 的 `permissions.allow`，减少重复交互确认。
- 任务切换时运行 `/clear` 或在阶段完成后运行 `/compact`，防止无关旧日志稀释推理质量。
