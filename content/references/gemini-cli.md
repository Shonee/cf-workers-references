---
schema_version: 1
id: "gemini-cli"
title: "Gemini CLI"
summary: "Google 开源终端 AI Agent（google-gemini/gemini-cli）：安装登录、GEMINI.md 上下文、MCP 工具配置与斜杠命令速查。"
category: "cli"
version: "gemini-cli (Apache-2.0)"
lang: "zh-CN"
tags: ["AI", "Google", "Gemini", "CLI", "Agent", "MCP"]
aliases: ["gemini", "gemini cli", "gemini-cli", "GEMINI.md", "@google/gemini-cli"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "site", url: "https://geminicli.com/", label: "Gemini CLI 官网" }
  - { id: "repo", url: "https://github.com/google-gemini/gemini-cli", label: "google-gemini/gemini-cli 仓库" }
---

# Gemini CLI

## 安装与认证

### 免安装试用与全局安装
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["site","repo"]} -->

需要 Node.js 20+ 环境：

```bash
# 免全局安装直接启动
npx @google/gemini-cli

# 或全局安装 / Homebrew 安装
npm install -g @google/gemini-cli
brew install gemini-cli

# 验证命令
gemini --version
```

首次运行 `gemini` 会引导完成登录（支持 Google 账号个人授权或设置 `GEMINI_API_KEY`）。

## 上下文、MCP 与高频命令

### 项目上下文与 MCP 配置
<!--ref:card {"id":"config","kind":"example","priority":85,"width":"wide","source_ids":["repo"]} -->

- 在仓库根目录放置 `GEMINI.md` 可持久提供项目约定、目录规范与构建命令。
- 在 `~/.gemini/settings.json` 或项目 `.gemini/settings.json` 注册 `mcpServers` 即可接入外部工具：

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"]
    }
  }
}
```

### 命令行参数与交互斜杠命令速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["site","repo"]} -->

| 入口 / 参数 | 作用 | 示例 |
| --- | --- | --- |
| `gemini` | 在当前工作区启动全屏交互式会话 | `gemini` |
| `gemini -p "<prompt>"` | 非交互（headless）执行单次任务并输出结果 | `gemini -p "解释 src/index.ts"` |
| `gemini -y / --yolo` | 自动批准工具调用确认（适合受控脚本或沙箱） | `gemini -y -p "运行测试并修复"` |
| `gemini --sandbox` | 在隔离沙箱环境中执行工具命令 | `gemini --sandbox` |
| `/help` | 查看交互界面可用快捷键与内置命令 | `/help` |
| `/clear` | 清空当前上下文并重置历史消息 | `/clear` |
| `/memory show / refresh` | 查看或重新加载 `GEMINI.md` 记忆指令 | `/memory refresh` |
| `/mcp` | 列出当前已连接的 MCP Server 与工具清单 | `/mcp` |
| `/chat save / resume` | 保存当前对话断点或恢复指定检查点 | `/chat save wip` |

## 排查

### OAuth 回调失败或配额限制
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["repo"]} -->

- 远程 SSH / 无浏览器环境无法直接弹出登录页时，可改用环境变量 `export GEMINI_API_KEY="..."` 或在配置中指定 Vertex AI / API Key 认证。
- 多人共享项目若需控制工具写权限，优先移除 `--yolo` 并启用 `--sandbox`。
