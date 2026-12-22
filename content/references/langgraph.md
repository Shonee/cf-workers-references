---
schema_version: 1
id: "langgraph"
title: "LangGraph"
category: "ai"
version: "v0.2+ / v1.x"
lang: "zh-CN"
aliases: ["LangGraph", "langgraph", "StateGraph", "LangGraph Studio", "Checkpointer", "Human-in-the-loop"]
tags: ["ai", "langgraph", "agent", "state-machine", "workflow", "hitl", "python", "multi-agent"]
summary: "LangGraph 有状态 Agent 图编排：StateGraph 节点与条件边、ReAct 闭环、Checkpointer 记忆持久化、interrupt 人工审批、Multi-Agent 与 LangGraph Studio 速查。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "langgraph-docs", url: "https://docs.langchain.com/oss/python/langgraph/overview", label: "LangGraph Python 官方文档" }
  - { id: "langgraph-repo", url: "https://github.com/langchain-ai/langgraph", label: "langchain-ai/langgraph GitHub 仓库" }
  - { id: "runoob-langgraph", url: "https://www.runoob.com/ai-agent/langgraph-quick-start.html", label: "菜鸟教程 LangGraph 快速入门" }
  - { id: "easy-langent", url: "https://github.com/datawhalechina/easy-langent", label: "Datawhale easy-langent 开源教程" }
---

# LangGraph

## 核心模型与适用场景

### 为什么需要图结构状态机（vs 传统 Chain）
<!--ref:card {"id":"core-model","kind":"note","priority":100,"width":"wide","source_ids":["langgraph-docs","runoob-langgraph"]} -->

```mermaid
flowchart LR
  S["START"] --> A["agent 推理"]
  A -->|"tool_calls"| T["tools 执行"]
  T --> A
  A -->|"完成"| E["END"]
```

LangGraph 将 Agent 工作流建模为**可包含循环的有向图（StateGraph）**。传统 DAG/LCEL 链只能单向流转，一旦遇到「模型思考 → 调工具 → 观察报错 → 修正参数再调」或「人工审批后从断点续跑」，必须依靠显式的状态归约与图控制流：

| 核心要素 | 作用说明 | 关键原语 |
| :--- | :--- | :--- |
| **State（共享状态）** | 贯穿整张图的强类型上下文，支持按字段自定义合并器（Reducer） | `TypedDict` / Pydantic + `Annotated[list, add_messages]` |
| **Node（节点）** | 接收当前 `State` 并返回部分更新字典的同步或异步函数 | `graph.add_node("agent", call_model)`、`ToolNode` |
| **Edge（普通边 / 条件边）** | 决定下一跳去向，实现循环、重试与分支路由 | `START` / `END`、`add_edge`、`add_conditional_edges` |
| **Checkpointer（检查点）** | 每个 Superstep 自动落盘状态快照，支撑长对话、断点恢复与回溯 | `InMemorySaver`、`SqliteSaver`、`PostgresSaver` |

### 安装环境与快速最小可运行图
<!--ref:card {"id":"install-quickstart","kind":"example","priority":95,"width":"wide","source_ids":["langgraph-docs","runoob-langgraph"]} -->

```bash
# 安装 LangGraph 及常用 LangChain 模型集成
uv add langgraph langchain-core langchain-openai
# 可选：持久化存储后端与本地 Studio 开发服务器
uv add langgraph-checkpoint-sqlite langgraph-checkpoint-postgres "langgraph-cli[inmem]"
```

```python
from typing import Annotated, TypedDict
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages

class State(TypedDict):
    # add_messages 作为 Reducer：新消息追加而非覆盖历史
    messages: Annotated[list, add_messages]

def reply_node(state: State):
    last_msg = state["messages"][-1]
    return {"messages": [("assistant", f"收到：{last_msg.content}")]}

builder = StateGraph(State)
builder.add_node("reply", reply_node)
builder.add_edge(START, "reply")
builder.add_edge("reply", END)

app = builder.compile()
result = app.invoke({"messages": [("user", "你好 LangGraph")]})
```

- **多字段流水线 State 技巧**：非对话类的多步骤工作流不一定只存 `messages`，可用 `class WorkflowState(TypedDict, total=False):` 定义可选中间字段，初始 `invoke({"topic": "..."})` 只需传入口参数，后续节点逐个回写新增字段。
- **版本核验**：`langgraph` 模块本身无 `__version__` 属性，查看安装版本请用 `importlib.metadata.version("langgraph")`，并保持与 `langchain` 同为 `1.0+` 版本避免 API 不兼容。

## 状态设计、ReAct 闭环与持久化

### 手写标准 ReAct Agent 循环与 `tools_condition`
<!--ref:card {"id":"react-loop","kind":"example","priority":90,"width":"wide","source_ids":["langgraph-docs","runoob-langgraph"]} -->

