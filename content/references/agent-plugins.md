---
schema_version: 1
id: "agent-plugins"
title: "Agent Plugins"
category: "ai"
version: "Agent Plugins 1.0.0 / Multi-Client"
lang: "zh-CN"
aliases: ["Agent Plugins", "agent-plugins", "plugin.json", "marketplace.json", ".claude-plugin", ".codex-plugin", "Claude Plugins", "Antigravity Plugins"]
tags: ["ai", "agent", "plugins", "marketplace", "claude-code", "codex", "antigravity", "cursor", "copilot"]
summary: "AI Agent Plugin 打包与多工具加载速查：全局 Skill vs Plugin 选型决策树、Agent Plugins 1.0.0 规范、Claude/Codex/Antigravity/Cursor/Copilot 加载差异与排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-21"
last_verified_at: null
sources:
  - { id: "agent-plugins-org", url: "https://agent-plugins.org/", label: "Agent Plugins 1.0.0 规范官网" }
  - { id: "agent-plugins-spec", url: "https://github.com/agentplugins/agent-plugins-spec", label: "agent-plugins-spec 规范仓库" }
  - { id: "claude-plugins", url: "https://code.claude.com/docs/en/plugins", label: "Claude Code Plugins 官方文档" }
  - { id: "claude-marketplaces", url: "https://code.claude.com/docs/en/plugin-marketplaces", label: "Claude Code Plugin Marketplaces 文档" }
  - { id: "claude-plugins-official", url: "https://github.com/anthropics/claude-plugins-official", label: "anthropics/claude-plugins-official" }
  - { id: "agent-skills", url: "https://agentskills.io/", label: "Agent Skills 官方网站" }
---

# Agent Plugins

## Plugin 定位与全局 Skill 选型决策

### Plugin 是什么：可原子启停的命名空间能力包
<!--ref:card {"id":"plugin-anatomy","kind":"note","priority":100,"width":"wide","source_ids":["agent-plugins-org","claude-plugins"]} -->

```mermaid
flowchart LR
  P["Plugin 命名空间包"] --> S["skills/ 流程"]
  P --> M["mcp.json 连接"]
  P --> R["rules/ + agents/ + hooks"]
  MKT["Marketplace 目录"] -.-> P
```

**Plugin 不会让某个 `SKILL.md` 执行得更聪明**——它的真正价值在于**生命周期管理、打包分发与命名空间隔离**。一个 Plugin 把多个相关资产打包为单个安装单元：启用时全部生效，禁用或卸载时整包下线。

- 典型可打包内容：`skills/`（工作流技能）、`mcp.json`（外部工具连接）、`rules/`（配套规范）、`agents/`（子代理角色）、`hooks/`（生命周期门禁）与 UI 展示元数据（名称、图标、描述、分类）。
- 目标运行公式：`当前任务可用能力 = 已安装 Plugin / 全局 Skill + 当前项目 .agents/skills + 当前项目 AGENTS.md`。

### 全局 Skill vs Plugin 选型决策表（避免过度打包）
<!--ref:card {"id":"skill-vs-plugin-decision","kind":"comparison","priority":95,"width":"wide","source_ids":["agent-plugins-org","agent-skills"]} -->

| 评估维度 | **直接放全局 Skill（如 `~/.agents/skills/`）** | **打包为 Plugin（`plugin.json`）** |
| :--- | :--- | :--- |
| **初始复杂度** | 极低，放入或软链技能目录即可 | 较高，需维护 Manifest、Marketplace、验证与安装 |
| **原子安装 / 卸载** | 通常逐个 Skill 维护 | 支持整套套件一键安装、启用、禁用、升级 |
| **命名空间隔离** | 依赖 Skill 自身命名不冲突 | 带插件命名空间，有效降低重名与路由歧义 |
| **组合 MCP / Hooks / Agents** | 仅限 Skill 自身脚本与参考文档 | 原生将 Skills + MCP + Rules + Hooks 作为一包交付 |
| **高频迭代体验** | 改完源码即生效 | 修改后通常需更新版本/缓存标识、重装或刷新宿主 |
| **团队分发与策略** | 无目录与权限展示层 | 支持个人/仓库/团队 Marketplace 与可用性管控 |

- **快速决策口诀**：① 强依赖当前项目 `AGENTS.md` 或目录契约 → 放 `<project>/.agents/skills/`；② 单人单机、纯普通 Skill 且还在频繁试错 → 放全局 Skill 目录；③ 需成组打包、命名空间隔离、绑定 MCP/App、或走团队 Marketplace 统一分发 → **升级为 Plugin**。

## 开放标准 Agent Plugins 1.0.0 与目录契约

### Agent Plugins 1.0.0 可移植目录结构
<!--ref:card {"id":"open-spec-structure","kind":"example","priority":90,"width":"wide","source_ids":["agent-plugins-org","agent-plugins-spec"]} -->

2026 年 8 月由 Vercel 发起，联合 OpenAI、AWS、Microsoft、GitHub、Cursor（Anysphere）发布的 **Agent Plugins 1.0.0** 定义了中立的目录打包契约：

