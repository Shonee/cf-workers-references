---
schema_version: 1
id: "google-flow-music"
title: "Google Flow Music"
category: "ai"
version: "Google Labs / Lyria 3.5–4"
lang: "zh-CN"
aliases: ["Google Flow Music", "Flow Music", "google-flow-music", "Lyria", "Lyria 4", "MusicFX", "AI 音乐"]
tags: ["google", "flow-music", "lyria", "music", "audio", "stems", "ai-labs", "ai"]
summary: "Google Flow Music AI 音乐工作室速查：Lyria 4 48kHz 立体声底座、Personal Producer 对话编曲、多模态输入、Stem 分轨编辑与跨语种人声翻译。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "flowmusic-home", url: "https://flowmusic.google/", label: "Google Flow Music 入口" }
  - { id: "labs-home", url: "https://labs.google/", label: "Google Labs 门户" }
  - { id: "lyria-docs", url: "https://deepmind.google/models/lyria/", label: "DeepMind Lyria 音乐模型介绍" }
---

# Google Flow Music

## 定位与 Lyria 音乐生成底座

### 对话式音乐工作室链路
<!--ref:card {"id":"studio-overview","kind":"note","priority":100,"width":"wide","source_ids":["flowmusic-home","lyria-docs"]} -->

```mermaid
flowchart LR
  IN["文本 / 图片 / 哼唱"] --> PROD["Personal Producer 对话"]
  PROD --> LYR["Lyria 4 48kHz 渲染"]
  LYR --> STEM["Stem 分轨与精修"]
```

**Google Flow Music**（`flowmusic.google`）是 Google Labs 推出的 AI 交互式音乐创作工作室，基于 DeepMind **Lyria** 系列（演进至 **Lyria 3.5 / Lyria 4**），不再局限于“一次性抽卡出歌”，而是支持持续对话修改编曲、分轨拆解与局部重绘。

### 生态内音频能力分工对比
<!--ref:card {"id":"audio-comparison","kind":"comparison","priority":95,"width":"wide","source_ids":["flowmusic-home","labs-home","lyria-docs"]} -->

| 工具 / 入口 | 定位与核心特点 | 适用场景 |
| :--- | :--- | :--- |
| **Google Flow Music** | 完整歌曲创作、**48kHz 立体声**、多轮制作人对话与 **Stem 分轨** | 原创配乐、Demo 编曲、翻唱与风格混音 |
| **Google Flow（Veo 原生音）** | 随视频画面同步生成环境音、音效与人物对白 | 短片镜头对白与物理音效直出（`/r/google-flow/`） |
| **Google AI Studio / API** | 面向开发者的模型调用接口 | 将音频/音乐生成能力嵌入自有应用（`/r/google-ai-studio/`） |

## 多模态输入与 Agentic 制作人对话

### 三大输入方式（Text / Visual / Sing-to-Song）
<!--ref:card {"id":"multimodal-inputs","kind":"parameters","priority":90,"width":"wide","source_ids":["flowmusic-home","lyria-docs"]} -->

| 输入模态 | 玩法说明 | 典型示例 |
| :--- | :--- | :--- |
| **文本情绪 + 自定义歌词** | 描述曲风、BPM、情绪氛围或直接粘贴分段歌词 | `"sunlit house for a 7am espresso, 122 BPM"` |
| **图片灵感驱动** | 上传照片、海报或电影剧照作为氛围锚点 | 上传霓虹雨夜街拍，自动匹配复古 Synthwave 质感 |
| **哼唱 / 语音备忘录 / 吉他 Riff** | 上传自录哼唱旋律或单乐器片段（Sing-to-Song） | 由 AI 补齐完整鼓组、贝斯、和弦与副歌编排 |

### Personal Producer 多轮迭代指令示例
<!--ref:card {"id":"producer-chat-examples","kind":"example","priority":88,"width":"wide","source_ids":["flowmusic-home"]} -->

