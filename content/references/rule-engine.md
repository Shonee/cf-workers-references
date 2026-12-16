---
schema_version: 1
id: "rule-engine"
title: "规则引擎"
summary: "规则引擎（BRMS）定义背景、Rete/Phreak/编译表达式算法、OMG DMN 标准、Drools/LiteFlow/QLExpress/GoRules 选型及流程协同速查。"
category: "backend"
version: "DMN / Drools / LiteFlow / ZEN"
lang: "zh-CN"
tags: ["规则引擎", "DMN", "Drools", "LiteFlow", "风控"]
aliases: ["rule-engine", "规则引擎", "BRMS", "DMN", "Rete", "Phreak", "Drools", "LiteFlow", "QLExpress", "AviatorScript", "GoRules"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-16"
last_verified_at: null
sources:
  - { id: "omg-dmn", url: "https://www.omg.org/spec/DMN/", label: "OMG DMN 官方规范" }
  - { id: "drools-docs", url: "https://docs.drools.org/", label: "Drools 官方文档" }
  - { id: "drools-repo", url: "https://github.com/apache/incubator-kie-drools", label: "Apache KIE Drools 仓库" }
  - { id: "liteflow", url: "https://github.com/dromara/liteflow", label: "LiteFlow 开源仓库" }
  - { id: "qlexpress", url: "https://github.com/alibaba/QLExpress", label: "阿里 QLExpress 仓库" }
  - { id: "aviator", url: "https://github.com/killme2008/aviatorscript", label: "AviatorScript 仓库" }
  - { id: "gorules-zen", url: "https://github.com/gorules/zen", label: "GoRules ZEN Engine 仓库" }
  - { id: "json-rules", url: "https://github.com/CacheControl/json-rules-engine", label: "json-rules-engine 仓库" }
---

# 规则引擎

## 定义背景、演进与典型场景

### 定义背景与解耦 `if/else` 的核心价值
<!--ref:card {"id":"definition-and-value","kind":"note","priority":100,"width":"wide","source_ids":["omg-dmn","drools-docs"]} -->

```mermaid
flowchart LR
  F["输入事实 Fact"] --> M{"匹配器 (Rete / 决策表)"}
  R[规则库热更新] -.刷新.-> M
  M --> C[冲突消解排序]
  C --> O[输出决策结果]
```

- **产生背景**：促销叠加、金融反欺诈与保险核保规则往往一周一变，硬编码进深层嵌套 `if/else` 会导致每次调参都要修改业务代码并全量发版测试。规则引擎将 **“业务事实数据（Fact）”与“判定规则逻辑（Rule）”彻底分离**，实现规则可视化配置、热生效与决策可追溯审计。

### 六大典型使用场景与 4 档复杂度梯度选型
<!--ref:card {"id":"use-cases-and-tiers","kind":"comparison","priority":98,"width":"wide","source_ids":["drools-docs","liteflow","qlexpress"]} -->

| 场景 / 复杂度梯度 | 典型业务落地 | 推荐技术路线 |
| --- | --- | --- |
| **金融风控与反欺诈** | 授信评分卡、黑名单过滤、交易盗刷拦截、多指标组合拦截 | **Drools**、**GoRules (ZEN)** 或 **QLExpress**（实时毫秒级） |
| **电商促销、计价与优惠券** | 满减/阶梯折扣、会员倍率、运费模板、动态佣金公式计算 | **QLExpress** / **AviatorScript** 或配置化决策表 |
| **保险核保与医疗理赔** | 复杂条款组合推理、多条件相互触发、拒保/加费/转人工判定 | **Drools（Phreak）** 或标准 **DMN 决策表** |
| **微服务组件逻辑编排** | 订单校验/锁库/算费/发券拆分为可热插拔积木按 DSL 编排 | **LiteFlow**（EL 规则表达式驱动组件链） |
| **轻量条件路由 / IoT 告警** | JSON 条件树过滤告警阈值、动态表单联动与特性门控 | **json-rules-engine** 或简单配置策略模式 |

- **复杂度黄金法则**：不足 10 条且不常改的分支直接写代码 `Strategy` 模式；仅需公式算分用表达式引擎；需要多方事实连锁推理才上 Rete / DMN。

## 业界标准与底层核心算法

### OMG **DMN**（决策需求图、决策表与 FEEL）及 JSR-94
<!--ref:card {"id":"standards-and-dmn","kind":"parameters","priority":98,"width":"wide","source_ids":["omg-dmn","drools-docs"]} -->

**DMN（Decision Model and Notation）** 是 OMG 发布的全球统一业务决策标准，让业务分析师与研发看懂同一张决策表：

| 标准要素 | 核心概念与常见取值 | 工程用途 |
| --- | --- | --- |
| **DRD（决策需求图）** | 描述输入数据、知识模型与子决策间的有向依赖关系 | 拆解复杂决策为可复用子决策块，避免巨型单表 |
| **Decision Table（决策表）** | 行=具体规则、列=输入条件与输出结论 | 产品经理/风控人员可直接在 Excel/UI 维护与评审 |
| **Hit Policy（命中策略）** | `U`（Unique 唯一）、`F`（First 首条）、`P`（Priority）、`C`（Collect 汇总） | 严格约束多条规则同时命中时的唯一或聚合语义 |
| **FEEL 表达式语言** | Friendly Enough Expression Language（支持区间 `[18..60]`、列表与日期） | DMN 标准内建的无副作用条件表达式语言 |
| **JSR-94（历史标准）** | 早期 Java 规则引擎统一 API 规范 | 已被淘汰，现代社区事实标准转向 **DMN** 与自研轻量 DSL |

### 核心算法对比：Rete / Phreak 推理 vs 编译型表达式 vs 决策树
<!--ref:card {"id":"algorithms-comparison","kind":"comparison","priority":96,"width":"wide","source_ids":["drools-docs","gorules-zen","qlexpress","aviator"]} -->

| 底层机制 | 核心原理 | 优点与适用边界 |
| --- | --- | --- |
| **Rete / Phreak 前向链推理**（Drools） | 将上千条规则编译成共享条件节点的 **Alpha/Beta 记忆网络**；Phreak 改进为面向规则组的**延迟按需计算** | 多条件交叉匹配无需重复扫描全量事实；规则修改触发连锁前向推理（`insert`/`modify`），但内存与冷启动开销较大 |
| **AST / 字节码编译表达式**（QLExpress / Aviator） | 预编译文本表达式为语法树或 JVM 字节码（`Class`）并缓存执行 | 单条规则算分/布尔判断极快（微秒–亚毫秒级）、轻量零侵入；不支持跨规则自动连锁推理 |
| **确定性图 / JSON 决策表**（GoRules ZEN / json-rules） | 有向无环图（JDM）逐节点执行 Switch 与决策表求值 | 无推理黑盒、路径可完全回放；GoRules 以 Rust 编写原生绑定多语言，冷启近零延迟 |
| **组件链 DSL 引擎**（LiteFlow） | 把规则与业务解耦成原子 Bean 组件，以拓扑图执行编排 | 解决面条式长代码与动态改流向，更偏逻辑编排而非规则推理 |

## 头部商业产品与主流开源项目

### 头部商业 BRMS 与企业决策平台
<!--ref:card {"id":"commercial-brms","kind":"comparison","priority":94,"width":"wide","source_ids":["omg-dmn"]} -->

| 商业产品 / 平台 | 代表厂商 | 定位与典型行业 |
| --- | --- | --- |
| **IBM ODM (Operational Decision Manager)** | IBM | 大型银行、保险超大规模传统企业 BRMS，支持完整业务规则治理中心 |
| **FICO Blaze Advisor** | FICO | 全球信贷审批、反欺诈评分卡与金融风控领域权威商业规则平台 |
| **Pega Decisioning / SAP BRFplus** | Pega / SAP | 与 CRM/ERP 深度绑定的实时营销建议与业务决策引擎 |
| **国内商业决策风控平台** | 顶象、同盾、蚂蚁金融科技等 | 内置特征指标加工、额度实验（A/B Test）、冠军挑战者与回溯报表 |

### 主流开源规则引擎全方位选型对比
<!--ref:card {"id":"open-source-matrix","kind":"comparison","priority":100,"width":"wide","source_ids":["drools-repo","liteflow","qlexpress","aviator","gorules-zen","json-rules"]} -->

| 开源项目 | 开发语言 | 规则表达形式 | 执行范式 | 开源许可与适用推荐 |
| --- | --- | --- | --- | --- |
| **Drools (Apache KIE)** | Java | DRL 脚本、DMN 决策表、Excel | Phreak 前向/后向推理 | **Apache-2.0**；复杂多条件连锁推理、CEP 与标准 DMN 首选 |
| **LiteFlow** | Java | EL 规则表达式（XML/JSON/YAML） | 组件编排 DAG | **MIT**；国内最火的复杂业务流水线拆解与动态编排引擎 |
| **QLExpress** | Java | 类 Java 弱类型脚本DSL | AST 解释缓存 | **Apache-2.0**；阿里开源，电商促销/风控公式热解析经典方案 |
| **AviatorScript** | Java | 轻量脚本语言 | **直接编译为 JVM 字节码** | **MIT**；超高吞吐数学公式、自定义函数与表达式求值首选 |
| **GoRules (ZEN Engine)** | Rust 核 + 多语言 | JSON Decision Model (JDM) | 确定性图 + 决策表 | **MIT**；Rust 原生极速，Node/Python/Go/Java 跨语言决策模型 |
| **json-rules-engine** | JS / TS | 纯 JSON `all`/`any`/`none` 树 | 递归条件求值 | **ISC**；Node.js / 浏览器轻量配置校验与简单特性分流 |
| **Easy Rules / Grule** | Java / Go | 注解/YAML（Easy Rules）、类 DRL（Grule） | 简单优先级遍历 / Rete | **MIT**；超轻量入门规则或纯 Go 生态中小项目 |

## 典型规则范式与流程引擎协同

### Drools DRL、LiteFlow EL 与 QLExpress 规则片段对比
<!--ref:card {"id":"rule-demos","kind":"example","priority":95,"width":"wide","source_ids":["drools-docs","liteflow","qlexpress"]} -->

```java
// 1) Drools DRL（when 匹配工作内存事实 -> then 触发动作并修改事实）
rule "VIP 高额订单免运费"
  no-loop true
  when
    $o : Order(vip == true, amount >= 99)
  then
    $o.setFreeShipping(true);
    update($o);
end
```

```xml
<!-- 2) LiteFlow EL（以声明式表达式编排 Spring Bean 组件：串行 THEN、并行 WHEN、条件 SWITCH） -->
<chain name="checkoutChain">
  THEN(checkStock, WHEN(calcDiscount, calcPoints), SWITCH(payRoute).to(aliPay, wxPay));
</chain>
```

```java
// 3) QLExpress（业务运营热修改折扣与风控阈值表达式，毫秒内生效）
ExpressRunner runner = new ExpressRunner();
DefaultContext<String, Object> ctx = new DefaultContext<>();
ctx.put("amount", 320); ctx.put("isVip", true);
Object discount = runner.execute("isVip && amount >= 200 ? amount * 0.85 : amount", ctx, null, true, false);
```

### 流程引擎 + 规则引擎黄金协同模式（BPM + DMN）
<!--ref:card {"id":"with-process-engine","kind":"note","priority":94,"width":"wide","source_ids":["omg-dmn","drools-docs"]} -->

- **各司其职、避免互相替代**：**流程引擎**管“长周期状态流转、人工待办与审批顺序”；**规则引擎**管“某一步里由谁审、额度放不放、费率怎么算”。
- **经典协同方式**：在 BPMN 流程中放一个 **Business Rule Task（业务规则节点）** 调用 DMN 决策表或 LiteFlow/QLExpress 算出 `approverLevel` / `riskAction`，后续排他网关只需根据结果路由——这样**风控或财务改阈值无需发布新的流程版本号**。流程引擎选型见 `/r/process-engine/`。

## 治理避坑与权威参考资料

### 生产安全沙箱、防死循环与线上治理避坑表
<!--ref:card {"id":"governance-and-pitfalls","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["drools-docs","qlexpress","aviator"]} -->

| 常见坑 / 安全风险 | 原因分析 | 防护与治理方案 |
| --- | --- | --- |
| Drools 修改 `update($fact)` 后 CPU 100% 死循环 | 规则修改了自身 `when` 依赖的属性导致不断自我重激活 | 加 **`no-loop true`**（单规则防重入）或 `lock-on-active`；压测设定最大触发次数上限 |
| 表达式脚本被外部输入注入触发任意方法执行（RCE） | 未对脚本引擎禁用反射、`Runtime.exec`、`System.exit` 或类加载 | 开启严格白名单沙箱（如 QLExpress `SecurityRiskLimit`、Aviator 仅暴露受控静态方法）并设执行超时 |
| 新规则上线直接误伤线上正常下单或放过欺诈 | 缺少历史样本对比与灰度验证机制 | 上线前用 **Shadow 影子流量回放**对比新旧决策命中率差异，支持一键版本回滚 |
| 几十条简单规则也强行接入 KIE 独立集群 | 过度设计带来序列化、运维与内存税 | 按 4 档梯度演进：先表达式/组件 DSL 或 GoRules 嵌入式引擎，确认多事实推理刚需再用 Drools |

### 官方文档与核心开源项目入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["omg-dmn","drools-docs","drools-repo","liteflow","qlexpress","aviator","gorules-zen","json-rules"]} -->

- [OMG DMN 官方规范](https://www.omg.org/spec/DMN/) · [Drools 官方文档](https://docs.drools.org/) · [Apache KIE Drools](https://github.com/apache/incubator-kie-drools)：行业标准与企业推理引擎权威资料。
- [LiteFlow](https://github.com/dromara/liteflow) · [QLExpress](https://github.com/alibaba/QLExpress) · [AviatorScript](https://github.com/killme2008/aviatorscript)：JVM 生态高口碑国产开源编排与表达式引擎。
- [GoRules ZEN](https://github.com/gorules/zen) · [json-rules-engine](https://github.com/CacheControl/json-rules-engine)：Rust 跨语言高性能决策引擎与 Node.js 轻量 JSON 规则库。
- **姊妹篇速查**：长周期流转、人工审批与工作流内核选型见 `/r/process-engine/`。
