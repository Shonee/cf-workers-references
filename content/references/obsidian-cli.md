---
schema_version: 1
id: "obsidian-cli"
title: "Obsidian CLI"
summary: "启用 Obsidian 官方命令行界面，注册系统 PATH，并通过 TUI、日记追加与库内搜索操作 Markdown Vault。"
category: "cli"
version: "Obsidian 1.8+ CLI"
lang: "zh-CN"
tags: ["Obsidian", "CLI", "Markdown", "笔记"]
aliases: ["obsidian", "obsidian cli", "obsidian daily", "obsidian search", "obsidian help"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: null
sources:
  - { id: "download", url: "https://obsidian.md/download", label: "Obsidian 官方下载" }
  - { id: "cli-docs", url: "https://help.obsidian.md/cli", label: "Obsidian CLI 官方文档" }
---

# Obsidian CLI

## 安装与注册 PATH

### 安装客户端并在 Obsidian 启用 CLI
<!--ref:card {"id":"enable","kind":"steps","priority":95,"width":"normal","source_ids":["download","cli-docs"]} -->

1. 下载并安装最新版 Obsidian 客户端（macOS 可用 `brew install --cask obsidian`，或前往 [Obsidian 下载页](https://obsidian.md/download)）。
2. 打开 **设置 → 关于 → 高级**，开启 **命令行界面**（Command Line Interface）。
3. 按界面提示完成系统 PATH 注册，随后重启终端使环境变量生效。

### 各系统 PATH 注册机制对照
<!--ref:card {"id":"platform-paths","kind":"comparison","priority":90,"width":"wide","source_ids":["cli-docs"]} -->

| 平台 | 注册动作与路径 | 注意事项 |
| --- | --- | --- |
| macOS | 在 `/usr/local/bin/obsidian` 创建符号链接 | 首次注册会弹出系统权限框，需管理员授权 |
| Windows | 在 `Obsidian.exe` 同目录生成 `Obsidian.com` 终端重定向程序 | 用于解决桌面 GUI 程序在命令行无标准输出的问题 |
| Linux | 将可执行文件复制到 `~/.local/bin/obsidian` | 需确认 `~/.local/bin` 已加入当前 shell 的 `PATH` |

### 验证 CLI 就绪
<!--ref:card {"id":"verify-cli","kind":"command","priority":80,"width":"normal","source_ids":["cli-docs"]} -->

```bash
# 检查可执行路径与可用子命令
which obsidian
obsidian help

# 直接启动交互式 TUI（支持命令自动补全）
obsidian
```

## 常用仓库操作

### 日记与全局检索命令
<!--ref:card {"id":"daily-search","kind":"example","priority":95,"width":"wide","source_ids":["cli-docs"]} -->

```bash
# 打开当前仓库的今日日记
obsidian daily

# 向今日日记末尾追加一条待办任务
obsidian daily:append content="- [ ] 买菜"

# 在仓库内按关键词搜索笔记
obsidian search query="会议记录"
```

### 高频命令与功能速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["cli-docs"]} -->

| 命令 | 作用 | 典型示例 |
| --- | --- | --- |
| `obsidian` | 打开交互式 TUI，支持自动补全 | `obsidian` |
| `obsidian help` | 打印 CLI 帮助与子命令清单 | `obsidian help` |
| `obsidian daily` | 打开当前默认仓库的今日日记 | `obsidian daily` |
| `obsidian daily:append` | 向今日日记追加文本或任务行 | `obsidian daily:append content="- [ ] 待办"` |
| `obsidian search` | 按查询词检索 Vault 内容 | `obsidian search query="关键词"` |
| `obsidian vault` | 指定或切换目标仓库（多库环境） | `obsidian vault="Work"` |

## 排查

### 终端提示 command not found: obsidian
<!--ref:card {"id":"not-found","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["cli-docs"]} -->

- 重新打开一个新的终端窗口，或执行 `exec zsh` / `source ~/.bashrc` 刷新 `PATH`。
- macOS 确认 `/usr/local/bin/obsidian` 软链接存在；Linux 确认 `~/.local/bin` 在 `PATH` 中。
- 在 **设置 → 关于 → 高级** 中重新触发一次 CLI 注册后再验证 `obsidian help`。
