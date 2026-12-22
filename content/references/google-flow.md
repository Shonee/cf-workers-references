---
schema_version: 1
id: "google-flow"
title: "Google Flow"
category: "ai"
version: "Google Labs / Veo 3+ & Omni"
lang: "zh-CN"
aliases: ["Google Flow", "Flow", "google-flow", "Veo", "Veo 3", "Nano Banana", "Omni Flash", "AI 视频"]
tags: ["google", "flow", "veo", "imagen", "video", "ai-labs", "filmmaking", "ai"]
summary: "Google Flow AI 视频创作工作台速查：Veo/Imagen/Omni 模型矩阵、Flow Agent 分镜、Ingredients 角色一致性、Scenes 剪辑、每日积分与省积分技巧。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "flow-home", url: "https://flow.google/", label: "Google Flow 入口" }
  - { id: "labs-home", url: "https://labs.google/", label: "Google Labs 门户" }
  - { id: "veo-docs", url: "https://deepmind.google/models/veo/", label: "DeepMind Veo 模型介绍" }
---

# Google Flow

## 定位、底层模型与工作流全景

### 从分镜策划到成片导出的创作链路
<!--ref:card {"id":"workflow-overview","kind":"note","priority":100,"width":"wide","source_ids":["flow-home","labs-home","veo-docs"]} -->

```mermaid
flowchart LR
  AGT["Flow Agent 分镜"] --> ING["Ingredients 资产"]
  ING --> GEN["Veo / Omni 生成"]
  GEN --> SCN["Scenes 剪辑导出"]
```

**Google Flow**（隶属 Google Labs，`flow.google`）是面向影视分镜、广告短片与叙事创作的一体化 AI 视频工作台，它将底层视频/图像生成模型与时间线场景拼接结合，解决“单段好看但前后镜头不连贯”的痛点。

### 底层核心模型矩阵
<!--ref:card {"id":"model-matrix","kind":"comparison","priority":95,"width":"wide","source_ids":["flow-home","veo-docs"]} -->

| 模型系列 | 职责定位 | 核心亮点 |
| :--- | :--- | :--- |
| **Veo（3 / 3.1 / 3.1 Lite）** | 旗舰视频生成引擎 | 高提示词遵循、电影感运镜、**原生同步生成环境音/音效/对白** |
| **Imagen / Nano Banana** | 静帧与角色资产引擎 | 生成概念图、关键帧编辑，保持多角度人物/商品形象一致 |
| **Omni Flash（1.2）** | 多模态视频编辑与延长 | 支撑 **Omni Extend** 续写、高一致性重绘与按时长计费 |
| **Omni 360p（草稿档）** | 低成本快速试镜 | 积分消耗约为 720p 的 **1/3**，定稿前先跑通构图与节奏 |

## 四大生成模式与 Agent Instructions

### 四种核心视频生成模式（Ingredients）
<!--ref:card {"id":"generation-modes","kind":"parameters","priority":90,"width":"wide","source_ids":["flow-home","veo-docs"]} -->

| 生成模式 | 输入要素 | 适用创作场景 |
| :--- | :--- | :--- |
| **Text-to-Video（文生视频）** | 纯文字分镜、运镜、光影与音效提示 | 氛围空镜、概念预告片、快速创意探索 |
| **Frames-to-Video（首尾帧）** | 指定起始帧 / 结束帧图片 | 精确控制镜头起止画面与自然转场 |
| **Ingredients to Video（资产引用）** | 上传人物、产品、服装等参考图 | **锁定跨镜头角色与品牌主体一致性** |
| **Video-to-Video / Extend** | 已有生成片段或外部视频素材 | 切新机位、延长镜头时长、超分至 1080p/4K |

### Flow Agent 分镜、持续指令与 Scenes 工作区
<!--ref:card {"id":"agent-and-scenes","kind":"steps","priority":88,"width":"wide","source_ids":["flow-home"]} -->