区别于单次提示词重抽，你可以在同一会话里像和制作人沟通一样下达增量指令：

```text
第 1 轮：生成一首轻快温暖的 City Pop 城市通勤配乐，主歌留白多一点。
第 2 轮：把副歌的贝斯再做得有弹性一些（make the bass punchier）。
第 3 轮：第二段主歌去掉鼓组（drop the drums for verse 2），只留电钢琴和人声。
第 4 轮：把尾奏拉长 8 小节并做柔和淡出（write a longer outro with fade-out）。
```

- **提示技巧**：每次对话尽量**只提 1–2 个明确改动**，并指定具体段落（Intro / Verse 1 / Chorus / Bridge / Outro），模型对结构化修改的遵循度远高于笼统评价。

## 精细编辑：分轨（Stems）、局部重绘与跨语种翻唱

### 四大高阶编辑能力
<!--ref:card {"id":"granular-editing","kind":"parameters","priority":85,"width":"wide","source_ids":["flowmusic-home","lyria-docs"]} -->

| 编辑能力 | 具体效果 | 常见后期用途 |
| :--- | :--- | :--- |
| **Stem 分轨隔离** | 自动分离人声、鼓组、贝斯与其他乐器轨道 | 导出进 DAW（Logic / Ableton / FL）精混或单独替换乐器 |
| **局部重绘（Inpainting）** | 只重写某一段歌词或旋律，保留其余部分 | 修正不满意的单句主歌而不用重做整首 |
| **中途切换风格** | 保留原有 Hook/和弦进行，替换曲风外壳 | 把木吉他弹唱一键翻转成 Latin House 或 R&B |
| **跨语种人声翻译** | 将歌词翻译为其他语言演唱 | **尽量保留原曲旋律、节奏与情绪张力** |

### 常用风格关键词配方表
<!--ref:card {"id":"prompt-recipes","kind":"example","priority":82,"width":"wide","source_ids":["lyria-docs"]} -->

| 视频 / 项目场景 | 推荐音乐 Prompt 组合要素 |
| :--- | :--- |
| **科技产品宣传片** | `clean electronic ambient, pulsing arpeggio, subtle sub-bass, 110 BPM, instrumental` |
| **知识科普 / 播客片头** | `warm lo-fi Rhodes chords, crisp light snare, cozy acoustic guitar, no vocals` |
| **情绪转折 / 电影感高潮** | `cinematic orchestral hybrid, solo cello intro building to brass swell and percussion` |

## 排错与官方入口

### 常见问题与版权/水印说明
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["flowmusic-home","lyria-docs","labs-home"]} -->

| 现象 / 疑问 | 常见原因 | 解决方案 / 合规提示 |
| :--- | :--- | :--- |
| 多轮调整后曲风跑偏、偏离初版感觉 | 单轮一次性修改了过多互相冲突的参数 | 拆分为单步指令，明确写明 `keep the chorus melody and BPM unchanged` |
| 上传哼唱或吉他录音后伴奏节奏乱 | 原始录音底噪大、速度不稳或混入人声对话 | 尽量在安静环境靠近麦克风录制，并先在提示词里标明目标 BPM |
| 商用与 AI 标识疑问 | Google 音频模型默认嵌入 **SynthID** 隐形数字水印 | 商用前请核对当前服务条款与目标发布平台的 AI 生成内容披露要求 |
| 页面提示区域暂不可用 | Google Labs 工具按国家/账号逐步放开 | 关注 `labs.google` 可用地区公告与账号区域设置 |

### 官方入口与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["flowmusic-home","labs-home","lyria-docs"]} -->

- [Google Flow Music 入口](https://flowmusic.google/) · [Google Labs 门户](https://labs.google/) · [DeepMind Lyria 模型介绍](https://deepmind.google/models/lyria/)。
- **站内关联速查**：`/r/google-flow/`（视频分镜与成片配音）、`/r/google-ai-studio/`（Gemini 多模态 API）。
