---
schema_version: 1
id: "langfuse"
title: "Langfuse"
category: "ai"
version: "v3 / SDK v3+ (OTel)"
lang: "zh-CN"
aliases: ["Langfuse", "langfuse", "LLM 可观测性", "LLM Tracing", "Prompt Management", "OpenTelemetry OTLP"]
tags: ["ai", "langfuse", "observability", "opentelemetry", "tracing", "evaluation", "prompt", "self-hosting"]
summary: "Langfuse 开源 AI 工程与可观测性平台速查：v3 多容器自托管架构、Cloud 区域与定价、SDK/OTLP 接入、LangChain 集成、Prompt 版本管理、数据集评测与排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-21"
last_verified_at: null
sources:
  - { id: "langfuse-home", url: "https://langfuse.com/", label: "Langfuse 官网" }
  - { id: "langfuse-repo", url: "https://github.com/langfuse/langfuse", label: "langfuse/langfuse GitHub 仓库" }
  - { id: "langfuse-docs", url: "https://langfuse.com/docs", label: "Langfuse 官方文档" }
  - { id: "langfuse-self-hosting", url: "https://langfuse.com/self-hosting", label: "Langfuse 自托管指南" }
  - { id: "langfuse-pricing", url: "https://langfuse.com/pricing", label: "Langfuse Cloud 定价" }
  - { id: "langfuse-pricing-self-host", url: "https://langfuse.com/pricing-self-host", label: "Langfuse 自托管定价" }
  - { id: "langfuse-prompts", url: "https://langfuse.com/docs/prompt-management/overview", label: "Prompt Management 文档" }
  - { id: "langfuse-otel", url: "https://langfuse.com/integrations/native/opentelemetry", label: "OpenTelemetry 集成文档" }
---

# Langfuse

## 平台定位与数据模型

### 核心能力与 v3 数据模型
<!--ref:card {"id":"core-capabilities","kind":"note","priority":100,"width":"wide","source_ids":["langfuse-home","langfuse-repo","langfuse-docs"]} -->

```mermaid
flowchart LR
  APP["应用 / SDK / OTel"] --> WEB["langfuse-web"]
  WEB --> Q["Redis + Worker"]
  Q --> CH["ClickHouse OLAP"]
  WEB -.-> META["Postgres + S3/MinIO"]
```

Langfuse 是开源的 AI 工程与 LLM 可观测性平台（核心代码采用 **MIT 协议**，不含 `ee/` 目录；自 2026 年 1 月起加入 **ClickHouse** 体系），基于 **OpenTelemetry** 记录模型调用、耗时、Token、成本统计，并提供 Prompt 管理、数据集评测与可选 AI Gateway。

| 核心概念 | 层级与职责 | 常见字段 / 用途 |
| :--- | :--- | :--- |
| **Trace** | 一次完整用户请求或 Agent 运行的顶层记录 | `user_id`、`session_id`、`tags`、`metadata`、`input`/`output` |
| **Observation** | Trace 下的子节点，包含 **Span**、**Generation**、**Event** | `Generation` 专门记录模型名、Prompt/Completion Token、耗时与成本 |
| **Session** | 按 `session_id` 串联多轮对话或长任务 Trace | 复盘多轮对话成功率、累计成本与用户留存 |
| **Score** | 挂在 Trace 或 Observation 上的评估打分 | 数值型（`0–1`）、分类型（如 `pass`/`fail`）、布尔型 |
| **Dataset / Experiment** | 离线黄金测试集与批量对比运行记录 | 对比不同 Prompt 版本、模型参数与 CI/CD 回归门禁 |

### 生态定位对比（vs LangSmith / Phoenix / 通用 APM）
<!--ref:card {"id":"ecosystem-comparison","kind":"comparison","priority":95,"width":"wide","source_ids":["langfuse-home","langfuse-repo"]} -->

| 对比维度 | **Langfuse** | **LangSmith** | **Arize Phoenix** | **通用 OTel APM（Grafana/Jaeger）** |
| :--- | :--- | :--- | :--- | :--- |
| **开源与自托管** | **MIT 核心免费自托管**（不含 `ee/`） | 闭源 SaaS 为主（企业自托管收费） | 开源可自托管 | 开源生态成熟 |
| **框架绑定** | 框架无关（100+ 集成，原生 OTel） | 与 LangChain/LangGraph 联动最深 | 框架无关（OpenInference / OTel） | 协议最通用，但缺乏 LLM 语义视图 |
| **Prompt 管理** | 内置版本、标签、客户端缓存与 Playground | 内置 Prompt Hub 与版本管理 | 基础调试为主 | 无内置管理 |
| **评测与数据集** | 在线 LLM-as-a-Judge、标注队列与离线实验 | 强评测与回归数据集能力 | 强向量/Embedding 漂移与评测 | 需自行构建评测与成本统计 |
| **适用团队** | 需要开源自托管 + 跨框架统一观测 | 深度绑定 LangChain 体系的团队 | 偏重 RAG 检索诊断与评估分析 | 已有统一运维监控底座的基础设施团队 |

