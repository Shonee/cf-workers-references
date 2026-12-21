---
schema_version: 1
id: "agent-skills"
title: "Agent Skills (SKILL.md)"
summary: "开放技能标准深度速查：SKILL.md 渐进式加载、.agents/ 扫描识别与 Depth=1 限制、四大目录资源设计、国内外工具路径差异及一套共用方案。"
category: "ai"
version: "Agent Skills 1.0 (agentskills.io)"
lang: "zh-CN"
tags: ["AI", "Agent", "SKILL.md", ".agents", "Skills"]
aliases: ["Agent Skills", "SKILL.md", ".agents/skills", "npx skills", ".claude/skills", ".trae/skills", ".qoder/skills", ".codebuddy/skills"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-21"
last_verified_at: null
sources:
  - { id: "skills-site", url: "https://agentskills.io/", label: "Agent Skills 官方网站" }
  - { id: "skills-spec", url: "https://agentskills.io/specification", label: "Agent Skills 官方规范" }
  - { id: "skills-repo", url: "https://github.com/agentskills/agentskills", label: "agentskills/agentskills 规范仓库" }
  - { id: "vercel-skills", url: "https://github.com/vercel-labs/skills", label: "vercel-labs/skills (npx skills)" }
  - { id: "anthropic-skills", url: "https://github.com/anthropics/skills", label: "anthropics/skills 官方示例集" }
  - { id: "agents-md-site", url: "https://agents.md/", label: "AGENTS.md 官方网站" }
---

# Agent Skills (SKILL.md)

## 核心概念与渐进式加载机制

### 三阶段渐进式加载机制与定位
<!--ref:card {"id":"progressive-disclosure","kind":"note","priority":100,"width":"normal","source_ids":["skills-site","skills-spec"]} -->

```mermaid
flowchart LR
  S["扫 skills"] --> M{"匹配描述?"}
  M -->|未命中| K[跳过正文]
  M -->|命中| B["读 SKILL.md"]
  B --> R["按需调资源"]
```

- **与 `AGENTS.md` / `MCP` / `Plugin` 分工**：`AGENTS.md`（`/r/agents-md/`）是每回合常驻的“项目宪法”；**Agent Skills** 则是可插拔的“标准作业程序（SOP）”；连接外部 API 或 SaaS 账号交给 **MCP / Connector**（`/r/mcp/`）；当需要把多个 Skill 连同 MCP 打包给团队分发时再升级为 **Agent Plugin**（`/r/agent-plugins/`）。全景对比见 `/r/agent-extensions/`。
- **三阶段 Token 预算模型**：
  1. **Discovery（启动发现）**：只解析每个技能 YAML 头里的 `name` 和 `description`（约百 Token/技能），不读正文。
  2. **Activation（触发激活）**：当提问语义命中 `description`，或用户手动输入 `/技能名`、`$技能名` 时，才加载完整 `SKILL.md` 正文（建议控制 `< 500` 行 / `< 5k` Token）。
  3. **Execution（执行加载）**：仅当流程步骤真正需要时，才执行 `scripts/` 或按需打开 `references/` 与 `assets/`。

### `SKILL.md` YAML Frontmatter 字段与精准触发写法
<!--ref:card {"id":"skill-md-frontmatter","kind":"parameters","priority":98,"width":"wide","source_ids":["skills-spec","skills-repo"]} -->

| YAML 字段 | 是否必填 | 规范约束与设计要点 |
| --- | --- | --- |
| `name` | **必填** | ≤ 64 字符，仅允许小写字母 `a-z`、数字 `0-9` 与 `-`（首尾禁 `-`），须与技能目录名一致 |
| `description` | **必填** | ≤ 1024 字符且非空；**核心触发路由器**——同时写明“干什么 + 何时使用 + 何时不该用” |
| `license` | 可选 | 许可证标识（如 `MIT`、`Apache-2.0`）或随包 LICENSE 文件 |
| `compatibility` | 可选 | ≤ 500 字符；运行前置依赖（如 Python 3、Docker、某 CLI 或内网权限） |
| `metadata` | 可选 | 字符串键值映射（如 `author`、`version`），便于团队归档统计 |
| `allowed-tools` | 可选（实验） | 空格分隔的预授权工具列表（如 `Bash(python:*) Read Write`） |
| `paths` / `globs` | 部分客户端扩展 | Cursor / Claude 扩展支持：限定仅编辑匹配路径时才激活该技能 |

- **写法对比（决定触发准确率的关键）**：
  - 差：`description: 处理数据库。`（过于宽泛，日常写业务代码也会误触发）
  - 优：`description: 执行生产表结构变更评审与迁移 SQL 检查。仅当新增或修改 migrations/ 脚本、讨论索引与锁表风险时触发；普通 CRUD 查询勿用。`

## .agents/ 多目录扫描识别与深度规则

### `.agents/` 下哪些目录会被自动扫描？哪些不会？
<!--ref:card {"id":"dot-agents-discovery","kind":"comparison","priority":100,"width":"wide","source_ids":["skills-spec","skills-repo","agents-md-site"]} -->

在 `.agents/` 目录体系下，**唯一被跨工具普遍、原生自动扫描识别的标准目录只有 `skills/`（项目 `.agents/skills/` 与全局 `~/.agents/skills/`）**。

| `.agents/` 下子目录或情况 | 是否原生自动扫描 | 实际机制与正确接法 |
| --- | --- | --- |
| `.agents/skills/<name>/SKILL.md` | **是（唯一标准）** | 客户端启动时自动提取 `name` + `description` 进入技能索引 |
| `.agents/rules/*.md` | **否** | 不会全量自动加载；需在 `AGENTS.md` 显式点名读取，或软链到 `.cursor/rules/` 等私有目录 |
| `.agents/docs/*.md` / `prompts/` / `scripts/` | **否** | 仅作为参考资料或工具目录，必须在 `AGENTS.md` 或某个 `SKILL.md` 中指明路径按需调用 |
| `.agents/skills/<dir>` 内缺少 `SKILL.md` | **否（忽略/警告）** | 无法解析有效 YAML 元数据，扫描器直接跳过 |

### 两类“多级目录”加载机制差异（Monorepo vs 嵌套分类）
<!--ref:card {"id":"depth-and-monorepo","kind":"note","priority":96,"width":"wide","source_ids":["skills-spec","skills-repo"]} -->

1. **情况 A：Monorepo 子模块拥有独立 `.agents/skills/` —— 支持**：当你处理 `packages/frontend/` 下代码时，Codex / Cursor 等会自当前路径向上遍历至 Git 根目录，同时合并加载 `packages/frontend/.agents/skills/` 与根 `.agents/skills/`（同名技能就近覆盖）。
2. **情况 B：`.agents/skills/` 内部再套多层分类文件夹 —— 绝大多数工具不支持**：客户端扫描遵循 **Depth = 1**（仅检查 `.agents/skills/<skill-name>/SKILL.md`）。若建 `.agents/skills/backend/db-migration/SKILL.md` 且中间 `backend/` 无 `SKILL.md`，内层技能会被彻底忽略。
   - **正确做法 1（扁平前缀命名）**：改用 `.agents/skills/backend-db-migration/SKILL.md`。
   - **正确做法 2（作用域过滤）**：在 `SKILL.md` 元数据用 `paths` 限定模块路径，不靠目录嵌套隔离。
   - **内部资源不限层级**：只要 `SKILL.md` 处于一级技能目录，它自带的 `scripts/utils/check.py` 或 `references/v2/api.md` 可任意多层嵌套。

## 技能目录资源规则与高效流程设计

### 技能包四大核心目录：职责边界与加载时机
<!--ref:card {"id":"skill-directory-anatomy","kind":"parameters","priority":96,"width":"wide","source_ids":["skills-spec","anthropic-skills"]} -->

| 目录 / 文件 | 角色定位 | 上下文成本与引用规范 |
| --- | --- | --- |
| `SKILL.md` | **必填入口路由器** | 仅放步骤编排、决策分支与禁令；控制 500 行内，避免塞满大段静态资料 |
| `scripts/` | **确定性执行器** | 放 `.sh`/`.py`/`.mjs` 脚本；让模型直接跑命令核验或脚手架，比让模型口述更省 Token 且零幻觉 |
| `references/` | **按需深度知识库** | 放详尽 API 规范、合规清单、错误码表；在 `SKILL.md` 写明“遇到 X 步骤时读取 `references/xxx.md`” |
| `assets/` | **静态输出模板与素材** | 放 PR 模板、配置文件骨架、Schema JSON；供直接复制改写而不占推理上下文 |

### 高效 `SKILL.md` 流程设计 5 原则与完整模板
<!--ref:card {"id":"workflow-design-patterns","kind":"example","priority":95,"width":"wide","source_ids":["skills-spec","anthropic-skills","vercel-skills"]} -->

1. **Preflight 先行**：开头先跑状态/环境检查，阻断直接报告。2. **绑定可验证命令**：每步产出配校验门禁。3. **高危动作显式暂停**：涉及删除、外发、推送必须确认。4. **沉淀反模式禁令**：把真实踩过的坑写成“禁止做什么”。5. **写清非适用范围**：防止模型拿错技能硬套。

```markdown
---
name: api-release-audit
description: 发版前接口契约校验与变更日志核对。仅在准备发版、修改 openapi.yaml 或生成 Release Notes 时使用；日常编写业务单测时勿触发。
compatibility: 需要 node 20+ 与 jq
---

# API 发版审计流程

1. **前置检查（Preflight）**：先运行 `bash scripts/preflight-git.sh` 确认工作区干净；失败即停止汇报。
2. **契约比对**：执行 `node scripts/diff-openapi.mjs` 输出破坏性变更列表。若出现字段删除或类型变更，读取 `references/breaking-policy.md` 核对审批要求。
3. **生成发布说明**：严格参照 `assets/release-note.tpl.md` 填充摘要（禁止凭记忆补全未运行脚本的数据）。
4. **人工确认门禁**：向用户展示变更摘要与检查结果；未经明确许可禁止执行 `git tag` 或对外发布。
```

## 国内外 AI 工具扫描目录差异与统一维护

### 国内外主流 AI 工具技能识别路径与差异全表
<!--ref:card {"id":"tool-skill-paths","kind":"comparison","priority":100,"width":"wide","source_ids":["skills-site","vercel-skills","anthropic-skills"]} -->

| AI 工具 / 生态 | 项目级识别目录 | 用户全局目录 | 原生扫描 `.agents/skills/` |
| --- | --- | --- | --- |
| **OpenAI Codex CLI** | `.agents/skills/` | `~/.agents/skills/` | **原生支持**（默认标准） |
| **Cursor** | `.agents/skills/`、`.cursor/skills/`、`.claude/skills/` | `~/.cursor/skills/`、`~/.agents/skills/` | **原生支持** |
| **Gemini CLI / Antigravity** | `.agents/skills/`、`.gemini/skills/` | `~/.gemini/skills/`、`~/.agents/skills/` | **原生支持** |
| **VS Code / GitHub Copilot** | `.agents/skills/`、`.github/skills/` | `~/.copilot/skills/`、`~/.agents/skills/` | **原生支持** |
| **OpenCode** | `.agents/skills/`、`.opencode/skills/` | `~/.config/opencode/skills/` | **原生支持** |
| **Claude Code** | `.claude/skills/` | `~/.claude/skills/` | **不直接扫描**（需软链桥接） |
| **Trae（字节跳动）** | `.trae/skills/`（视版本逐步兼容 `.agents/`） | `~/.trae/skills/` | **推荐建软链确保必现** |
| **Qoder / 通义灵码（阿里云）** | `.qoder/skills/` | `~/.qoder/skills/` | **推荐建软链确保必现** |
| **CodeBuddy / WorkBuddy（腾讯）** | `.codebuddy/skills/` | `~/.codebuddy/skills/` | **推荐建软链确保必现** |

### 一套维护、全工具共用：`.agents/skills/` 真源 + 自动同步/软链
<!--ref:card {"id":"unified-maintenance","kind":"command","priority":98,"width":"wide","source_ids":["vercel-skills","skills-repo"]} -->

日常坚持 **仅在 `.agents/skills/` 编写和提交原始技能**，其他工具的私有目录全部只作为同步或软链入口：

```sh
# 方案 1（社区生态标准 CLI）：vercel-labs/skills 一键安装并自动映射到 18+ 工具目录
npx skills add vercel-labs/agent-skills --skill web-design-guidelines
npx skills find        # 发现开源社区技能

# 方案 2（仓库内纯 Git 相对软链，适合同时用 Codex / Claude / Trae / Qoder / CodeBuddy）
for dir in .claude .trae .qoder .codebuddy; do
  mkdir -p "$dir"
  ln -sfn ../.agents/skills "$dir/skills"
done

# 方案 3（用户本机全局共享所有仓库都能用的个人技能）
mkdir -p ~/.agents/skills ~/.claude ~/.trae ~/.qoder ~/.codebuddy
for d in ~/.claude ~/.trae ~/.qoder ~/.codebuddy; do ln -sfn ~/.agents/skills "$d/skills"; done
```

- **Windows 兼容提示**：若团队含 Windows 开发者，普通 `ln -s` 在未开启开发者模式或 `core.symlinks` 时会失效成普通文本文件；可改用 PowerShell 目录联接 `cmd /c mklink /J .claude\skills .agents\skills`，或交由 `npx skills` / `rulesync` 分发生成。

## 开源生态技巧、排错与权威参考

### 开源最佳实践与常见踩坑排查表
<!--ref:card {"id":"tips-and-troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["skills-repo","vercel-skills","anthropic-skills"]} -->

- **用正反例 Eval 验证触发精度**：参考 `anthropics/skills` 实践，为新技能准备 5 条“应当触发”的真实用户提问和 5 条“相似但不应触发”的干扰提问，微调 `description` 直到误触发率接近零。
- **脚本先行、零散规则进 Skill**：多于 3 步的重复工作流（发版、数据库迁移、API 文档同步）和团队 Python/Shell 校验脚本优先打包成 Skill，而非写进 `AGENTS.md` 占满基础上下文。

| 异常现象 | 根因排查 | 修复动作 |
| --- | --- | --- |
| 在 `.agents/skills/db/migrate/SKILL.md` 下建技能却扫不到 | 绝大多数客户端为 Depth=1 单层扫描，跳过中间目录 | 改为平铺命名 `.agents/skills/db-migrate/SKILL.md` |
| Claude Code / Trae / Qoder 没识别到 `.agents/skills/` | 对应工具默认优先读取 `.claude/` / `.trae/` / `.qoder/skills/` | 运行 `ln -sfn ../.agents/skills <tool>/skills` 或使用 `npx skills` |
| Windows 同事拉取仓库后发现软链目录无法识别 | Git `core.symlinks` 未开导致软链被还原成路径纯文本 | 改用 `rulesync` / `npx skills` 生成，或启用 Git Symlinks 与目录联接 |
| `scripts/` 下脚本被调用时报错 `Permission denied` | 新建脚本未加执行位，或路径写法没以技能根目录为基准 | 执行 `chmod +x scripts/*.sh`，或写明 `bash scripts/xxx.sh` |
| 单技能触发后模型反而跑偏或遗漏后续步骤 | `SKILL.md` 正文塞入上千行参考资料稀释指令 | 正文只留骨架流转，长清单迁往 `references/` 并按需读取 |

### 官方规范与开源项目参考
<!--ref:card {"id":"official-links","kind":"note","priority":88,"width":"wide","source_ids":["skills-site","skills-spec","skills-repo","vercel-skills","anthropic-skills","agents-md-site"]} -->

- [Agent Skills 官方网站](https://agentskills.io/) 与 [规范说明书](https://agentskills.io/specification)：`SKILL.md` 元数据规范、目录协议与渐进式加载定义。
- [agentskills/agentskills](https://github.com/agentskills/agentskills)：规范文本与官方校验证明工具（含 `skills-ref` 校验器）。
- [vercel-labs/skills](https://github.com/vercel-labs/skills)：开放生态技能包管理器 `npx skills`，支持跨 18+ AI 工具安装分发。
- [anthropics/skills](https://github.com/anthropics/skills)：官方开源技能模板库与 `skill-creator` 设计方法论参考。
- **系列姊妹篇**：五层能力全景与选型见 `/r/agent-extensions/`；项目常驻规范与 `CLAUDE.md` 单源维护见 `AGENTS.md`（`/r/agents-md/`）；外部工具协议与连接器见 `/r/mcp/`；多技能/MCP 打包与跨工具插件机制见 `/r/agent-plugins/`。
