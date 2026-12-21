---
schema_version: 1
id: "agent-extensions"
title: "AI Agent 扩展体系"
category: "ai"
version: "Rule / Skill / MCP / Connector / Plugin"
lang: "zh-CN"
aliases: ["AI Agent 扩展体系", "agent-extensions", "Rule vs Skill vs MCP", "Plugin vs Connector", "Hook", "Subagent"]
tags: ["ai", "agent", "rule", "skill", "mcp", "connector", "plugin", "hooks", "architecture"]
summary: "AI Agent 五层扩展体系总览：区分 Rule、Skill、MCP、Connector、Plugin 与 Hook/Subagent 的职责边界、协同编排、上下文预算治理与跨工具加载机制差异。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-21"
last_verified_at: null
sources:
  - { id: "agents-md", url: "https://agents.md/", label: "AGENTS.md 官方网站" }
  - { id: "agent-skills", url: "https://agentskills.io/", label: "Agent Skills 官方网站" }
  - { id: "mcp-site", url: "https://modelcontextprotocol.io/", label: "Model Context Protocol 官方网站" }
  - { id: "agent-plugins-org", url: "https://agent-plugins.org/", label: "Agent Plugins 1.0.0 规范官网" }
  - { id: "claude-plugins", url: "https://code.claude.com/docs/en/plugins", label: "Claude Code Plugins 文档" }
  - { id: "claude-mcp-connector", url: "https://docs.anthropic.com/en/docs/agents-and-tools/mcp-connector", label: "Anthropic MCP Connector 文档" }
---

# AI Agent 扩展体系

## 五层能力模型与职责边界

### Rule / Skill / MCP / Connector / Plugin 分层全景
<!--ref:card {"id":"five-layer-model","kind":"note","priority":100,"width":"wide","source_ids":["agents-md","agent-skills","mcp-site","agent-plugins-org"]} -->

```mermaid
flowchart LR
  PLG["Plugin 打包分发"] --> SKL["Skill 按需流程"]
  PLG --> MCP["MCP / Connector 连接"]
  RUL["Rule 常驻规范"] --> AGT["AI Agent 执行"]
  SKL --> AGT
  MCP --> AGT
```

这五类概念**不是彼此替代的竞品**，而是同一套 AI Agent 工程架构的五个职责层。一句心智模型：**Agent 是执行者，Rule 定红线，Skill 教方法，MCP/Connector 给手脚，Plugin 管打包分发**。

| 层次 | 资产类型 | 解决的核心问题 | 上下文 / 加载方式 | 专篇速查 |
| :--- | :--- | :--- | :--- | :--- |
| **治理约束层** | **Rule**（`AGENTS.md` / `CLAUDE.md`） | 什么能做、什么不能做、项目约定 | 启动默认注入（部分客户端支持 `always_on` / `model_decision`） | `/r/agents-md/` |
| **按需流程层** | **Skill**（`SKILL.md` + `scripts/`） | 完成某类任务的标准步骤（SOP） | 三阶段渐进式加载（平时仅注 `name` + `description`） | `/r/agent-skills/` |
| **开放协议层** | **MCP**（Model Context Protocol） | 如何统一连接外部工具与数据源 | JSON-RPC 2.0（`stdio` 本地 / `Streamable HTTP` 远程） | `/r/mcp/` |
| **托管接入层** | **Connector / App** | 用户如何安全授权连接 SaaS 账号 | 平台托管的远程 MCP 实现 + OAuth 2.1 / 组织权限管控 | `/r/mcp/` |
| **打包分发层** | **Plugin**（`plugin.json`） | 如何把一组能力整体安装、升级、隔离 | 按命名空间原子启用/禁用，可同时携带 Skills + MCP + Rules | `/r/agent-plugins/` |

- **两个常被混提的相邻原语**：
  - **Hooks（生命周期钩子）**：在 `PreToolUse`、`PostToolUse`、`Stop` 等事件触发**确定性脚本门禁**（如拦截高危命令、结束后必跑单测）。硬安全边界应下沉到 Hook，而不是只靠提示词 Rule。
  - **Subagents（子代理）**：独立的上下文与权限隔离角色（如只读调研代理、代码审查代理），避免大范围搜索污染主会话窗口。

