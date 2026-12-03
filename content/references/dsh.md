---
schema_version: 1
id: "dsh"
title: "DeepSeek Harness (dsh)"
summary: "DeepSeek 开源 Agent 运行时与 CLI：Cordis 插件架构、Profile 覆写、无头模式与插件管理。"
category: "cli"
version: "deepseek-harness (MIT)"
lang: "zh-CN"
tags: ["AI", "DeepSeek", "Agent", "CLI", "Cordis"]
aliases: ["dsh", "deepseek harness", "deepseek-harness", "cordis.patch.yml"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "repo", url: "https://github.com/deepseek-ai/deepseek-harness", label: "deepseek-harness GitHub 仓库" }
---

# DeepSeek Harness (dsh)

## 架构与快速启动

### 核心理念：Model + Harness
<!--ref:card {"id":"architecture","kind":"note","priority":95,"width":"normal","source_ids":["repo"]} -->

```diagram
Model (推理内核)  +  Harness (环境交互/会话日志/沙盒/插件)  =  Agent
```

`dsh` 基于 **Cordis** 实现「万物皆插件（Everything is a plugin）」架构：模型适配器、Agent 循环、工具注册表、追加式会话日志与前端工作台均可独立替换。

### 零安装启动 Web 工作台
<!--ref:card {"id":"quickstart","kind":"steps","priority":92,"width":"normal","source_ids":["repo"]} -->

使用 `npx` 直接拉起本地 Web 工作台，或配置 DeepSeek 密钥后使用无头模式。

```sh
export DEEPSEEK_API_KEY="sk-..."
npx @deepseek-ai/dsh web
```

### 从源码构建与运行
<!--ref:card {"id":"from-source","kind":"steps","priority":85,"width":"normal","source_ids":["repo"]} -->

需要修改内核插件或调试内置 Bundle 时从仓库克隆构建（使用 `pnpm`）。

```sh
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
pnpm install
pnpm run build
pnpm dsh web
```

## Profile 与无头执行

### Profile 目录与配置覆写
<!--ref:card {"id":"profiles","kind":"parameters","priority":95,"width":"normal","source_ids":["repo"]} -->

内置 Profile（`web`、`headless`、`sdk`、`acp`）首次启动会自动在 `$DSH_HOME/profiles/<name>` 初始化。

```sh
dsh --profile web
dsh --from-default-profile web --patch ./custom.patch.yml
dsh --profile headless --dump-config
```

| 参数 | 说明 |
| --- | --- |
| `--profile <name>` | 指定要启动的 Profile（简写为 `dsh <name>`） |
| `--from-default-profile <name>` | 基于默认模板初始化新 Profile |
| `--patch <path>` | 叠加 YAML 配置补丁（可重复传入，按顺序生效） |
| `--dump-config` | 打印合并后的最终配置树并退出 |

### 无头模式执行自动化任务
<!--ref:card {"id":"headless","kind":"example","priority":92,"width":"normal","source_ids":["repo"]} -->

使用 `--profile headless` 在脚本或 CI 中执行单次任务并在完成后退出。

```sh
dsh --profile headless "运行测试并汇总失败用例"
dsh --profile headless --json --approval-policy never "检查变更文件"
```

| 无头参数 | 作用 |
| --- | --- |
| `--json` | 以结构化 JSON 事件流输出执行过程 |
| `--session-id <id>` | 恢复指定历史会话继续执行 |
| `--approval-policy <ask\|never>` | 控制自动化环境中工具调用的审批策略 |

## 插件管理与排错

### 管理 Profile 插件依赖
<!--ref:card {"id":"plugins","kind":"command","priority":95,"width":"normal","source_ids":["repo"]} -->

通过 `dsh plugin` 为指定 Profile 安装或管理 Cordis 插件包，也可配合 `cordis.patch.yml` 声明依赖注入覆写。

```sh
dsh plugin --profile web add <package>
```

### 常见启动与配置排错
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["repo"]} -->

| 现象 | 原因与解决办法 |
| --- | --- |
| 运行 `dsh plugin` 进入了插件管理而非启动 `plugin` Profile | `plugin` 是保留子命令；若需启动同名 Profile，必须显式写 `dsh --profile plugin` |
| 自定义模型端点未生效 | 检查环境变量 `DEEPSEEK_API_KEY`、`DEEPSEEK_BASE_URL` 并用 `--dump-config` 核对最终生效树 |
| 多个 `--patch` 冲突 | 后传入的 `--patch` 文件优先级更高，会覆盖先前同名字段 |
