---
schema_version: 1
id: "langchain"
title: "LangChain"
category: "ai"
version: "v0.3 / v1.x"
lang: "zh-CN"
aliases: ["LangChain", "langchain", "LCEL", "langchain-core", "langchain-openai", "RAG", "Agent 工具链"]
tags: ["ai", "langchain", "llm", "lcel", "rag", "agent", "python", "structured-output"]
summary: "LangChain 框架安装、ChatModels 与 LCEL 管道、结构化输出、工具调用与 LangChain/LangGraph/LangSmith 选型速查。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "langchain-docs", url: "https://docs.langchain.com/oss/python/langchain/overview", label: "LangChain Python 官方文档" }
  - { id: "langchain-repo", url: "https://github.com/langchain-ai/langchain", label: "langchain-ai/langchain GitHub 仓库" }
  - { id: "easy-langent", url: "https://github.com/datawhalechina/easy-langent", label: "Datawhale easy-langent 开源教程" }
---

# LangChain

## 核心定位与版本生态

### LangChain / LangGraph / LangSmith 分工边界
<!--ref:card {"id":"ecosystem-boundary","kind":"note","priority":100,"width":"wide","source_ids":["langchain-docs"]} -->

```mermaid
flowchart LR
  LC["LangChain 模型/提示/工具抽象"] --> LG["LangGraph 状态图与循环编排"]
  LG --> LS["LangSmith Trace 观测与评测"]
  LC -.-> RAG["Retriever / VectorStore"]
```

LangChain 是围绕大模型应用开发的标准化组件层与运行协议（Python & JS/TS），v0.3/v1.x 生态明确拆分为三层职责：

| 组件 | 职责定位 | 典型适用场景 |
| :--- | :--- | :--- |
| **`langchain-core`** | 底层 `Runnable` 协议、消息对象、`ChatModel`、LCEL | 统一模型切换与最小链式组合 |
| **`langchain` / Provider 包** | `init_chat_model`、`create_agent`、文档切分与集成包 | 快速接入 OpenAI/Anthropic/DeepSeek/Ollama |
| **`LangGraph`** | 有向循环状态图、Checkpointer 持久记忆、人工中断 | 多步工具循环、Multi-Agent、长任务恢复（见 `/r/langgraph/`） |
| **`LangSmith`** | 全链路 Trace、Prompt 版本管理、离线数据集评测 | 生产可观测性、回归测试与延迟/Token 分析 |

### 分层包结构与版本兼容说明
<!--ref:card {"id":"package-architecture","kind":"parameters","priority":95,"width":"wide","source_ids":["langchain-docs","langchain-repo"]} -->

自 v0.2 起 LangChain 将核心抽象与第三方集成彻底解耦，避免单包依赖膨胀（需 Python `>= 3.10` 或 Node `>= 18`）：

| 包名 | 内容与作用 | 常见用法原则 |
| :--- | :--- | :--- |
| `langchain-core` | `BaseChatModel`、`ChatPromptTemplate`、`@tool`、`Runnable` | 纯抽象层，几乎零重依赖 |
| `langchain-openai` | OpenAI 及所有 OpenAI 兼容端点（DeepSeek、vLLM、OneAPI） | 通过 `base_url` 复用接入多数国产/自建模型 |
| `langchain-anthropic` | Claude 系列模型原生适配器 | 支持 Prompt Caching 与原生 Tool Use |
| `langchain-community` | 社区维护的数百种 Loader、VectorStore 与工具 | 原型验证可用，生产优先核对独立集成包 |
| `langchain-text-splitters` | `RecursiveCharacterTextSplitter` 等文本切分器 | 独立安装即可做 RAG 预处理 |

- **迁移提示**：旧版 `LLMChain`、`ConversationBufferMemory` 与 `AgentExecutor` 已逐步让位于 **LCEL 组合** 与 **`LangGraph`（`create_react_agent` / `StateGraph`）**；新项目不要再沿用 v0.1 旧 API。

## 安装配置与模型初始化

### Python / uv 安装与环境变量
<!--ref:card {"id":"install-and-env","kind":"command","priority":90,"width":"wide","source_ids":["langchain-docs"]} -->

```bash
# 使用 uv 或 pip 安装核心包与模型适配器
uv add langchain langchain-core langchain-openai
# 可选：LangChain v1.x Agent 与 LangGraph 运行时、LangSmith 观测
uv add langgraph langsmith
```

```bash
# 必填/常用环境变量（DeepSeek / OpenAI 兼容端点示例）
export OPENAI_API_KEY="sk-..."
export OPENAI_BASE_URL="https://api.openai.com/v1"

# 可选：开启 LangSmith 全链路追踪
export LANGSMITH_TRACING="true"
export LANGSMITH_API_KEY="lsv2_pt_..."
export LANGSMITH_PROJECT="prod-assistant"
```

