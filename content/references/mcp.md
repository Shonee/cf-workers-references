---
schema_version: 1
id: "mcp"
title: "MCP 与 Connector"
category: "ai"
version: "MCP 2025/2026 (Streamable HTTP)"
lang: "zh-CN"
aliases: ["MCP", "mcp", "Model Context Protocol", "Connector", "Claude Connectors", "ChatGPT Apps", "Streamable HTTP", "mcp.json"]
tags: ["ai", "mcp", "connector", "oauth", "protocol", "tools", "claude", "cursor", "codex"]
summary: "Model Context Protocol（MCP）与平台托管 Connector 原理速查：stdio/Streamable HTTP 传输、三大原语、OAuth 2.1 连接器差异、主流客户端配置、CLI 对比与排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-21"
last_verified_at: null
sources:
  - { id: "mcp-site", url: "https://modelcontextprotocol.io/", label: "MCP 官方网站" }
  - { id: "mcp-spec", url: "https://modelcontextprotocol.io/specification/latest", label: "MCP 最新规范" }
  - { id: "mcp-arch", url: "https://modelcontextprotocol.io/docs/learn/architecture", label: "MCP 架构文档" }
  - { id: "mcp-servers", url: "https://github.com/modelcontextprotocol/servers", label: "modelcontextprotocol/servers 参考实现" }
  - { id: "mcp-inspector", url: "https://github.com/modelcontextprotocol/inspector", label: "MCP Inspector 调试工具" }
  - { id: "claude-mcp", url: "https://code.claude.com/docs/en/mcp", label: "Claude Code MCP 文档" }
  - { id: "claude-connector", url: "https://docs.anthropic.com/en/docs/agents-and-tools/mcp-connector", label: "Anthropic MCP Connector 文档" }
  - { id: "cursor-mcp", url: "https://cursor.com/docs/context/mcp", label: "Cursor MCP 文档" }
  - { id: "vscode-mcp", url: "https://code.visualstudio.com/docs/copilot/chat/mcp-servers", label: "VS Code MCP Servers 文档" }
---

# MCP 与 Connector

## MCP 协议架构与三大原语

### Host / Client / Server 与传输协议演进
<!--ref:card {"id":"architecture-and-transports","kind":"note","priority":100,"width":"wide","source_ids":["mcp-site","mcp-spec","mcp-arch"]} -->

```mermaid
flowchart LR
  H["Host 客户端"] --> C["MCP Client"]
  C -->|"stdio 本地"| S1["本地 MCP Server"]
  C -->|"Streamable HTTP"| S2["远程 MCP / Connector"]
```

**MCP（Model Context Protocol）** 被比作 AI 时代的“USB-C 接口”，由 Anthropic 发起并已成为跨客户端开放标准。所有通信均基于 **JSON-RPC 2.0**：Host（如 Claude Desktop / Cursor / VS Code / Codex）内置 MCP Client，按统一协议对接本地或远程 MCP Server。

| 传输方式 | 通信机制 | 典型场景 | 现状说明 |
| :--- | :--- | :--- | :--- |
| **`stdio`** | 客户端启动本地子进程，经 `stdin`/`stdout` 按行传递 JSON-RPC | 本地文件系统、SQLite、内网 CLI 封装 | **推荐用于本地**（零端口暴露，注意勿向 `stdout` 打日志） |
| **`Streamable HTTP`** | 单一 HTTP 端点支持 POST 请求与可选 SSE 流式响应 | 远程 SaaS、团队共享服务、企业托管连接器 | **推荐用于远程**（支持标准 HTTP 鉴权与 `MCP-Protocol-Version`） |
| **旧版 HTTP+SSE** | 分离的 `/sse` 与 POST 端点 | 早期历史服务 | **已逐步废弃**，新项目统一迁至 `Streamable HTTP` |

