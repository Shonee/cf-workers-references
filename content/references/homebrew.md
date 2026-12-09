---
schema_version: 1
id: "homebrew"
title: "Homebrew"
summary: "macOS 与 Linux 主流包管理器 Homebrew（brew）：安装与 PATH 配置、Formula 与 Cask 区别、软件安装升级、服务管理、Brewfile 迁移与排错。"
category: "commands"
version: "Homebrew 4.x+（macOS / Linux）"
lang: "zh-CN"
tags: ["Homebrew", "macOS", "包管理", "CLI", "效率"]
aliases: ["brew", "homebrew", "brew install", "brew cask", "brew services", "Brewfile", "keg-only", "brew doctor"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: "2026-12-09"
sources:
  - { id: "home", url: "https://brew.sh/", label: "Homebrew 官网" }
  - { id: "docs", url: "https://docs.brew.sh/", label: "Homebrew 官方文档" }
  - { id: "manpage", url: "https://docs.brew.sh/Manpage", label: "brew(1) 命令手册" }
  - { id: "faq", url: "https://docs.brew.sh/FAQ", label: "Homebrew 常见问题" }
  - { id: "bundle", url: "https://docs.brew.sh/Brew-Bundle-and-Brewfile", label: "Brewfile 批量装机文档" }
---

# Homebrew

## 概念与安装配置

### 核心概念：Formula、Cask、Tap 与 Keg-only
<!--ref:card {"id":"concepts","kind":"comparison","priority":98,"width":"wide","source_ids":["docs","faq"]} -->

| 概念 | 含义 | 说明与示例 |
| --- | --- | --- |
| **Formula** | 命令行工具与运行库配方 | 默认 `brew install jq` 安装在 Cellar 并软链到 `bin/` |
| **Cask** | macOS 桌面应用或预编译包 | 需加 `--cask`（如 `brew install --cask antigravity`、`visual-studio-code`），通常安装到 `/Applications` |
| **Tap** | 第三方软件源仓库 | 用 `brew tap user/repo` 接入官方 Core 之外的软件源 |
| **Prefix / Cellar** | 安装前缀与版本根目录 | Apple Silicon 为 `/opt/homebrew`，Intel macOS 为 `/usr/local`，Linux 为 `/home/linuxbrew/.linuxbrew` |
| **Keg-only** | 不自动链接到系统 `PATH` 的包 | 避免覆盖 macOS 系统自带版本（如 `curl`、`sqlite`），需按提示把 `$(brew --prefix <pkg>)/bin` 加进 `PATH` |

### 安装 Homebrew、配置 PATH 与环境自检
<!--ref:card {"id":"install","kind":"steps","priority":100,"width":"wide","source_ids":["home","docs"]} -->

1. **前置依赖**：macOS 会自动提示安装 Xcode Command Line Tools（也可先运行 `xcode-select --install`）。
2. **执行官方安装脚本**（适用于 macOS 与 Linux）：

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

3. **Apple Silicon（M 系列芯片）务必把 `brew` 写入 shell 启动配置**：

```bash
echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile
eval "$(/opt/homebrew/bin/brew shellenv)"
```

4. **验证安装与系统健康状态**：

```bash
brew --version
brew doctor
```

- `brew doctor` 输出 `Your system is ready to brew.` 即表示环境完整可用。

## 日常软件包管理

### 搜索、安装、升级与卸载常用流
<!--ref:card {"id":"basic-ops","kind":"command","priority":95,"width":"normal","source_ids":["manpage"]} -->

```bash
# 搜索并查看包描述、版本与依赖（推荐先 info 再装）
brew search jq
brew info jq
brew info --cask antigravity

# 安装 CLI 工具与桌面应用（Cask）
brew install jq ripgrep
brew install --cask antigravity-cli

# 查看可升级列表并执行升级
brew update
brew outdated
brew upgrade

# 仅升级指定软件，或卸载软件
brew upgrade jq
brew uninstall --cask antigravity-cli
```

### 高频命令与参数速查表
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["manpage","bundle"]} -->

