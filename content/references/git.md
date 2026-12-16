---
schema_version: 1
id: "git"
title: "Git"
summary: "Git 多端下载安装、全局与多身份配置、本地 SSH 密钥及 GitHub/GitLab/Gitee 关联、分支协作、高频命令与排错速查。"
category: "commands"
version: "Git 2.23+"
lang: "zh-CN"
tags: ["Git", "版本控制", "SSH", "GitHub", "GitLab", "Gitee"]
aliases: ["git", "版本控制", "分支", "SSH", "ssh-keygen", "gitconfig", "includeIf", "GitHub", "GitLab", "Gitee"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-16"
last_verified_at: null
sources:
  - { id: "manual", url: "https://git-scm.com/docs", label: "Git 官方参考手册" }
  - { id: "pro-git-zh", url: "https://git-scm.com/book/zh/v2", label: "Pro Git 官方中文版" }
  - { id: "push-manual", url: "https://git-scm.com/docs/git-push", label: "git push 手册" }
  - { id: "install", url: "https://git-scm.com/book/en/v2/Getting-Started-Installing-Git", label: "Git 多端安装指南" }
  - { id: "history", url: "https://git-scm.com/docs/git-log", label: "git log 手册" }
  - { id: "github-ssh", url: "https://docs.github.com/en/authentication/connecting-to-github-with-ssh", label: "GitHub SSH 配置文档" }
  - { id: "gitlab-ssh", url: "https://docs.gitlab.com/user/ssh/", label: "GitLab SSH 配置文档" }
  - { id: "gitee-ssh", url: "https://help.gitee.com/base/account/SSH%E5%85%AC%E9%92%A5%E8%AE%BE%E7%BD%AE", label: "Gitee SSH 公钥设置" }
  - { id: "gitignore-tpl", url: "https://github.com/github/gitignore", label: "github/gitignore 官方模板库" }
---

# Git

## 产品定位、多端安装与初始化

### 理解工作区、暂存区与分布式流转
<!--ref:card {"id":"overview","kind":"note","priority":98,"width":"normal","source_ids":["manual","pro-git-zh"]} -->

```mermaid
flowchart LR
  A[工作区] -->|git add| B[暂存区]
  B -->|git commit| C[本地仓库]
  C -->|git push| D[远程仓库]
  D -.git pull.-> A
```

- **分布式架构**：每个开发者本地都保存完整提交历史，断网也能做 `commit`、切分支与查 `log`；仅同步协作时才连远端平台。

### 多端下载安装与 GUI 客户端
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["install"]} -->