### 选型决策表：遇到需求该放到哪一层？
<!--ref:card {"id":"selection-decision-matrix","kind":"comparison","priority":95,"width":"wide","source_ids":["agents-md","agent-skills","mcp-site","agent-plugins-org"]} -->

| 典型工程需求 | 推荐载体 | 不推荐的做法 | 原因说明 |
| :--- | :--- | :--- | :--- |
| “提交前必须跑 `npm test`，禁止提交 `.env`” | **Rule**（+ **Hook** 兜底） | 写成独立 MCP Server | 属于常驻项目红线，不需要外部服务协议 |
| “发版前按 5 步检查契约、生成变更日志” | **Skill**（配 `scripts/`） | 全量塞进 `AGENTS.md` | 仅发版时触发，拆成 Skill 可节省常驻 Token |
| “读取公司内部 Postgres / 私有工单系统” | **MCP Server** | 让模型每次猜 `curl` 命令 | 需要稳定 Schema、鉴权边界与结构化返回 |
| “让员工一键授权 Gmail / Slack / GitHub” | **Connector（托管 MCP）** | 每人手工填个人 PAT 到本地 JSON | 托管 OAuth 2.1 更易满足企业审计与吊销需求 |
| “把 6 个关联 Skill + 1 个 MCP 发给整个团队” | **Plugin** | 让成员逐个手动拷文件夹 | 需要版本号、命名空间隔离与原子启停 |
| “只有 1–2 个高频迭代的个人小 Skill” | **全局 Skill 目录** | 硬包一层 Plugin + Marketplace | 减少 manifest 与重复安装维护成本 |

## 协同工作流与上下文预算治理

### 端到端协作示例与推荐仓库分层
<!--ref:card {"id":"end-to-end-collaboration","kind":"example","priority":90,"width":"wide","source_ids":["claude-plugins","claude-mcp-connector","agent-skills"]} -->

**场景**：“审查当前仓库的安全隐患，生成摘要并草拟邮件发给技术负责人。”

1. **Plugin（分发）**：提前安装团队的 `security-suite` 插件，一次性启用内置 Skill、MCP 配置与校验规则。
2. **Connector / MCP（连接）**：通过 GitHub Connector 与 Gmail Connector（底层均为远程 MCP + OAuth）安全读取代码并准备邮件草稿。
3. **Skill（方法）**：命中 `security-audit` Skill，按步骤读取依赖锁文件、调用 `scripts/scan-secrets.sh` 并整理风险矩阵。
4. **Rule + Hook（守卫）**：全局 Rule 与 `PreToolUse` Hook 强制拦截“未经人工确认直接调用邮件 `send` 接口”，仅允许生成草稿并等待用户审批。

```text
my-project/
├── AGENTS.md                   # Rule 唯一真源（常驻红线、验证命令与条件索引）
├── CLAUDE.md                   # 薄桥接：仅写 @AGENTS.md
├── .mcp.json                   # 项目级 MCP（仅声明少量必需工具，禁硬编码密钥）
└── .agents/
    └── skills/
        └── api-release-audit/  # 项目专属 Skill（Depth=1 平铺命名）
            ├── SKILL.md
            ├── scripts/
            └── references/
```

### 上下文预算治理与五大常见反模式
<!--ref:card {"id":"context-budget-and-antipatterns","kind":"troubleshooting","priority":88,"width":"wide","source_ids":["agents-md","agent-skills","mcp-site"]} -->