1. **用 Flow Agent 规划脚本**：先和内置 Agent 对话拆解故事板与逐镜 Prompt，而不是盲目抽卡生成。
2. **设定 Agent Instructions（持续规则）**：在项目级写入品牌规范、美术风格或文字渲染约束，避免多轮对话后风格漂移。
3. **在 Scenes 工作区串联成片**：按时间线排序已确认镜头、裁剪节奏、衔接转场并统一导出成片。

## 积分体系、订阅档位与省积分工作流

### 每日免费积分与 Google AI 订阅额度
<!--ref:card {"id":"credits-and-tiers","kind":"comparison","priority":85,"width":"wide","source_ids":["flow-home","labs-home"]} -->

以下积分额度为 **2026 参考值**，实际消耗速率请在 Flow 生成框设置内实时预览：

| 账户档位 | 积分 / 额度概况 | 适用人群 |
| :--- | :--- | :--- |
| **免费用户（Free）** | **每日 50 免费积分** | 体验 Veo / Omni 基础生成与短镜头试玩 |
| **Google AI Plus** | 含月度额外积分包 | 轻量自媒体短视频创作 |
| **Google AI Pro** | 约 **1,000 额外积分 / 月** | 多镜头短片与常规创作者 |
| **Google AI Ultra** | **10,000 – 25,000+ 额外积分 / 月** | 专业工作室、高频 1080p/4K 渲染 |

### 省积分三步法与电影感 Prompt 清单
<!--ref:card {"id":"prompt-and-cost-tips","kind":"example","priority":82,"width":"wide","source_ids":["veo-docs","flow-home"]} -->

- **省积分三步法**：① 先用 `Omni 360p` 或 `Veo Lite` 验证构图与动作（消耗约 1/3）；② 锁定满意片段后再用 `Ingredients` 微调细节；③ 仅对最终入选镜头升档渲染 `1080p/4K`。
- **高质量分镜 Prompt 五要素模板**：

```text
[主体与服饰] 一位穿深蓝工装夹克的咖啡师
[动作与情绪] 专注地将拉花牛奶缓慢注入陶瓷杯，蒸汽缓缓升起
[景别与运镜] 近景侧拍，镜头缓慢推进（slow dolly-in），浅景深
[光线与影调] 清晨暖色侧逆光穿过百叶窗，电影胶片颗粒质感
[原生音频] 安静的咖啡馆环境音、轻柔奶泡嘶嘶声，无背景人声
```

## 常见问题排错与官方入口

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["flow-home","labs-home","veo-docs"]} -->

| 现象 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 跨镜头人物脸型或服装频繁变化 | 纯靠文本重复描述人物特征 | 先用 Imagen/Nano Banana 定稿多角度参考图，改用 **Ingredients to Video** |
| 积分消耗远超预期 | 初期测试直接开最高画质与长时长 | 先切 `Omni 360p` 跑草稿，确认运镜后再做高分辨率出片 |
| 提示当前地区或账号无法访问 | Google Labs / Flow 分地区灰度开放 | 核对账号年龄/地区设置及支持国家列表，或改用 API 侧 `/r/google-ai-studio/` |
| 画面文字出现乱码或错拼 | 生成模型对长英文/中文文本稳定性有限 | 尽量减少画面内复杂文字，或在 **Agent Instructions** 加约束并留到后期剪辑叠加字幕 |

### 官方入口与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["flow-home","labs-home","veo-docs"]} -->

- [Google Flow 入口](https://flow.google/) · [Google Labs 门户](https://labs.google/) · [DeepMind Veo 模型介绍](https://deepmind.google/models/veo/)。
- **站内关联速查**：`/r/google-flow-music/`（AI 原创配乐与人声分轨）、`/r/google-ai-studio/`（程序化调用 Gemini/Veo API）、`/r/notebooklm/`（剧本素材研读）。
