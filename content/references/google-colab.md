---
schema_version: 1
id: "google-colab"
title: "Google Colab"
category: "ai"
version: "Colab / Compute Units (2026)"
lang: "zh-CN"
aliases: ["Google Colab", "Colab", "google-colab", "Colaboratory", "Compute Units", "Colab VS Code"]
tags: ["google", "colab", "jupyter", "gpu", "tpu", "python", "ml", "ai"]
summary: "Google Colab 云端 Notebook 速查：GPU/TPU 硬件选型、Free/Pro/Pro+ Compute Units 计费与 90 天有效期、Drive 挂载、Secrets 与官方 VS Code 扩展。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "colab-home", url: "https://colab.research.google.com/", label: "Google Colab 入口" }
  - { id: "colab-signup", url: "https://colab.research.google.com/signup", label: "Colab 方案与 Compute Units 定价" }
  - { id: "colab-faq", url: "https://research.google.com/colaboratory/faq.html", label: "Colab 官方 FAQ" }
---

# Google Colab

## 运行时架构与硬件算力选择

### 云端 Notebook 执行链路
<!--ref:card {"id":"architecture","kind":"note","priority":100,"width":"wide","source_ids":["colab-home","colab-faq"]} -->

```mermaid
flowchart LR
  UI["浏览器 / VS Code"] --> K["Colab 托管 Kernel"]
  K --> HW["T4 / L4 / A100 / TPU"]
  K -.-> DRV["Google Drive 持久化"]
```

Google Colab 是开箱即用的云端托管 Jupyter 环境，预装 PyTorch、JAX、TensorFlow 与常用数据科学包；**注意 `/content` 本地磁盘是临时的**，断连或回收虚拟机后数据会清空，重要权重与数据集必须存到 Google Drive 或对象存储。

### 常见 GPU / TPU 硬件选型对比
<!--ref:card {"id":"hardware-matrix","kind":"comparison","priority":95,"width":"wide","source_ids":["colab-signup","colab-faq"]} -->

| 加速器 | 典型定位 | 适用场景 | 算力单元（CU）消耗特征 |
| :--- | :--- | :--- | :--- |
| **CPU** | 轻量脚本、数据清洗 | 无需 CUDA 加速的常规 Python 任务 | 极低 / 免费可用 |
| **NVIDIA T4** | 免费层主流基线 GPU | 小模型推理、教学演示、LoRA 轻调优 | 免费层按可用性分配；付费消耗较低 |
| **NVIDIA L4** | 现代中端性价比 GPU | 中小模型微调、扩散模型生图/视频推理 | 中等（比 A100 更省 CU） |
| **NVIDIA A100（40/80GB）** | 旗舰大显存 GPU | 大参数 LLM 微调、高并发训练与重负载 | 较高（训练完务必及时断开 Runtime） |
| **TPU（如 v5e）** | Google 定制张量芯片 | JAX / Flax / 特定适配的大规模张量训练 | 需代码适配 TPU 后端 |

## 套餐、Compute Units 计费与额度

### Free / Pay As You Go / Pro / Pro+ 方案对比
<!--ref:card {"id":"pricing-tiers","kind":"comparison","priority":90,"width":"wide","source_ids":["colab-signup","colab-faq"]} -->

Colab 采用 **Compute Units（CU，算力单元）** 机制扣除高阶硬件与时长费用（**2026 参考定价，以官方 signup 页为准**）：

| 方案 | 价格 | 月度 / 单次 CU | 关键能力差异 |
| :--- | :--- | :--- | :--- |
| **Free** | **$0** | 无固定 CU | 动态分配基础 GPU（多为 T4），空闲/超时限制较严 |
| **Pay As You Go** | **$9.99 / 100 CU**（或 **$49.99 / 500 CU**） | 按需单次充值 | 无月租，适合偶尔临时跑大显存任务 |
| **Colab Pro** | **$9.99 / 月** | **100 CU / 月** | 更高内存运行时、优先抢占更快 GPU 与 AI 编程额度 |
| **Colab Pro+** | **$49.99 / 月** | **600 CU / 月**（100+500） | 最高优先级 GPU，支持**关闭浏览器后最长 24 小时后台执行** |