| 常见反模式 | 实际后果 | 正确修正方案 |
| :--- | :--- | :--- |
| 把 20 份 SOP 全塞进 `AGENTS.md` | 超出 32 KiB 截断上限，中段规则被忽视（Lost-in-the-Middle） | `AGENTS.md` 控制 100–250 行；多步流程拆到 `.agents/skills/` |
| 启动时挂载十几个 MCP、暴露 100+ Tools | 仅 Tool Schema 就吞掉数万 Token，且模型选错工具概率骤升 | 按项目收敛 `.mcp.json`，优先按需加载或对简单命令改用 CLI + Skill |
| 把单人实验中的 1 个小 Skill 打包成 Plugin | 每次微调都要改版本/重装，副本漂移严重 | 直接放全局 Skill 目录（如 `~/.agents/skills/`），稳定成套后再打包 |
| 只用 Rule 文本防 `rm -rf` 或密钥外泄 | LLM 仍有概率违规，文本不是硬安全边界 | 下沉为 **Hooks**、沙盒权限、OAuth 最小 Scope 与 CI 门禁 |
| 为每个工具各自复制一份 Rule / Skill / Plugin | 改一处漏四处，规则互相冲突 | 以 `AGENTS.md`、`.agents/skills/` 与单一插件源码仓为唯一真源（SSOT） |

## 跨工具加载机制与兼容差异

### 主流 AI Agent 工具五层资产加载机制总表
<!--ref:card {"id":"cross-tool-loading-matrix","kind":"comparison","priority":86,"width":"wide","source_ids":["agents-md","agent-skills","mcp-site","agent-plugins-org","claude-plugins"]} -->

不同工具在 **Rule / Skill / MCP** 上已逐步收敛到开放标准，但在 **Plugin 清单路径、默认识别目录与生命周期机制** 上**尚未完全一致**：

| AI Agent 工具 | Rule 入口 | Skill 默认扫描 | MCP 配置入口 | Plugin 格式与加载机制 |
| :--- | :--- | :--- | :--- | :--- |
| **Claude Code** | `CLAUDE.md`（可 `@AGENTS.md`）、`.claude/rules/` | `.claude/skills/`（需软链 `.agents/`） | `.mcp.json`、`~/.claude.json`、`claude mcp add` | `.claude-plugin/plugin.json` + `marketplace.json`；支持 `/plugin` 市场安装 |
| **OpenAI Codex CLI** | `AGENTS.md`、`AGENTS.override.md` | `.agents/skills/`、`~/.codex/skills/` | `~/.codex/config.toml`、`codex mcp add` | `.codex-plugin/plugin.json` 与 `~/.agents/plugins/marketplace.json`；兼容 Agent Plugins 1.0 |
| **Google Antigravity** | `GEMINI.md`、`AGENTS.md`、`.agents/rules/` | `.agents/skills/`、`~/.gemini/config/` | `mcp_config.json`（全局/插件内） | `~/.gemini/config/plugins/<dir>/plugin.json`（与工作区 `.agents/plugins/`），按 5 级优先级发现 |
| **Cursor** | `AGENTS.md`、`.cursor/rules/*.mdc` | `.agents/skills/`、`.cursor/skills/`、`.claude/skills/` | `.cursor/mcp.json` | Cursor Marketplace 与 Agent Plugins 1.0.0（含 MCP/Skill/Rule/Hook） |
| **GitHub Copilot / VS Code** | `AGENTS.md`、`.github/copilot-instructions.md` | `.agents/skills/`、`.github/skills/` | `.vscode/mcp.json`（键名 `servers`） | `copilot plugin` / VS Code 插件生态，支持 Agent Plugins 1.0.0 |
| **国内工具（Trae / Qoder / CodeBuddy）** | 支持导入 `AGENTS.md` + 各自 `.tool/rules/` | 各自 `.trae/`、`.qoder/`、`.codebuddy/skills/` | 各自 IDE 设置或 `mcp.json` | 各自插件市场为主，建议用开放 `SKILL.md` + MCP 保持跨端可移植 |

### 跨工具复用时最容易踩的 5 个机制坑
<!--ref:card {"id":"cross-tool-pitfalls","kind":"note","priority":84,"width":"wide","source_ids":["agent-plugins-org","claude-plugins","claude-mcp-connector"]} -->

