---
schema_version: 1
id: "agents-md"
title: "AGENTS.md"
summary: "AI 编程 Agent 开放项目指令标准：来源演进、级联加载逻辑、RFC 2119 强约束编写、国内外工具矩阵与 CLAUDE.md 单源维护方案。"
category: "ai"
version: "AGENTS.md 开放规范（AAIF）"
lang: "zh-CN"
tags: ["AI", "Agent", "AGENTS.md", "CLAUDE.md", "规范"]
aliases: ["AGENTS.md", "agents.md", "AGENTS.override.md", "CLAUDE.md", ".cursor/rules", "copilot-instructions", "rulesync", "ruler"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-21"
last_verified_at: null
sources:
  - { id: "agents-md-site", url: "https://agents.md/", label: "AGENTS.md 官方网站" }
  - { id: "agents-md-repo", url: "https://github.com/agentsmd/agents.md", label: "agentsmd/agents.md 开源仓库" }
  - { id: "claude-memory", url: "https://code.claude.com/docs/en/memory", label: "Claude Code 官方 Memory 与 CLAUDE.md 文档" }
  - { id: "agentic-guide", url: "https://yeasy.gitbook.io/agentic_ai_guide/di-wu-bu-fen-fu-lu/12_appendix/12.3_agents_md", label: "Agentic AI 权威指南：AGENTS.md" }
  - { id: "stormzhang-guide", url: "https://github.com/stormzhang/ai-coding-guide/blob/main/codex/11-agents-md.md", label: "ai-coding-guide：AGENTS.md 规范指南" }
  - { id: "juejin-practice", url: "https://juejin.cn/post/7639561816260886571", label: "掘金：AGENTS.md 提升代码规范率实战" }
  - { id: "ruler-repo", url: "https://github.com/intellectronica/ruler", label: "intellectronica/ruler 多端规则同步" }
  - { id: "rulesync-repo", url: "https://github.com/dyoshikawa/rulesync", label: "dyoshikawa/rulesync 统一规则生成" }
---

# AGENTS.md

## 来源、定位与级联加载逻辑

### 来源演进：从碎片规则到 Linux 基金会开放标准
<!--ref:card {"id":"origin-and-role","kind":"note","priority":98,"width":"normal","source_ids":["agents-md-site","agents-md-repo"]} -->

```mermaid
flowchart LR
  G["全局 AGENTS.md"] --> R["仓库根 AGENTS.md"]
  R --> S["子目录 AGENTS.md"]
  S --> O["AGENTS.override.md"]
  O --> C[注入 Agent 系统上下文]
```

- **来源与托管**：早期各 AI 编程工具各自发明私有配置文件（`.cursorrules`、`CLAUDE.md`、`.github/copilot-instructions.md`）。为消除重复维护，OpenAI 等厂商推动开放规范 **`AGENTS.md`**，并交由 **Linux 基金会旗下的 Agentic AI Foundation（AAIF）** 中立治理，已被数万个开源仓库采用。
- **核心定位**：如果说 `README.md` 是写给人类开发者的项目说明，`AGENTS.md` 就是**写给 AI Agent 的常驻运行手册（“项目宪法”）**——处于五层扩展体系的**治理约束层**（见 `/r/agent-extensions/`）。部分宿主（如 Antigravity）还支持 `always_on` 与 `model_decision` 条件触发规则；按需多步工作流拆给 Agent Skills（`/r/agent-skills/`），不可妥协的硬红线建议下沉为生命周期 Hook。

### 级联发现顺序、就近覆盖与上下文预算
<!--ref:card {"id":"loading-cascade","kind":"comparison","priority":96,"width":"wide","source_ids":["agents-md-repo","agentic-guide","stormzhang-guide"]} -->

主流兼容客户端（如 Codex CLI 等）会沿目录树收集指令，并遵循 **“路径越贴近当前任务目录，优先级越高”**：

| 发现层级 | 典型文件位置 | 加载与覆盖行为 |
| --- | --- | --- |
| 用户全局级 | `~/.codex/AGENTS.md` 或 `~/.agents/AGENTS.md` | 个人语言习惯、提交偏好等跨项目默认指令，最先进入拼接链 |
| 仓库根目录 | `<repo>/AGENTS.md` | 全仓技术栈、测试命令与共同红线，覆盖全局冲突项 |
| Monorepo 子目录 | `<repo>/packages/web/AGENTS.md` | 当修改或处于该子包时触发，对根目录规则做局部特化覆盖 |
| 同目录覆写文件 | `AGENTS.override.md`（部分运行时如 Codex 支持） | 同目录下若存在 `.override.md`，优先替代该层常规 `AGENTS.md` |

- **安全截断上限**：多数运行时会对拼接后的总字节设置上限（如 Codex 默认 **32 KiB**），超出后尾部内容将被截断。
- **最高优先级**：用户当前对话轮次的明确指示，以及代码层 Hook / Linter / CI 检查，优先级始终高于静态文本规则。

## 编写方法与强约束落地技巧

### 高质量 `AGENTS.md` 六要素与标准模板
<!--ref:card {"id":"authoring-structure","kind":"example","priority":98,"width":"wide","source_ids":["agents-md-site","stormzhang-guide","juejin-practice"]} -->

内容只写 **“Agent 从代码里猜不出来、且一旦猜错代价很高”** 的项目事实，全文控制在 **100–250 行**以内：

```markdown
# Project Instructions (AGENTS.md)

## Compliance
This file uses RFC 2119 keywords (`MUST`, `MUST NOT`, `SHOULD`).

## 1. Tech Stack & Executable Verification
- Runtime: Node.js 24 + TypeScript (pnpm)
- You MUST pass `pnpm lint && pnpm typecheck && pnpm test` before claiming done.

## 2. Directory & Architecture Boundaries
- `src/domain/`: Pure business logic; MUST NOT import HTTP or DB drivers.
- `src/adapters/`: External I/O wrappers only.

## 3. Hard Red Lines & On-Demand Docs
- MUST NOT commit `.env*`, API keys, or edit historical `migrations/*.sql`.
- Database schema changes: Read `.agents/docs/db-policy.md` before editing.
```

### 如何让 Agent 更清晰、明确、严格遵守规范
<!--ref:card {"id":"strict-compliance","kind":"note","priority":100,"width":"wide","source_ids":["stormzhang-guide","juejin-practice"]} -->

1. **采用 RFC 2119 强制关键词**：LLM 对 IETF 技术规范语料极度敏感，顶部声明后用 `MUST` / `MUST NOT` 代替“尽量不要”“请注意”等模糊措辞。
2. **给规范绑定可执行验证命令（Verify Gate）**：不要只写“保证代码类型安全”，要写死具体命令（如 `pnpm typecheck`）并要求完成后回显最新运行结果。
3. **用正反例（Good vs Bad）替代抽象口号**：给出 3 行“错误写法 vs 推荐写法”片段，遵守率远高于整段说教。
4. **红线置顶 + 按需外链防 Lost-in-the-Middle**：核心禁忌放在前 50 行，长篇规范拆到 `.agents/docs/` 或 `docs/`，只保留条件式触发索引（如“涉及支付回调时才读取 XX”）。
5. **硬约束下沉为工具门禁**：真正不可妥协的红线不要只靠提示词赌概率，应配 ESLint、Pre-commit 或 **Agent Hooks**（如 `PreToolUse` 拦截高危文件编辑、`Stop` Hook 强制跑完测试才允许结束回合）。

## 国内外主流 AI 工具使用与支持矩阵

### 海外主流 AI 编程工具支持情况
<!--ref:card {"id":"global-tools-matrix","kind":"comparison","priority":96,"width":"wide","source_ids":["agents-md-site","claude-memory"]} -->

| 工具 | `AGENTS.md` 原生支持 | 自有主指令文件 | 关键使用注意事项 |
| --- | --- | --- | --- |
| **OpenAI Codex CLI / App** | 原生主力标准 | `~/.codex/AGENTS.md` | 完整支持全局 + 仓库级 + 子目录级联与 `AGENTS.override.md` |
| **Cursor** | 原生读取根目录 | `.cursor/rules/*.mdc` | 主规则放 `AGENTS.md`，`.mdc` 仅保留按 `globs` 触发的局部规则 |
| **GitHub Copilot / VS Code** | 编码 Agent 原生支持 | `.github/copilot-instructions.md` | 新版 Copilot Coding Agent 读 `AGENTS.md`；旧 IDE Chat 可软链/同步后者 |
| **Gemini CLI / Antigravity** | 支持项目根目录读取 | `GEMINI.md` / `.gemini/GEMINI.md` | 可直接维护 `AGENTS.md`；若用 `GEMINI.md` 可 `@AGENTS.md` 引入 |
| **Windsurf / Zed / OpenCode / Amp** | 原生自动识别 | 各自面板规则或兼容目录 | 均已将根目录 `AGENTS.md` 列入推荐默认规范入口 |

### 国内主流 AI 编程工具支持与接入方式
<!--ref:card {"id":"domestic-tools-matrix","kind":"comparison","priority":95,"width":"wide","source_ids":["agentic-guide","juejin-practice"]} -->

| 工具 | 对 `AGENTS.md` 支持现状 | 工具自有规则入口 | 实操接入建议 |
| --- | --- | --- | --- |
| **Trae（字节跳动）** | 原生支持导入 | `.trae/rules/*.md` | 在 **Settings → Rules & Memories** 勾选导入 `AGENTS.md` / `CLAUDE.md`，`.trae/rules` 补纯 IDE 习惯 |
| **Qoder / 通义灵码（阿里云）** | 支持项目规则读取 | `.qoder/rules/` 或自定义规则 | 根目录放 `AGENTS.md` 为基线，团队专属流程封装进 Agent Skills `/r/agent-skills/` |
| **CodeBuddy / WorkBuddy（腾讯）** | 兼容项目级上下文规范 | `.codebuddy/` 规则与技能 | 根指令保持 `AGENTS.md` 为真源，按工具需要做桥接或目录软链 |
| **文心快码 Comate 等插件** | 视具体版本支持项目规则 | `.comate/` / 插件规则设置 | 老版本仅认自定义规则路径时，可用 `rulesync` 一键生成映射副本 |

## CLAUDE.md 特殊性与单源维护方案

### 为什么 Claude Code 的 `CLAUDE.md` 比较特殊？
<!--ref:card {"id":"claude-md-special","kind":"note","priority":100,"width":"wide","source_ids":["claude-memory","stormzhang-guide"]} -->

相比直接读取 `AGENTS.md` 的工具，Anthropic 的 **Claude Code** 围绕 **`CLAUDE.md`** 构建了独立记忆体系：

- **默认入口仍是 `CLAUDE.md`**：启动按 `~/.claude/CLAUDE.md` → 根目录 `./CLAUDE.md`（或 `.claude/CLAUDE.md`）→ 个人本地忽略提交的 `CLAUDE.local.md` → `.claude/rules/*.md`（支持 YAML `paths` 目录过滤）加载；原生并不把 `AGENTS.md` 作为首选主入口。
- **独有 `@path` 原生递归导入**：`CLAUDE.md` 正文支持写 `@relative/path.md`（最多 5 层导入），加载时自动内联展开目标文件内容，且无需在 Git 中维护脆弱软链接。
- **与 `/init`、`/memory`、Auto Memory 联动**：`/memory` 可查看当前实际加载了哪些指令文件，避免“改了文件却不知道到底读了没有”。

### 只维护一份 `AGENTS.md` 的三种跨工具单源方案
<!--ref:card {"id":"single-source-maintenance","kind":"command","priority":98,"width":"wide","source_ids":["claude-memory","ruler-repo","rulesync-repo"]} -->

推荐永远把 **`AGENTS.md` 当作唯一事实源（SSOT）**，其余工具文件只做“薄桥接”：

```sh
# 方案 1（最推荐）：CLAUDE.md 首行用 @import 引入，零重复且可追加 Claude 专属配置
printf '@AGENTS.md\n' > CLAUDE.md
# 若仓库用 Gemini CLI，同样可在 GEMINI.md 首行写入 @AGENTS.md

# 方案 2（极简符号链接，适合确定同库工具不会双扫时）
ln -sf AGENTS.md CLAUDE.md

# 方案 3（多工具/多仓库工程化同步）：使用 intellectronica/ruler 或 dyoshikawa/rulesync
npx @intellectronica/ruler apply
npx rulesync generate --targets claudecode,codexcli,cursor,copilot
```

- **为什么方案 1（`@AGENTS.md`）优于软链？**：某些多客户端或 IDE 索引器会同时扫描根目录下所有规则文件；若 `CLAUDE.md` 是指向 `AGENTS.md` 的软链，可能触发两份路径重复读取、白白消耗双倍指令 Token。

## 排错、演进技巧与权威参考

### 社区高效实践技巧与常见失效排查
<!--ref:card {"id":"tips-and-troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["agentic-guide","stormzhang-guide","juejin-practice"]} -->

- **“纠偏即回写”飞轮**：别指望第一天写完美；每当 Agent 犯一次项目特有错误，先纠正代码，再让 Agent 把一条 1–2 行的 `MUST / MUST NOT` 规约补写进 `AGENTS.md`。
- **AI 起稿 + 人工删减**：用 `/init` 自动探测命令与目录生成初稿后，删掉模型都能猜出来的泛泛常识，只保留硬性差异。

| 异常现象 | 排查方向与根本原因 | 解决措施 |
| --- | --- | --- |
| 后半段规则经常失效 | 文件过长触发 32 KiB 截断或中间段注意力下降 | 精简至 200 行内；关键红线提前，长参考移出按需读取 |
| Claude Code 完全没按 `AGENTS.md` 约束执行 | 缺少 `CLAUDE.md` 桥接入口 | 新增 `CLAUDE.md` 并在首行写 `@AGENTS.md`，用 `/memory` 核验 |
| 规则内容与当前代码冲突导致模型乱改 | 目录重构或脚本改名后忘记更新指令文件 | 把“变更构建命令/核心目录须同步改 `AGENTS.md`”写入 PR 检查清单 |
| 软链 `CLAUDE.md` 后发现上下文占用暴涨 | IDE 与 CLI 工具同时读取了两份路径 | 取消软链改用 `@AGENTS.md`，或将非必需工具加入 ignore 规则 |

### 官方规范、同步工具与实战指南
<!--ref:card {"id":"official-links","kind":"note","priority":88,"width":"wide","source_ids":["agents-md-site","agents-md-repo","claude-memory","ruler-repo","rulesync-repo","agentic-guide","stormzhang-guide","juejin-practice"]} -->

- [AGENTS.md 官方网站](https://agents.md/) 与 [agentsmd/agents.md 仓库](https://github.com/agentsmd/agents.md)：开放标准规范、AAIF 治理背景与官方示例。
- [Claude Code 官方 Memory 与 `CLAUDE.md` 指南](https://code.claude.com/docs/en/memory)：`CLAUDE.md`、`CLAUDE.local.md`、`.claude/rules/` 与 `@import` 权威说明。
- [intellectronica/ruler](https://github.com/intellectronica/ruler) 与 [dyoshikawa/rulesync](https://github.com/dyoshikawa/rulesync)：开源多工具规则单源同步与代码生成器。
- [Agentic AI 指南 12.3 AGENTS.md](https://yeasy.gitbook.io/agentic_ai_guide/di-wu-bu-fen-fu-lu/12_appendix/12.3_agents_md)、[ai-coding-guide AGENTS.md](https://github.com/stormzhang/ai-coding-guide/blob/main/codex/11-agents-md.md) 与 [掘金 AGENTS.md 实战](https://juejin.cn/post/7639561816260886571)：中文实战经验与规范率提升案例。
- **系列姊妹篇**：五层能力全景与选型见 `/r/agent-extensions/`；按需加载的工作流见 Agent Skills（`/r/agent-skills/`）；外部工具协议与连接器见 MCP 与 Connector（`/r/mcp/`）；多资产打包分发见 Agent Plugins（`/r/agent-plugins/`）。
