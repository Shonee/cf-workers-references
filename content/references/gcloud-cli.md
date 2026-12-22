---
schema_version: 1
id: "gcloud-cli"
title: "Google Cloud CLI"
summary: "Google Cloud SDK（gcloud）安装、Shell 环境重载、认证初始化、项目切换与 IAP 隧道 SSH 登录虚拟机速查。"
category: "cli"
version: "Google Cloud CLI (gcloud)"
lang: "zh-CN"
tags: ["GCP", "Google Cloud", "CLI", "SSH", "云平台"]
aliases: ["gcloud", "google-cloud-sdk", "gcloud auth", "gcloud compute ssh", "google cloud cli"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "install", url: "https://cloud.google.com/sdk/docs/install", label: "gcloud SDK 安装指南" }
  - { id: "reference", url: "https://cloud.google.com/sdk/gcloud/reference", label: "gcloud 命令参考手册" }
---

# Google Cloud CLI

## 安装与初始化登录

### macOS Homebrew 安装与验证
<!--ref:card {"id":"install","kind":"steps","priority":95,"width":"normal","source_ids":["install"]} -->

```bash
# 安装 Google Cloud SDK
brew install --cask google-cloud-sdk

# 重新加载 zsh 使 gcloud 路径与补全生效
exec zsh

# 验证版本与当前配置
gcloud version
```

### 初始化配置与 OAuth 认证
<!--ref:card {"id":"init-auth","kind":"steps","priority":90,"width":"normal","source_ids":["install","reference"]} -->

```bash
# 引导选择默认账号、默认项目与区域
gcloud init

# 浏览器 OAuth 登录账号
gcloud auth login

# 若本地 SDK / Terraform 需使用应用默认凭据（ADC）
gcloud auth application-default login
```

## Compute Engine 与项目常用命令

### 通过 IAP 隧道安全 SSH 连接虚拟机
<!--ref:card {"id":"compute-ssh","kind":"command","priority":95,"width":"wide","source_ids":["reference"]} -->

即使虚拟机没有公网 IP，也可借助 Cloud Identity-Aware Proxy（IAP）直接建立加密 SSH 会话：

```bash
# 通过 IAP 隧道连接指定区域虚拟机
gcloud compute ssh "<VM_NAME>" \
  --zone="<ZONE>" \
  --project="<PROJECT_ID>" \
  --tunnel-through-iap
```

### 高频命令与配置管理速查
<!--ref:card {"id":"commands","kind":"parameters","priority":100,"width":"full","source_ids":["reference"]} -->

| 命令 | 作用 | 常用示例 |
| --- | --- | --- |
| `gcloud version` | 打印 SDK 版本与已装组件 | `gcloud version` |
| `gcloud init` | 交互式初始化默认配置集合（configuration） | `gcloud init` |
| `gcloud auth login / list` | 登录账号并查看当前生效账号 | `gcloud auth list` |
| `gcloud config set project` | 切换当前默认 GCP Project ID | `gcloud config set project <PROJECT_ID>` |
| `gcloud config configurations` | 管理开发/生产多套账号与项目配置 | `gcloud config configurations list` |
| `gcloud compute instances list` | 列出当前项目的 GCE 虚拟机实例 | `gcloud compute instances list` |
| `gcloud compute ssh` | SSH 登录实例（推荐 `--tunnel-through-iap`） | `gcloud compute ssh <VM_NAME> --zone=<ZONE>` |
| `gcloud artifacts / builds` | 访问 Cloud Build 或 Artifact Registry | `gcloud builds list --limit=5` |

## 排查

### PATH 未生效或 IAP SSH 超时
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["install","reference"]} -->

- 安装后仍报 `command not found: gcloud`：确认 `~/.zshrc` 已引入 `google-cloud-sdk/path.zsh.inc` 并执行 `exec zsh`。
- `--tunnel-through-iap` 连接失败：检查账号是否具备 `roles/iap.tunnelResourceAccessor` 与 `roles/compute.instanceAdmin.v1` 权限，且防火墙允许来自 `35.235.240.0/20`（IAP 网关段）的 TCP 22 入站流量。
- **关联速查**：GCP 架构、Always Free 免费额度与计费治理见 `/r/google-cloud/`；应用后端与 Hosting 见 `/r/firebase/`；AI API 与 Colab 见 `/r/google-ai-studio/`、`/r/google-colab/`。