### 三大核心原语（Tools / Resources / Prompts）与进阶能力
<!--ref:card {"id":"core-primitives","kind":"parameters","priority":95,"width":"wide","source_ids":["mcp-spec","mcp-arch"]} -->

| 原语类型 | 控制方 | 职责定位 | 典型示例 |
| :--- | :--- | :--- | :--- |
| **`Tools`（工具）** | **模型控制**（经客户端授权） | 可执行的函数动作与外部 API 调用（带 JSON Schema） | `search_issues`、`run_sql_query`、`create_pr` |
| **`Resources`（资源）** | **应用控制**（按需挂载上下文） | 只读结构化数据或文件 URI，不产生副作用 | `postgres://schema/orders`、`file:///logs/app.log` |
| **`Prompts`（提示模板）** | **用户控制**（斜杠/菜单触发） | 服务端预置的可复用提示词与工作流参数模板 | `/review-diff`、`/summarize-incident` |

- **进阶扩展能力**：部分现代客户端还支持 **Sampling**（允许 Server 反向请求 Host 的模型补全）、**Elicitation**（执行中向用户发起结构化补充提问）以及 **MCP Apps**（在对话中渲染交互式 HTML/UI 面板）。

## Connector（托管连接器）与原生 MCP 的关系

### Connector（Apps）本质上是“产品化的远程 MCP”
<!--ref:card {"id":"connector-vs-raw-mcp","kind":"comparison","priority":90,"width":"wide","source_ids":["claude-connector","mcp-site"]} -->

用户常混淆 **MCP** 与 **Connector**（在 Claude 中称 **Connectors**，在 ChatGPT 中曾称 Connectors 后整合为 **Connected Apps**）：**MCP 是底层通信协议，Connector 是建立在远程 MCP 之上的托管产品化接入层**。

| 对比维度 | **原生 MCP（自建 / 本地）** | **Connector（平台托管连接器 / Apps）** |
| :--- | :--- | :--- |
| **抽象层级** | 开放通信协议与 Server 实现 | 面向最终用户/管理员的一键账号接入产品 |
| **典型传输** | 本地 `stdio` 或自托管 `Streamable HTTP` | 远程 HTTPS MCP 端点（企业内网可走 MCP Tunnel） |
| **鉴权方式** | 常见环境变量 API Key、本地 Token 或自配 OAuth | 内置 **OAuth 2.1** 一键授权与 Token 刷新/吊销 |
| **组织治理** | 开发者自行维护本地配置文件 | 管理员可统一审批、按角色分配权限（RBAC）与读写开关 |
| **适用场景** | 开发者本地工具链、私有协议与定制内网服务 | 团队成员连接 Slack、GitHub、Google Drive、Jira、Gmail |

### 远程 MCP 的 OAuth 鉴权方式与 API 直连
<!--ref:card {"id":"connector-oauth-and-api","kind":"example","priority":88,"width":"wide","source_ids":["claude-connector","mcp-spec"]} -->

在接入需要登录鉴权的远程 MCP / 自定义 Connector 时，主流平台（以 Claude Custom Connectors 为例）重点支持以下模式：

| 鉴权模式 | 核心机制 | 推荐与注意事项 |
| :--- | :--- | :--- |
| **`oauth_cimd`** | Client ID Metadata Documents（授权服务器读取客户端元数据文档） | **新建连接器首选**，无需预注册静态 Client ID |
| **`oauth_dcr`** | Dynamic Client Registration（动态客户端注册） | 兼容既有 MCP 授权服务器实现 |
| **自定义 OAuth Client** | 填入自有 `client_id` / `client_secret` | 需在授权服务白名单注册平台回调（如 `https://claude.ai/api/mcp/auth_callback`） |
| **静态 Header / Token** | 在请求头传 `Authorization: Bearer ...` | 适合服务间 API 直连，避免在个人分享配置中写死明文密钥 |

