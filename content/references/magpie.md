---
schema_version: 1
id: "magpie"
title: "magpie"
summary: "本地 AI 模型网关与订阅池化路由器：多订阅/API 汇成一池跨 Agent 复用、5 种路由策略、意图路由、隐私脱敏与中间件。"
category: "ai"
version: "magpie v0.1.x"
lang: "zh-CN"
tags: ["magpie", "AI 网关", "订阅池", "Claude Code", "Codex", "隐私脱敏"]
aliases: ["magpie", "usemagpie", "模型网关", "订阅池", "意图路由", "隐私脱敏", "智能路由"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-14"
last_verified_at: null
sources:
  - { id: "website", url: "https://usemagpie.ai/zh/", label: "magpie 中文官网" }
  - { id: "repo", url: "https://github.com/yetone/magpie", label: "yetone/magpie 仓库" }
  - { id: "docs", url: "https://usemagpie.ai/docs/zh/start", label: "magpie 快速上手" }
  - { id: "reference", url: "https://github.com/yetone/magpie/blob/main/docs/reference.md", label: "magpie 完整参考手册" }
  - { id: "plugins", url: "https://github.com/magpie-community/plugins", label: "magpie 社区插件库" }
  - { id: "intent", url: "https://usemagpie.ai/docs/zh/intent", label: "意图路由文档" }
  - { id: "docker", url: "https://usemagpie.ai/docs/zh/docker", label: "Docker 部署文档" }
---

# magpie

## 定位、订阅池与多端安装

### 一池汇所有套餐，任意 Agent 通用
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["website","repo"]} -->

```mermaid
flowchart LR
  Agents["任意 AI Agent"] --> Gw["magpie 本地网关"]
  Gw --> Policy["路由组 / 隐私脱敏"]
  Policy --> Pool["多订阅与 API 池"]
```

