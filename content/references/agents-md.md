---
schema_version: 1
id: "agents-md"
title: "AGENTS.md 与 .agents"
summary: "AI 编程 Agent 项目级规范体系速查：AGENTS.md 层级覆盖、.agents/skills 渐进式加载与深度限制、SKILL.md 协议及多工具单源兼容方案。"
category: "ai"
version: "AGENTS.md / Agent Skills 1.0"
lang: "zh-CN"
tags: ["AI", "Agent", "AGENTS.md", "SKILL.md", "规范"]
aliases: ["AGENTS.md", "agents.md", ".agents", "SKILL.md", "Agent Skills", "CLAUDE.md", ".cursor/rules", "AGENTS.override.md", "copilot-instructions"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-14"
last_verified_at: null
sources:
  - { id: "agents-md-site", url: "https://agents.md/", label: "AGENTS.md 官方网站" }
  - { id: "agents-md-repo", url: "https://github.com/agentsmd/agents.md", label: "agentsmd/agents.md 开源仓库" }
  - { id: "skills-spec", url: "https://agentskills.io/specification", label: "Agent Skills 官方规范" }
  - { id: "skills-repo", url: "https://github.com/agentskills/agentskills", label: "agentskills/agentskills 仓库" }
  - { id: "agentic-guide", url: "https://yeasy.gitbook.io/agentic_ai_guide/di-wu-bu-fen-fu-lu/12_appendix/12.3_agents_md", label: "Agentic AI 权威指南：AGENTS.md" }
  - { id: "stormzhang-guide", url: "https://github.com/stormzhang/ai-coding-guide/blob/main/codex/11-agents-md.md", label: "ai-coding-guide AGENTS.md 指南" }
  - { id: "juejin-practice", url: "https://juejin.cn/post/7639561816260886571", label: "AGENTS.md 实战与规范率提升指南" }
---

# AGENTS.md 与 .agents

## 核心定位与加载架构

### `AGENTS.md` 与 `.agents/` 的协同定位
<!--ref:card {"id":"overview","kind":"note","priority":98,"width":"normal","source_ids":["agents-md-site","skills-spec"]} -->

```mermaid
flowchart LR
  A[启动会话] --> B["级联读 AGENTS.md"]
  B --> C["扫描 .agents/skills 元数据"]
  C --> D[语义或手动触发]
  D --> E["按需读 SKILL.md 与资源"]
```

- **`AGENTS.md`（常驻“项目宪法”）**：由 Agentic AI Foundation（Linux 基金会旗下）维护的开放格式，定位是给 AI 编程工具阅读的“README”，每次会话默认加载，约定技术栈、构建/测试命令与编码红线。
- **`.agents/skills/`（按需“专业技能库”）**：遵循 Agent Skills 开放标准，平时只注入名称与一句话触发描述，命中任务时才展开完整流程与脚本，避免一次性把长篇流程塞爆上下文。

### 层级发现、级联优先级与上下文预算
<!--ref:card {"id":"file-hierarchy","kind":"comparison","priority":96,"width":"wide","source_ids":["agents-md-repo","agentic-guide","stormzhang-guide"]} -->

支持 `AGENTS.md` 的工具通常按目录树级联收集指令，并遵循**“越贴近当前工作目录，优先级越高”**：

| 发现层级 | 典型路径 | 作用域与覆盖规则 |
| --- | --- | --- |
| 用户全局级 | `~/.codex/AGENTS.md` 或 `~/.agents/AGENTS.md` | 个人通用偏好与语言习惯，所有仓库生效 |
| 仓库根目录 | `<repo>/AGENTS.md` | 全仓架构、验证命令与共享红线 |
| Monorepo 子目录 | `<repo>/packages/web/AGENTS.md` | 仅操作该子树时追加并覆盖根目录同主题约定 |
| 同目录覆写文件 | `AGENTS.override.md`（部分工具如 Codex 支持） | 同目录若存在 `.override.md`，优先取代常规 `AGENTS.md` |

- **上下文预算上限**：主流运行时（如 Codex）会为指令链设置总量上限（默认常为 **32 KiB**），超出部分可能被截断；用户当前对话轮次的明确要求始终高于文件级指令。

## .agents/ 自动扫描机制与目录深度限制

### `.agents/` 哪些目录会被自动扫描？各工具支持度对比
<!--ref:card {"id":"dot-agents-scan","kind":"comparison","priority":100,"width":"wide","source_ids":["skills-spec","agentic-guide","juejin-practice"]} -->

在当前 AI 编程生态中，**`.agents/` 目录下唯一被主流工具原生自动扫描的标准子目录只有 `skills/`（即 `.agents/skills/<技能名>/SKILL.md`）**。

- **不会被自动扫描的内容**：自定义的 `.agents/rules/*.md`、`.agents/docs/*.md`、`.agents/prompts/` 等普通文件**不会**被自动加载——必须在根目录 `AGENTS.md` 中显式指明“某场景请读取 `.agents/docs/xxx.md`”，或软链到特定工具目录。
- **无效技能目录**：`.agents/skills/<dir>` 内缺少 `SKILL.md`（或 YAML 缺失 `name` / `description`）时会被扫描器跳过或警告。

| 工具客户端 | 原生自动扫描 `.agents/skills/` | 默认自有目录与兼容说明 |
| --- | --- | --- |
| **OpenAI Codex** | 原生支持 | 默认项目级 `.agents/skills/` 与全局 `~/.agents/skills/` |
| **Cursor** | 原生支持 | 同时兼容 `.agents/skills/`、`.cursor/skills/` 与 `.claude/skills/` |
| **Gemini CLI / Antigravity** | 原生支持 | 同时兼容 `.agents/skills/` 与 `.gemini/skills/` |
| **VS Code / GitHub Copilot** | 原生支持 | 同时读取 `.github/skills/` 与 `.agents/skills/` |
| **Claude Code** | 不直接扫描 | 默认仅扫 `.claude/skills/`；可通过 `ln -s ../.agents/skills .claude/skills` 接入 |

### 两类“多级目录”机制差异与正确组织方式
<!--ref:card {"id":"nested-depth-rules","kind":"note","priority":95,"width":"wide","source_ids":["skills-spec","skills-repo"]} -->

遇到“多级目录能不能被扫描”时，需区分以下两种完全不同的场景：

1. **Monorepo 子模块自带 `.agents/`（支持）**：当你进入 `packages/frontend/` 工作时，Codex / Cursor 等工具会从当前目录向上遍历至 Git 根目录，同时加载 `packages/frontend/.agents/skills/` 与根目录 `.agents/skills/`（同名技能就近覆盖）。
2. **`.agents/skills/` 内部再套多层分类文件夹（绝大多数工具不支持）**：主流客户端对 `skills/` 目录执行**单层子目录扫描（Depth = 1）**——只认 `.agents/skills/<skill-name>/SKILL.md`。若强行建 `.agents/skills/backend/db-migration/SKILL.md` 且中间 `backend/` 目录无 `SKILL.md`，内层技能会被直接跳过。

- **扁平前缀代替分类文件夹**：改写为 `.agents/skills/backend-db-migration/SKILL.md`。
- **利用 `paths` 字段限定作用域**：在部分支持工具（如 Cursor / Claude 扩展）的 `SKILL.md` YAML 头加 `paths: ["packages/backend/**"]`。
- **单技能内部允许任意深度**：只要 `SKILL.md` 处于一级技能目录下，它附带的 `scripts/utils/check.py` 或 `references/api/v2.md` 可以多层嵌套并按相对路径按需读取。

## SKILL.md 协议与渐进式加载

### `SKILL.md` YAML Frontmatter 字段与三阶段加载
<!--ref:card {"id":"skill-md-spec","kind":"parameters","priority":98,"width":"wide","source_ids":["skills-spec","skills-repo"]} -->

Agent Skills 通过 **渐进式披露（Progressive Disclosure）** 节省 Token：① **启动发现**（仅载入所有技能的 `name` 与 `description`，每项约百 Token）→ ② **意图触发或 `/技能名`、`$技能名` 手动激活**（读取该 `SKILL.md` 正文）→ ③ **执行期按需读取** `scripts/`、`references/`、`assets/`。

| YAML 字段 | 是否必填 | 约束与用法说明 |
| --- | --- | --- |
| `name` | **必填** | ≤ 64 字符，仅允许小写字母 `a-z`、数字 `0-9` 与连字符 `-`（首尾不能为 `-`），建议与所在目录名一致 |
| `description` | **必填** | ≤ 1024 字符且非空；**核心触发依据**——必须同时写清“做什么”和“何时使用 / 不该何时使用” |
| `license` | 可选 | 许可证标识（如 `Apache-2.0`、`MIT`）或随包许可证文件名 |
| `compatibility` | 可选 | ≤ 500 字符；说明运行环境与依赖（如需要 Python 3、Docker 或内网访问） |
| `metadata` | 可选 | 自定义键值映射（如 `author`、`version`） |
| `allowed-tools` | 可选（实验性） | 空格分隔的预授权工具列表（如 `Bash(python:*) Read Write`） |

### 标准技能目录结构与 `SKILL.md` 模板
<!--ref:card {"id":"skill-layout-demo","kind":"example","priority":94,"width":"wide","source_ids":["skills-spec","skills-repo"]} -->

```text
.agents/skills/release-check/
├── SKILL.md               # 必填：YAML 元数据 + 流程正文（建议 < 500 行）
├── scripts/               # 可选：可执行校验或自动化脚本
│   └── check-changelog.sh
├── references/            # 可选：触发后才按需阅读的详细文档
│   └── checklist.md
└── assets/                # 可选：静态模板或输出样例
```

```markdown
---
name: release-check
description: 执行发版前变更日志校验、版本号对齐与构建测试。当用户要求准备发布、检查发版清单或打 Tag 前触发，日常编码重构无需使用。
compatibility: 需要 Node.js 20+ 与 git CLI
metadata:
  owner: platform-team
  version: "1.0"
---

# Release Check

1. 运行 `bash scripts/check-changelog.sh` 检查未归档提交。
2. 仅当校验失败需要核对规则时，读取 `references/checklist.md`。
3. 所有门禁通过后向用户汇报变更摘要，不自动推送远程 Tag。
```

## AGENTS.md 编写规范与多工具单源兼容

### 高规范率 `AGENTS.md` 六要素与实战模板
<!--ref:card {"id":"agents-md-template","kind":"example","priority":98,"width":"wide","source_ids":["agents-md-site","stormzhang-guide","juejin-practice"]} -->

高质量 `AGENTS.md` 应聚焦 **“Agent 猜不到、但做错代价高”** 的项目事实，总篇幅建议控制在 **100–300 行**以内，避免空泛口号（如“写优雅代码”）：

```markdown
# Project Rules

## 1. Tech Stack & Key Commands
- Runtime: Node.js 24 + TypeScript (pnpm)
- Typecheck & Lint: `pnpm lint && pnpm typecheck`
- Unit Test: `pnpm test -- <file>`

## 2. Architecture & Directory Contract
- `src/domain/`: 纯业务逻辑，禁止直接引入 HTTP / DB 驱动
- `src/adapters/`: 外部接口适配层

## 3. Coding Rules & Red Lines
- Do: 新增接口必须同步补齐 Zod 入参校验与单测
- Don't: 禁止修改 `migrations/` 历史 SQL，禁止将密钥硬编码进仓库
- Docs: 涉及数据库变更时先阅读 `.agents/docs/db-migration-policy.md`
```

### 多工具配置文件对比与单一事实源（SSOT）策略
<!--ref:card {"id":"multi-tool-interop","kind":"comparison","priority":96,"width":"wide","source_ids":["agents-md-site","stormzhang-guide"]} -->

团队混用 Codex、Claude Code、Cursor、GitHub Copilot 时，切忌维护四五份复制粘贴的规则。推荐以 **`AGENTS.md` 作为唯一事实源**：

| 配置文件 | 适用工具 | 推荐与 `AGENTS.md` 的协同方案 |
| --- | --- | --- |
| `AGENTS.md` | Codex、Cursor、Gemini CLI、Copilot Agent 等 | **唯一主规则源**，团队提交进 Git 仓库 |
| `CLAUDE.md` | Claude Code（默认优先读取） | 首行写 `@AGENTS.md` 导入主规则，下方仅补 Claude 专属差异 |
| `.claude/skills` | Claude Code | 通过相对软链 `ln -sfn ../.agents/skills .claude/skills` 复用公共技能 |
| `.cursor/rules/*.mdc` | Cursor IDE | 不重复全文，仅保留带 `globs` 触发条件的局部文件规则 |
| `.github/copilot-instructions.md` | VS Code / JetBrains Copilot Chat | 需要覆盖旧版 IDE Chat 时，用预提交脚本或 CI 从 `AGENTS.md` 同步 |

```sh
# 1) 在 Claude Code 中以 @import 复用（优于软链：减少部分工具双重扫描同一目录树带来的重复注入）
printf '@AGENTS.md\n' > CLAUDE.md

# 2) 让 Claude Code 共享项目级 .agents/skills/
mkdir -p .claude && ln -sfn ../.agents/skills .claude/skills
```

## 排错、反模式与权威参考

### 高频踩坑与排查速查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["skills-spec","agentic-guide","juejin-practice"]} -->

| 现象 | 常见原因 | 排查与修复方案 |
| --- | --- | --- |
| 技能放在 `.agents/skills/backend/foo/SKILL.md` 从未被识别 | 客户端按 Depth=1 单层扫描，跳过了分类中间目录 | 扁平化命名为 `.agents/skills/backend-foo/SKILL.md` |
| 放了 `.agents/rules/java.md` 或 `.agents/docs/api.md` 但 Agent 毫不知情 | 工具不会自动加载 `.agents/` 下的非 `skills/` 文档 | 在 `AGENTS.md` 写出显式按需读取指引，或放进技能 `references/` |
| `AGENTS.md` 写得越全，模型反而经常漏掉后面几条规则 | 篇幅过长触发上下文截断（如 32 KiB 上限）或注意力稀释 | 精简至高频实操约束，把低频长文档迁出为按需读取的参考文件 |
| 同时给 `CLAUDE.md` 建了指向 `AGENTS.md` 的软链接后 Token 翻倍 | 部分编辑器/索引器按路径分别扫描两份文件导致重复注入 | 删掉文件软链，改用 `CLAUDE.md` 写入 `@AGENTS.md` |
| 某个技能总是错误触发，或用户提问时从不触发 | `description` 过于宽泛或只写了功能没写“何时触发 / 何时不触发” | 重写 `description`，补充精确场景关键词与反例排除句 |
| 改动了 `SKILL.md` 却没生效 | 会话已在缓存或处于长会话旧上下文中，且缺必填 YAML 字段 | 检查 `name` 与 `description` 格式合法性后新开会话重试 |

### 官方规范与开源指南直达
<!--ref:card {"id":"official-links","kind":"note","priority":88,"width":"wide","source_ids":["agents-md-site","agents-md-repo","skills-spec","skills-repo","agentic-guide","stormzhang-guide","juejin-practice"]} -->

- [AGENTS.md 官方网站](https://agents.md/) 与 [agentsmd/agents.md 仓库](https://github.com/agentsmd/agents.md)：开放标准规范、生态工具支持列表与最佳实践。
- [Agent Skills 官方规范](https://agentskills.io/specification) 与 [agentskills/agentskills 仓库](https://github.com/agentskills/agentskills)：`SKILL.md` 完整字段约束、渐进式加载与校验器。
- [Agentic AI 权威指南：12.3 AGENTS.md 规范指南](https://yeasy.gitbook.io/agentic_ai_guide/di-wu-bu-fen-fu-lu/12_appendix/12.3_agents_md)：AGENTS.md 机制拆解与中文参考指南。
- [ai-coding-guide：AGENTS.md 章节](https://github.com/stormzhang/ai-coding-guide/blob/main/codex/11-agents-md.md) 与 [掘金实战：从 60% 飙升到 95% 的规范实践](https://juejin.cn/post/7639561816260886571)：工程级编写范式与常见反模式总结。
