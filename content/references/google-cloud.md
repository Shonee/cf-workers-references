---
schema_version: 1
id: "google-cloud"
title: "Google Cloud"
category: "platform"
version: "GCP (2026)"
lang: "zh-CN"
aliases: ["Google Cloud", "GCP", "google-cloud", "Cloud Run", "Compute Engine", "BigQuery", "Vertex AI", "Always Free"]
tags: ["gcp", "google-cloud", "cloud", "cloud-run", "compute-engine", "bigquery", "vertex-ai", "platform"]
summary: "Google Cloud Platform（GCP）全景速查：资源层级、核心服务选型、$300 试用与 Always Free 免费额度陷阱、Cloud Run 部署、ADC/IAM 安全与计费防超额。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "gcp-home", url: "https://cloud.google.com/", label: "Google Cloud 官网" }
  - { id: "gcp-free", url: "https://cloud.google.com/free", label: "Google Cloud Free Tier 官方说明" }
  - { id: "gcp-docs", url: "https://cloud.google.com/docs", label: "Google Cloud 官方文档" }
  - { id: "cloud-run-docs", url: "https://cloud.google.com/run/docs", label: "Cloud Run 官方文档" }
---

# Google Cloud

## 架构层级与核心服务选型

### GCP 资源层级与服务全景
<!--ref:card {"id":"resource-hierarchy","kind":"note","priority":100,"width":"wide","source_ids":["gcp-home","gcp-docs"]} -->

```mermaid
flowchart LR
  ORG["Organization / Folder"] --> PRJ["Project 项目隔离"]
  PRJ --> RUN["Cloud Run / GKE / GCE"]
  PRJ --> DAT["GCS / Cloud SQL / BigQuery"]
  PRJ -.-> AI["Vertex AI 托管模型"]
```

Google Cloud 以 **Project（项目）** 作为最小计费、IAM 授权与 API 启用边界；同一项目内可按需开启服务并绑定结算账号（Billing Account）。

### 核心计算、存储与 AI 服务速查
<!--ref:card {"id":"core-services","kind":"comparison","priority":95,"width":"wide","source_ids":["gcp-home","gcp-docs","cloud-run-docs"]} -->

| 领域 | 核心服务 | 典型适用场景 | 选型提示 |
| :--- | :--- | :--- | :--- |
| **计算** | **Compute Engine (GCE)** | 长期运行 VM、自定义内核/代理/数据库 | 灵活但需自行维护系统补丁与防火墙 |
| **Serverless** | **Cloud Run** | 无状态容器 Web/API、异步任务与 Job | **中小项目首选**：按请求扩缩容至零 |
| **容器编排** | **GKE（Standard / Autopilot）** | 多服务微服务集群与复杂网络策略 | 仅在确有 K8s 诉求时启用 |
| **存储与数据库** | **Cloud Storage / Cloud SQL** | 对象存储、托管 MySQL/PostgreSQL | 与业务服务保持同 Region 减少内网/流量费 |
| **数仓与分析** | **BigQuery** | Serverless 海量日志/业务 SQL 分析 | 按扫描字节计费，务必做分区与列裁剪 |
| **安全与制品** | **Secret Manager / Artifact Registry** | 密钥托管与私有 Docker 镜像仓库 | 替代硬编码环境变量与公开镜像仓 |
| **企业 AI** | **Vertex AI** | 生产级 Gemini / 模型微调与 VPC 合规 | 与个人原型入口 `/r/google-ai-studio/` 互补 |

## 免费额度、计费与防超额治理

### $300 试用与 Always Free 额度表
<!--ref:card {"id":"free-tier-limits","kind":"parameters","priority":90,"width":"wide","source_ids":["gcp-free"]} -->

GCP 免费访问由 **90 天 $300 试用赠金**（到期未手动升级为付费账号则自动暂停）与**永久免费额度（Always Free）**两部分组成：

