---
schema_version: 1
id: "git"
title: "Git"
summary: "从安装和第一次提交开始，检查暂存区、追踪文件历史并处理分支问题。"
category: "workflow"
version: "Git 2.23+"
lang: "zh-CN"
tags: ["版本控制","分支"]
aliases: ["版本控制","分支"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://git-scm.com/docs","label":"技术手册"},{"id":"push-manual","url":"https://git-scm.com/docs/git-push","label":"git push 手册"},{"id":"install","url":"https://git-scm.com/book/en/v2/Getting-Started-Installing-Git","label":"Git 安装指南"},{"id":"history","url":"https://git-scm.com/docs/git-log","label":"git log 手册"}]
---

# Git

## 认识仓库与安装 Git

### 理解工作区、暂存区和提交
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

工作区是正在编辑的文件；`git add` 把选定内容放入暂存区；`git commit` 将暂存区记录成一次提交。在本地创建仓库和提交不需要 GitHub 账号。

### 安装 Git 并检查版本
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

macOS 可在终端运行 `git --version`，按系统提示安装命令行工具。Debian / Ubuntu 用 `sudo apt install git`。Windows 从 [Git 安装指南](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) 进入 Git for Windows 安装程序，完成后打开 Git Bash。运行 `git --version`，本页示例适用 2.23 及以上。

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

当前分支配置了上游时，先更新远端跟踪引用，再比较双方各自新增的提交。输出中的左箭头指向本地独有提交，右箭头指向上游独有提交。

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

遇到 `not a git repository`，先运行下面的命令。在仓库内会打印根目录，在仓库外会报错。已有项目应先切换到它的目录；只有确实要把新目录作为仓库时才运行 `git init`。

```sh
git rev-parse --show-toplevel
```
