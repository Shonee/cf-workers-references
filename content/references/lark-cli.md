---
schema_version: 1
id: "lark-cli"
title: "Lark CLI"
summary: "飞书官方 CLI（@larksuite/cli）：安装初始化、OAuth 身份登录、文档与多维表格/消息域调用速查。"
category: "cli"
version: "lark-cli (@larksuite/cli)"
lang: "zh-CN"
tags: ["Lark", "飞书", "CLI", "OA", "MCP"]
aliases: ["lark-cli", "feishu", "feishu-cli", "@larksuite/cli", "飞书 cli"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "official", url: "https://www.feishu.cn/feishu-cli", label: "飞书 CLI 官网" }
  - { id: "repo", url: "https://github.com/larksuite/cli", label: "larksuite/cli GitHub 仓库" }
  - { id: "install-guide", url: "https://open.feishu.cn/document/no_class/mcp-archive/feishu-cli-installation-guide.md", label: "飞书开放平台安装指南" }
  - { id: "best-practice", url: "https://bytedance.larkoffice.com/wiki/ILuTww7Xcimb6GkhH0mcK2f4nS7", label: "飞书 CLI 最佳实践" }
  - { id: "blog", url: "https://wangruofeng007.com/blog/2026-03/lark-cli-open-source-tutorial/", label: "开源实操教程参考" }
  - { id: "codex-note", url: "https://blog.csdn.net/qq_43350218/article/details/159998449", label: "Codex CLI 对接飞书参考" }
---

# Lark CLI

## 安装与初始化

### 通过 npm 安装并验证版本
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["official","repo","install-guide"]} -->

```bash
# 使用 npx 安装官方最新包
npx @larksuite/cli@latest install

# 或全局安装后验证
npm install -g @larksuite/cli
lark-cli --version
```

如果本地使用 AI 编程代理协助配置，也可把[飞书开放平台安装指南](https://open.feishu.cn/document/no_class/mcp-archive/feishu-cli-installation-guide.md)交给代理按步骤执行。

### 初始化应用与 OAuth 登录
<!--ref:card {"id":"auth","kind":"steps","priority":90,"width":"wide","source_ids":["repo","best-practice"]} -->

```bash
# 1) 引导配置自建应用 App ID / App Secret（支持 --existing / --new）
lark-cli config init

# 2) 按推荐权限以用户身份完成 OAuth 登录（--domain 指定 lark/feishu）
lark-cli auth login --recommend --domain feishu

# 3) 无头/非交互场景查看登录状态
lark-cli auth status
```

- 无浏览器或容器环境执行登录时，可先加上 `--no-wait` 获取授权链接再完成确认。

## 常用业务域命令

### 常用命令域与核心参数速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["repo","official"]} -->

| 命令 / 子域 | 用途 | 常用示例 |
| --- | --- | --- |
| `lark-cli config init` | 初始化飞书/Lark 应用凭据与默认域 | `lark-cli config init` |
| `lark-cli auth login` | 申请权限并完成 OAuth 授权登录 | `lark-cli auth login --recommend` |
| `lark-cli auth status` | 检查当前认证身份、域名与令牌状态 | `lark-cli auth status` |
| `lark-cli docs` | 云文档搜索、读取、创建与导出 | `lark-cli docs --help` |
| `lark-cli im` | 群聊、消息发送与会话查询 | `lark-cli im --help` |
| `lark-cli calendar` | 日程列表与会议忙闲查询 | `lark-cli calendar --help` |
| `lark-cli bitable` | 多维表格数据表与记录读写 | `lark-cli bitable --help` |
| `--format` | 指定输出格式（如 JSON 供脚本解析） | `--format json` |

### 结合社区实操与 Agent 工作流
<!--ref:card {"id":"agent-workflow","kind":"note","priority":80,"width":"normal","source_ids":["best-practice","blog","codex-note"]} -->

- 飞书 CLI 将常用 OpenAPI 封装为可组合子命令，输出支持结构化文本或 JSON，便于 Codex CLI / Claude Code 直接调用。
- 深入用法可参考[飞书 CLI 官网](https://www.feishu.cn/feishu-cli)、[GitHub 仓库](https://github.com/larksuite/cli)与[能力最佳实践](https://bytedance.larkoffice.com/wiki/ILuTww7Xcimb6GkhH0mcK2f4nS7)。

## 排查

### 权限不足或国际版域名不匹配
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":85,"width":"normal","source_ids":["repo","install-guide"]} -->

- 飞书国内版与海外版 Lark 账号域分离，登录前需通过 `--domain feishu` 或 `--domain lark` 明确目标平台。
- 调用特定接口报 scope 缺失时，先在飞书开放平台应用权限页补充权限并发布版本，再重新执行 `lark-cli auth login` 刷新令牌。
