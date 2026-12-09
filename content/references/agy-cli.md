---
schema_version: 1
id: "agy-cli"
title: "Antigravity CLI"
summary: "Google Antigravity 官方命令行工具（agy）：三端安装与升级、四类认证、无头管道模式、独立子命令、斜杠指令与 settings.json 速查。"
category: "ai"
version: "Antigravity CLI (agy)"
lang: "zh-CN"
tags: ["AI", "Antigravity", "CLI", "Agent", "MCP"]
aliases: ["agy", "agy cli", "antigravity cli", "agy -p", "agy models", "agy mcp", "settings.json"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: null
sources:
  - { id: "product", url: "https://antigravity.google/product/antigravity-cli", label: "Antigravity CLI 产品页" }
  - { id: "getting-started", url: "https://antigravity.google/docs/getting-started", label: "CLI 安装与快速开始" }
  - { id: "auth", url: "https://antigravity.google/docs/install", label: "CLI 认证与 API Key 指南" }
  - { id: "cli-ref", url: "https://antigravity.google/docs/cli/reference", label: "Antigravity CLI 命令参考" }
  - { id: "models", url: "https://antigravity.google/docs/models", label: "模型与 Orchestrator 文档" }
  - { id: "docs", url: "https://antigravity.google/llms.txt", label: "官方文档总索引 llms.txt" }
---

# Antigravity CLI

## 安装、升级与认证

### macOS / Linux / Windows 安装与升级
<!--ref:card {"id":"install","kind":"steps","priority":98,"width":"wide","source_ids":["getting-started","cli-ref"]} -->

1. **macOS（Homebrew 推荐）** 或各平台官方安装脚本：

```bash
# macOS 通过 Homebrew Cask 安装（官方同步提供）
brew install --cask antigravity-cli

# macOS / Linux / Googlebook（官方脚本，默认安装到 ~/.local/bin/agy）
curl -fsSL https://antigravity.google/cli/install.sh | bash
```

```powershell
# Windows (PowerShell，默认安装到 %LOCALAPPDATA%\agy\bin)
irm https://antigravity.google/cli/install.ps1 | iex
```

2. **验证安装与升级**，并按交互提示完成外观、渲染模式（Alt-Screen 或 Inline）及目录信任：

```bash
which agy
agy --version

# 升级（Homebrew 安装用 brew upgrade --cask antigravity-cli；脚本安装用 agy update）
agy update
```

- 自动化脚本不想改写 shell profile 时，可向 `install.sh` 追加 `--skip-aliases` 或 `--skip-path`。

### 四种登录认证与凭证切换
<!--ref:card {"id":"auth","kind":"comparison","priority":95,"width":"wide","source_ids":["auth"]} -->

| 认证方式 | 适用场景 | 核心步骤 / 配置 |
| --- | --- | --- |
| **本机 Keyring 静默登录** | 日常个人或 GCP 账号 | 运行 `agy`，选择 Google OAuth 或「Use a Google Cloud project」，凭据保存于系统钥匙串 |
| **远程 SSH OAuth** | 无本地浏览器的服务器 | 远端运行 `agy`，复制终端打印的授权链接到本地浏览器登录，再贴回验证码 |
| **Gemini API Key** | 无头/CI 直接直连 Gemini API | 在 `~/.gemini/antigravity-cli/settings.json` 设 `"modelProvider": "gemini"` 并 `export GEMINI_API_KEY="..."` |
| **Google Cloud ADC** | 企业无头自动化流水线 | 先 `gcloud auth application-default login`，再 `export AGY_ADC_AUTH=true` |

- 切换端点可用 `export GOOGLE_GEMINI_BASE_URL="https://..."`；清除钥匙串账号会话在 TUI 内执行 `/logout`。

## 启动参数、无头模式与独立子命令

### 常用交互与无头管道实战
<!--ref:card {"id":"headless","kind":"example","priority":95,"width":"wide","source_ids":["cli-ref","models","getting-started"]} -->

```bash
# 在当前仓库启动交互式 TUI，或带初始提示启动
agy
agy -i "检查 tests/ 覆盖情况"

# 继续最近一次会话，或按会话 ID 恢复
agy -c
agy --conversation <conversation-id>

# 无头（headless）管道执行与结构化 JSON 输出
git diff | agy -p "用中文总结本次改动与潜在风险"
agy -p "列出所有待办" --output-format json --json-schema ./schema.json

# 指定模型、思考深度、沙盒自动模式与附加目录
agy --model gemini-4-neon-xhigh --mode auto --sandbox
agy --model "Orchestrator (Neon)" --add-dir ../shared-lib
```

### 启动参数（Flags）速查表
<!--ref:card {"id":"flags","kind":"parameters","priority":100,"width":"full","source_ids":["cli-ref","models"]} -->

| 参数 | 作用 | 示例 / 可选值 |
| --- | --- | --- |
| `-p` / `--print` | 无头非交互运行单次提示并输出结果 | `agy -p "生成变更日志"` |
| `-i` / `--prompt-interactive` | 先执行初始提示再留在交互界面 | `agy -i "分析报错"` |
| `-c` / `--continue` | 继续当前目录最近一次历史对话 | `agy -c` |
| `--conversation <id>` | 按指定 ID 恢复历史会话 | `agy --conversation <id>` |
| `--model <id>` | 指定本轮会话使用的模型（支持 Orchestrator） | `--model gemini-4-neon-xhigh` |
| `--effort <level>` | 设置模型推理深度 | `low` / `medium` / `high` / `xhigh` / `max` |
| `--mode <mode>` | 指定会话执行权限模式 | `accept-edits` / `auto` / `plan` |
| `--output-format` | 无头模式输出格式 | `text`（默认）/ `json` / `stream-json` |
| `--json-schema` | 约束无头输出遵循指定 JSON Schema | `--json-schema schema.json` |
| `--add-dir <path>` | 向当前工作区追加额外目录（可重复） | `--add-dir ../docs` |
| `--sandbox` | 启用操作系统级终端沙盒隔离执行命令 | `agy --sandbox` |
| `--project <id>` | 显式绑定 Google Cloud 项目 ID 或名称 | `--project my-gcp-project` |

### 独立终端子命令（`agy <subcommand>`）
<!--ref:card {"id":"subcommands","kind":"parameters","priority":96,"width":"full","source_ids":["cli-ref"]} -->

| 子命令 | 用途 | 常用子操作 |
| --- | --- | --- |
| `agy models` | 列出当前账号可用模型标识符与切换选项 | `agy models` |
| `agy mcp` | 管理命令行下注册的 MCP Server | `add` / `remove` / `list` / `enable` / `disable` |
| `agy plugin` | 管理 Antigravity 插件扩展包 | `install` / `uninstall` / `list` / `enable` / `disable` |
| `agy conversations` | 查看、清理或压缩本地已保存会话 | `list` / `clean` / `compact` |
| `agy agents` | 列出已加载的自定义 Subagent | `agy agents` |
| `agy install` | 初始化或修复终端环境变量与 PATH 配置 | `agy install` |
| `agy update` | 将 `agy` CLI 升级到最新版本 | `agy update` |
| `agy remote-control` | 管理终端远程控制守护进程 | `start` / `status` / `stop` |
| `agy acp` | 启动 Agent Client Protocol（ACP）stdio 服务 | `agy acp` |
| `agy changelog` | 查看近期 CLI 发布说明与变更记录 | `agy changelog` |

## TUI 斜杠命令、快捷键与配置

### 高频斜杠指令（`/` 菜单）
<!--ref:card {"id":"slash-commands","kind":"parameters","priority":92,"width":"wide","source_ids":["cli-ref"]} -->

| 指令 | 用途 | 说明 |
| --- | --- | --- |
| `/model` / `/effort` | 切换推理模型（含 Orchestrator Planner/Executor）或调整推理预算 | 支持交互选择与持久保存 |
| `/plan` / `/grill-me` | 探索代码库制定计划，或在动手前反问对齐需求 | 避免方向偏差后再改代码 |
| `/goal` / `/boost` | 持续执行直至验证目标完成，或触发多 Agent 深度推理 | `/boost <task>` |
| `/swarm` / `/teamwork` | 启动多工协同 Swarm（`Alt+S` 看面板）或长程 Teamwork | 适合并行模块化任务 |
| `/diff` / `/codesearch` | 查看当前改动 Diff，或跨工作区实时代码检索 | `/diff` |
| `/context` / `/compact` | 可视化当前 Token 占用，或将历史压缩为检查点 | 释放上下文空间 |
| `/resume` / `/rewind` / `/fork` | 切换历史会话、回退历史消息或分叉到新会话 | `/switch` 等价 `/resume` |
| `/mcp` / `/plugin` / `/skills` | 管理 MCP 服务、插件与磁盘重载 Agent Skills | `/skills reload` |
| `/permissions` / `/usage` / `/config` | 编辑权限规则、查看模型配额消耗、打开交互设置页 | `/quota` 等价 `/usage` |
| `/exit` / `/logout` | 退出 TUI（等价 `/quit`）或退出账号并清理钥匙串 | 按两次 `Ctrl+D` 也可退出 |

### TUI 常用快捷键速查
<!--ref:card {"id":"keybindings","kind":"parameters","priority":90,"width":"normal","source_ids":["cli-ref"]} -->

| 快捷键 | 作用 |
| --- | --- |
| `Shift + Tab` | 循环切换执行模式：`default` → `accept-edits` → `auto` → `plan` |
| `Ctrl + R` | 打开 Artifact Review 面板审阅计划与产出 |
| `Ctrl + O` | 展开 / 折叠工具调用与推理轨迹详情 |
| `Ctrl + G` | 调用外部编辑器（`$EDITOR`）编写长提示词 |
| `Shift + Enter` / `Ctrl + J` | 在输入框内换行而不提交 |
| `Alt + J` / `Ctrl + K` | 跳到等待确认的子 Agent / 快速批准待确认动作 |
| `Alt + S` | 全屏打开实时 Swarm 协作看板 |
| `Ctrl + C` / `Ctrl + D` | 中断当前轮次；空输入框连按退出 CLI |

### `settings.json` 核心配置示例
<!--ref:card {"id":"settings-json","kind":"example","priority":88,"width":"wide","source_ids":["cli-ref"]} -->

配置文件路径为 `~/.gemini/antigravity-cli/settings.json`，加上 `$schema` 可在编辑器获得补全校验：

```json
{
  "$schema": "https://antigravity.google/schemas/v1/settings.json",
  "agentMode": "auto",
  "colorScheme": "tokyo night",
  "altScreenMode": "always",
  "toolPermission": "proceed-in-sandbox",
  "enableTerminalSandbox": true,
  "notifications": true,
  "editorMode": "default"
}
```

- 常用字段：`agentMode`（`""`/`"accept-edits"`/`"auto"`/`"plan"`）、`toolPermission`（`"request-review"`/`"proceed-in-sandbox"`/`"always-proceed"`/`"strict"`）、`verbosity`（`"high"`/`"medium"`/`"low"`）、`modelProvider`（设 `"gemini"` 配合 `GEMINI_API_KEY`）。

## 排查与官方参考

### CLI 高频问题排查
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["auth","cli-ref","models"]} -->