| 服务 | Always Free 月度额度 | 关键区域 / 计费陷阱 |
| :--- | :--- | :--- |
| **Compute Engine** | 1 台非抢占 `e2-micro` + **30 GB** 标准持久盘 | 仅限 **`us-central1` / `us-east1` / `us-west1`**；**外网 IPv4 地址可能产生少量月费** |
| **Cloud Run** | **200 万请求/月**、18 万 vCPU-秒、36 万 GiB-秒 | 仅限部分免费层区域，超出按量计费 |
| **BigQuery** | **1 TiB 查询扫描/月** + 10 GB 存储 | 按**扫描数据量**而非结果大小扣费，禁无条件 `SELECT *` |
| **Cloud Storage** | **5 GB-月**标准存储（特定美区） | 跨洲际出站流量按 GB 计费 |

### 防超额账单治理清单
<!--ref:card {"id":"billing-safety","kind":"steps","priority":88,"width":"wide","source_ids":["gcp-free","gcp-docs"]} -->

1. **绑定结算后第一时间配预算告警**：进入控制台 **Billing → Budgets & alerts**，设置 `$1`、` $5`、`$20` 多档邮件/PubSub 提醒（注意 GCP 默认预算告警**只发通知不自动停机**）。
2. **定期核查配额**：在 **IAM & Admin → Quotas** 确认当前项目关键资源配额与调用上限。
3. **清理孤儿计费资产**：删除 VM 后记得同步检查是否遗留未挂载的 **Persistent Disk（磁盘）**、**Snapshot（快照）** 或 **静态外网 IPv4**，这些都会持续按小时计费。

## 高频部署工作流（Cloud Run 与 ADC）

### Cloud Run 一键源码部署
<!--ref:card {"id":"cloud-run-deploy","kind":"command","priority":85,"width":"wide","source_ids":["cloud-run-docs"]} -->

配合 `gcloud`（详见 `/r/gcloud-cli/`），可直接从本地源码构建镜像并发布为自动 HTTPS 托管容器服务：

```bash
# 启用 Cloud Run 与 Cloud Build API（新项目首次执行）
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

# 从当前目录（含 Dockerfile 或 Buildpacks 支持语言）构建并部署
gcloud run deploy my-api \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

### 应用默认凭据（ADC）与最小权限 IAM
<!--ref:card {"id":"adc-and-iam","kind":"note","priority":82,"width":"wide","source_ids":["gcp-docs"]} -->

- **本地开发用 ADC 替代 Service Account JSON 密钥**：运行 `gcloud auth application-default login` 后，Python / Go / Node.js 等官方 Google SDK 会自动读取凭据；**CI/CD（如 GitHub Actions）优先使用 Workload Identity Federation（OIDC）**，不要长期下载明文 JSON 私钥。
- **高频最小角色对照**：
  - 只读看日志：`roles/logging.viewer`
  - 经 IAP 隧道 SSH：`roles/iap.tunnelResourceAccessor`
  - 部署 Cloud Run：`roles/run.developer`（另需对应服务账号 `iam.serviceAccountUser`）

## 常见排错与官方文档

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["gcp-free","gcp-docs","cloud-run-docs"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 开了一台 `e2-micro` 却依然产生几美元账单 | 选错了非免费美区、用了 SSD 盘，或外网 IPv4/跨区流量计费 | 迁回 `us-central1`/`us-east1`/`us-west1` 改用标准盘，检查 **Billing → Reports** 按 SKU 定位 |
| `API has not been used in project ... or it is disabled` | GCP 新建项目默认关闭大部分服务 API | 执行 `gcloud services enable <service>.googleapis.com` 开启对应 API |
| `PERMISSION_DENIED` 或 `403` | 当前操作账号/服务账号缺少对应 IAM Role | 在 **IAM & Admin** 核对真实生效主体与最小权限绑定 |
| BigQuery 免费额度瞬间耗尽 | 对大表执行未加分区过滤条件的 `SELECT *` | 开启分区/聚簇字段，用 `Dry run` 预估扫描字节数 |

### 官方文档与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["gcp-home","gcp-free","gcp-docs","cloud-run-docs"]} -->

- [Google Cloud 官网](https://cloud.google.com/) · [Free Tier 免费额度说明](https://cloud.google.com/free) · [官方总文档](https://cloud.google.com/docs) · [Cloud Run 文档](https://cloud.google.com/run/docs)。
- **站内关联速查**：`/r/gcloud-cli/`（CLI 安装与 IAP SSH）、`/r/firebase/`（应用后端 BaaS）、`/r/google-ai-studio/`（Gemini API 与 Vertex 选型）、`/r/google-colab/`（云端 GPU/TPU）。