```text
my-plugin/
├── plugin.json             # 必填：最小仅需 $schema 与 name
├── skills/                 # 可选：标准 Agent Skills 目录（SKILL.md）
│   └── release-check/
│       └── SKILL.md
├── mcp.json                # 可选：随包分发的 MCP Server 声明
└── com.example.client/     # 可选：反域名命名空间，放某客户端私有扩展（其他端自动忽略）
```

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "team-release-kit"
}
```

- **规范“管什么 / 不管什么”**：该标准**只统一打包目录与发现规则**；至于 Marketplace 市场协议、安装命令行、密钥管理、用户权限审批与 UI 展示，均刻意交由各 AI 客户端自行实现。

### Claude Code 插件清单与 `marketplace.json` 模板
<!--ref:card {"id":"claude-marketplace-manifest","kind":"example","priority":88,"width":"wide","source_ids":["claude-plugins","claude-marketplaces"]} -->

Claude Code 使用独立的 `.claude-plugin/` 目录存放插件清单与仓库级市场目录：

```json
// my-plugin/.claude-plugin/plugin.json
{
  "name": "deploy-tools",
  "displayName": "Deploy Tools",
  "version": "1.2.0",
  "description": "Cloud deployment workflows and checks",
  "skills": "./skills",
  "agents": "./agents",
  "hooks": "./hooks/hooks.js"
}
```

```json
// my-marketplace/.claude-plugin/marketplace.json
{
  "name": "company-tools",
  "owner": { "name": "DevTools Team", "email": "dev@example.com" },
  "plugins": [
    {
      "name": "deploy-tools",
      "description": "Automated deployment checks",
      "version": "1.2.0",
      "source": "./plugins/deploy-tools"
    }
  ]
}
```

- `marketplace.json` 的 `source` 支持相对路径、Git URL 或 GitHub `owner/repo` 简写；`name` 必须使用 kebab-case 且不能占用官方保留名（如 `claude-plugins-official`）。

## 主流 AI 工具插件加载机制深度对比

### 不同 AI Agent 工具 Plugin 加载机制是否相同？
<!--ref:card {"id":"cross-tool-plugin-loading","kind":"comparison","priority":86,"width":"wide","source_ids":["agent-plugins-org","claude-plugins","claude-marketplaces"]} -->

**结论：不完全相同。** 即使都在向 **Agent Plugins 1.0.0** 收敛，各家在 Manifest 位置、发现根目录、支持组件与刷新机制上仍存在关键差异：

| AI Agent 工具 | Manifest 路径 | 常见发现 / 安装根目录 | 可打包组件 | 加载与命名注意项 |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `.claude-plugin/plugin.json` | 市场目录 `.claude-plugin/marketplace.json`；安装按 user/project/local | `skills`、`agents`、`hooks`、`.mcp.json`、LSP | 安装语法为 `<plugin>@<marketplace>`；`plugin.json` 可选（缺省按标准目录推断） |
| **OpenAI Codex** | `.codex-plugin/plugin.json`（兼容根 `plugin.json`） | `~/.agents/plugins/marketplace.json`（市场目录） | `skills/`、`.mcp.json`、`.app.json`、`assets/` | 修改源码后常需更新缓存标识并重装、开新任务才可见 |
| **Google Antigravity** | `<dir>/plugin.json` | `~/.gemini/config/plugins/` 及工作区 `.agents/plugins/` | `skills/`、`agents/`、`rules/AGENTS.md`、`mcp_config.json`、`hooks.json` | **安装目录名 `dir` 与 `plugin.json` 的 `name` 可能不同**（UI/链接以 `dir` 为准） |
| **Cursor** | 根 `plugin.json` / Cursor Marketplace | Cursor Marketplace 与工作区兼容目录 | MCP、Skills、Subagents、Rules、Hooks | 兼顾 IDE 扩展（Open VSX）与 Agent 插件两套生态 |
| **GitHub Copilot / VS Code** | 根 `plugin.json`（Agent Plugins 1.0.0） | Copilot CLI 插件目录 / Awesome Copilot 等市场 | MCP、Skills、自定义指令 | 由早期 Chat Participants 全面演进为 Agent Plugins 与 Agent Mode |

### 优先级顺序与热重载/重启差异
<!--ref:card {"id":"precedence-and-lifecycle","kind":"parameters","priority":84,"width":"wide","source_ids":["claude-plugins","agent-plugins-org"]} -->

- **Antigravity 五级发现优先级（由高到低）**：`1. 工作区 CWD 向上遍历至仓根` → `2. 工作区 JSON 显式声明（skills.json / plugins.json）` → `3. 全局目录 ~/.gemini/config/` → `4. 内置 Built-in` → `5. 全局 JSON 声明`。已注册插件启停可**实时生效**，但新建插件目录若桌面 UI 尚未缓存，可能需刷新或重启应用。
- **Codex 注意事项**：`~/.agents/plugins/marketplace.json` 是**个人插件市场清单**，并不是普通全局 Skill 的扫描目录（单 Skill 全局仍放 `$CODEX_HOME/skills`，即 `~/.codex/skills`）。
- **Claude Code 作用域**：支持区分全局（user）、项目共享（project）与本地忽略（local），安装后务必留意是否带入团队仓库 Git；调试前用 `claude plugin validate <path>` 校验清单。

## 单源发布策略与跨工具打包技巧

### 避免副本漂移的 4 步单源发布流程
<!--ref:card {"id":"single-source-distribution","kind":"steps","priority":80,"width":"wide","source_ids":["agent-plugins-org","claude-marketplaces","agent-skills"]} -->

1. **指定唯一真源仓库**：在一个独立 Git 仓库（如 `myskills` 或 `team-agent-kit`）统一维护 `skills/`、`mcp.json` 与共享脚本，**严禁在各工具插件目录里手工复制双份正文**。
2. **先划分项目级与跨项目级**：强依赖某业务仓库 `AGENTS.md` 或私有目录的 Skill 留在 `<project>/.agents/skills/`；真正跨项目通用的稳定能力才进入全局层或 Plugin。
3. **薄包装适配多端 Manifest**：核心资产放在标准 `skills/` 与 `mcp.json`，仅在仓库顶层按需放置薄包装清单（如根 `plugin.json`、`.claude-plugin/plugin.json`、`.codex-plugin/plugin.json`）指向同一份源码目录。
4. **发布前校验 + 版本化**：每次打包前执行静态校验（校验 `SKILL.md` Frontmatter、JSON Schema 与相对路径有效性），打 SemVer 版本标签再推给团队安装，避免开发态半成品直接污染他人环境。

### 跨工具 Plugin 与 Skill 常用 CLI 命令速查
<!--ref:card {"id":"common-cli-commands","kind":"command","priority":78,"width":"wide","source_ids":["claude-plugins","claude-marketplaces","agent-plugins-org"]} -->

```bash
# Claude Code：在会话内添加市场、交互 browse、安装并本地校验清单
/plugin
/plugin marketplace add owner/repo
/plugin install deploy-tools@company-tools
claude plugin validate ./my-plugin

