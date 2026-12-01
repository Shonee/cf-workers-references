---
schema_version: 1
id: "git"
title: "Git"
summary: "查看工作区、检查差异，追踪一次提交的来历。"
category: "workflow"
version: "Git 2.23+"
lang: "zh-CN"
tags: ["版本控制","分支"]
aliases: ["版本控制","分支"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://git-scm.com/docs","label":"技术手册"},{"id":"push-manual","url":"https://git-scm.com/docs/git-push","label":"git push 手册"}]
---

# Git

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
