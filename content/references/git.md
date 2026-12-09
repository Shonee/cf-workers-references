---
schema_version: 1
id: "git"
title: "Git"
summary: "从安装和第一次提交开始，检查暂存区、追踪文件历史并处理分支问题。"
category: "commands"
version: "Git 2.23+"
lang: "zh-CN"
tags: ["版本控制","分支"]
aliases: ["版本控制","分支"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://git-scm.com/docs","label":"技术手册"},{"id":"push-manual","url":"https://git-scm.com/docs/git-push","label":"git push 手册"},{"id":"install","url":"https://git-scm.com/book/en/v2/Getting-Started-Installing-Git","label":"Git 安装指南"},{"id":"history","url":"https://git-scm.com/docs/git-log","label":"git log 手册"}]
---

# Git

## 认识仓库与安装 Git

### 理解工作区、暂存区和提交
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

```mermaid
flowchart LR
  A[工作区] -->|git add| B[暂存区]
  B -->|git commit| C[本地历史]
```

本地提交无需 GitHub 账号。

### 安装 Git 并检查版本
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

| 平台 | 安装 |
| --- | --- |
| macOS | 运行 `git --version` 触发命令行工具，或使用 Homebrew 安装最新版 `brew install git` |
| Debian / Ubuntu | `sudo apt install git` |
| Windows | 安装 [Git for Windows](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git)，打开 Git Bash |

验证：`git --version && which git`（Homebrew 版本通常位于 `/opt/homebrew/bin/git`），本页适用 2.23+。

### 在练习仓库创建第一次提交
<!--ref:card {"id":"first-commit","kind":"steps","priority":85,"width":"normal","source_ids":["manual"]} -->

在新的练习目录中使用 POSIX shell 或 Git Bash。两条 config 只设置当前仓库的提交署名。

```sh
git init
git config user.name "Reference Demo"
git config user.email "demo@example.org"
printf 'first note\n' > note.txt
git add note.txt
git commit -m "Add first note"
git log -1 --oneline
```

末行会显示一个短提交号和 `Add first note`。

## 工作区

### 查看修改状态
<!--ref:card {"id":"status","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

用两列标记区分暂存区与工作区的修改。

```bash
git status --short --branch
```

### 比较待提交的修改
<!--ref:card {"id":"diff","kind":"comparison","priority":80,"width":"normal","source_ids":["manual"]} -->

第一行查看尚未暂存的差异，第二行核对已经暂存的内容。

```bash
git diff
git diff --staged
```

## 历史与分支

### 查找最近提交
<!--ref:card {"id":"history","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

每条提交占一行，并显示引用名称。

```bash
git log -8 --oneline --decorate
```

### 确认所在分支
<!--ref:card {"id":"branch","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["manual"]} -->

空输出通常表示处于 detached HEAD。此时可用第二条命令确认当前提交。

```bash
git branch --show-current
git rev-parse --short HEAD
```

### 推送被拒时检查远端进度
<!--ref:card {"id":"force-with-lease","kind":"troubleshooting","priority":70,"width":"normal","source_ids":["push-manual"]} -->

已配置上游分支时：先 fetch，再比较提交。`<` 表示仅本地，`>` 表示仅上游。

```bash
git fetch origin
git log --oneline --left-right HEAD...@{upstream}
```

推送选项 `--force` 允许覆盖远端历史。使用 `--force-with-lease=<refname>:<expect>` 可以要求远端引用仍指向已核对的提交。团队共享分支应先确认协作约定。

## 文件历史与常见问题

### 跟踪改名之前的文件历史
<!--ref:card {"id":"follow-file","kind":"command","priority":95,"width":"normal","source_ids":["history"]} -->

在已有提交的练习仓库中运行。把路径改为当前文件名，`--follow` 追踪单个文件的重命名，`--` 将路径与选项分开。

```sh
git log --follow --oneline -- note.txt
```

### 定位当前仓库根目录
<!--ref:card {"id":"missing-repo","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["manual"]} -->

成功时输出仓库根目录。报 `not a git repository` 时先切回项目目录；新建仓库才使用 `git init`。

```sh
git rev-parse --show-toplevel
```

### 日常高频命令速览
<!--ref:card {"id":"commands","kind":"command","priority":88,"width":"wide","source_ids":["manual"]} -->

| 命令 | 作用 | 示例 |
| --- | --- | --- |
| `git clone <url>` | 克隆远程仓库到本地 | `git clone --depth 1 <url>` |
| `git status -sb` | 紧凑查看工作区与分支状态 | `git status --short --branch` |
| `git add <path>` | 将修改加入暂存区 | `git add -p`（交互分段暂存） |
| `git commit -m "..."` | 提交暂存区到本地历史 | `git commit --amend`（修正上次提交） |
| `git pull --rebase` | 拉取远端并线性变基 | `git pull --rebase origin main` |
| `git push` | 推送本地提交到远端 | `git push -u origin <branch>` |
| `git switch -c <br>` | 创建并切换到新分支 | `git switch main`（切回主干） |
| `git merge <br>` | 合并指定分支到当前分支 | `git merge --no-ff feat/a` |
| `git stash` | 暂存当前未提交改动 | `git stash pop`（恢复并删除暂存） |
| `git log -n 10 --oneline` | 紧凑查看最近提交历史 | `git log --graph --oneline -15` |
