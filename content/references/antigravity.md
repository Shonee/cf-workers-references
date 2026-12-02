---
schema_version: 1
id: "antigravity"
title: "Google Antigravity"
summary: "Antigravity CLI (agy)、App 2.0、斜杠命令、Skills/Rules/MCP 定制体系与终端沙盒策略。"
category: "ai"
version: "Antigravity 2.0 / agy"
lang: "zh-CN"
tags: ["AI", "Agent", "CLI", "MCP", "Skills"]
aliases: ["agy", "antigravity", "Antigravity 2.0", "GEMINI.md", "AGENTS.md"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-02"
last_verified_at: "2026-12-02"
sources:
  - { id: "docs", url: "https://antigravity.google/llms.txt", label: "Antigravity 官方文档索引" }
  - { id: "cli", url: "https://antigravity.google/docs/cli/reference.md", label: "Antigravity CLI 参考" }
  - { id: "skills", url: "https://antigravity.google/docs/skills.md", label: "Skills 指南" }
  - { id: "sandbox", url: "https://antigravity.google/docs/sandbox.md", label: "终端沙盒策略" }
---

# Google Antigravity

## 产品形态与 CLI 入门

### 认识四种使用形态
<!--ref:card {"id":"surfaces","kind":"note","priority":95,"width":"normal","source_ids":["docs"]} -->

| 形态 | 定位 | 适用场景 |
| --- | --- | --- |
| `agy` CLI | 轻量终端交互式界面 | SSH、终端工作流、快速提问 |
| Antigravity 2.0 | 独立桌面端并行工作台 | 多会话、定时任务、辅助面板观测 |
| Antigravity IDE | AI 原生编辑器 | 边写边聊、行内代码提示 |
| Python SDK | 编程编排与自定义工具 | 自动化流水线与外部服务集成 |

### 启动、帮助与退出 CLI
<!--ref:card {"id":"cli-basics","kind":"command","priority":92,"width":"normal","source_ids":["cli"]} -->

在项目根目录启动 `agy`，首次运行按终端提示完成账号认证。

```sh
agy
agy --help
```

- 在 TUI 内输入 `/help` 查看全部斜杠命令。
- 退出会话：按两次 `Ctrl+D`，或输入 `/exit`、`/quit`。
- CLI 配置文件路径：`~/.gemini/antigravity-cli/settings.json`。

### 对话画布中的快捷符号
<!--ref:card {"id":"chat-shortcuts","kind":"comparison","priority":88,"width":"normal","source_ids":["docs"]} -->

| 符号 | 作用 | 示例 |
| --- | --- | --- |
| `/` | 触发内置工作流或子 Agent | `/plan`、`/compact`、`/schedule`、`/teamwork` |
| `@` | 精确引用上下文资源 | 文件/目录、历史会话、终端、规则、MCP 工具 |
| 拖拽/粘贴 | 附带截图或媒体上下文 | 上传 UI 报错截图定位布局问题 |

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

## 安全策略与排错

### 工具执行与终端沙盒策略
<!--ref:card {"id":"sandbox-policy","kind":"comparison","priority":95,"width":"normal","source_ids":["sandbox"]} -->

| 策略项 | 选项 | 说明 |
| --- | --- | --- |
| 命令执行策略 | `always-proceed` / `proceed-in-sandbox` / `request-review` / `strict` | 控制命令何时需要人工审批 |
| 终端沙盒 | 开启 / 关闭 | 开启后限制无授权外网访问与工作区外写入 |
| 非工作区访问 | `allow` / `ask` / `deny` | 控制读写当前仓库之外的文件 |
| 网络访问策略 | `allow` / `ask` / `deny` | 控制命令是否允许直连公网 |

### 常见问题排查
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["sandbox","cli"]} -->

| 现象 | 处理方法 |
| --- | --- |
| 新建 Skill 未被识别 | 检查文件名为大写 `SKILL.md` 且包含有效 YAML frontmatter `name` 与 `description` |
| 命令在沙盒中报 `EPERM` 或无网 | 属于沙盒隔离保护；仅对明确需要网络/越界的单条命令请求权限放行 |
| 官方文档抓取技巧 | 官方站所有文档 URL 末尾加 `.md` 即可获取纯文本，目录索引见 `llms.txt` |
