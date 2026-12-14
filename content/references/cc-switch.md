---
schema_version: 1
id: "cc-switch"
title: "CC Switch"
summary: "AI 编程工具跨平台桌面大管家：19 款工具一键切换供应商、直连/路由/聚合、MCP/Skills/提示词、会话阅读与用量统计。"
category: "ai"
version: "CC Switch v4.0.x"
lang: "zh-CN"
tags: ["CC Switch", "AI 编程", "Claude Code", "Codex", "MCP", "Skills"]
aliases: ["cc-switch", "cc switch", "ccswitch", "claude code 切换", "聚合模式", "本地路由"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-14"
last_verified_at: null
sources:
  - { id: "website", url: "https://ccswitch.io", label: "CC Switch 官网" }
  - { id: "repo", url: "https://github.com/farion1231/cc-switch", label: "farion1231/cc-switch 仓库" }
  - { id: "releases", url: "https://github.com/farion1231/cc-switch/releases", label: "CC Switch Releases" }
  - { id: "manual", url: "https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/README.md", label: "CC Switch 中文用户手册" }
  - { id: "aggregation", url: "https://github.com/farion1231/cc-switch/blob/main/docs/guides/aggregation-mode-guide-zh.md", label: "聚合模式图文指南" }
  - { id: "deeplink", url: "https://ccswitch.io/deplink.html", label: "Deep Link 生成器" }
---

# CC Switch

## 定位、支持工具与多端安装

### 非侵入控制面与核心架构
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["website","repo"]} -->

```mermaid
flowchart LR
  App["CC Switch 控制面"] --> Mode["直连 / 路由 / 聚合"]
  Mode --> Tools["19 款 AI 工具"]
  Tools --> Vendors["90+ 供应商与订阅"]
```