- **关键边界提示**：① 部分平台**官方托管连接器**（如绑定在 `claude.ai` 云端域名下的 Gmail/M365 服务）仅走云端 Web OAuth，不能在纯本地 CLI OAuth 循环中复用；② 通过服务端 API（如 Anthropic Messages API 的 `mcp_servers` 参数）调用时，可直接声明远程 MCP URL 与 `authorization_token`，无需在本地再搭一套 MCP Client。

## 主流 AI 客户端配置与常用命令

### 跨客户端 MCP 配置文件路径与键名差异
<!--ref:card {"id":"multi-client-config-matrix","kind":"comparison","priority":86,"width":"wide","source_ids":["claude-mcp","cursor-mcp","vscode-mcp"]} -->

| 客户端 | 项目级配置路径 | 用户全局配置路径 | 顶层 JSON/TOML 键名与注意项 |
| :--- | :--- | :--- | :--- |
| **Claude Code** | `.mcp.json` | `~/.claude.json` | `mcpServers`；支持 CLI 管理与 `${ENV_VAR}` 展开 |
| **Claude Desktop** | 无项目级 | `~/Library/Application Support/Claude/claude_desktop_config.json`（macOS） | `mcpServers`；修改后需重启桌面客户端 |
| **Cursor** | `.cursor/mcp.json` | `~/.cursor/mcp.json` | `mcpServers`；同时支持 GUI 开关启停单个工具 |
| **VS Code / Copilot** | `.vscode/mcp.json` | 用户 `settings.json` / MCP 设置 | **注意键名是 `"servers"`**（并非 `"mcpServers"`） |
| **OpenAI Codex CLI** | `.codex/config.toml` | `~/.codex/config.toml` | TOML `[mcp_servers.<name>]` 表结构 |
| **Gemini CLI / Antigravity** | `.gemini/settings.json` / `.agents/` | `~/.gemini/settings.json` / `mcp_config.json` | 随宿主或插件打包的 `mcp_config.json` 生效 |

### 标准 `mcp.json` 配置示例与调试 CLI 命令
<!--ref:card {"id":"config-and-cli-examples","kind":"command","priority":84,"width":"wide","source_ids":["claude-mcp","mcp-inspector","mcp-servers"]} -->

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./src"]
    },
    "remote-docs": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "headers": {
        "Authorization": "Bearer ${DOCS_MCP_TOKEN}"
      }
    }
  }
}
```

```bash
# Claude Code：添加本地 stdio / 远程 HTTP MCP 并检查状态
claude mcp add --scope project fs -- npx -y @modelcontextprotocol/server-filesystem ./src
claude mcp add --transport http remote-docs https://mcp.example.com/mcp
claude mcp list

# OpenAI Codex CLI：快速注册与查看
codex mcp add remote-docs --url https://mcp.example.com/mcp
codex mcp list