在 LangGraph 中，工具调用闭环本质就是「模型节点 ↔ 工具节点」的双节点环：

```python
from typing import Annotated, TypedDict
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, START
from langgraph.graph.message import add_messages
from langgraph.prebuilt import ToolNode, tools_condition

@tool
def get_weather(city: str) -> str:
    """查询指定城市的实时天气。"""
    return f"{city}：晴，24°C"

class AgentState(TypedDict):
    messages: Annotated[list, add_messages]

llm = ChatOpenAI(model="gpt-4o-mini").bind_tools([get_weather])

def chatbot(state: AgentState):
    return {"messages": [llm.invoke(state["messages"])]}

builder = StateGraph(AgentState)
builder.add_node("chatbot", chatbot)
builder.add_node("tools", ToolNode([get_weather]))

builder.add_edge(START, "chatbot")
# 若模型输出包含 tool_calls，路由到 "tools"；否则自动终止到 END
builder.add_conditional_edges("chatbot", tools_condition)
builder.add_edge("tools", "chatbot")

graph = builder.compile()
```

- 除手工拼图外，若只需标准工具循环，也可直接用官方预构建函数 `create_react_agent(model, tools)`（或 LangChain v1 `create_agent`）一行装配完整循环。

### Checkpointer 短期记忆与跨线程持久化
<!--ref:card {"id":"checkpointer-memory","kind":"command","priority":88,"width":"wide","source_ids":["langgraph-docs","langgraph-repo"]} -->

编译图时传入 `checkpointer`，并在每次调用 `config` 中传入稳定的 `thread_id`，即可实现多轮连续对话与崩溃恢复（Time Travel 回溯某次快照重启执行）：

```python
from langgraph.checkpoint.memory import InMemorySaver

checkpointer = InMemorySaver()
graph = builder.compile(checkpointer=checkpointer)

config = {"configurable": {"thread_id": "user-session-1024"}}
graph.invoke({"messages": [("user", "我叫小明")]}, config=config)
# 同一 thread_id 下继续提问，自动携带上轮状态
res = graph.invoke({"messages": [("user", "我刚才说我叫什么？")]}, config=config)

# 查看当前状态快照与历史检查点
snapshot = graph.get_state(config)
history = list(graph.get_state_history(config))
```

| Checkpointer 实现 | 存储介质 | 适用阶段与注意事项 |
| :--- | :--- | :--- |
| `InMemorySaver` | 进程内存 | 本地调试与单元测试，进程重启数据丢失 |
| `SqliteSaver` | 本地 SQLite 文件 | 单实例轻量服务，注意同步/异步驱动差异（`AsyncSqliteSaver`） |
| `PostgresSaver` | PostgreSQL 数据库 | 生产多副本高可用部署，首次使用需调用 `.setup()` 建表 |

## 人机协同与多智能体架构

### Human-in-the-loop：`interrupt()` 与 `Command(resume=...)`
<!--ref:card {"id":"hitl-interrupt","kind":"example","priority":85,"width":"wide","source_ids":["langgraph-docs"]} -->

涉及删除数据、付款、发送外部邮件等高风险步骤时，必须在图编译配置 Checkpointer 后，在节点内部使用 **`interrupt()`** 主动挂起，等前端/审批流返回决策后再用 **`Command(resume=...)`** 唤醒继续：

```python
from langgraph.types import interrupt, Command

def human_approval_node(state: AgentState):
    # 执行到此行会立即保存快照并暂停，向调用方返回 __interrupt__ 载荷
    decision = interrupt({
        "action": "refund_order",
        "detail": "确认向客户退款 ¥299 吗？",
    })
    if decision.get("approved"):
        return {"messages": [("assistant", "审批通过，已执行退款。")]}
    return {"messages": [("assistant", "审批驳回，已取消操作。")]}

# --- 第 1 次调用：在 interrupt 处挂起 ---
res1 = graph.invoke({"messages": [("user", "退单")]}, config=config)
# 检查 res1["__interrupt__"] 展示审批弹窗

# --- 第 2 次调用：传入人工结果从断点精确恢复（切勿从头重放副作用） ---
res2 = graph.invoke(Command(resume={"approved": True}), config=config)
```

- **幂等红线**：包含 `interrupt()` 的节点被唤醒时会**重新从该节点第一行执行**（已过的 `interrupt` 调用会直接读取 `resume` 值不再挂起），因此切勿把发送邮件/扣款等不可逆 API 写在 `interrupt()` 之前。

### Multi-Agent 主流模式（Supervisor / Handoffs / Subgraph）
<!--ref:card {"id":"multi-agent-patterns","kind":"comparison","priority":82,"width":"wide","source_ids":["langgraph-docs","langgraph-repo"]} -->