- **核心思路**：把已付费的 Claude、ChatGPT、Copilot、Gemini、Grok 订阅与 Coding Plan（GLM、Kimi、方舟、百炼、阶跃等）、API Key 及本地 Ollama 汇入一个网关，**Claude Code 可用 ChatGPT Pro，Codex 可用 Claude Max，一家限流/耗尽由下一家无缝接管**。
- **形态齐备**：支持 macOS / Windows / Linux 菜单栏与桌面窗口、Web UI、完整 **TUI**、纯 **CLI**，以及 Docker / Termux。
- **官方入口**：[usemagpie.ai](https://usemagpie.ai/zh/) · [yetone/magpie](https://github.com/yetone/magpie)

### 安装、多方式构建与干净卸载
<!--ref:card {"id":"install-platforms","kind":"steps","priority":92,"width":"normal","source_ids":["website","docs","docker"]} -->

```bash
# 1) 官方一键脚本（自动识别桌面版或 CLI；支持 --gui / --tui / --proxy / --mirror）
curl -fsSL https://usemagpie.ai/install.sh | sh

# 2) macOS Homebrew / Nix / Go 安装
brew install --cask magpie
nix profile install github:yetone/magpie-releases
go install github.com/yetone/magpie@latest

# 3) 安全卸载：先还原所有 Agent 原配置再清理（加 --purge 连 ~/.config/magpie 一并清除）
curl -fsSL https://usemagpie.ai/install.sh | sh -s -- --uninstall
```

- macOS 安装包已签名并公证，所有发布物附带 `gh attestation verify` 构建证明。

### Provider 预设与订阅账号复用
<!--ref:card {"id":"providers-and-subs","kind":"comparison","priority":90,"width":"wide","source_ids":["docs","repo"]} -->

| 来源类别 | 接入与运作机制 | 关键特性 |
| --- | --- | --- |
| **API 预设与一键导入** | 支持 40+ 厂商、Relay、OpenRouter 及任意 OpenAI/Anthropic 兼容地址；模型清单同步 `models.dev` | 可直接从 **CC Switch**、Claude Code、Codex、Alma 导入，或用官网 `Add to magpie` 链接添加；每个账号可独立配代理 |
| **登录订阅池** | 读取本机或 OAuth 登录的 Claude、ChatGPT/Codex、Copilot、Gemini Code Assist、`agy`、SuperGrok 与 OpenCode/pi 插件 | 其中 **Claude 订阅直接驱动本机 `claude` 二进制并通过 MCP 桥接工具**；可为同一订阅添加多账号自动 failover |
| **每日预热（Warm-up）** | 按设定时间或上一窗口刚重置时触发探测 | 提前激活 Claude / ChatGPT 账号的 5 小时滚动窗口，尽量减少额度浪费 |

## 路由组、意图路由与隐私安全

### 五种路由模式与意图路由
<!--ref:card {"id":"routing-groups","kind":"parameters","priority":95,"width":"wide","source_ids":["docs","intent"]} -->

在 **Agents** 或 CLI 为智能体选中路由组（如 `group/opus-anywhere`）后，网关自动把多订阅与多 Key 分摊路由并尽量保持同一对话落在回答它的账号（保留供应商 Prompt Cache）：

| 策略 / 模式 | 调度逻辑 | 适用场景 |
| --- | --- | --- |
| **`smart`** | 在仍有余量的订阅中，优先选用**最快重置**的账号 | 尽量吃满快过期的周期额度，重置前不浪费 |
| **`order`** | 严格按顺位优先用第一个模型，失败或限流再切下一个 | 有明确主备顺序（如先用订阅、兜底走按量 Key） |
| **`rotate`** | 每一轮请求顺序轮换下一个成员 | 多账号并发限频分散压力 |
| **`usage`** | 优先分配给当前已用量最少的成员 | 均衡多个同等级账号消耗 |
| **`pace`** | 优先使用距离周期重置每小时剩余周额度最充裕的账号 | 避免单账号过早打满周上限 |
| **意图路由（Intent）** | 由自选小模型判断每轮对话意图，复杂编码/测试走强模型、简单问答走便宜模型 | 路由页可逐步查看意图判定与嵌套路由组决策轨迹 |

### 本地隐私脱敏与 Bun 插件 / 中间件
<!--ref:card {"id":"privacy-and-plugins","kind":"note","priority":92,"width":"wide","source_ids":["plugins","reference"]} -->

- **本地隐私脱敏**（**设置 → 隐私** 开启，默认关闭）：在请求离开电脑前本地替换为 `{{API_KEY_…}}` 并在回复中还原，支持邮箱、密钥、护照、IBAN、公网 IP 及自定义词/正则，动作可选 **Mask / Warn / Block**；`example.com`、`.test` 等示例域名豁免，排查特定密钥本身时放入 **Never mask**。
- **自动扫描与钥匙串控制**：如需禁止自动发现本机 `claude`/`codex` 订阅或读取系统钥匙串，可运行 `magpie accounts discovery off` 或传 `MAGPIE_NO_ACCOUNTS=1`、`MAGPIE_NO_KEYCHAIN=1`（只读文件态如 `auth.json`），遥测可通过 `DO_NOT_TRACK=1` 关闭。
- **插件与网关中间件（Bun 运行时）**：支持 npm 上的 OpenCode 登录插件与本地 JS 网关中间件（`onRequest` / `onEvent` / `onResponse`），社区现成提供 `param-override`、`model-map`、`system-prompt`、`word-guard`、`think-tags`。

## CLI 命令速查与中间件示例

### 高频 CLI 操作速查表
<!--ref:card {"id":"cli-commands","kind":"command","priority":95,"width":"wide","source_ids":["docs","reference"]} -->

| 命令 | 作用 | 常用示例 |
| --- | --- | --- |
| `magpie provider add` | 添加预设供应商与 API Key | `magpie provider add deepseek sk-…` |
| `magpie claude / codex` | 为指定 Agent 绑定模型或路由组并启动 | `magpie claude deepseek/deepseek-v4-pro` |
| `magpie group add` | 创建多模型、指定策略的路由组 | `magpie group add "Opus" models=claude/…,copilot/… routing=smart` |
| `magpie save / use` | 保存整套工作区方案并随时切换 | `magpie save work && magpie use work` |
| `magpie quota` | 查看当前各订阅套餐与账号剩余额度 | `magpie quota` |
| `magpie plugin add / login` | 安装社区认证插件或网关中间件并登录 | `magpie plugin add @magpie-community/middleware-model-map` |
| `magpie settings set` | 在终端修改主题、隐私等全部配置项 | `magpie settings set theme dark` |
| `magpie tui` | 打开全功能终端交互界面（含路由监控与配额） | `magpie tui` |

### 路由组联用与网关中间件 Demo
<!--ref:card {"id":"cli-middleware-demo","kind":"example","priority":90,"width":"wide","source_ids":["docs","plugins"]} -->

```bash
# 1) 全终端配置跨订阅池化与方案切换
magpie provider add deepseek sk-your-key
magpie group add "Opus anywhere" models=claude/claude-opus-5-5,copilot/claude-opus-5.5 routing=smart
magpie claude group/opus-anywhere
magpie codex moonshot/kimi-k2.5
magpie quota
```

```js
// 2) alias.middleware.js — 执行 magpie plugin add ./alias.middleware.js 加载
export function onRequest(body, ctx) {
  if (body.model === 'fast') return { ...body, model: 'deepseek/deepseek-chat' };
}
```

## 排错与官方资源

### 常见问题排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":90,"width":"wide","source_ids":["docs","reference"]} -->

| 现象 | 常见原因 | 排查与解决措施 |
| --- | --- | --- |
| 某账号额度耗尽后 Agent 仍直接报错 | 仅绑了单账号且未建多账号/路由组 | 在同厂商下补充备用账号，或将 Agent 指向至少 2 个成员的 `routing` 组 |
| 问模型“为何这个 Token 被拒绝”时识别不到值 | 开启了隐私脱敏，模型实际看到的是 `{{API_KEY_…}}` | 将需要原文检测的密钥临时加入 **Never mask** 白名单 |
| 不希望读取 macOS 钥匙串或扫描已有订阅 | 默认开启了本机登录状态发现 | 执行 `magpie accounts discovery off` 或运行时加 `MAGPIE_NO_KEYCHAIN=1` |
| 需要暂时恢复未接入 magpie 前的原始 Agent 配置 | 修改了原工具 config 键 | 执行 `--uninstall` 安装脚本会自动先还原原配置再卸载程序 |

### 官网、开源仓库与参考文档
<!--ref:card {"id":"official-links","kind":"note","priority":88,"width":"wide","source_ids":["website","repo","docs","reference","plugins","intent","docker"]} -->

| 资源类别 | 快捷入口 | 用途说明 |
| --- | --- | --- |
| 官方网站 | [usemagpie.ai（中文首页）](https://usemagpie.ai/zh/) | 官网概览、多平台下载入口与合作伙伴接入 |
| GitHub 主仓库 | [yetone/magpie](https://github.com/yetone/magpie) | 开源源码仓库（注意与 Apache Magpie 无关联） |
| 快速上手 | [usemagpie.ai/docs/zh/start](https://usemagpie.ai/docs/zh/start) | 安装、添加 Provider、Agent 绑模型引导 |
| 完整参考 | [docs/reference.md](https://github.com/yetone/magpie/blob/main/docs/reference.md) | 全部支持 Agent、网关 API、CLI 与配置文件说明 |
| 意图路由 | [usemagpie.ai/docs/zh/intent](https://usemagpie.ai/docs/zh/intent) | 小模型自动分流按复杂度选型配置 |
| 社区插件 | [magpie-community/plugins](https://github.com/magpie-community/plugins) | 登录插件、模型映射、敏感词与参数中间件；另可对比桌面管控方案 `/r/cc-switch/` |
| Docker 指南 | [usemagpie.ai/docs/zh/docker](https://usemagpie.ai/docs/zh/docker) | 服务器、NAS 与远程多机共享网关部署 |