## 部署选型、区域与定价

### Langfuse Cloud 区域、合规与定价对比
<!--ref:card {"id":"cloud-and-pricing","kind":"comparison","priority":90,"width":"wide","source_ids":["langfuse-home","langfuse-pricing","langfuse-pricing-self-host"]} -->

Langfuse Cloud 提供多区域隔离选项（官方声明符合 **SOC 2 Type II**、**ISO 27001**、**GDPR** 等合规要求）：

| 区域 | `LANGFUSE_BASE_URL` | OTLP 端点后缀 | 备注 |
| :--- | :--- | :--- | :--- |
| **EU（默认）** | `https://cloud.langfuse.com` | `/api/public/otel` | 欧盟区域数据驻留 |
| **US** | `https://us.cloud.langfuse.com` | `/api/public/otel` | 美区（另提供 HIPAA 合规选项） |
| **Japan** | `https://jp.cloud.langfuse.com` | `/api/public/otel` | 亚太就近接入 |

以下 Cloud 档位为 **2026 年 12 月**参考信息，实际计费与超额单价请以官网定价页为准：

| 版本 / 模式 | 起始费用 | 包含配额 / 许可 | 核心差异与适用场景 |
| :--- | :--- | :--- | :--- |
| **Cloud Hobby** | **免费** | **50,000 units / 月** | 个人学习、原型验证与小流量试用 |
| **Cloud Core** | **$29 / 月起** | 含基础用量配额 | 小型团队生产起步与基础协作 |
| **Cloud Pro** | **$199 / 月起** | 含更高用量配额与团队功能 | 生产环境主流团队、更长保留期与评测工作流 |
| **Cloud Enterprise** | **$2,499 / 月起** | 定制配额与 SLA | SSO/SCIM、审计日志、合规支持与专属保障 |
| **Self-Hosted（MIT）** | **免费** | 核心功能全量开源 | 数据不出私网；若需细粒度 RBAC、审计日志等企业能力需订阅 `ee/` 许可 |

- **查看用量与限额位置**：登录 Langfuse 控制台后，进入 **Organization Settings → Billing / Usage** 查看当月已用 units 与账单趋势；在 **Project Settings → API Keys** 创建与轮换项目密钥。

### Self-Hosting v3 多容器架构与 Docker Compose
<!--ref:card {"id":"self-hosting-v3","kind":"command","priority":88,"width":"wide","source_ids":["langfuse-self-hosting","langfuse-repo"]} -->

Langfuse v3 将 OLAP 追踪存储从 PostgreSQL 拆分至 ClickHouse，并通过 Redis 与 Worker 解耦异步写入（推荐最低硬件：**4 vCPU / 16 GiB RAM / 100 GiB 磁盘**，避免 ClickHouse OOM）：

| 容器 / 组件 | 职责说明 | 生产托管替代建议 |
| :--- | :--- | :--- |
| **`langfuse-web`** | Web UI、Public API、SDK Ingestion 入口、Playground | 多副本部署于 K8s（Helm） |
| **`langfuse-worker`** | 异步消费 Redis 队列、落库 ClickHouse、执行评测与 Webhook | 按队列堆积情况水平扩容 |
| **`ClickHouse`** | 核心 OLAP 存储：Trace、Observation、Score 聚合查询 | ClickHouse Cloud 或独立集群 |
| **`PostgreSQL`** | 元数据：用户、组织、项目、API Key、Prompt 版本、数据集 | AWS RDS / Cloud SQL |
| **`Redis / Valkey`** | 内存缓存与 `web → worker` 异步任务队列 | ElastiCache / 托管 Redis |
| **`MinIO / S3`** | 大体积原始输入输出 Payload、媒体与数据集附件 | AWS S3 / GCS / Cloudflare R2（S3 兼容） |
| **`ai-gateway`（可选）** | 统一 LLM API 代理、密钥托管与零侵入追踪 | 按需启用 |

```bash
# 拉取官方仓库并使用 Docker Compose 启动本地 / 单机评估环境（详见 `/r/compose/`）
git clone https://github.com/langfuse/langfuse.git
cd langfuse
docker compose up -d

# 查看容器状态与关键服务日志
docker compose ps
docker compose logs -f langfuse-web langfuse-worker
```

- **数据安全警告**：切勿在保留历史追踪数据时执行 `docker compose down -v`（会删除 Postgres/ClickHouse/MinIO/Redis 命名卷）。生产高可用与扩缩容请改用官方 **Helm Chart（Kubernetes）** 或 **Terraform** 模块（亦支持 Render、Railway 一键模板）。