# 官方可视化调试器：独立测试 Tools / Resources / Schema，不污染主会话
npx @modelcontextprotocol/inspector npx -y @modelcontextprotocol/server-filesystem ./src
```

## 上下文治理、安全边界与最小实践

### Tool Schema 上下文膨胀与安全防护三条红线
<!--ref:card {"id":"context-and-security","kind":"note","priority":80,"width":"wide","source_ids":["mcp-spec","claude-mcp"]} -->

1. **严控挂载数量，警惕 Tool Schema 吞噬上下文**：每个启用 MCP Server 的所有 Tool 名称、描述与 JSON Schema 默认都会注入模型上下文。同时挂载十几个服务、暴露上百个 Tool 会大幅消耗 Token 并降低工具选择准确率——应尽量按项目启用（`.mcp.json`）并及时关闭不用的 Server。
2. **防范 Tool Poisoning 与 Prompt Injection**：第三方 MCP 返回的数据和工具 `description` 本身可能夹带恶意指令，诱导模型读取密钥或外发数据。**只安装来源可信的 MCP Server**，并审查工具清单变动。
3. **最小权限与写操作确认**：数据库优先给只读账号；涉外发邮件、删除文件、生产变更的写工具务必在客户端设为 **需要人工确认**；提交进 Git 的 `.mcp.json` **严禁硬编码 Token**，统一改用 `${ENV_VAR}` 或 OAuth。

### 实战选型：什么时候用 MCP，什么时候用 CLI + Skill？
<!--ref:card {"id":"when-mcp-vs-cli","kind":"comparison","priority":78,"width":"wide","source_ids":["mcp-site","claude-mcp"]} -->

| 对比维度 | **MCP Server / Connector** | **本地 CLI + Skill（`SKILL.md`）** |
| :--- | :--- | :--- |
| **Token 开销** | 全量 Tool Schema 往往常驻上下文（较高） | Skill 平时仅百 Token，按需触发运行 CLI（极低） |
| **权限与跨端** | 原生 OAuth 2.1、跨桌面/Web/无终端环境可用 | 依赖本机已安装 CLI、Shell 与登录态 |
| **可组合性** | 单次 JSON-RPC 调用适合结构化查询/卡片 | 可用管道 `\|`、`jq`、脚本做批量过滤再回给模型 |
| **最佳适用场景** | 企业 SaaS（Slack/Notion/Jira）、远程多租户、受控数据库网关、Web 客户端 | 本地高频命令（`git`、`gh`、`docker`、`kubectl`、`curl`）与自动化脚本 |

## 调试排错与官方文档

### 常见问题排查速查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["mcp-inspector","claude-mcp","vscode-mcp"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| `stdio` 服务连接立刻断开或报 JSON 解析错误 | Server 代码里用了 `console.log()` / `print()` 污染了 `stdout` | 所有调试日志必须输出到 **`stderr`**（如 `console.error()`） |
| 把 Cursor/Claude 的 `mcp.json` 拷进 VS Code 不生效 | 顶层键名不兼容（VS Code 要求 `"servers"`） | 在 `.vscode/mcp.json` 将 `"mcpServers"` 改为 `"servers"` |
| `npx` 启动本地 MCP 超时 | 首次冷启动拉包过慢，或未加 `-y` 卡在确认交互 | 添加 `-y` 参数；或预安装全局包、改用绝对路径启动 |
| 远程 MCP 授权失败或 400/401 | 回调 URL 未入白名单、用了旧 SSE 端点，或缺少 `MCP-Protocol-Version` 头 | 用 `MCP Inspector` 单独抓包验证端点类型（`Streamable HTTP`）与 OAuth 回调地址 |
| 模型频繁调错工具或回复变慢变贵 | 启用的 MCP 工具过多导致 Schema 膨胀 | 按项目拆分 `.mcp.json`，关闭冗余 Server，优先保留高频只读/核心工具 |

### 官方规范与站内关联文档
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["mcp-site","mcp-spec","mcp-arch","mcp-servers","mcp-inspector","claude-mcp","claude-connector","cursor-mcp","vscode-mcp"]} -->

- [MCP 官方网站](https://modelcontextprotocol.io/) · [最新协议规范](https://modelcontextprotocol.io/specification/latest) · [架构指南](https://modelcontextprotocol.io/docs/learn/architecture)：传输层、三大原语与安全规范。
- [modelcontextprotocol/servers](https://github.com/modelcontextprotocol/servers) · [MCP Inspector](https://github.com/modelcontextprotocol/inspector)：官方参考实现与调试工具。
- [Claude Code MCP 文档](https://code.claude.com/docs/en/mcp) · [Anthropic MCP Connector](https://docs.anthropic.com/en/docs/agents-and-tools/mcp-connector) · [Cursor MCP](https://cursor.com/docs/context/mcp) · [VS Code MCP](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)。
- **系列姊妹篇**：`/r/agent-extensions/`（五层总览）、`/r/agents-md/`（Rule 规范）、`/r/agent-skills/`（按需 Skill）、`/r/agent-plugins/`（Plugin 打包与多端加载）。