| 架构模式 | 控制流特点 | 适合场景 |
| :--- | :--- | :--- |
| **Supervisor（主管调度）** | 中央主管 Agent 将子任务作为工具或路由委派给多个专家 Subagent，汇总后统一回复 | 职责清晰的多部门协作（研发 + 测试 + 文档审查） |
| **Swarm / Handoffs（接力移交）** | 各专家 Agent 通过 `Command(goto="billing_agent")` 直接把控制权和对话移交给下一个专家 | 客服路由、分诊咨询、单轮只让当前专家直接与用户对话 |
| **Subgraphs（子图嵌套）** | 把一个已编译的独立 `StateGraph` 作为父图中的一个 Node，支持状态映射隔离 | 团队分模块开发、复杂子流程独立测试与复用 |

```python
from typing import Literal
from langgraph.types import Command

def router_node(state: AgentState) -> Command[Literal["coder", "reviewer"]]:
    # 节点可直接返回 Command 同时完成「更新状态 + 动态跳转下一节点」
    return Command(
        update={"messages": [("system", "已交由编码代理处理")]},
        goto="coder",
    )
```

## 调试运行、Studio 与排错

### 流式输出与 `langgraph dev` 本地 Studio 调试
<!--ref:card {"id":"streaming-and-studio","kind":"command","priority":78,"width":"wide","source_ids":["langgraph-docs","langgraph-repo"]} -->

```python
# 按节点进度块或逐 Token 混合流式消费
for mode, chunk in graph.stream(
    {"messages": [("user", "查杭州天气")]},
    stream_mode=["updates", "messages"],
):
    print(mode, chunk)
```

```bash
# 在含 langgraph.json 的项目根目录启动本地热重载 API 与 Studio 可视化调试
npx @langchain/langgraph-cli dev
# 或使用 Python CLI：
langgraph dev
```

| `stream_mode` 参数值 | 返回粒度与用途 |
| :--- | :--- |
| `"values"` | 每次节点执行完毕后的**完整** `State` 字典 |
| `"updates"` | 仅返回当前节点产出的**增量更新**（`{node_name: delta}`） |
| `"messages"` | 实时推送 `(AIMessageChunk, metadata)`，适合前端逐字流式输出与按节点过滤 |

- 配置 `langgraph.json` 声明 `graphs` 入口路径与 `env` 文件后，可通过 LangGraph Studio 可视化单步断点、修改节点状态重放（Time Travel）以及直接暴露兼容 LangGraph Server 的 REST/SSE 接口。

### 常见运行问题与排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["langgraph-docs","langgraph-repo","runoob-langgraph"]} -->

| 现象 / 报错 | 常见根因 | 修复办法 |
| :--- | :--- | :--- |
| `GraphRecursionError: Recursion limit of 25 reached` | 条件边一直跳回自身未命中 `END`，或工具持续返回报错导致死循环 | 排查路由条件、在状态中增加步数计数器提前终止，或调用时放宽 `config={"recursion_limit": 50}` |
| `ValueError: Checkpointer requires thread_id` | 编译时挂载了 Checkpointer 但调用未传 `thread_id` | 调用时务必传入 `config={"configurable": {"thread_id": "..."}}` |
| 状态字段被后一节点直接覆盖而非追加 | `TypedDict` 字段缺少 `Annotated[..., operator.add / add_messages]` Reducer | 为需要累加的列表字段补充 Reducer 注解 |
| `interrupt()` 唤醒后前面外部请求被重复执行了两次 | `resume` 恢复时节点会从头重跑直到 `interrupt()` 处取值 | 将副作用操作移到 `interrupt()` 返回并校验通过之后执行，或拆分为独立下游节点 |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["langgraph-docs","langgraph-repo","runoob-langgraph","easy-langent"]} -->

- [LangGraph Python 官方文档](https://docs.langchain.com/oss/python/langgraph/overview)：StateGraph 核心概念、Persistence、Interrupts 与 Multi-Agent 专题。
- [langchain-ai/langgraph GitHub 仓库](https://github.com/langchain-ai/langgraph)：源码、Checkpoint 生态包与示例 Notebooks。
- [菜鸟教程 LangGraph 快速入门](https://www.runoob.com/ai-agent/langgraph-quick-start.html)：中文图结构、状态流转与最小可运行示例参考。
- [Datawhale easy-langent](https://github.com/datawhalechina/easy-langent)：中文 LangChain / LangGraph 基础入门与多步状态工作流实践教程。
- **关联速查**：模型/LCEL/Tool/RAG 基础组件见 `/r/langchain/`；流程引擎选型与区别见 `/r/process-engine/`；AI 应用编码规则见 `/r/agents-md/`。
