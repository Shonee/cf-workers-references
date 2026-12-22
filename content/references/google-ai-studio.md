---
schema_version: 1
id: "google-ai-studio"
title: "Google AI Studio"
category: "ai"
version: "Gemini API / google-genai"
lang: "zh-CN"
aliases: ["Google AI Studio", "AI Studio", "google-ai-studio", "Gemini API", "google-genai", "@google/genai"]
tags: ["google", "gemini", "ai-studio", "sdk", "api", "llm", "multimodal", "ai"]
summary: "Google AI Studio 与 Gemini API 速查：AI Studio vs Vertex AI 选型、免费层/付费层隐私政策与 Batch 折扣、官方 google-genai SDK 代码示例及排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "aistudio-home", url: "https://aistudio.google.com/", label: "Google AI Studio 入口" }
  - { id: "gemini-docs", url: "https://ai.google.dev/gemini-api/docs", label: "Gemini API 官方文档" }
  - { id: "gemini-pricing", url: "https://ai.google.dev/gemini-api/docs/pricing", label: "Gemini API 定价说明" }
  - { id: "py-genai", url: "https://github.com/googleapis/python-genai", label: "googleapis/python-genai 官方 SDK" }
---

# Google AI Studio

## 定位对比：AI Studio vs Vertex AI

### 从原型验证到生产上云的路径
<!--ref:card {"id":"studio-vs-vertex","kind":"note","priority":100,"width":"wide","source_ids":["aistudio-home","gemini-docs"]} -->

```mermaid
flowchart LR
  P["AI Studio 提示词原型"] --> K["获取 GEMINI_API_KEY"]
  K --> SDK["google-genai SDK 集成"]
  SDK -.-> V["Vertex AI 企业合规生产"]
```

Google AI Studio 是面向开发者的 **Gemini 多模态快速原型工作台与 API Key 签发入口**；同一套官方 `google-genai` SDK 可通过配置切换无缝衔接 **Gemini Developer API（AI Studio）** 与 **Vertex AI（GCP 企业级）**。

### 核心差异选型对比
<!--ref:card {"id":"comparison-table","kind":"comparison","priority":95,"width":"wide","source_ids":["gemini-docs","gemini-pricing"]} -->

| 对比维度 | **Google AI Studio / Gemini API** | **Vertex AI（GCP）** |
| :--- | :--- | :--- |
| **鉴权方式** | 极简 `GEMINI_API_KEY` | IAM / ADC / Workload Identity |
| **免费层** | **提供长期免费层**（限 RPM/RPD） | 仅新户试用赠金（生产按量付费） |
| **数据隐私** | 免费层可能用于改进产品；**付费层不用于训练** | 企业默认不用于训练，满足 VPC/驻留/HIPAA |
| **适用阶段** | 个人开发、Hackathon、快速原型与中小应用 | 中大型企业生产、强合规审计与 SLA 需求 |

## 免费层 vs 付费层隐私与配额

### 配额、隐私条款与 Batch API 折扣
<!--ref:card {"id":"pricing-and-privacy","kind":"parameters","priority":90,"width":"wide","source_ids":["gemini-pricing","aistudio-home"]} -->

| 档位 | 费用与前置条件 | 数据隐私规则 | 核心权益与说明 |
| :--- | :--- | :--- | :--- |
| **Free Tier（免费层）** | **$0**（无需绑卡） | 输入输出**可能被 Google 用于改进产品**，勿传敏感/客户数据 | 适合测试指定免费模型，存在 RPM/TPM/RPD 速率上限 |
| **Paid Tier（付费层）** | 绑定结算账号（常见预充值 **$5 起**） | **数据不用于模型训练或改进产品** | 更高并发速率、生产可用、解锁全系多模态/高端模型 |
| **Batch API（批处理）** | 仅付费层可用 | 同付费层隐私保障 | 异步非实时批量任务可享约 **50% 成本折扣** |