## 环境变量、SDK 与 OTLP 接入

### 环境变量与 Python / JS SDK 快速接入
<!--ref:card {"id":"env-and-sdk-quickstart","kind":"example","priority":86,"width":"wide","source_ids":["langfuse-docs","langfuse-repo"]} -->

```bash
# 必填凭据（区域须与创建 API Key 的控制台一致）
export LANGFUSE_PUBLIC_KEY="pk-lf-..."
export LANGFUSE_SECRET_KEY="sk-lf-..."
export LANGFUSE_BASE_URL="https://cloud.langfuse.com"   # 美区: https://us.cloud.langfuse.com / 本地: http://127.0.0.1:3000
```

```bash
# 安装 SDK（Python / Node.js）
uv add langfuse        # 或 pip install langfuse
npm install langfuse   # JS/TS SDK
```

```python
from langfuse import get_client, observe

# 自动读取环境变量初始化全局客户端（基于 OpenTelemetry）
langfuse = get_client()

@observe(name="rag-pipeline")
def handle_query(question: str) -> str:
    return f"回答：{question}"

if __name__ == "__main__":
    print(handle_query("Langfuse 是什么？"))
    # 短生命周期脚本 / Serverless 函数退出前务必 flush，避免丢失异步缓冲数据
    langfuse.flush()
```

- 如果项目直接调用 OpenAI SDK，也可使用 `from langfuse.openai import openai` 零改动自动捕获 Token、模型名与延迟；长期运行的 Web 服务无需每次请求调用 `flush()`，可在关闭钩子中调用 `shutdown()`。

### LangChain `CallbackHandler`、OTLP 与生态集成
<!--ref:card {"id":"langchain-otel-integrations","kind":"example","priority":84,"width":"wide","source_ids":["langfuse-docs","langfuse-otel"]} -->

在 SDK v3+ 中，`CallbackHandler` 应从 **`langfuse.langchain`** 导入，并会通过 OpenTelemetry 上下文自动嵌套到外层 `@observe()` Span 下（LangChain/LangGraph 详解见 `/r/langchain/` 与 `/r/langgraph/`）：

```python
from langchain_openai import ChatOpenAI
from langfuse import observe
from langfuse.langchain import CallbackHandler

@observe(name="assistant-request")
def run_chain(query: str) -> str:
    handler = CallbackHandler()
    llm = ChatOpenAI(model="gpt-4o-mini")
    # 通过 config 注入回调，自动关联到外层 assistant-request Span
    msg = llm.invoke(query, config={"callbacks": [handler], "run_name": "chat-step"})
    return msg.content
```

```bash
# 任意兼容 OpenTelemetry 的语言（Go / Java / Rust / Spring AI 等）可直推 OTLP 端点
export OTEL_EXPORTER_OTLP_ENDPOINT="https://cloud.langfuse.com/api/public/otel"
export OTEL_EXPORTER_OTLP_HEADERS="Authorization=Bearer sk-lf-...,langfuse-project-id=<project-id>,x-langfuse-ingestion-version=4"
```

- **100+ 官方/生态集成**：覆盖 **Vercel AI SDK**、**Google ADK**、**Langflow**、**LlamaIndex**、**LiteLLM**、**Dify**、**Spring AI**（见 `/r/spring-ai/`）以及 **Claude Code 插件**、**Langfuse CLI** 与 **MCP Server**。注意 Java/Go 等 OTLP 鉴权头格式也可按官方文档使用 Basic Base64（`pk:sk`），请以对应版本 `langfuse.com/integrations/native/opentelemetry` 说明为准。

## Prompt 管理、数据集与评测

### Prompt 版本管理、标签发布与客户端缓存
<!--ref:card {"id":"prompt-management","kind":"example","priority":80,"width":"wide","source_ids":["langfuse-prompts","langfuse-docs"]} -->

将 Prompt 从代码仓库解耦后，产品与算法可在 Web UI / Playground 中调试并切换 **`production`**、**`staging`** 标签，无需重新发版即可生效：

```python
from langfuse import get_client

langfuse = get_client()

# 按标签拉取（SDK 默认在客户端内存缓存，零额外网络延迟且降低平台故障风险）
prompt = langfuse.get_prompt("customer-support", label="production")
# 将 {{variable}} 模板变量编译为最终文本或消息列表
compiled = prompt.compile(user_tier="Pro", issue="账单查询")

# 若希望把此次调用与该 Prompt 版本强关联（便于后续按版本对比成本和评分）
# 可在使用 @observe / Generation 记录时传入 prompt=prompt
```

