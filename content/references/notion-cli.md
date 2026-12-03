---
schema_version: 1
id: "notion-cli"
title: "Notion CLI"
summary: "Notion 命令行工作流现状与接入手册：Integration Token 配置、页面授权、常用社区 CLI 选型与 REST API 校验。"
category: "cli"
version: "Notion API + 社区 CLI"
lang: "zh-CN"
tags: ["Notion", "CLI", "API", "自动化", "知识库"]
aliases: ["notion", "notion cli", "notion-cli", "NOTION_TOKEN", "NOTION_API_KEY"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "notion-api", url: "https://developers.notion.com/", label: "Notion 官方 API 文档" }
  - { id: "notion-cli-4ier", url: "https://github.com/4ier/notion-cli", label: "4ier/notion-cli 开源项目" }
  - { id: "notion-cli-astra", url: "https://github.com/AstraBert/notion-cli", label: "AstraBert/notion-cli 项目" }
---

# Notion CLI

## 生态现状与授权准备

### 官方 REST API 与社区 CLI 关系
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["notion-api","notion-cli-4ier","notion-cli-astra"]} -->

- Notion 官方核心面向开发者提供 HTTPS REST API 与官方 MCP / SDK，终端场景通常由社区 CLI（如 `4ier/notion-cli` 或基于官方 API 封装的工具）或直接配合 `curl` / `jq` 驱动。
- 无论选用哪种 CLI，底层都依赖 **Internal Integration Secret**，且必须显式把目标页面或数据库连接到该 Integration。

### 申请 Integration Token 并授权页面
<!--ref:card {"id":"auth-setup","kind":"steps","priority":90,"width":"wide","source_ids":["notion-api"]} -->

1. 前往 [Notion Developers](https://developers.notion.com/) 创建新的 Integration，复制生成的密钥（形如 `ntn_...` 或 `secret_...`）。
2. 打开需要读写的 Notion 页面或 Database，点击右上角 `... → Connections`，将刚创建的 Integration 添加进去（仅授权后 API 才可读写）。
3. 在当前终端会话写入环境变量（注意不要把密钥提交到 Git 仓库）：

```bash
# 不同社区 CLI 常见环境变量名（按所用工具选择其一）
export NOTION_API_KEY="ntn_your_token_here"
export NOTION_TOKEN="$NOTION_API_KEY"
```

## 常用社区 CLI 与 API 速查

### 用 curl 快速验证 Notion API 连通性
<!--ref:card {"id":"curl-verify","kind":"example","priority":85,"width":"wide","source_ids":["notion-api"]} -->

```bash
# 检索已授权给当前 Integration 的页面与数据库
curl -sS https://api.notion.com/v1/search \
  -H "Authorization: Bearer $NOTION_API_KEY" \
  -H "Notion-Version: 2022-06-28" \
  -H "Content-Type: application/json" \
  -d '{"page_size": 5}' | jq '.results[] | {id, object}'
```

### 社区 Notion CLI 高频动作速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["notion-cli-4ier","notion-cli-astra","notion-api"]} -->

| 接入方式 / 能力 | 说明 | 参考入口 / 示例 |
| --- | --- | --- |
| Node/TS 社区 CLI（4ier） | 支持对页面/数据库/Block 进行增删改查并输出 JSON | `npm install -g notion-cli`（见 GitHub 文档） |
| 轻量检索 CLI（AstraBert） | 交互式配置 Token 后快速检索与读取页面 | `AstraBert/notion-cli` |
| 查询数据库记录 | 按过滤条件拉取 Database 行数据 | `POST /v1/databases/{id}/query` |
| 读取页面正文 Block | 分页获取页面下所有子块内容 | `GET /v1/blocks/{id}/children` |
| 追加页面内容块 | 向既有页面末尾追加段落/待办/代码块 | `PATCH /v1/blocks/{id}/children` |

## 排查

### 返回 object_not_found 或 401 unauthorized
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["notion-api"]} -->

- `404 / object_not_found` 最常见原因不是 ID 填错，而是目标页面及其父级页面尚未在右上角 **Connections** 中授权给当前 Integration。
- 调用 `/v1/*` 接口时必须在请求头同时携带 `Authorization: Bearer ...` 与 `Notion-Version` 日期版本号。
