---
schema_version: 1
id: "java-bean"
title: "Java 命名规范"
summary: "涵盖标识符（包/类/方法/常量/枚举/数组）、Service/DAO 动词、MySQL 表字段与 POJO 映射、DO/DTO/VO 分层对象及 Assembler/Converter/Support 边界。"
category: "backend"
version: "Alibaba P3C & DDD"
lang: "zh-CN"
tags: ["Java", "命名规范", "P3C", "DDD", "POJO", "架构"]
aliases: ["Java 命名规范", "Java Bean 规范", "CamelCase", "包名", "常量", "方法命名", "Enum", "Impl", "POJO", "DTO", "DO", "VO", "BO", "AO", "Assembler", "Converter", "Support"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: "2026-12-02"
sources:
  - { id: "p3c", url: "https://github.com/alibaba/p3c", label: "Alibaba P3C 编码规约" }
  - { id: "guidelines", url: "https://github.com/alibaba/Alibaba-Java-Coding-Guidelines", label: "阿里巴巴 Java 开发手册" }
  - { id: "guidelines-site", url: "https://alibaba.github.io/Alibaba-Java-Coding-Guidelines/", label: "阿里巴巴 Java 开发规约在线版" }
  - { id: "ddd-assembler", url: "https://juejin.cn/post/7517558404753997850", label: "DDD 架构中的 Assembler 演进" }
  - { id: "assembler-csdn", url: "https://blog.csdn.net/cafehaus/article/details/143649579", label: "DDD 中 Assembler 与 Converter 区别" }
  - { id: "assembler-tencent", url: "https://cloud.tencent.com/developer/article/2464604", label: "Assembler / Converter / Support 分层对比" }
---

# Java 命名规范

## 基础标识符与命名总则

### 包、类、方法、常量与基本禁忌
<!--ref:card {"id":"identifiers","kind":"parameters","priority":100,"width":"wide","source_ids":["p3c","guidelines","guidelines-site"]} -->

| 类别 | 命名风格 / 规则 | 正例 | 反例 |
| --- | --- | --- | --- |
| 通用禁忌 | 严禁以 `_` 或 `$` 开头/结尾；禁用拼音或中英混拼（中国专有名词除外） | `alibaba`、`hangzhou` | `_name`、`name_`、`dazhePrice`、`getName$` |
| 包名 `package` | 全小写，点号分隔，尽量用**单数**英文名词 | `com.alibaba.trade.util` | `com.alibaba.Trade.utils` |
| 类名 `class` | `UpperCamelCase`（大驼峰）；领域缩写全大写 | `OrderService`、`HtmlDTO` | `orderService`、`HtmlDto`、`XMLHttp` |
| 方法 / 参数 / 变量 | `lowerCamelCase`（小驼峰），动词或动宾短语 | `localValue`、`getHttpMessage()` | `LocalValue`、`get_http_msg()` |
| 常量 `static final` | 全大写下划线 `UPPER_SNAKE_CASE`，语义完整禁止缩水 | `MAX_STOCK_COUNT`、`CACHE_EXPIRE_SECONDS` | `MAX_CNT`、`maxStock` |
| `long` 字面量 | 必须使用大写 `L` 后缀，防止与数字 `1` 混淆 | `1000L` | `1000l` |
| 数组类型 | 中括号紧跟类型，不跟在变量名后 | `String[] args` | `String args[]` |
| 泛型参数 | 单字母大写，语义明确 | `T`、`E`、`K`、`V`、`R` | `Type1`、`key` |

- 代码中严禁使用不规范或自造英文缩写（如 `condi`、`abs`、`des`），降低阅读心智。

### 特殊类型与设计模式命名约定
<!--ref:card {"id":"special-types","kind":"comparison","priority":95,"width":"wide","source_ids":["guidelines","guidelines-site"]} -->

| 类型 | 强制 / 推荐约定 | 正例 | 说明 |
| --- | --- | --- | --- |
| 抽象类 | 使用 `Abstract` 或 `Base` 开头 | `AbstractOrderHandler`、`BaseEntity` | 显式表达不可直接实例化 |
| 异常类 | 使用 `Exception` 结尾 | `OrderNotFoundException` | 区分普通业务对象 |
| 测试类 | 以被测类名开头，以 `Test` 结尾 | `OrderServiceTest` | 符合 Maven/Gradle Surefire 默认发现规则 |
| 枚举类 | 类名带 `Enum` 后缀，成员全大写下划线 | `OrderStatusEnum.PAID` | 枚举值无需再加 `Impl` 或小驼峰 |
| 接口与实现类 | Service/DAO 接口不加 `I` 前缀；默认实现加 `Impl` | `OrderService` → `OrderServiceImpl` | 若有多种策略实现，体现能力差如 `RedisCacheService` |
| 工具 / 配置类 | 分别以 `Utils`、`Config` / `Properties` 结尾 | `DateUtils`、`OssProperties` | 工具类构造器私有化，防止被实例化 |
| 设计模式 | 在类名尾部显式体现所用模式 | `OrderFactory`、`LoginProxy`、`PayStrategy` | 让调用方一眼识别扩展机制 |

- 接口内的方法和属性默认即 `public` / `public static final`，声明时不要冗余写出修饰符。

## 分层方法动词与数据库映射

### Service / DAO 与通用方法动词规约
<!--ref:card {"id":"method-verbs","kind":"parameters","priority":95,"width":"wide","source_ids":["guidelines","guidelines-site"]} -->

| 场景 | 推荐前缀 | 示例与语义约定 |
| --- | --- | --- |
| 获取单个对象 | `get` | `getOrderById(Long id)`（查不到返回 `null` 或 `Optional`） |
| 获取多个对象 | `list` | `listOrdersByUserId(Long userId)`（返回值通常用复数名词） |
| 获取统计值 | `count` | `countPaidOrders()`（返回整数统计） |
| 新增 / 插入数据 | `save` / `insert` | Service 层常用 `save`，DAO / Mapper 层常见 `insert` |
| 删除数据 | `remove` / `delete` | Service 层推荐 `remove`，DAO 层常见 `delete` |
| 修改数据 | `update` | `updateOrderStatus(Long id, OrderStatusEnum status)` |
| 布尔判断方法 | `is` / `has` / `can` / `should` | **方法**允许用 `isXxx()`，但 POJO 布尔**属性**禁止带 `is` |
| 校验与断言 | `check` / `validate` / `ensure` | 校验失败抛明确业务异常，避免返回模糊布尔值 |
| 类型转换 | `to` / `from` / `of` | `toDto()`、`fromJson()`、`of(code)` |

### MySQL 表字段与 Java POJO 映射对照
<!--ref:card {"id":"db-pojo-mapping","kind":"comparison","priority":90,"width":"normal","source_ids":["p3c","guidelines"]} -->

| 维度 | MySQL 数据库侧 | Java 代码 / POJO 侧 | 说明 |
| --- | --- | --- | --- |
| 表名与列名 | 小写下划线 `snake_case`，表名使用**单数** | `UpperCamelCase` 类名 + `lowerCamelCase` 属性 | 表名示例 `order_item`，不用 `order_items` |
| 主键与通用字段 | `id`、`gmt_create`、`gmt_modified` | `Long id`、`LocalDateTime gmtCreate` | 列名禁止出现大写字母或数字开头 |
| 布尔列命名 | 必须用 `is_xxx`（`unsigned tinyint`） | 属性**去掉 `is` 前缀**（如 `deleted`） | 通过 `@TableField("is_deleted")` 或 XML `<result>` 映射 |
| 索引命名 | 主键 `pk_`、唯一 `uk_`、普通 `idx_` | — | 如 `uk_order_no`、`idx_user_id_create_time` |
| 数据类型选择 | 数值 / 状态列尽量非 `NULL` | POJO 成员与 RPC 入出参使用**包装类型** | 数据库查回可能为 `NULL`，基本类型拆箱易触发 NPE |

## 分层对象全景（各种 O）

### 数据在各层之间的流转链路
<!--ref:card {"id":"flow","kind":"note","priority":95,"width":"normal","source_ids":["p3c","guidelines"]} -->

```mermaid
sequenceDiagram
  接口层->>应用层: DTO / Query
  应用层->>持久层: Converter / DO
  应用层-->>接口层: Assembler / VO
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

## Alibaba P3C 领域模型与 POJO 禁忌

### 领域模型与缩写大小写规则
<!--ref:card {"id":"p3c-naming","kind":"comparison","priority":95,"width":"normal","source_ids":["p3c","guidelines"]} -->

| 规则 | 正例 | 反例 |
| --- | --- | --- |
| 严禁出现 `*POJO` 后缀 | `UserDO`、`OrderDTO` | `UserPOJO`、`OrderPojo` |
| 专有模型缩写全大写 | `UserDO`、`HtmlDTO` | `UserDo`、`HTMLDto` |
| 查询超过 2 个参数封装 `Query` | `listOrders(OrderQuery q)` | `listOrders(Map<String, Object>)` |

### POJO 类定义四项硬性禁忌
<!--ref:card {"id":"p3c-pitfalls","kind":"note","priority":90,"width":"normal","source_ids":["p3c","guidelines"]} -->

- **禁止布尔字段加 `is` 前缀**：如用 `deleted` 替代 `isDeleted`，防止部分框架反射（如 Jackson / fastjson）将 getter 误判为 `getDeleted()` 导致序列化丢字段。
- **禁止给 POJO 字段加业务默认值**：不在 `DO`/`DTO` 字段声明处写 `= new Date()` 或 `= 0`，避免未赋值字段在 ORM `updateById` 时覆盖数据库已有值。
- **POJO 成员与 RPC 入出参使用包装类型**：如用 `Integer`、`Long`、`Boolean` 表达“缺失/未传”，局部变量再使用基本类型提升性能。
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
| 布尔属性序列化成 `deleted` 还是 `isDeleted` 混乱 | 字段名保留为 `deleted`，仅在 MyBatis 层映射到表字段 `is_deleted` |
