---
schema_version: 1
id: "java-bean"
title: "Java Bean 命名与对象分层规范"
summary: "POJO / DO / PO / Entity / DTO / VO / BO / AO / Query 完整定义，阿里 P3C 规约与 Assembler / Converter / Support 边界。"
category: "backend"
version: "Alibaba P3C & DDD"
lang: "zh-CN"
tags: ["Java", "DDD", "P3C", "POJO", "架构"]
aliases: ["Java Bean", "POJO", "DTO", "DO", "VO", "BO", "AO", "Assembler", "Converter", "Support"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-02"
last_verified_at: "2026-12-02"
sources:
  - { id: "p3c", url: "https://github.com/alibaba/p3c", label: "Alibaba P3C 编码规约" }
  - { id: "guidelines", url: "https://github.com/alibaba/Alibaba-Java-Coding-Guidelines", label: "阿里巴巴 Java 开发手册" }
  - { id: "ddd-assembler", url: "https://juejin.cn/post/7517558404753997850", label: "DDD 架构中的 Assembler 演进" }
  - { id: "assembler-csdn", url: "https://blog.csdn.net/cafehaus/article/details/143649579", label: "DDD 中 Assembler 与 Converter 区别" }
  - { id: "assembler-tencent", url: "https://cloud.tencent.com/developer/article/2464604", label: "Assembler / Converter / Support 分层对比" }
---

# Java Bean 命名与对象分层规范

## 分层对象全景（各种 O）

### 数据在各层之间的流转链路
<!--ref:card {"id":"flow","kind":"note","priority":95,"width":"normal","source_ids":["p3c","guidelines"]} -->

```diagram
前端 / 客户端
    ▲  VO / Resp
接口层 (Web/RPC) ◀── Assembler
    ▲  DTO / AO / Cmd / Query
应用层 (Service / Entity / BO)
    ▲  Converter
持久层 (DAO) ◀──▶ DO / PO
```

各层通过明确的对象转换隔离变化，禁止将数据库表结构（`DO`）直接暴露给外部接口或前端视图。

### 完整 Bean 模型后缀速查表
<!--ref:card {"id":"models","kind":"parameters","priority":92,"width":"wide","source_ids":["p3c","guidelines"]} -->

| 后缀 | 英文全称 | 所在层级 | 核心职责与命名示例 |
| --- | --- | --- | --- |
| `POJO` | Plain Ordinary Java Object | 统称（禁用作后缀） | `DO`/`DTO`/`BO`/`VO` 的统称，禁止命名 `UserPOJO` |
| `DO` | Data Object | 持久层 → 上层 | 与数据库表结构一一对应，表名即类名，如 `OrderDO` |
| `PO` | Persistent Object | 持久层 | 部分团队用作 `DO` 同义词或持久化快照，如 `OrderPO` |
| `Entity` | Domain Entity | 领域层（DDD） | 具备唯一标识与行为方法的富领域对象，如 `Order` |
| `DTO` | Data Transfer Object | 服务/应用层对外 | 跨进程 RPC、Service 向外或应用层边界传输，如 `OrderDTO` |
| `VO` | View Object | 展示/接口层 | Web 层向前端或模板渲染输出，按页面定制，如 `OrderDetailVO` |
| `BO` | Business Object | 业务/服务层内部 | 封装多表聚合或业务流程内部流转状态，如 `CheckoutBO` |
| `AO` | Application Object | Web 与 Service 之间 | 贴近接口用例的参数或结果组装对象，复用度低，如 `RegisterAO` |
| `Query` / `QO` | Data Query Object | 各层查询入参 | 接收上层查询条件（超 2 个参数必封装），如 `OrderPageQuery` |
| `CO` | Client Object | COLA 等分层架构 | 对外返回给客户端的视图模型，与 `VO` 类似，如 `OrderCO` |
| `Param` / `Req` | Request Parameter | 接口层入参 | 显式区分入参与出参，常见 `CreateOrderReq` / `Resp` |
| `Cmd` / `Event` | Command / Domain Event | DDD / CQRS | 写操作指令（`PayOrderCmd`）与异步事件（`OrderPaidEvent`） |

## Alibaba P3C 强制命名规约

### 领域模型与缩写大小写规则
<!--ref:card {"id":"p3c-naming","kind":"comparison","priority":95,"width":"normal","source_ids":["p3c","guidelines"]} -->

| 规则 | 正例 | 反例 |
| --- | --- | --- |
| 严禁出现 `*POJO` 后缀 | `UserDO`、`OrderDTO` | `UserPOJO`、`OrderPojo` |
| 专有模型缩写全大写 | `UserDO`、`HtmlDTO` | `UserDo`、`HTMLDto` |
| 查询超过 2 个参数封装 `Query` | `listOrders(OrderQuery q)` | `listOrders(Map<String, Object>)` |

### POJO 类定义三项硬性禁忌
<!--ref:card {"id":"p3c-pitfalls","kind":"note","priority":90,"width":"normal","source_ids":["p3c","guidelines"]} -->

- **禁止布尔字段加 `is` 前缀**：如用 `deleted` 替代 `isDeleted`，防止部分框架反射（如 Jackson / fastjson）将 getter 误判为 `getDeleted()` 导致序列化丢字段。
- **禁止给 POJO 字段加业务默认值**：不在 `DO`/`DTO` 字段声明处写 `= new Date()` 或 `= 0`，避免未赋值字段在 ORM `updateById` 时覆盖数据库已有值。
- **严禁使用 `Map` 充当接口返回值或查询入参**：缺少字段契约与编译期类型校验。

## Assembler、Converter 与 Support 边界

### 三类组件的定位与核心差异
<!--ref:card {"id":"acs-comparison","kind":"comparison","priority":95,"width":"wide","source_ids":["ddd-assembler","assembler-csdn","assembler-tencent"]} -->

| 维度 | `Converter`（转换器） | `Assembler`（组装器） | `Support`（支撑类） |
| --- | --- | --- | --- |
| 所在层级 | 基础设施层 / 接口层 | 应用层 / 接口层 | 应用层 / 领域辅助（非转换专用） |
| 转换粒度 | 1 对 1 同构字段映射 | 多源聚合与业务编排级拼装 | 为主类分担胶水/校验/默认值等辅助 |
| 依赖纯净度 | 纯函数、无外部 IO 与副作用 | 可聚合多个查询结果或外部 DTO | 可调用辅助工具，但不得承载核心状态流转 |
| 常见实现 | MapStruct 接口 / Spring Converter | 手写编排或调用多个 Converter | `XxxSupport` / `AbstractXxxSupport` |

### 代码落地与分工示例
<!--ref:card {"id":"acs-example","kind":"example","priority":90,"width":"wide","source_ids":["assembler-csdn","assembler-tencent"]} -->

只做结构映射用 `Converter`；需要合并多源数据用 `Assembler`；主流程太长才抽 `Support`。

```java
// 1. Converter：纯净的 1:1 映射（MapStruct）
@Mapper
public interface OrderConverter {
    OrderDTO toDto(OrderDO orderDO);
}

// 2. Assembler：在应用层/接口层拼装多源数据为 VO
public class OrderAssembler {
    public OrderDetailVO toDetailVO(OrderDTO order, UserDTO buyer, List<ItemDTO> items) {
        OrderDetailVO vo = new OrderDetailVO();
        vo.setOrderNo(order.getOrderNo());
        vo.setBuyerName(buyer.getNickname());
        vo.setItemCount(items.size());
        return vo;
    }
}

// 3. Support：承载非核心主流程的辅助校验与默认值补全
public class OrderValidateSupport {
    public void ensureCancelable(Order order) {
        if (order.isPaid()) throw new IllegalStateException("已支付订单不可直接取消");
    }
}
```

### 架构选型与拆分清单
<!--ref:card {"id":"selection","kind":"steps","priority":88,"width":"normal","source_ids":["ddd-assembler","assembler-tencent"]} -->

1. **简单字段互转**：全部交给 MapStruct `Converter`，消除手写 `get/set` 样板代码。
2. **跨聚合 / 接口视图拼装**：统一收口到接口层或应用层的 `Assembler`，不污染领域实体。
3. **控制 `Support` 边界**：一旦发现 `Support` 内部出现核心状态机流转或大量规则，应立即拆回 `DomainService` 或 `AppService`。

## 架构落地与常见排错

### MVC 三层 vs DDD 四层落地习惯
<!--ref:card {"id":"mvc-vs-ddd","kind":"comparison","priority":90,"width":"normal","source_ids":["guidelines","ddd-assembler"]} -->

| 架构风格 | 推荐常用对象组合 |
| --- | --- |
| 经典 MVC 三层 | Controller 收 `Req`/`Query` 返回 `VO`；Service 收发 `DTO`/`BO`；DAO 收发 `DO` |
| DDD 四层架构 | 接口层 `Cmd`/`Query`/`VO` + `Assembler`；应用/领域层 `Entity`/`BO`；防腐与仓储层 `DO` + `Converter` |

### 对象分层高频问题排查
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":88,"width":"normal","source_ids":["p3c","assembler-csdn"]} -->

| 现象 | 根因与修复办法 |
| --- | --- |
| 数据库表加敏感字段后接口直接泄露 | Controller 直接透传了 `DO`；改为接口层通过 `Assembler` 输出显式 `VO` |
| `BeanUtils.copyProperties` 丢字段或类型错 | 同名不同类型静默跳过且用反射；改用编译期生成代码的 MapStruct `Converter` |
| `XxxSupport` 膨胀成上千行“大杂烩” | 误把核心业务规则塞入支撑类；按业务边界拆回领域服务或独立策略类 |
