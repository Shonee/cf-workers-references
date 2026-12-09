---
schema_version: 1
id: "antigravity"
title: "Google Antigravity"
summary: "Google Antigravity 平台全景：桌面端 App 2.0 与 IDE 扩展、官方模型矩阵与 Orchestrator 双模型协同、定制系统、沙盒策略与文档入口。"
category: "ai"
version: "Antigravity 2.0 / App & IDE"
lang: "zh-CN"
tags: ["AI", "Agent", "IDE", "MCP", "Skills", "Models"]
aliases: ["antigravity", "Antigravity 2.0", "Antigravity App", "Antigravity IDE", "Orchestrator", "Gemini 4 Neon", "GEMINI.md", "AGENTS.md"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: "2026-12-02"
sources:
  - { id: "home", url: "https://antigravity.google", label: "Google Antigravity 官网" }
  - { id: "download", url: "https://antigravity.google/download", label: "官方客户端下载页" }
  - { id: "getting-started", url: "https://antigravity.google/docs/getting-started", label: "快速入门指南" }
  - { id: "models", url: "https://antigravity.google/docs/models", label: "官方模型与 Orchestrator 文档" }
  - { id: "plans", url: "https://antigravity.google/docs/plans", label: "订阅方案与配额说明" }
  - { id: "skills", url: "https://antigravity.google/docs/skills", label: "Agent Skills 指南" }
  - { id: "sandbox", url: "https://antigravity.google/docs/sandbox", label: "终端沙盒策略" }
  - { id: "docs", url: "https://antigravity.google/llms.txt", label: "官方文档总索引 llms.txt" }
---

# Google Antigravity

## 产品形态与桌面端入门

### 五类官方使用形态与客户端定位
<!--ref:card {"id":"surfaces","kind":"note","priority":95,"width":"wide","source_ids":["home","download","getting-started"]} -->

| 形态 | 定位 | 适用场景与安装入口 |
| --- | --- | --- |
| **Antigravity App 2.0** | 独立桌面端并行 Agent 工作台 | macOS（`brew install --cask antigravity` 或[官网下载](https://antigravity.google/download)）、Windows、Linux；支持多会话、Worktree 隔离与定时任务 |
| **Antigravity CLI（`agy`）** | 轻量终端交互式界面 | macOS（`brew install --cask antigravity-cli`）、Linux、Windows；详解见同站点 **Antigravity CLI** 专页 |
| **Antigravity IDE** | 独立 AI 原生编辑器 | 内置 Tab 补全、行内指令与 Agent 侧栏 Diff 审阅（[官网下载](https://antigravity.google/download#antigravity-ide)） |
| **IDE Extensions** | 官方编辑器插件套件 | 原生接入 VS Code、JetBrains、Android Studio、Visual Studio、Zed、Xcode、Eclipse |
| **Antigravity Python SDK** | 编程式 Agent 编排库 | `pip install google-antigravity`（Python 3.10+），用于自动化流水线与自定义工具 |

- macOS 使用 Homebrew 安装后验证方式：`brew list --cask antigravity`（或检查 `/Applications/Antigravity.app`）及 `agy --version`。

### App 2.0 桌面端高频快捷键与斜杠指令
<!--ref:card {"id":"app-shortcuts","kind":"parameters","priority":92,"width":"normal","source_ids":["getting-started"]} -->

| 操作 | macOS | Windows / Linux | 说明 |
| --- | --- | --- | --- |
| 搜索 / 切换会话 | `Cmd + K` | `Ctrl + K` | 按标题或全文检索历史对话 |
| 搜索项目文件 | `Cmd + P` | `Ctrl + P` | 在当前工作区按文件名打开 |
| 打开命令面板 | `Cmd + Shift + P` | `Ctrl + Shift + P` | 执行桌面端内建指令 |
| 聚焦输入框 | `Cmd + L` | `Ctrl + L` | 光标直达对话输入框 |
| 新建对话 | `Cmd + N` | `Ctrl + N` | 开启新的独立 Agent 会话 |
| 上下切换会话 | `Option + ↑ / ↓` | `Alt + ↑ / ↓` | 快速切换侧栏相邻会话 |

- 对话框内常用能力命令：`/plan`（规划）、`/goal`（目标长程执行）、`/grill-me`（需求反问对齐）、`/schedule`（定时/周期任务）、`/browser`（浏览器自动化验证）、`/plugin`（插件管理）、`/swarm` / `/teamwork`（多 Agent 协同）。

### 对话画布中的快捷符号
<!--ref:card {"id":"chat-shortcuts","kind":"comparison","priority":88,"width":"normal","source_ids":["getting-started","docs"]} -->

| 符号 | 作用 | 示例 |
| --- | --- | --- |
| `/` | 触发内置工作流或专用子 Agent | `/plan`、`/compact`、`/schedule`、`/teamwork` |
| `@` | 精确引用上下文资源 | 文件/目录、历史会话、终端输出、Rules、MCP 工具 |
| 拖拽/粘贴 | 附带截图或媒体上下文 | 上传 UI 报错截图定位布局问题 |

## 模型矩阵与 Orchestrator 双模型协同

### 官方模型支持矩阵与套餐可用性
<!--ref:card {"id":"models-matrix","kind":"parameters","priority":98,"width":"full","source_ids":["models","plans"]} -->

可用思考深度（Thinking level）包括 `Low`、`Medium`（默认）、`High`，其中 **Gemini 4 Neon** 与 **Gemini 4 Hydrogen** 额外提供 **`Extra`** 深度（最高推理预算）：

| 模型 | Free & AI Plus | AI Pro（付费） | AI Ultra | Enterprise | 定位与特点 |
| --- | --- | --- | --- | --- | --- |
| **Gemini 4 Neon** | — | 可用 | 可用 | 可用 | Pro/Ultra/Enterprise 默认首选模型，最高 **512K** 上下文，支持 `Extra` 深度 |
| **Gemini 4 Carbon** | — | 可用 | 可用 | 可用 | 强推理主力模型，适合复杂规划与多文件重构 |
| **Gemini 4 Hydrogen** | 可用（默认） | 可用 | 可用 | 可用 | 全套餐可用，速度快，Free/Plus 默认模型且支持 `Extra` |
| **Orchestrator** | — | 可用 | 可用 | 可用（固定组合） | 双模型自动规划 + 执行协同模式 |
| **Claude Sonnet / Opus 5.5 (thinking)** | — | 可用（非试用） | 可用 | 可用 | 第三方深度思考合作模型 |
| **Gemini 4 Argon / 3.x Flash / 3.1 Pro** | — | — | — | 可用 | 企业账号（Gemini Enterprise / GCP）专享序列 |
| **Nano Banana 2** | 系统内置 | 系统内置 | 系统内置 | 系统内置 | 图像生成工具专用模型（UI 原型/架构草图，不可手动替换） |

- Enterprise 下的 Orchestrator 固定以 **Gemini 4 Carbon (High)** 作为 Planner、**Gemini 4 Hydrogen (High)** 作为 Executor；Pro（非试用）与 Ultra 支持在设置中自由搭配 Planner 与 Executor。

### Orchestrator 规划与执行协同机制
<!--ref:card {"id":"orchestrator","kind":"note","priority":95,"width":"wide","source_ids":["models"]} -->

```mermaid
flowchart LR
  Plan["Planner 规划与审阅"] -->|下发可执行步骤| Exec["Executor 检索与改动"]
  Exec -->|遇到分歧或两次失败| Plan
```

- **不是单次路由分类，而是单回合内自动交接**：
  - **Planner（默认 `Gemini 4 Neon`，可选 `Carbon` / `Claude Opus 5.5`）**：以只读方式探索仓库、消除歧义并写出明确计划；遇阻塞或阶段验收时重新接管。
  - **Executor（默认 `Gemini 4 Hydrogen`，可选 `Neon` / `Claude Sonnet 5.5`）**：执行搜索、文件修改、构建、测试与验证。
- **选型建议**：日常开发/修 Bug 首选 **Orchestrator**；从零设计分布式架构或排查复杂并发竞态可直接单选 **Gemini 4 Neon / Carbon**；轻量脚本、依赖升级与单测补全优先 **Gemini 4 Hydrogen**。

## 定制系统与加载优先级

### 五类定制扩展一览
<!--ref:card {"id":"customizations","kind":"parameters","priority":95,"width":"wide","source_ids":["skills","docs"]} -->

| 类型 | 存放位置 | 加载方式 | 核心用途 |
| --- | --- | --- | --- |
| Rules | `GEMINI.md`、`AGENTS.md`、`.agents/rules/*.md` | 随目录层级自动注入 | 编码规范、目录边界与禁止事项 |
| Skills | `.agents/skills/<name>/SKILL.md` | 渐进式按需读取 | 复杂工作流手册、脚本与模板 |
| Plugins | `plugins/<name>/plugin.json` | 成组安装启停 | 打包分发 Skills、Rules 与 MCP |
| Hooks | `hooks.json` | 生命周期事件触发 | 工具执行前后的校验与自动化脚本 |
| MCP Servers | `mcp_config.json` | 工具协议按需调用 | 连接数据库、云平台与内部 API |

### 定制发现路径与优先级
<!--ref:card {"id":"precedence","kind":"note","priority":90,"width":"normal","source_ids":["skills"]} -->

```diagram
1. 项目级 (.agents/ 与祖先目录 AGENTS.md/GEMINI.md)
   ↓ 覆盖
2. 工作区显式声明 (skills.json / plugins.json)
   ↓ 覆盖
3. 本机全局 (~/.gemini/config/)  ──▶  4. 内置默认技能
```

同名的 Skill 或 Rule 出现冲突时，越靠近当前工作目录的项目级配置优先级越高。

## 安全策略、排错与官方资源

### 工具执行与终端沙盒策略
<!--ref:card {"id":"sandbox-policy","kind":"comparison","priority":95,"width":"normal","source_ids":["sandbox"]} -->

| 策略项 | 选项 | 说明 |
| --- | --- | --- |
| 命令执行策略 | `always-proceed` / `proceed-in-sandbox` / `request-review` / `strict` | 控制命令何时需要人工审批 |
| 终端沙盒 | 开启 / 关闭 | 开启后限制无授权外网访问与工作区外写入 |
| 非工作区访问 | `allow` / `ask` / `deny` | 控制读写当前仓库之外的文件 |
| 网络访问策略 | `allow` / `ask` / `deny` | 控制命令是否允许直连公网 |

### 常见问题排查
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["sandbox","docs"]} -->

| 现象 | 处理方法 |
| --- | --- |
| 新建 Skill 未被识别 | 检查文件名为大写 `SKILL.md` 且包含有效 YAML frontmatter `name` 与 `description` |
| 命令在沙盒中报 `EPERM` 或无网 | 属于沙盒隔离保护；仅对明确需要网络/越界的单条命令请求权限放行 |
| 获取官方纯文本手册技巧 | 官方文档 URL 末尾加 `.md` 即可拉取纯 Markdown 版本，总目录见 `llms.txt` |

### 官方与权威文档导航
<!--ref:card {"id":"official-links","kind":"parameters","priority":90,"width":"wide","source_ids":["home","download","getting-started","models","plans","docs"]} -->

| 文档 | 链接 | 说明 |
| --- | --- | --- |
| Antigravity 官网与产品总览 | [antigravity.google](https://antigravity.google) | 平台介绍、核心能力与适用场景 |
| 客户端下载页 | [antigravity.google/download](https://antigravity.google/download) | Antigravity App 2.0 与 Antigravity IDE 安装包 |
| 快速入门指南 | [antigravity.google/docs/getting-started](https://antigravity.google/docs/getting-started) | 安装步骤、角色引导、Worktree 与快捷键 |
| 模型与 Orchestrator 手册 | [antigravity.google/docs/models](https://antigravity.google/docs/models) | 模型列表、思考深度、配额刷新与 Orchestrator 细节 |
| 套餐与配额说明 | [antigravity.google/docs/plans](https://antigravity.google/docs/plans) | Free / Pro / Ultra / Enterprise 权限对照 |
| 认证与 CLI 文档总索引 | [antigravity.google/llms.txt](https://antigravity.google/llms.txt) | 全部文档页面清单（页面路径后加 `.md` 可读纯文本） |