1. **Plugin 目录并非处处通用**：尽管 **Agent Plugins 1.0.0**（Vercel、OpenAI、AWS、Microsoft、GitHub、Cursor 于 2026-08 联合发布）统一了根 `plugin.json` + `skills/` + `mcp.json` 结构，但 **Claude Code**（`.claude-plugin/`）、**Codex**（`.codex-plugin/`）、**Antigravity**（`~/.gemini/config/plugins/<dir>/plugin.json`）在清单位置、Hooks 格式与刷新机制上仍有差异，分发时须看目标客户端规范。
2. **文件可读 ≠ 自动发现能力**：例如在 Codex 中使用 `--add-dir` 只会放开目标目录的**文件读写权限**，不会把兄弟目录里的 `AGENTS.md` 或 `.agents/skills/` 自动合并进当前会话清单。
3. **软链 Rule 可能触发双倍加载**：若 IDE 索引器同时扫描 `AGENTS.md` 与软链过去的 `CLAUDE.md`，会注入两份内容浪费 Token；Rule 优先用 `@AGENTS.md` 显式引入。
4. **Skills 目录只扫一层（Depth = 1）**：在 `.agents/skills/backend/db-migrate/SKILL.md` 中间多套一层分类目录会导致大部分客户端直接跳过，请改为扁平前缀 `.agents/skills/backend-db-migrate/SKILL.md`。
5. **托管 Connector 与本地 CLI OAuth 边界不同**：平台托管连接器（如云端托管 `gmail.mcp.claude.com` 等）依赖平台侧 Web OAuth 回调，往往不能直接放到纯本地 CLI 工具的 OAuth 循环里复用。

## 站内分册导航与官方规范

### “1 总览 + 4 专篇”系列文档布局建议
<!--ref:card {"id":"series-navigation","kind":"parameters","priority":78,"width":"wide","source_ids":["agents-md","agent-skills","mcp-site","agent-plugins-org"]} -->

由于 Rule、Skill、MCP/Connector 与 Plugin 各自涵盖协议细节、多客户端差异和排错项，采用 **“1 篇总览 + 4 篇专篇”** 比单篇巨无霸文档更利于日常速查与按需检索：

| 文档 | 站内路由 | 专注范围 |
| :--- | :--- | :--- |
| **AI Agent 扩展体系（本页）** | `/r/agent-extensions/` | 五层概念边界、协同流程、选型决策、上下文治理与跨工具对比 |
| **AGENTS.md（Rule）** | `/r/agents-md/` | 开放项目指令规范、级联覆盖、RFC 2119 强约束编写与 `CLAUDE.md` 单源维护 |
| **Agent Skills（Skill）** | `/r/agent-skills/` | `SKILL.md` 渐进式加载、`.agents/` Depth=1 规则、四大资源目录与共用方案 |
| **MCP 与 Connector** | `/r/mcp/` | MCP 架构、`stdio` / `Streamable HTTP`、OAuth 托管连接器、各客户端配置与排错 |
| **Agent Plugins（Plugin）** | `/r/agent-plugins/` | 全局 Skill vs Plugin 决策、Agent Plugins 1.0.0、Marketplace 清单与多端加载机制 |

### 官方规范与权威文档链接
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["agents-md","agent-skills","mcp-site","agent-plugins-org","claude-plugins","claude-mcp-connector"]} -->

- [AGENTS.md 官方网站](https://agents.md/) · [Agent Skills 官方网站](https://agentskills.io/)：常驻项目规则与按需工作流开放规范。
- [Model Context Protocol 官方网站](https://modelcontextprotocol.io/) · [Anthropic MCP Connector 文档](https://docs.anthropic.com/en/docs/agents-and-tools/mcp-connector)：MCP 协议与托管连接器参考。
- [Agent Plugins 1.0.0 规范官网](https://agent-plugins.org/) · [Claude Code Plugins 文档](https://code.claude.com/docs/en/plugins)：可移植插件包结构与 Marketplace 分发。
- **相关开发框架与工具**：`/r/claude-code/`、`/r/codex/`、`/r/antigravity/`、`/r/cc-switch/`、`/r/langchain/`、`/r/langgraph/`。
