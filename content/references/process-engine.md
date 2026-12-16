---
schema_version: 1
id: "process-engine"
title: "流程引擎"
summary: "流程引擎与工作流区别、OMG BPMN 2.0/CMMN/DMN 标准、Flowable/Camunda/Operaton/Temporal 选型及三种运行模型速查。"
category: "backend"
version: "BPMN 2.0 / Flowable / Temporal"
lang: "zh-CN"
tags: ["流程引擎", "工作流", "BPMN", "后端", "架构"]
aliases: ["process-engine", "workflow", "工作流", "流程引擎", "BPMN", "CMMN", "Flowable", "Camunda", "Operaton", "Temporal", "Conductor"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-16"
last_verified_at: null
sources:
  - { id: "omg-bpmn", url: "https://www.omg.org/spec/BPMN/2.0/", label: "OMG BPMN 2.0 官方规范" }
  - { id: "flowable", url: "https://github.com/flowable/flowable-engine", label: "Flowable 开源仓库" }
  - { id: "camunda", url: "https://github.com/camunda/camunda", label: "Camunda 8 开源仓库" }
  - { id: "operaton", url: "https://github.com/operaton/operaton", label: "Operaton 开源仓库" }
  - { id: "temporal", url: "https://github.com/temporalio/temporal", label: "Temporal 开源仓库" }
  - { id: "conductor", url: "https://github.com/conductor-oss/conductor", label: "Conductor 开源仓库" }
---

# 流程引擎

## 定义背景、演进与工作流区别

### 定义背景与三代技术演进
<!--ref:card {"id":"definition-and-evolution","kind":"note","priority":100,"width":"wide","source_ids":["omg-bpmn","flowable","temporal"]} -->

```mermaid
flowchart LR
  H[硬编码状态机] --> E{运行范式分化}
  E -->|人机审批与建模| B["BPMN 内嵌/集群引擎"]
  E -->|跨服务持久化| T[代码优先工作流编排]
  B --> R["协同 DMN 规则引擎"]
```

- **解决什么痛点**：当业务从单接口变成跨部门多级审批、异步长周期等待（几天甚至数月）或跨多微服务的分布式事务时，硬编码 `status` 枚举和定时扫描会迅速失控。流程引擎把 **状态持久化、超时补偿、人工待办与流转审计** 抽离为通用运行时。

### 工作流（Workflow）与流程引擎的关系与四大流派对比
<!--ref:card {"id":"workflow-vs-process-engine","kind":"comparison","priority":98,"width":"wide","source_ids":["flowable","temporal","conductor"]} -->

- **概念关系**：**工作流（Workflow）是业务层面对“谁按什么顺序做什么、何时跳转与等待”的流程抽象**；**流程引擎（Process Engine）则是解析、调度并持久化执行这些流转规则的软件内核**（常把流程编排、人工审批与任务队列统称为工作流系统）。

| 流派类别 | 典型代表 | 建模方式 | 核心强项 | 常见误用 |
| --- | --- | --- | --- | --- |
| **BPMN 业务流程引擎** | Flowable、Camunda、Operaton | 可视化 XML（BPMN 2.0） | 人工审批、会签/或签、任务中心与合规审计 | 强行用来跑超高频短延迟接口编排 |
| **代码优先持久化执行** | Temporal、Conductor | 原生代码 SDK / JSON DSL | 微服务 Saga 长事务、自动重试与故障重放恢复 | 指望开箱自带业务审批表单与组织架构 |
| **数据 / 批处理调度** | Airflow、DolphinScheduler | Python DAG / 任务依赖图 | ETL 定时跑批、大数据依赖调度 | 当作线上实时审批或订单状态机 |
| **低代码 / AI 集成流** | n8n、Dify | 拖拽节点连线 | 跨 SaaS Webhook、Prompt/RAG 自动化串联 | 替代核心交易系统的强一致审批台账 |

## 典型场景与国际标准规范

### 核心适用场景与不建议引入的边界
<!--ref:card {"id":"use-cases-and-boundaries","kind":"comparison","priority":96,"width":"wide","source_ids":["flowable","temporal"]} -->

| 场景类别 | 典型业务实例 | 是否推荐引入及选型指向 |
| --- | --- | --- |
| **企业级人工审批与流转** | 请假报销、合同法务会签、入转调离、工单派发 | **强推荐** BPMN 引擎（Flowable / Operaton / 飞书审批对接） |
| **长周期履约与分布式 Saga** | 电商下单履约、跨境清关、云资源异步开通与补偿回滚 | **强推荐** 代码优先工作流（Temporal / Conductor）或轻量状态机 |
| **非结构化知识协作案件** | 保险核赔调查、医疗多学科会诊（步骤无固定先后） | **推荐** 支持 **CMMN** 案例模型的引擎（Flowable） |
| **固定 2–3 态简单状态机** | 仅有待支付 → 已支付 → 已取消的简单单表订单 | **不建议**上重型引擎，直接用代码状态机/策略模式更轻量 |

### OMG 国际核心标准：BPMN 2.0 / CMMN / DMN / WfMC
<!--ref:card {"id":"industry-standards","kind":"parameters","priority":98,"width":"wide","source_ids":["omg-bpmn"]} -->

| 规范标准 | 制定组织 | 核心建模元素与职责定位 |
| --- | --- | --- |
| **BPMN 2.0** | OMG | 全球通用流程图标准：Event（事件）、Activity（User/Service Task）、Gateway（排他/并行/包容网关）、Sequence Flow |
| **CMMN 1.1** | OMG | 案例管理模型：面向非固定顺序的知识型工作，由阶段（Stage）、里程碑（Milestone）与人工自主激活任务驱动 |
| **DMN 1.3+ / FEEL** | OMG | 决策表标准：将复杂分支判断从流程图剥离成独立规则表，详述见 `/r/rule-engine/` |
| **WfMC 参考模型** | WfMC | 早期经典工作流参考架构，定义了流程定义、客户端 API、应用调用与审计监控五大接口 |

## 头部商业产品与开源项目全景

### 头部商业套件与国内企业生态
<!--ref:card {"id":"commercial-and-enterprise","kind":"comparison","priority":94,"width":"wide","source_ids":["camunda","flowable"]} -->

| 商业方案 / 平台 | 代表厂商 | 产品定位与适配场景 |
| --- | --- | --- |
| **Camunda 8 Enterprise** | Camunda | 云原生分布式 BPMN + Zeebe 集群、Tasklist、Operate 与商业治理控制台 |
| **Flowable Work / Engage** | Flowable | 在 Apache-2.0 内核之上提供低代码表单、多渠道对话与企业设计器套件 |
| **Pega / Appian / IBM BAW** | 传统海外 BPM | 金融/电信超大型组织端到端流程与低代码企业应用平台 |
| **钉钉 / 飞书开放审批** | 国内协同办公 | 组织架构与 IM 通知天然打通，适合直接承接日常办公审批或集成自研底层引擎 |

### 主流开源 / Source-Available 项目选型对比
<!--ref:card {"id":"open-source-matrix","kind":"comparison","priority":100,"width":"wide","source_ids":["flowable","camunda","operaton","temporal","conductor"]} -->

| 开源项目 | 主要语言 | 支持标准 / 模型 | 开源许可与关键边界 |
| --- | --- | --- | --- |
| **Flowable** | Java | BPMN 2.0、CMMN、DMN | **Apache-2.0**；Java/Spring 首选基线（Boot 3 选 v7 线，Boot 4 选 v8 线） |
| **Camunda 8 (Zeebe)** | Java / Go 多语言 Worker | BPMN 2.0、DMN（去掉 CMMN） | **Source-Available**（Camunda License 1.0，生产自建需核对商业授权） |
| **Operaton** | Java | BPMN 2.0、CMMN、DMN | **Apache-2.0**；Camunda 7 Community 结束生命周期后的社区延续分支 |
| **Activiti / Apache KIE** | Java | BPMN 2.0 / DMN | **Apache-2.0**；KIE 生态下的 jBPM 与云原生编译型 Kogito 适合深度规则协同 |
| **Temporal** | Go / Java / Python / TS | Code-First 持久化代码 | **MIT**；代码即流程，高并发 Saga 与分布式可靠执行事实标准 |
| **Conductor** | Java 核心 + 多语言 | JSON DSL + Code SDK | **Apache-2.0**；源自 Netflix，适合 API 编排与多语言微服务 Worker |
| **Warm-Flow（国产轻量）** | Java | JSON 自研简明定义 | **Apache-2.0**；贴合国内加签/转办/驳回与快速内嵌审批需求 |

- 前端开源流程画布生态常搭配 **`bpmn-js`**（严格 BPMN XML）、**LogicFlow** 或 **React Flow** 自建可视化建模器。

## 三种运行模型与最小落地范式

### 内嵌共享库 vs 独立编排集群 vs 编译为微服务
<!--ref:card {"id":"runtime-architectures","kind":"note","priority":95,"width":"wide","source_ids":["flowable","camunda"]} -->

1. **内嵌共享关系数据库（Flowable / Operaton）**：流程表（`ACT_RU_*` / `ACT_HI_*`）与业务表同库共享本地 Spring 事务，调试与落地成本最低；代价是高并发下历史表增长与数据库锁会成为水平扩展上限。
2. **独立分布式编排集群（Camunda 8 / Temporal / Conductor）**：引擎与业务服务彻底解耦，通过事件流与 Worker 长轮询通信，横向吞吐极高且跨语言；代价是需维护集群组件，并采用异步 Outbox 与幂等保障一致性。
3. **模型编译为云原生微服务（Apache KIE Kogito）**：构建期将 BPMN/DMN 直接代码生成进 Quarkus / Spring Boot 应用，消除运行时模型解释开销。

### Flowable 核心 Service 与 Temporal 代码工作流最小范式
<!--ref:card {"id":"minimal-code-demos","kind":"example","priority":92,"width":"wide","source_ids":["flowable","temporal"]} -->

```java
// 1) Flowable 五大核心 Service（Repository / Runtime / Task / History / Management）
ProcessInstance pi = runtimeService.startProcessInstanceByKey("expenseApproval",
    Map.of("amount", 1500, "applicant", "u1001"));

List<Task> todo = taskService.createTaskQuery().taskAssignee("mgr_01").list();
taskService.complete(todo.get(0).getId(), Map.of("approved", true));
```

```java
// 2) Temporal 代码优先（持久化工作流）：崩溃重启自动重放事件历史恢复状态
@WorkflowInterface
public interface OrderWorkflow {
    @WorkflowMethod void processOrder(String orderId);
}
// Workflow 确定性实现内按顺序调用 Activity（禁直接用 Random/当前时间），自动保证重试与断点恢复
```

## 选型避坑与权威参考资料

### 选型决策清单与高频踩坑排查表
<!--ref:card {"id":"selection-and-pitfalls","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["flowable","camunda","temporal"]} -->

- **快速决策**：① 要国内审批/会签/OA、Spring 内嵌且彻底 Apache 开源 → **Flowable / Operaton**；② 要微服务跨语言编排与零丢失 Saga → **Temporal / Conductor**；③ 要云原生大规模集群且具备商业预算 → **Camunda 8**。

| 常见误区 / 故障 | 原因分析 | 规避与修复方案 |
| --- | --- | --- |
| 新项目仍选 Camunda 7 Community Edition | Camunda 7 社区版已结束维护（EOL） | 新立项优先 **Flowable**、社区分支 **Operaton** 或评估 Camunda 8 |
| 上线几个月后流程查询越来越慢 | `ACT_HI_*` 历史明细表无限膨胀且缺索引清理 | 设置合适 `history-level`（如 `audit`），定期归档已结束流程历史 |
| 把大 JSON/文件字节直接塞进流程变量 | `ACT_GE_BYTEARRAY` 频繁读写拖垮引擎序列化与 DB IO | 流程变量只存 **ID、状态与决策标量**，业务大对象存独立业务表 |
| 在流程任务监听器直接发外部 HTTP 请求并混入本地 DB 事务 | 外部超时拖死数据库连接池，回滚时外部已无法撤销 | 采用异步 Service Task / Outbox 消息表 + 幂等重试隔离副作用 |

### 官方标准与开源项目入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["omg-bpmn","flowable","camunda","operaton","temporal","conductor"]} -->

- [OMG BPMN 2.0 官方规范](https://www.omg.org/spec/BPMN/2.0/)：业务流程模型与标记符号权威标准文本。
- [Flowable](https://github.com/flowable/flowable-engine) · [Operaton](https://github.com/operaton/operaton) · [Camunda 8](https://github.com/camunda/camunda)：三大主流 BPMN 流程引擎开源仓库与版本说明。
- [Temporal](https://github.com/temporalio/temporal) · [Conductor](https://github.com/conductor-oss/conductor)：代码优先与分布式微服务工作流编排仓库。
- **姊妹篇速查**：决策判定、DMN 决策表与分支规则解耦详见 `/r/rule-engine/`；Spring Boot 集成详见 `/r/spring-boot/`。