- 生产代码避免把 `api_key` 硬编码到源码；本地调试可将上述变量写入 `.env` 并配合 `python-dotenv` 在入口处 `load_dotenv()`，缺少关键变量时显式抛出异常以免后续静默 401。

```bash
# 快速核验已安装版本（1.x 与旧版 0.x 存在不兼容变更，建议统一使用 1.0+）
python -c "import langchain, importlib.metadata as m; print('langchain:', langchain.__version__, 'langgraph:', m.version('langgraph'))"
```

### 统一模型初始化与通用参数
<!--ref:card {"id":"model-init","kind":"example","priority":88,"width":"wide","source_ids":["langchain-docs"]} -->

`init_chat_model` 允许用统一工厂函数按 `provider:model` 字符串切换后端，也支持直连 OpenAI 兼容网关：

```python
from langchain.chat_models import init_chat_model
from langchain_openai import ChatOpenAI

# 方式一：统一工厂初始化（便于配置中心切换模型）
model = init_chat_model(
    "openai:gpt-4o-mini",
    temperature=0.2,
    timeout=30,
    max_retries=2,
)

# 方式二：接入 OpenAI 兼容接口（如 DeepSeek / vLLM / 本地网关）
compat_model = ChatOpenAI(
    model="deepseek-chat",
    base_url="https://api.deepseek.com/v1",
    api_key="sk-...",  # 或读取 OPENAI_API_KEY / DEEPSEEK_API_KEY
    temperature=0.0,
)
```

| 关键初始化参数 | 含义与建议值 | 注意事项 |
| :--- | :--- | :--- |
| `temperature` | 采样随机性；代码/结构化抽取建议 `0.0–0.2` | 部分推理模型忽略或禁用该参数 |
| `timeout` / `max_retries` | 单次请求超时（秒）与指数退避重试次数 | 线上接口务必显式设置 `timeout`，防止协程挂死 |
| `streaming` | 是否默认流式返回 | 调用 `.stream()` / `.astream()` 时自动启用流式 |

## 核心抽象与 LCEL 组合

### Prompt 模板、LCEL 管道与 Runnable 接口
<!--ref:card {"id":"lcel-runnable","kind":"example","priority":86,"width":"wide","source_ids":["langchain-docs"]} -->

所有组件（Prompt、Model、OutputParser、自定义函数）均实现 `Runnable` 接口，可通过 `|` 运算符串联并共享统一的同步/异步/流式/批处理方法：

```python
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

prompt = ChatPromptTemplate.from_messages([
    ("system", "你是资深{role}，请用简洁中文回答。"),
    ("placeholder", "{history}"),
    ("human", "{question}"),
])

chain = prompt | model | StrOutputParser()
```

| `Runnable` 标准方法 | 作用说明 | 适用场景 |
| :--- | :--- | :--- |
| `chain.invoke(input)` / `ainvoke` | 单次同步/异步执行完整链路 | 常规接口请求、后端脚本 |
| `chain.stream(input)` / `astream` | 逐 Token 或分块迭代输出 | 前端 SSE / WebSocket 打字机响应 |
| `chain.batch(inputs, config={...})` | 并发批处理列表输入（`max_concurrency` 限流） | 批量标注、离线文档清洗 |
| `chain.with_retry(...)` / `with_fallbacks(...)` | 自动重试与主备模型降级 | 高可用网关容灾 |

### 结构化输出、Tool Binding 与工具调用
<!--ref:card {"id":"tools-and-structured","kind":"example","priority":84,"width":"wide","source_ids":["langchain-docs"]} -->

现代 Agent 开发应优先使用模型原生的 **`with_structured_output`**（JSON Schema / Pydantic 校验）和 **`bind_tools`**，避免手动正则解析文本：

```python
from pydantic import BaseModel, Field
from langchain_core.tools import tool

# 1. 结构化输出（直接返回强类型 Pydantic 实例）
class IssueSummary(BaseModel):
    severity: str = Field(description="严重程度：P0/P1/P2")
    root_cause: str = Field(description="根因一句话概括")

structured_llm = model.with_structured_output(IssueSummary)
res: IssueSummary = structured_llm.invoke("生产库连接池耗尽导致 502")

# 2. 定义并绑定工具
@tool
def search_orders(order_id: str) -> str:
    """按订单号查询当前履约状态。"""
    return f"订单 {order_id} 已签收"

llm_with_tools = model.bind_tools([search_orders])
ai_msg = llm_with_tools.invoke("帮我查一下订单 ORD-9021")
# 检查 ai_msg.tool_calls -> [{"name": "search_orders", "args": {"order_id": "ORD-9021"}, ...}]
```

- `@tool` 函数的 **docstring** 与 **类型注解** 会直接生成 JSON Schema 发送给模型，描述不清是工具调用传参错误的最常见原因。

## RAG 检索与异步调用