| 推荐实践 | 做法说明 | 收益 |
| :--- | :--- | :--- |
| **用 Label 代替写死版本号** | 线上代码拉取 `label="production"`，灰度环境拉取 `label="staging"` | 支持 UI 一键回滚与灰度切流 |
| **开启 Fallback 兜底模板** | 传参 `fallback=...` 应对首次启动网络不可达 | 保障核心业务可用性 |
| **关联 Trace 与 Prompt** | 将 `prompt` 对象传入 Generation 记录 | 自动生成各版本延迟/Token/评分对比报表 |
| **前沿能力（Beta）** | 关注仓库与控制台中的 **Topics** 与 **Skill 管理** | 统一组织多场景提示词与可复用 Agent 能力 |

### 数据集（Datasets）、在线评测与人工标注队列
<!--ref:card {"id":"datasets-and-evals","kind":"parameters","priority":78,"width":"wide","source_ids":["langfuse-docs","langfuse-home"]} -->

| 评测模式 | 触发时机与方式 | 常见用途 |
| :--- | :--- | :--- |
| **离线实验（Datasets + Experiments）** | 变更 Prompt / 模型 / RAG 参数后批量跑黄金集 | CI/CD 质量门禁、版本回归对比 |
| **在线自动评测（LLM-as-a-Judge）** | 对生产抽样 Trace 异步运行裁判模型打分 | 持续监控幻觉率、相关性、合规风险 |
| **人工标注队列（Annotation Queues）** | 在 UI 分派样本给业务/QA 专家盲审 | 构建高质量数据集、校准裁判模型偏差 |
| **自定义 Score 上报** | 通过 SDK `create_score(...)` 或 API 写入用户赞踩 | 串联真实业务转化率与模型效果 |

- **打分规范**：建议统一约定分值方向（如 `0` 差 → `1` 好）与 `name` 命名（如 `faithfulness`、`user_thumbs_up`），并在 CI 中对比核心指标均值退化阈值后再允许发布新 Prompt。

## 常见问题排错与官方文档

### 常见问题与排错速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["langfuse-docs","langfuse-self-hosting","langfuse-otel"]} -->

| 现象 / 报错 | 常见根因 | 解决方案 |
| :--- | :--- | :--- |
| **脚本或 Serverless 请求在 UI 看不到 Trace** | SDK 默认异步批处理上报，进程退出前缓冲区未发出 | 退出前调用 `langfuse.flush()`（长期服务在关闭钩子调用 `shutdown()`） |
| **上报接口返回 `401 Unauthorized`** | API Key 所在区域与 `LANGFUSE_BASE_URL` 不匹配（例如在 US 区建的 Key 打到 EU 默认域名） | 核对控制台 URL 并显式设置 `LANGFUSE_BASE_URL`（EU / US / JP / 自托管地址） |
| **v3 Docker Compose 启动后 ClickHouse 频繁重启** | 宿主机可用内存不足（OOM），或并发默认配置过高 | 升级至官方建议的 **≥ 4 vCPU / 16 GiB RAM**，并检查 `docker compose logs clickhouse` |
| **`ImportError: CallbackHandler` 或参数不兼容** | 混用了 SDK v2（`langfuse.callback`）与 v3+（`langfuse.langchain`）路径 | 按安装版本统一改用 `from langfuse.langchain import CallbackHandler` |
| **重装或重启 Compose 后历史数据全部丢失** | 执行了带 `-v` 的销毁命令（`docker compose down -v`） | 仅使用 `docker compose down` 停止容器，生产环境定期备份 Postgres 与 ClickHouse |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["langfuse-home","langfuse-repo","langfuse-docs","langfuse-self-hosting","langfuse-pricing","langfuse-pricing-self-host","langfuse-prompts","langfuse-otel"]} -->

- [Langfuse 官网](https://langfuse.com/) · [langfuse/langfuse GitHub 仓库](https://github.com/langfuse/langfuse)：核心源码、MIT 边界说明、Releases 与生态集成列表。
- [Langfuse 官方文档](https://langfuse.com/docs) · [OpenTelemetry 集成文档](https://langfuse.com/integrations/native/opentelemetry)：SDK v3+ API、OTLP 端点、Headers 鉴权与 100+ 框架集成指南。
- [Prompt Management 文档](https://langfuse.com/docs/prompt-management/overview)：模板变量、Label 发布、缓存与 Playground。
- [Langfuse 自托管指南](https://langfuse.com/self-hosting) · [Cloud 定价](https://langfuse.com/pricing) · [自托管定价](https://langfuse.com/pricing-self-host)：Docker Compose / Helm / Terraform 部署与商业许可说明。
- **站内关联速查**：大模型链式编排见 `/r/langchain/`；有状态 Agent 图编排见 `/r/langgraph/`；Docker Compose 操作见 `/r/compose/`；Java Spring AI 接入见 `/r/spring-ai/`。