| 命令 | 用途 | 常用参数 / 示例 |
| --- | --- | --- |
| `brew search <kw>` | 按关键词检索 Formula 与 Cask | `brew search --cask docker` |
| `brew info <pkg>` | 查看版本、依赖、`keg-only` 提示与主页 | `brew info curl` |
| `brew install <pkg>` | 安装命令行工具或库（`--cask` 装桌面端） | `brew install --cask obsidian` |
| `brew list` | 列出已安装列表（可分 `--formula` / `--cask`） | `brew list --versions` |
| `brew update` | 拉取最新仓库索引（不自动升级已装软件） | `brew update` |
| `brew outdated` | 检查有哪些已装软件存在新版本 | `brew outdated --greedy` |
| `brew upgrade` | 升级全部或指定软件（`--greedy` 含自更新 Cask） | `brew upgrade --cask` |
| `brew uninstall <pkg>` | 卸载指定软件（Cask 加 `--zap` 清理配置目录） | `brew uninstall --zap docker-desktop` |
| `brew services` | 通过 launchd / systemd 启停后台服务 | `brew services list` |
| `brew bundle` | 按 `Brewfile` 批量导出或恢复开发环境 | `brew bundle dump --describe` |
| `brew cleanup / autoremove` | 清理旧版本缓存与无用孤立依赖 | `brew cleanup -s && brew autoremove` |
| `brew doctor` | 诊断权限、`PATH`、损坏软链等环境异常 | `brew doctor` |

## 后台服务、换机迁移与清理

### 用 `brew services` 管理本地后台服务
<!--ref:card {"id":"services","kind":"command","priority":90,"width":"normal","source_ids":["manpage"]} -->

适合本地 PostgreSQL、Redis、Nginx、Ollama 等需要随登录自启或单次运行的守护进程：

```bash
# 查看当前所有由 brew 托管的服务状态
brew services list

# 注册开机自启并立即启动 / 重启 / 停止
brew services start redis
brew services restart redis
brew services stop redis

# 仅本次运行（不写入开机自启项）
brew services run redis
```

### 用 `Brewfile` 一键备份与换机装机
<!--ref:card {"id":"brewfile","kind":"example","priority":92,"width":"wide","source_ids":["bundle"]} -->

1. 在旧电脑导出当前全部 Tap、Formula 与 Cask 清单到 `~/Brewfile`：

```bash
brew bundle dump --file=~/Brewfile --describe --force
```

2. `Brewfile` 示例结构：

```ruby
tap "homebrew/services"
brew "git"
brew "jq"
brew "ripgrep"
cask "antigravity"
cask "antigravity-cli"
cask "visual-studio-code"
```

3. 在新电脑安装 Homebrew 后，一键还原整套环境或校验缺失项：

```bash
brew bundle --file=~/Brewfile
brew bundle check --file=~/Brewfile
```

### 清理旧版本缓存、查看依赖与清理孤立包
<!--ref:card {"id":"cleanup","kind":"command","priority":85,"width":"normal","source_ids":["manpage"]} -->

```bash
# 预演将要释放哪些旧缓存，再真正删除（-s 连带下载包缓存一并清理）
brew cleanup --dry-run
brew cleanup -s

# 卸载不再被任何主软件依赖的孤立依赖包
brew autoremove

# 排查某个包为什么被安装（以树形查看依赖来源）
brew deps --tree --installed
brew uses --installed sqlite
```

## 排查与提速

### 常见报错、Keg-only 与提速设置
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":95,"width":"full","source_ids":["faq","manpage"]} -->

| 现象 | 原因与解决方法 |
| --- | --- |
| Apple Silicon 安装后报 `command not found: brew` | 安装目录从 `/usr/local` 变为 `/opt/homebrew`；按安装提示把 `eval "$(/opt/homebrew/bin/brew shellenv)"` 写入 `~/.zprofile` 并执行 `exec zsh` |
| 装了 `curl` / `sqlite` 但 `which` 还是 `/usr/bin/...` | 这类系统同名的包属于 `keg-only`；执行 `export PATH="$(brew --prefix sqlite)/bin:$PATH"` 写入 `~/.zshrc` 使其优先于系统路径 |
| 每次 `brew install` 前更新索引太慢 | 在 `~/.zshrc` 加上 `export HOMEBREW_NO_AUTO_UPDATE=1` 关闭自动更新，需要更新时再手动执行 `brew update` |
| 提示目标路径已存在冲突文件（link failed） | 先确认冲突文件归属，再运行 `brew link --overwrite <formula>` 覆盖软链 |
| Cask 应用下载极慢或校验异常 | 使用 `brew cleanup <cask>` 清除半截下载缓存后重试，并运行 `brew doctor` 排查网络或 Xcode CLT 版本提示 |