- **查看 Key 与用量位置**：在 `aistudio.google.com` 左侧导航进入 **Get API key** 创建与管理项目密钥，在 **Dashboard → Usage / Rate limits** 查看实际 RPM/TPM 消耗与当前层级。

## 官方 `google-genai` SDK 快速接入

### 安装新 SDK 并调用文本 / 结构化输出
<!--ref:card {"id":"sdk-quickstart","kind":"example","priority":88,"width":"wide","source_ids":["gemini-docs","py-genai"]} -->

> **重要迁移提示**：旧包 `google-generativeai` 已进入弃用通道，**新项目务必统一使用 `google-genai`（Python）或 `@google/genai`（Node.js）**。

```bash
uv add google-genai          # Python 新版官方 SDK
npm install @google/genai    # JS/TS 新版官方 SDK
export GEMINI_API_KEY="AIza..."
```

```python
from pydantic import BaseModel
from google import genai
from google.genai import types

client = genai.Client()  # 自动读取 GEMINI_API_KEY

# 1. 基础文本生成
resp = client.models.generate_content(
    model="gemini-2.5-flash",  # 可按官方最新模型列表替换
    contents="用三句话解释 HTTP/3 的核心改进",
)
print(resp.text)

# 2. 强类型结构化输出（Pydantic Schema）
class ReleaseNote(BaseModel):
    title: str
    breaking: bool

structured = client.models.generate_content(
    model="gemini-2.5-flash",
    contents="升级依赖并移除旧 /v1 接口",
    config=types.GenerateContentConfig(
        response_mime_type="application/json",
        response_schema=ReleaseNote,
    ),
)
print(structured.text)
```

### 多模态生态入口与配套工具
<!--ref:card {"id":"multimodal-ecosystem","kind":"parameters","priority":84,"width":"wide","source_ids":["aistudio-home","gemini-docs"]} -->

| 能力领域 | 对应模型 / 产品入口 | 站内关联 |
| :--- | :--- | :--- |
| **文本 / 代码 / 长上下文 / 联网检索** | Gemini 系列 + Google Search Grounding | `/r/gemini-cli/`、`/r/antigravity/` |
| **图像生成与编辑** | Imagen / Nano Banana 系列 | `/r/google-flow/` |
| **视频生成与分镜** | Veo 3+ / Omni Flash | `/r/google-flow/` |
| **音乐与音频生成** | Lyria 3.5 / Lyria 4 | `/r/google-flow-music/` |
| **前端提示词快速原型（Build）** | AI Studio Build 模式（替代部分 Firebase Studio 场景） | `/r/firebase/` |

## 排错与官方文档

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["gemini-docs","gemini-pricing","py-genai"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| `429 RESOURCE_EXHAUSTED` | 触及免费层 RPM/RPD 并发上限，或高频重试雪崩 | 加入指数退避重试、批量任务改用 Batch API，或绑定付费层提升配额 |
| `User location is not supported` | 出口网络区域不在 Gemini API 支持列表内 | 检查本机/服务端代理出口地区（可参考 `/r/clash-verge/`） |
| 报错导入不到 `genai.Client` | 误装了旧版 `google-generativeai` | 卸载旧包并安装 `google-genai`（Node 装 `@google/genai`） |
| `resp.text` 返回 `None` 或空 | 触发安全过滤（Safety Filter）或纯 Tool Call 响应 | 检查 `resp.candidates[0].finish_reason` 与 `safety_ratings` |

### 官方文档与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["aistudio-home","gemini-docs","gemini-pricing","py-genai"]} -->

- [Google AI Studio 入口](https://aistudio.google.com/) · [Gemini API 文档](https://ai.google.dev/gemini-api/docs) · [定价说明](https://ai.google.dev/gemini-api/docs/pricing) · [python-genai 仓库](https://github.com/googleapis/python-genai)。
- **站内关联速查**：`/r/google-cloud/`（Vertex AI）、`/r/gemini-cli/`（终端代理）、`/r/google-flow/`（视频）、`/r/google-flow-music/`（音乐）、`/r/notebooklm/`（来源锚定研究）。