### 文档切分、向量检索与 RunnablePassthrough
<!--ref:card {"id":"rag-pipeline","kind":"example","priority":80,"width":"wide","source_ids":["langchain-docs"]} -->

典型 RAG 检索增强链路包含「索引（切分 + Embedding 入库）」与「检索生成（Retrieve + Augment + Generate）」两段：

```python
from operator import itemgetter
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.runnables import RunnablePassthrough

splitter = RecursiveCharacterTextSplitter(chunk_size=800, chunk_overlap=120)
docs = splitter.create_documents(["你的长文档文本..."])

# 假设 retriever 为向量库生成的 BaseRetriever（如 PGVector / Chroma / Qdrant）
def format_docs(items):
    return "\n\n".join(d.page_content for d in items)

rag_chain = (
    {
        "context": itemgetter("question") | retriever | format_docs,
        "question": itemgetter("question"),
    }
    | prompt
    | model
    | StrOutputParser()
)
```

| 关键调优项 | 推荐做法 | 原因说明 |
| :--- | :--- | :--- |
| `chunk_size` / `overlap` | 常见取 `500–1000` 字符 + `10%–15%` 重叠 | 避免语义在边界处被截断 |
| `search_kwargs={"k": 4}` | 结合粗排 Top-K（10–20）+ Reranker 重排 | 减少无关上下文挤占窗口与幻觉 |
| 保留来源元数据 | 将 `doc.metadata["source"]` 随正文拼入提示词 | 便于生成可点击引用与防编造 |

### 流式事件（`astream_events`）与异步执行
<!--ref:card {"id":"streaming-events","kind":"parameters","priority":78,"width":"wide","source_ids":["langchain-docs"]} -->

当多步链或 Agent 同时包含检索、工具执行与最终 LLM 回复时，直接用 `stream()` 可能难以区分中间件结果与最终文本；使用 **`astream_events(version="v2")`** 可按事件类型精确消费：

```python
async for event in chain.astream_events({"question": "总结 SLA 规则", "role": "SRE"}, version="v2"):
    kind = event["event"]
    if kind == "on_chat_model_stream":
        chunk = event["data"]["chunk"]
        if chunk.content:
            print(chunk.content, end="", flush=True)
    elif kind == "on_tool_start":
        print(f"\n[调用工具] {event['name']}")
```

| `astream_events` 事件名 | 触发时机 | 前端典型映射 |
| :--- | :--- | :--- |
| `on_chat_model_stream` | 模型吐出增量 Token / ToolCall 分片 | 逐字渲染答案正文 |
| `on_tool_start` / `on_tool_end` | 工具函数开始/结束执行 | 展示「正在查询订单...」状态徽标 |
| `on_retriever_end` | 向量检索返回命中文档列表 | 侧边栏展示参考来源卡片 |

## 排错与官方文档

### 常见问题排查与版本避坑
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["langchain-docs","langchain-repo"]} -->

| 问题现象 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| `ImportError: cannot import name ... from 'langchain'` | v0.1 旧代码路径已迁移至 `langchain_core` 或社区包 | 按模块归属改从 `langchain_core.*` 或对应 Provider 包导入 |
| `with_structured_output` 返回 `None` 或校验失败 | 第三方兼容网关未完整支持 Tool/JSON Schema，或字段缺少描述 | 传入 `method="json_mode"` 降级测试，或补充 `Field(description=...)` |
| `bind_tools` 后模型只生成函数调用但未实际执行 | `bind_tools` 仅让模型输出 `tool_calls` JSON，不会自动循环执行工具 | 接入 LangGraph（`create_react_agent` / `ToolNode`）自动完成执行与回传 |
| 流式响应在多阶段链里混入中间检索文本 | 未区分节点来源 | 使用 `astream_events(version="v2")` 并按 `event["metadata"]["langgraph_node"]` 或 `tags` 过滤 |
| `.env` 读取为空或调用兼容网关报 401/模型不存在 | `.env` 未放项目根目录、Windows 误存为 `.env.txt`、或不同服务商模型名前缀不一致 | 显示文件扩展名确认文件名；核对服务商 `base_url` 与其专属模型 ID（部分聚合平台需带组织前缀） |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["langchain-docs","langchain-repo","easy-langent"]} -->

- [LangChain Python 官方文档](https://docs.langchain.com/oss/python/langchain/overview)：核心概念、Models、Tools、Structured Output 与集成目录。
- [langchain-ai/langchain GitHub 仓库](https://github.com/langchain-ai/langchain)：源码、`langchain-core` 发行说明与 Provider 集成包列表。
- [Datawhale easy-langent](https://github.com/datawhalechina/easy-langent)：面向初学者的中文 LangChain / LangGraph 入门与环境搭建实践教程。
- **关联速查**：有状态循环 Agent 与 Multi-Agent 编排见 `/r/langgraph/`；Java 生态对应框架见 `/r/spring-ai/`；工作流与编排对比见 `/r/process-engine/`。