| 现象 | 原因与解决方法 |
| --- | --- |
| 设置了 `GEMINI_API_KEY` 仍弹浏览器登录 | 需同时在 `settings.json` 配置 `"modelProvider": "gemini"`；CLI 不读取 `.env` 或 `GOOGLE_API_KEY` |
| 选不到 `auto` 执行模式 | 需先开启终端沙盒（`enableTerminalSandbox`），且企业/商业账号不支持 `auto` 会自动回退为 `default` |
| 选择 Orchestrator 后 `/effort` 提示不可调 | Orchestrator 由 Planner 与 Executor 分别设置思考深度，直接在 `/model` 内按 `Tab` 分别配置 |

### 官方资料与配套文档入口
<!--ref:card {"id":"official-links","kind":"note","priority":82,"width":"normal","source_ids":["product","getting-started","auth","cli-ref","models","docs"]} -->

- **CLI 产品主页**：[antigravity.google/product/antigravity-cli](https://antigravity.google/product/antigravity-cli)
- **安装与上手**：[antigravity.google/docs/getting-started](https://antigravity.google/docs/getting-started)
- **认证与 API Key 指南**：[antigravity.google/docs/install](https://antigravity.google/docs/install)
- **完整命令与配置参考**：[antigravity.google/docs/cli/reference](https://antigravity.google/docs/cli/reference)
- **模型矩阵与 Orchestrator 说明**：[antigravity.google/docs/models](https://antigravity.google/docs/models)（桌面端 App 2.0、IDE 扩展与定制系统详见同站点 **Google Antigravity** 专题）
