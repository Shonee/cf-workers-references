---
schema_version: 1
id: "notebooklm"
title: "Gemini Notebook (NotebookLM)"
category: "ai"
version: "Gemini Notebook (2026)"
lang: "zh-CN"
aliases: ["NotebookLM", "notebooklm", "Gemini Notebook", "notebook.google", "Audio Overviews", "来源锚定"]
tags: ["google", "notebooklm", "gemini-notebook", "rag", "research", "audio-overview", "ai"]
summary: "Gemini Notebook（原 NotebookLM）速查：2026 品牌演进、来源锚定低幻觉原理、Studio 音视频/导图能力、免费层与 AI 订阅配额对比及排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "notebook-home", url: "https://notebook.google/", label: "Gemini Notebook 官方入口" }
  - { id: "notebooklm-home", url: "https://notebooklm.google/", label: "NotebookLM 官方入口（兼容）" }
  - { id: "labs-home", url: "https://labs.google/", label: "Google Labs 门户" }
---

# Gemini Notebook (NotebookLM)

## 品牌演进与来源锚定（Source-Grounded）原理

### 从 NotebookLM 到 Gemini Notebook
<!--ref:card {"id":"rebrand-and-grounding","kind":"note","priority":100,"width":"wide","source_ids":["notebook-home","notebooklm-home"]} -->

```mermaid
flowchart LR
  SRC["PDF / Docs / YouTube / 网页"] --> LIB["笔记本来源库"]
  LIB --> QA["带引用溯源问答"]
  LIB --> STU["Studio 播客 / 视频 / 导图"]
```

**NotebookLM** 已于 **2026 年 7 月**正式更名为 **Gemini Notebook**（新入口 `notebook.google`，原 `notebooklm.google` 与历史笔记本数据完整保留）。与通用聊天助手最大差异在于**严格来源锚定（Source-Grounded）**：回答优先基于你上传的当前笔记本资料，并附带可点击的**原文引用编号**，大幅降低胡编乱造与幻觉。

### 与通用 Gemini / ChatGPT 对话的核心差异
<!--ref:card {"id":"vs-general-chat","kind":"comparison","priority":95,"width":"wide","source_ids":["notebook-home","notebooklm-home"]} -->

| 对比维度 | **Gemini Notebook (NotebookLM)** | **通用对话模型（Gemini / ChatGPT）** |
| :--- | :--- | :--- |
| **知识边界** | **锁定在当前笔记本上传的来源资料** | 混合预训练知识 + 联网搜索 |
| **可追溯性** | 每条结论默认挂原文引用锚点，点开直达段落 | 需额外联网或人工核查来源 |
| **核心产物** | **Audio/Video Overviews**、思维导图、学习指南、简报 | 开放式代码、写作、头脑风暴 |
| **最适合任务** | 精读论文/财报/技术规范、考试复习、大型资料库梳理 | 通用问答、编程开发、创意生成 |

## 核心 Studio 能力与输入源矩阵

### 支持的输入来源类型
<!--ref:card {"id":"input-sources","kind":"parameters","priority":90,"width":"wide","source_ids":["notebook-home","notebooklm-home"]} -->

| 输入类型 | 说明与常见限制 |
| :--- | :--- |
| **文档文件** | PDF、TXT、Markdown（单文件上限 **500,000 词或 200 MB**） |
| **Google Workspace** | Google Docs、Google Slides 直连导入 |
| **网页与视频** | 公开网页 URL、带字幕的 YouTube 公开视频链接 |
| **音频与文本** | 会议录音/访谈音频（自动转写）、手动粘贴文本 |

### Studio 派生内容与引导技巧
<!--ref:card {"id":"studio-outputs","kind":"note","priority":88,"width":"wide","source_ids":["notebook-home"]} -->

- **Audio Overviews（音频概览/双人播客）**：把晦涩文档转成自然双人对话播客，支持**自定义聚焦提示词**（如“仅面向后端工程师讲解架构取舍”）与互动追问。
- **Video Overviews（视频概览）**：将复杂材料快速转化为带节奏的可视化讲解短片。
- **结构化学习资产**：一键生成 **Study Guide（学习指南）**、**Briefing Doc（决策简报）**、**FAQ**、**Timeline（时间线）** 与 **Mind Map（思维导图）**。

## 免费层与 Google AI 订阅配额对比

### 个人免费层与 Google AI 套餐额度（2026 参考）
<!--ref:card {"id":"pricing-quotas","kind":"comparison","priority":85,"width":"wide","source_ids":["notebook-home","labs-home"]} -->

Gemini Notebook 付费权益现统一整合在 **Google AI** 订阅体系内（不再单独售卖独立订阅，以官网最新方案为准）：

| 档位 | 参考月费 | 笔记本数量上限 | 每本来源数上限 | 使用额度特点 |
| :--- | :--- | :--- | :--- | :--- |
| **Free（个人免费）** | **$0 / 月** | 最多 **100 个** | **50 个来源** | 永久免费无试用期；Audio/Video 概览按周期动态刷新额度 |
| **Google AI Plus** | 约 **$4.99 / 月** | 更高上限 | 更高上限 | 适合轻中度研究与学生用户 |
| **Google AI Pro** | 约 **$19.99 / 月** | 最多 **500 个** | **300 个来源** | 科研、产品经理与重度知识工作主力档 |
| **Google AI Ultra** | 约 **$99.99+ / 月** | 最高档上限 | 最高档上限 | 企业/重度分析与最高频生成配额 |

- 单文件硬上限仍以 **500,000 词 / 200 MB** 为基准；跨项目共享建议按主题拆分笔记本，避免单本混杂无关来源干扰引用精准度。

## 高效用法、排错与官方入口

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["notebook-home","notebooklm-home"]} -->

| 现象 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 导入网页 URL 失败或内容残缺 | 目标站存在登录墙、反爬校验或纯 JS 动态渲染 | 在浏览器打印为 PDF 或复制正文用 **Copied text** 导入 |
| YouTube 视频无法解析 | 视频未公开（私享）或缺少可用字幕轨 | 导出字幕文本或音频文件后直接上传 |
| 扫描版 PDF 问答几乎查不到内容 | 图片型 PDF 缺少可选中文字层（OCR） | 先用本地 OCR 工具生成双层 PDF，或转为文本/Markdown 后上传 |
| 来源数逼近免费层 50 个上限 | 零碎网页与短文档分散占用槽位 | 按章节合并为 1–2 个汇总 Markdown/PDF 后上传，或拆分专题笔记本 |

### 官方入口与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["notebook-home","notebooklm-home","labs-home"]} -->

- [Gemini Notebook 官方入口](https://notebook.google/) · [NotebookLM 兼容入口](https://notebooklm.google/) · [Google Labs 门户](https://labs.google/)。
- **站内关联速查**：`/r/google-ai-studio/`（自定义 RAG / Gemini API）、`/r/google-colab/`（代码与数据分析）、`/r/google-flow/`（视频生成）。