- **有效期与查看路径**：无论购买还是月度发放的 Compute Units 通常 **90 天后过期**；余额归零后自动回落至免费层限制。可在右上角 **Resources（资源监控）→ View resources** 查看剩余 CU 与当前实例每小时消耗速率。

## 高频技巧：Drive 挂载、Secrets 与 VS Code 扩展

### 挂载 Drive、读取 Secrets 与魔法命令
<!--ref:card {"id":"drive-secrets-magic","kind":"example","priority":88,"width":"wide","source_ids":["colab-faq"]} -->

```python
# 1. 挂载 Google Drive 持久化模型权重与数据集
from google.colab import drive
drive.mount("/content/drive")

# 2. 从左侧钥匙图标 Secrets 安全读取 API Key（严禁硬编码到 .ipynb 提交 GitHub）
import os
from google.colab import userdata
os.environ["GEMINI_API_KEY"] = userdata.get("GEMINI_API_KEY")
```

| 魔法 / Shell 命令 | 用途说明 |
| :--- | :--- |
| `!nvidia-smi` | 确认实际分配的 GPU 型号、显存容量与占用率 |
| `%pip install -q <pkg>` | 在当前 Kernel 环境下装包（优于 `!pip`） |
| `%%writefile app.py` | 将单元格内容直接写入文件系统为 `.py` 脚本 |
| `%%timeit` | 快速基准测试单段代码耗时 |
| `%load_ext tensorboard` | 在 Notebook 内嵌 TensorBoard 实时查看训练曲线 |

### 官方 Google Colab VS Code 扩展接入步骤
<!--ref:card {"id":"vscode-extension","kind":"steps","priority":84,"width":"wide","source_ids":["colab-home"]} -->

1. 在本地 VS Code 扩展商店（`Cmd/Ctrl + Shift + X`）搜索并安装官方 **Google Colab** 插件（发布者：Google）。
2. 打开任意本地 `.ipynb` Notebook 文件，保留本地 Git、终端与 AI 插件工作流。
3. 点击右上角 **Select Kernel（选择内核）→ Colab**，完成 Google 账号 OAuth 授权。
4. 按需选择云端运行时规格（CPU / T4 / L4 / A100 / TPU），即可在本地编辑器直连云端算力运行。

## 排错与官方文档

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["colab-faq","colab-signup"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 重连后 `/content` 下的文件与权重全部消失 | Colab 虚拟机是无状态临时实例 | 定期 checkpoint 写入 `/content/drive/MyDrive/` 或上传 GCS/HF |
| `NotebookAccessError`（读取 Secrets 失败） | 未在左侧 **Secrets** 开启对应 Notebook 的 **Notebook access** 开关，或非交互式导出运行 | 打开开关；本地运行改用环境变量或 `.env` |
| 训练中途 `CUDA out of memory` | `batch_size` 过大或前一次异常未释放显存 | 调小 batch、启用 `fp16/bf16` + 梯度累积，或 **Runtime → Restart session** |
| CU 余额掉得特别快 | 用完 A100/L4 后只是关标签页，未断开 Runtime | 点击 **Runtime → Disconnect and delete runtime** 立即释放计费实例 |

### 官方文档与站内关联
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["colab-home","colab-signup","colab-faq"]} -->

- [Google Colab 入口](https://colab.research.google.com/) · [方案与 CU 定价](https://colab.research.google.com/signup) · [官方 FAQ](https://research.google.com/colaboratory/faq.html)。
- **站内关联速查**：`/r/python/`（环境与国内源）、`/r/google-ai-studio/`（免训练直接调 Gemini API）、`/r/google-cloud/`（生产部署）。