| 平台 | 安装方法 |
| --- | --- |
| macOS | 运行 `git --version` 装命令行工具，或 `brew install git` 装新版 |
| Debian / Ubuntu | `sudo apt update && sudo apt install -y git` |
| RHEL / Fedora | `sudo dnf install -y git` |
| Windows | `winget install --id Git.Git -e` 或下载 [Git for Windows](https://git-scm.com/book/en/v2/Getting-Started-Installing-Git) |

- **常用图形化 / TUI 工具**：VS Code / JetBrains IDE 内置 Git、GitHub Desktop、Fork、终端 TUI `lazygit`（`brew install lazygit`）。验证：`git --version && which git`。

### 全局初始化配置与首次提交
<!--ref:card {"id":"global-init","kind":"steps","priority":92,"width":"normal","source_ids":["manual","pro-git-zh"]} -->

```sh
# 1) 设置全局提交身份、默认分支名与中文路径正常显示
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global core.quotepath false
git config --global pull.rebase true

# 2) 初始化本地练习仓库并完成首次提交（无需平台账号）
git init && printf 'hello git\n' > README.md
git add README.md && git commit -m "init: first commit"
git config --list --show-origin   # 查看生效配置及来源文件
```

## SSH 密钥初始化与 GitHub / GitLab / Gitee 关联

### 生成本地 Ed25519 密钥与跨平台 `ssh-agent` 托管
<!--ref:card {"id":"ssh-keygen-agent","kind":"steps","priority":100,"width":"wide","source_ids":["github-ssh","gitlab-ssh","gitee-ssh"]} -->

现代平台统一推荐使用安全性更高、密钥更短的 **Ed25519** 算法（单平台可用默认文件名 `id_ed25519`，多平台隔离建议显式加后缀 `-f`）：

```sh
# 1) 生成 Ed25519 密钥（提示设 passphrase 时可输入口令；按平台拆分或单密钥共用均可）
ssh-keygen -t ed25519 -C "you@example.com" -f ~/.ssh/id_ed25519_github

# 2) 启动 ssh-agent 并把私钥交由系统钥匙串长期托管
eval "$(ssh-agent -s)"
ssh-add --apple-use-keychain ~/.ssh/id_ed25519_github   # macOS 钥匙串托管；Linux 用 ssh-add ~/.ssh/id_ed25519_github

# 3) 复制公钥内容（*.pub）准备粘贴到托管平台后台（严禁泄露无 .pub 后缀的私钥！）
pbcopy < ~/.ssh/id_ed25519_github.pub                   # Windows Git Bash 用 clip < ~/.ssh/id_ed25519_github.pub
```

### GitHub / GitLab / Gitee 平台绑定、验证与协议切换
<!--ref:card {"id":"platforms-ssh-bind","kind":"comparison","priority":98,"width":"wide","source_ids":["github-ssh","gitlab-ssh","gitee-ssh"]} -->

| 托管平台 | 后台添加 SSH 公钥路径 | 终端连通测试命令（首次输入 `yes`） |
| --- | --- | --- |
| **GitHub** | Settings → SSH and GPG keys → New SSH key | `ssh -T git@github.com` |
| **GitLab（及企业自建）** | Preferences / User Settings → SSH Keys → Add new key | `ssh -T git@gitlab.com` |
| **Gitee（码云）** | 个人设置 → 安全设置 → SSH 公钥 | `ssh -T git@gitee.com` |

```sh
# 1) 已有 HTTPS 仓库一键切换为 SSH 免密协议（或从 Gitee 迁移后同步关联多远端）
git remote set-url origin git@github.com:owner/repo.git
git remote add gitee git@gitee.com:owner/repo.git && git remote -v

# 2) 使用 HTTPS 时改用 Personal Access Token (PAT)，Windows / macOS 可安装 Git Credential Manager
git config --global credential.helper osxkeychain   # macOS；Windows 安装 Git 时勾选 GCM
```

### `~/.ssh/config` 管理多平台、多账号与 443 穿透
<!--ref:card {"id":"ssh-config-multi-host","kind":"example","priority":96,"width":"wide","source_ids":["github-ssh","gitlab-ssh","gitee-ssh"]} -->

创建或编辑 `~/.ssh/config`（Linux/macOS 权限需 `chmod 600 ~/.ssh/config`），用自定义 `Host` 别名隔离不同平台与个人/公司多账号：

```sshconfig
# 1) GitHub 个人账号（若公司网络屏蔽 22 端口，可改 HostName ssh.github.com 与 Port 443）
Host github.com
  HostName ssh.github.com
  Port 443
  User git
  IdentityFile ~/.ssh/id_ed25519_github
  AddKeysToAgent yes
  UseKeychain yes        # macOS 专属；Linux 请删除此行
  IdentitiesOnly yes     # 只尝试指定私钥，避免重试超限被拒

# 2) 企业内网 GitLab（支持自定义 SSH 端口如 2222）与 Gitee
Host gitlab.company.internal
  HostName gitlab.company.internal
  Port 2222
  User git
  IdentityFile ~/.ssh/id_ed25519_work
  IdentitiesOnly yes

Host gitee.com
  HostName gitee.com
  User git
  IdentityFile ~/.ssh/id_ed25519_gitee
  IdentitiesOnly yes
```

- 若同一平台拆了两个账号（如 `Host github-work`），克隆时替换域名为别名：`git clone git@github-work:org/repo.git`。

### 用 `includeIf` 按项目目录自动切换姓名与邮箱
<!--ref:card {"id":"includeif-multi-identity","kind":"example","priority":94,"width":"wide","source_ids":["manual","pro-git-zh"]} -->

把公司项目统一放在 `~/work/`、个人/Gitee 项目放在 `~/personal/`，通过 `~/.gitconfig` 的条件包含实现“零手工配置、永不搞混提交身份”：

```ini
# ~/.gitconfig 主配置
[user]
  name = Personal Name
  email = personal@example.com

[includeIf "gitdir:~/work/"]
  path = ~/.gitconfig-work
```

```ini
# ~/.gitconfig-work（仅当仓库位于 ~/work/ 子目录下时自动覆盖）
[user]
  name = Work Name
  email = work@company.com
```

- 在任意目标仓库运行 `git config --show-origin user.email`，即可确认实际命中了哪份配置文件。

## 工作区与日常分支协作

### 查看修改状态
<!--ref:card {"id":"status","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

用两列标记区分暂存区与工作区的修改。

```bash
git status --short --branch
```

### 比较待提交的修改
<!--ref:card {"id":"diff","kind":"comparison","priority":90,"width":"normal","source_ids":["manual"]} -->

第一行查看尚未暂存的差异，第二行核对已暂存内容，第三行对比分支差异。

```bash
git diff
git diff --staged
git diff main...HEAD --stat
```

### 分支切换、暂存与并行工作树
<!--ref:card {"id":"branch-stash-worktree","kind":"example","priority":88,"width":"normal","source_ids":["manual","gitignore-tpl"]} -->

```sh
git switch -c feat/login          # 创建并切分支
git stash push -u -m "wip"        # 含未追踪文件暂存
git stash pop                     # 恢复并删除顶部暂存
git worktree add ../hotfix main   # 并行开独立目录修 Bug
```

- 新建仓库时从 [github/gitignore](https://github.com/github/gitignore) 选用对应语言 `.gitignore`，避免提交构建产物与密钥。

## 历史追踪与远端推送核对

### 查找最近提交
<!--ref:card {"id":"history","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

每条提交占一行，并显示引用名称与图谱。

```bash
git log -8 --oneline --decorate --graph
```

### 确认所在分支
<!--ref:card {"id":"branch","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["manual"]} -->

空输出通常表示处于 detached HEAD。此时可用第二条命令确认当前提交。

```bash
git branch --show-current
git rev-parse --short HEAD
```

### 推送被拒时检查远端进度
<!--ref:card {"id":"force-with-lease","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["push-manual"]} -->

已配置上游分支时：先 fetch，再比较提交。`<` 表示仅本地，`>` 表示仅上游。

```bash
git fetch origin
git log --oneline --left-right HEAD...@{upstream}
```

推送选项 `--force` 允许覆盖远端历史。使用 `--force-with-lease=<refname>:<expect>` 可以要求远端引用仍指向已核对的提交。团队共享分支应先确认协作约定。

## 文件追踪与高频命令速查

### 跟踪改名之前的文件历史
<!--ref:card {"id":"follow-file","kind":"command","priority":95,"width":"normal","source_ids":["history"]} -->

在已有提交的练习仓库中运行。把路径改为当前文件名，`--follow` 追踪单个文件的重命名，`--` 将路径与选项分开。

```sh
git log --follow --oneline -- README.md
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
| `git commit -m "..."` | 提交暂存区到本地历史 | `git commit --amend --no-edit`（追加改上次提交） |
| `git pull --rebase` | 拉取远端并线性变基 | `git pull --rebase origin main` |
| `git push` | 推送本地提交到远端 | `git push -u origin <branch>` |
| `git switch -c <br>` | 创建并切换到新分支 | `git switch main`（切回主干） |
| `git merge <br>` | 合并指定分支到当前分支 | `git merge --no-ff feat/a` |
| `git stash` | 暂存当前未提交改动 | `git stash pop`（恢复并删除暂存） |
| `git worktree` | 多分支并行目录无需频繁 stash | `git worktree list` / `git worktree remove` |
| `git remote` | 管理多平台远程仓库地址 | `git remote set-url origin <ssh-url>` |
| `git log -n 10 --oneline` | 紧凑查看最近提交历史 | `git log --graph --oneline -15` |

## 连接排错与官方参考资料

### 密钥认证、端口与跨平台排错速查表
<!--ref:card {"id":"ssh-remote-troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["github-ssh","gitlab-ssh","gitee-ssh","manual"]} -->

| 现象 / 报错 | 常见原因 | 修复方案 |
| --- | --- | --- |
| `git@github.com: Permission denied (publickey)` | 公钥未贴到平台、未加入 `ssh-agent`、或 `~/.ssh/config` 权限过宽 | 跑 `ssh -vT git@github.com` 排查；确认 `chmod 600 ~/.ssh/config` 且私钥已 `ssh-add` |
| `ssh: connect to host github.com port 22: Connection timed out` | 公司/校园网络防火墙拦截 SSH `22` 端口 | 在 `~/.ssh/config` 改用 `HostName ssh.github.com` 与 `Port 443` |
| `git status` 显示中文文件名为 `\344\270\255\346\226\207` | Git 默认对非 ASCII 路径做八进制转义 | 设置 `git config --global core.quotepath false` |
| Windows 与 macOS/Linux 协作满屏空白行变更 | CRLF (`\r\n`) 与 LF (`\n`) 自动转换不一致 | Windows 设 `core.autocrlf true`、macOS/Linux 设 `core.autocrlf input`，并提交 `.gitattributes` |
| HTTPS 每次 `push` 都弹窗要求输入账号密码 | GitHub/Gitee/GitLab 已禁止用账号明文密码，必须用 PAT 且需凭据助手缓存 | 改用 SSH 协议，或配置 Git Credential Manager 并填入 PAT Token |
| `fatal: refusing to merge unrelated histories` | 远程新建仓库带了初始化 README，本地又独立 `git init` | 允许合并两段历史：`git pull origin main --allow-unrelated-histories` |

### 官方文档与多平台参考入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["manual","pro-git-zh","github-ssh","gitlab-ssh","gitee-ssh","gitignore-tpl"]} -->

- [Git 官方参考手册](https://git-scm.com/docs) 与 [Pro Git 官方中文版](https://git-scm.com/book/zh/v2)：完整命令规范、内部对象模型与分支工作流权威教材。
- [GitHub SSH 配置文档](https://docs.github.com/en/authentication/connecting-to-github-with-ssh) · [GitLab SSH 文档](https://docs.gitlab.com/user/ssh/) · [Gitee SSH 公钥设置](https://help.gitee.com/base/account/SSH%E5%85%AC%E9%92%A5%E8%AE%BE%E7%BD%AE)：各代码托管平台密钥生成、多端口与硬件密钥指引。
- [github/gitignore 官方模板库](https://github.com/github/gitignore)：各语言与框架标准 `.gitignore` 模板；CLI 平台管理可配合 `/r/gh-cli/` 使用。
