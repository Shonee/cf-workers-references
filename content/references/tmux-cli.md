---
schema_version: 1
id: "tmux-cli"
title: "tmux CLI"
summary: "终端复用器 tmux 速查：会话保活与重连、窗口新建切换、水平/垂直分屏与常用前缀快捷键对照表。"
category: "commands"
version: "tmux 3.x"
lang: "zh-CN"
tags: ["tmux", "Terminal", "Shell", "SSH", "CLI"]
aliases: ["tmux", "tmux ls", "tmux attach", "tmux new", "分屏", "终端复用"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "wiki", url: "https://github.com/tmux/tmux/wiki", label: "tmux 官方 Wiki" }
  - { id: "man", url: "https://man.openbsd.org/tmux.1", label: "tmux(1) 官方手册" }
---

# tmux CLI

## 安装与会话保活

### 安装与命名会话的创建、断开、重连
<!--ref:card {"id":"sessions","kind":"steps","priority":95,"width":"wide","source_ids":["wiki","man"]} -->

```bash
# macOS / Ubuntu 安装
brew install tmux
sudo apt install tmux

# 创建并进入命名会话（推荐用有意义的名字区分任务）
tmux new -s dev

# 列出所有后台存活的会话
tmux ls

# SSH 断线后重新附着到原会话
tmux attach -t dev

# 清理不再需要的会话
tmux kill-session -t dev
```

- 在会话内按下前缀键 `Ctrl+b` 后松开再按 `d`，即可 **Detach** 回到原 Shell 而保持后台进程持续运行。

## 前缀快捷键与日常命令行

### 常用命令与前缀快捷键对照（默认前缀 `Ctrl+b`）
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["wiki","man"]} -->

| 分类 | 命令或按键组合 | 作用 |
| --- | --- | --- |
| 会话管理 | `tmux new -s <name>` | 创建并进入新命名会话 |
| 会话管理 | `tmux a -t <name>` | 重新附着（attach）到已有会话 |
| 会话管理 | `Ctrl+b` 然后 `d` | 临时脱离当前会话（进程继续后台运行） |
| 窗口操作 | `Ctrl+b` 然后 `c` | 新建窗口（Window） |
| 窗口操作 | `Ctrl+b` 然后 `n` / `p` / `0-9` | 切换到下一个 / 上一个 / 指定编号窗口 |
| 窗格分屏 | `Ctrl+b` 然后 `%` | 左右垂直拆分当前窗格（Pane） |
| 窗格分屏 | `Ctrl+b` 然后 `"` | 上下水平拆分当前窗格 |
| 窗格切换 | `Ctrl+b` 然后 方向键 / `z` | 移动焦点窗格；`z` 全屏放大或还原当前窗格 |
| 滚动与复制 | `Ctrl+b` 然后 `[` | 进入复制模式翻阅历史输出（按 `q` 退出） |

## 排查

### 无法用鼠标滚轮回看历史或颜色显示异常
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["wiki"]} -->

- 默认配置下鼠标滚轮会切换 Shell 历史命令；在 `~/.tmux.conf` 添加 `set -g mouse on` 并运行 `tmux source-file ~/.tmux.conf` 即可启用鼠标滚屏与点击切换窗格。
- 若远程 Vim / TUI 配色失真，可在 `~/.tmux.conf` 配置 `set -g default-terminal "tmux-256color"`。