# OpenAI Codex CLI：从市场或本地路径安装插件
codex plugin add <plugin-name>

# GitHub Copilot CLI：管理 Copilot 插件
copilot plugin --help

# 社区开放 Skill 包管理器（无须打包 Plugin，直接分发纯 Skill 到 18+ 工具目录）
npx skills add vercel-labs/agent-skills --skill web-design-guidelines
```

## 常见问题排错与官方文档

### 常见问题排查速查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["claude-plugins","claude-marketplaces","agent-plugins-org"]} -->

| 现象 / 报错 | 常见根因 | 解决方案 |
| :--- | :--- | :--- |
| **修改插件内 Skill/MCP 后客户端不生效** | 插件采用快照/缓存安装，不会直读开发目录 | 更新版本号或 cachebuster 后重装插件，并新开会话（桌面 UI 未刷新则重启） |
| **两个插件间出现 Skill 冲突或路由错乱** | 同名 Skill 缺少命名空间或 `description` 过于宽泛 | 启用插件命名空间显式调用，并收窄 `SKILL.md` 的触发与排除条件 |
| **Antigravity 插件目录链接或切换找不到** | 安装目录名 `dir` 与 `plugin.json` 的 `name` 不一致 | 按实际安装目录名（路径末段 `dir`）定位，创建时尽量保持目录名与 `name` 一致 |
| **把项目专用 Skill 塞进全局插件后运行报错** | 脚本硬编码了原仓库相对路径或依赖原仓 `AGENTS.md` | 将其迁回 `<project>/.agents/skills/`，仅保留无项目耦合的通用能力入包 |
| **`claude plugin validate` 报路径或命名非法** | `marketplace.json` 相对路径写错，或占用了保留名 | 核对 `source` 相对路径，并将市场名改为团队自有 kebab-case |

### 官方规范与站内关联文档
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["agent-plugins-org","agent-plugins-spec","claude-plugins","claude-marketplaces","claude-plugins-official","agent-skills"]} -->

- [Agent Plugins 1.0.0 规范官网](https://agent-plugins.org/) · [规范源码仓库](https://github.com/agentplugins/agent-plugins-spec)：跨厂商开放打包与发现契约。
- [Claude Code Plugins](https://code.claude.com/docs/en/plugins) · [Plugin Marketplaces](https://code.claude.com/docs/en/plugin-marketplaces) · [官方插件集](https://github.com/anthropics/claude-plugins-official)。
- [Agent Skills 官方网站](https://agentskills.io/)：包内 `skills/*/SKILL.md` 规范。
- **系列姊妹篇**：`/r/agent-extensions/`（五层总览）、`/r/agents-md/`（Rule 规范）、`/r/agent-skills/`（按需 Skill）、`/r/mcp/`（MCP 与 Connector）。