- **告别手改配置文件**：基于 **Tauri 2 + Rust** 构建，集中管理各 CLI / 桌面端繁杂的 JSON、TOML、YAML 或 `.env` 连接配置，支持原子写入与自动备份。
- **非侵入切换**：切换供应商时**仅替换地址、Key、模型与协议字段**，你自己加的插件、Hook、权限、MCP 与注释全部原样保留。
- **官方入口**：[ccswitch.io](https://ccswitch.io) · [farion1231/cc-switch](https://github.com/farion1231/cc-switch)

### Windows / macOS / Linux 多端安装
<!--ref:card {"id":"install-platforms","kind":"steps","priority":92,"width":"normal","source_ids":["releases","repo"]} -->

- **macOS（≥ 12，Universal 通用包已签名公证）**：支持 Homebrew 安装更新或从 Releases 下载 `.dmg`：

```bash
# macOS Homebrew 安装与升级（推荐）
brew install --cask cc-switch
brew upgrade --cask cc-switch

# Arch Linux（AUR）
paru -S cc-switch-bin
```

- **Windows（≥ 10，支持管理 WSL 工具）**：下载 `CC-Switch-v{版本号}-Windows.msi` 或绿色便携包 `.zip`（ARM64 请选 `-arm64` 包）。
- **Linux（glibc 2.35+、WebKitGTK 4.1）**：Ubuntu 22.04+ / Debian 12+ / Fedora 从 Releases 下载 `.deb`、`.rpm` 或 `.AppImage`。

### 覆盖工具、切换方式与生效条件
<!--ref:card {"id":"supported-tools","kind":"comparison","priority":90,"width":"wide","source_ids":["manual","repo"]} -->

覆盖 **19 款工具**（Claude Code、Claude Desktop、Codex、Gemini CLI、Grok Build、OpenCode、OpenClaw、Hermes、Pi、MiniMax Code、Kimi Code、DeepSeek Harness、Antigravity、Oh My Pi、GitHub Copilot CLI、WorkBuddy、CodeBuddy CLI、ZCode、Qoder CLI）：

| 工具类别 | 供应商管理方式 | 切换后是否需要重启 | 特殊注意事项 |
| --- | --- | --- | --- |
| **Claude Code** | 单活切换 | **无需重启（热切换）** | 聚合模型列表变更亦实时生效；需 `2.1.243+` 用聚合 |
| **Codex / Gemini CLI / Grok Build** | 单活切换 | **需要重启终端或 CLI** | 路由模式转发即时切换，但模型变更需重启；Codex 需重启共享守护进程 |
| **Claude Desktop / Antigravity** | 单活切换 | **桌面端需彻底重启** | Antigravity 新开 `agy` 立即生效；路由期间保持 CC Switch 运行 |
| **OpenCode / OpenClaw / Hermes / Pi 等** | 共存式（添加/启用多项） | 写入共存清单后在工具内选模型 | Kimi Code 主/子模型池仍引用的模型不可移除 |

## 直连、本地路由与聚合模式

### 直连 / 本地路由 / 聚合三模式对比
<!--ref:card {"id":"three-modes","kind":"comparison","priority":95,"width":"wide","source_ids":["manual","aggregation"]} -->

| 工作模式 | 请求链路与核心能力 | 适用场景与关键限制 |
| --- | --- | --- |
| **直连模式** | 工具直接请求目标供应商，CC Switch 只负责改写连接配置 | 日常单供应商使用，零本机转发开销 |
| **本地路由** | 经本机代理转发，支持**跨协议转换**（如 Claude Code 用 GPT、Codex 用 Claude）、**故障转移队列 + 熔断**、**整流器**（修 Thinking 签名） | 多渠道高可用容灾、跨生态协议复用；官方订阅（OpenAI Official 除外）通常不走路由 |
| **聚合模式** | 把多家供应商模型同时暴露在 Claude Code / Claude Desktop / Codex / Antigravity 同一个模型选择器 | 同一会话里按题随手切模型；**不提供故障转移**，换模型首轮需重建提示词缓存 |

- 注意：页面顶部「直连 / 路由 / 聚合」标签仅切换预览，务必点击页内的 **「开始路由」** 或 **「切换到聚合模式」** 才会实际启用。

### 上手工作流与授权中心
<!--ref:card {"id":"quick-workflow","kind":"steps","priority":90,"width":"wide","source_ids":["manual","repo"]} -->

1. **首启自动接管**：首次打开自动把本机 Claude Code、Codex、Gemini CLI、Grok Build 现有配置存为 `default`，并内置官方节点（如 `Claude Official`），随时切回官方登录即可恢复原生态 OAuth。
2. **添加与切换**：在侧栏选中工具 → 右上角 `+` 选用 90+ 供应商预设（含 Bedrock、NIM、各厂 Coding Plan）→ 主界面或系统托盘一行直达一键切换。
3. **授权中心（OAuth 订阅复用）**：侧栏 **授权中心** 登录 GitHub Copilot、ChatGPT、xAI（Grok）、Kimi Code 官方订阅，其中 Kimi Code 支持保存多个独立账号槽位。
4. **项目级配置集**：在「设置 → 通用」开启「显示项目切换」后，可在顶部保存并整套切换不同项目的配置组合。

## MCP、Skills、会话与成本追踪

### 扩展能力、会话阅读与多机云同步
<!--ref:card {"id":"extensions-and-sessions","kind":"parameters","priority":92,"width":"wide","source_ids":["manual","deeplink"]} -->

| 模块 | 核心功能与规范要点 |
| --- | --- |
| **MCP 与提示词库** | 统一面板添加/导入 MCP 服务器并按工具勾选同步；按工具管理 Markdown 提示词（写回 `CLAUDE.md`/`AGENTS.md`/`GEMINI.md` 前自动备份原文防丢失） |
| **Skills 管理** | 检索 `skills.sh`、GitHub 或 ZIP 安装；支持自动/软链接/复制同步与统一检查更新，可选 `~/.agents/skills` 存储 |
| **CLI 应用管理 & WSL** | 在「应用」页查看各 CLI 当前/最新版本、一键安装升级并诊断重复安装；Windows 原生支持管理 WSL 内工具 |
| **会话阅读与恢复** | 解析会话为结构化正文/思考/工具调用，按轮折叠摘要并标红失败步，支持全文检索、导出 Markdown 与 macOS 一键在终端恢复 |
| **云同步与 Deep Link** | 支持 WebDAV（坚果云/NAS/Nextcloud）及 S3/R2/OSS/COS 同步，提供 `ccswitch://` 链接一键导入配置 |

### 用量仪表盘与订阅额度监控
<!--ref:card {"id":"usage-and-quota","kind":"note","priority":90,"width":"wide","source_ids":["manual"]} -->

- **免路由会话统计**：即使不开启本地路由，也自动扫描本地会话记录，生成供应商/模型维度请求量、Token、缓存命中率、全年热力图与单价花费（可从 `models.dev` 导入价格）。
- **额度与余额直显**：供应商卡片与系统托盘直接显示 5 小时 / 周 / 月剩余额度与重置倒计时（支持 Claude、ChatGPT、Gemini、SuperGrok、Kimi/GLM/MiniMax/火山方舟 Coding Plan 及 DeepSeek/OpenRouter 余额），支持自定义脚本扩展查询。

## 排错与官方资源

### 高频使用问题排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":92,"width":"wide","source_ids":["manual","aggregation"]} -->

| 现象 | 真实原因 | 排查与解决措施 |
| --- | --- | --- |
| Codex 进入/修改聚合后 `/model` 仍无新模型 | 所有终端共享的 Codex 守护进程或桌面端仅在启动时读模型列表 | 点页顶 **「重启 Codex 守护进程」**；桌面版用 `⌘Q` 彻底退出重开 |
| 点了「路由」或「聚合」标签却没有生效 | 顶部标签仅切换预览视图 | 在页面主体点击 **「开始路由」** 或 **「切换到聚合模式」** 按钮 |
| 切换后某工具报配置缺失或需要恢复旧配置 | 误改字段或系统异常中断 | 打开 **设置 → 数据** 查看所有自动备份文件位置并一键恢复 |
| Claude Desktop 开启路由后退出 CC Switch 断联 | Claude Desktop 仅启动时读配置，本地转发依赖控制面进程 | 使用 Claude Desktop 路由或聚合模式期间保持 CC Switch 运行 |

### 官网、开源仓库与参考文档
<!--ref:card {"id":"official-links","kind":"note","priority":88,"width":"wide","source_ids":["website","repo","releases","manual","aggregation","deeplink"]} -->

| 资源类别 | 快捷入口 | 用途说明 |
| --- | --- | --- |
| 官方网站 | [ccswitch.io](https://ccswitch.io) | 唯一官网主页与下载引导 |
| GitHub 主仓库 | [farion1231/cc-switch](https://github.com/farion1231/cc-switch) | Tauri 2 + Rust 开源源码与 Issue 追踪 |
| 版本下载 | [CC Switch Releases](https://github.com/farion1231/cc-switch/releases) | macOS / Windows / Linux 各架构安装包与更新日志 |
| 中文手册 | [CC Switch 中文用户手册](https://github.com/farion1231/cc-switch/blob/main/docs/user-manual/zh/README.md) | 供应商、MCP、Skills、本地路由与故障转移详解 |
| 聚合模式指南 | [聚合模式图文指南](https://github.com/farion1231/cc-switch/blob/main/docs/guides/aggregation-mode-guide-zh.md) | 多供应商同一模型列表混用配置说明 |
| Deep Link 工具 | [ccswitch.io/deplink.html](https://ccswitch.io/deplink.html) | 在线生成 `ccswitch://` 一键导入链接；另可对比同类工具 `/r/magpie/` |
