---
schema_version: 1
id: "spring"
title: "Spring Framework"
summary: "Spring Framework 6 / Jakarta EE 基线：IoC 容器与 Bean 生命周期、构造器注入、AOP 切面、@Transactional 失效场景与事件排错。"
category: "backend"
version: "Spring Framework 6.2 (Jakarta EE 10+)"
lang: "zh-CN"
tags: ["Java", "Spring", "IoC", "AOP", "事务"]
aliases: ["spring", "Spring Framework", "IoC", "DI", "AOP", "Transactional", "Bean"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "spring-fw", url: "https://docs.spring.io/spring-framework/reference/index.html", label: "Spring Framework 官方文档" }
---

# Spring Framework

## IoC 容器、Bean 生命周期与装配规范

### Bean 实例化、属性注入到销毁生命周期
<!--ref:card {"id":"ioc-lifecycle","kind":"note","priority":98,"width":"wide","source_ids":["spring-fw"]} -->

```mermaid
flowchart LR
  D[读取 BeanDefinition] --> N[构造实例化与注入]
  N --> A{Aware / PostProcessor}
  A -->|Before| I[Init 初始化方法]
  I -->|After 代理织入| R[容器就绪提供服务]
```

- **Spring 6 基线要求**：最低要求 **Java 17**，命名空间全面由 `javax.*` 迁移至 **`jakarta.*`**（老包升级必改导入）。
- **注入方式推荐**：生产代码**优先使用构造器注入**（单构造器可省略 `@Autowired`，天然保证 `final` 不可变与易做无容器单测），避免字段上写 `@Autowired`。

### 核心组件与装配注解速查表
<!--ref:card {"id":"core-annotations","kind":"parameters","priority":100,"width":"wide","source_ids":["spring-fw"]} -->

| 注解 | 语义与适用层 | 关键说明与默认行为 |
| --- | --- | --- |
| `@Configuration` + `@Bean` | 声明配置类与第三方 Bean | 默认 `proxyBeanMethods = true`（CGLIB 保证方法间互调返回同一单例） |
| `@Service` / `@Repository` / `@Component` | 业务层 / 持久层 / 通用组件 | `@Repository` 额外开启持久层原生异常向 `DataAccessException` 统一转译 |
| `@Scope("prototype")` | 变更作用域（默认 `singleton`） | 每次获取新建实例；注意**容器不负责 Prototype Bean 的销毁回调** |
| `@Qualifier` / `@Primary` | 多实现注入歧义消除 | `@Primary` 设默认首选，`@Qualifier("beanName")` 精确指定 |
| `@Value` / `@ConfigurationProperties` | 外部属性注入 | 单项用 `@Value("${app.name:default}")`，结构化分组优先 `@ConfigurationProperties` |

## Spring AOP 与声明式事务

### AOP 切点表达式与动态代理选型
<!--ref:card {"id":"aop-proxy","kind":"example","priority":94,"width":"wide","source_ids":["spring-fw"]} -->

```java
@Aspect
@Component
public class AuditAspect {
    // 拦截 service 包及其子包下所有 public 方法
    @Around("execution(public * com.example..service..*(..))")
    public Object traceCost(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed();
        } finally {
            long ms = (System.nanoTime() - start) / 1_000_000;
            // 记录调用耗时与目标签名
        }
    }
}
```

- **JDK 动态代理 vs CGLIB**：Spring Boot 2/3 默认开启 `proxy-target-class=true`，统一使用 **CGLIB 子类代理**（因此目标类与被增强方法**不能标 `final`**）。

### `@Transactional` 传播行为与 6 大失效场景对照
<!--ref:card {"id":"transactional-pitfalls","kind":"comparison","priority":96,"width":"wide","source_ids":["spring-fw"]} -->

| 失效场景或关键配置 | 真实原因与风险 | 正确做法 |
| --- | --- | --- |
| 同类内部 `this.methodB()` 自调用 | 绕过了 Spring AOP 代理对象，切面与事务完全不触发 | 拆入另一 Service Bean，或显式通过注入代理对象调用 |
| 方法修饰符不是 `public` | 默认基于动态代理，私有/包级方法无法被事务拦截器织入 | 事务边界方法统一声明为 `public` |
| 抛出受检异常（Checked Exception） | 默认仅对 `RuntimeException` 与 `Error` 回滚 | 显式标注 `@Transactional(rollbackFor = Exception.class)` |
| 方法内 `try/catch` 吞掉异常未重抛 | 事务拦截器感知不到异常，会正常提交半残数据 | 捕获记录后重抛，或调用 `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()` |
| 多线程异步子任务中共享事务 | 事务上下文绑定在 `ThreadLocal`，跨线程直接脱管 | 子线程各自开启独立事务，或用事件/最终一致性 |
| `PROPAGATION_REQUIRES_NEW` 滥用 | 外层挂起连接同时内层再申请新连接，易打满连接池死锁 | 确保连接池容量足够且仅用于审计日志等短操作 |

## 事件驱动、数据访问与扩展

### `ApplicationEventPublisher` 事务绑定事件解耦
<!--ref:card {"id":"spring-events","kind":"example","priority":90,"width":"wide","source_ids":["spring-fw"]} -->

```java
// 业务方法内仅发布事件（注意：必须保证外层数据库事务真正提交后再发 MQ/短信）
@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void onOrderPaid(OrderPaidEvent event) {
    // 仅在订单事务成功落盘 COMMIT 后才执行通知或下游投递
}
```

### Spring 生态核心模块选型定位
<!--ref:card {"id":"spring-modules","kind":"note","priority":88,"width":"wide","source_ids":["spring-fw"]} -->

- **快速应用开发**：自动装配、Starter 与内嵌 Tomcat 见 `/r/spring-boot/`。
- **微服务与配置中心**：Gateway、OpenFeign 与 Nacos 见 `/r/spring-cloud/`；Apollo 配置中心见 `/r/apollo/`。
- **大模型应用**：统一 `ChatClient`、RAG 与 Tool Calling 见 `/r/spring-ai/`。

## 排错与官方参考资料

### 常见注入失败、循环依赖与事务排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["spring-fw"]} -->

| 现象 / 报错 | 常见原因 | 修复方案 |
| --- | --- | --- |
| `NoSuchBeanDefinitionException` | 类不在 `@ComponentScan` 扫描路径下、缺少 `@Service` 或条件注解未满足 | 统一主包根扫描路径；Spring Boot 加 `--debug` 查看条件匹配报告 |
| `NoUniqueBeanDefinitionException` | 同一接口存在两个实现 Bean 且未指定首选 | 为主实现加 `@Primary`，或在注入点加 `@Qualifier` |
| `BeanCurrentlyInCreationException`（循环依赖） | Spring Boot 2.6+ 默认禁止循环依赖；或使用了构造器相互引用 | 重构拆出共享下游服务或改发 Spring Event；仅紧急过渡可标 `@Lazy` |
| `Transactional` 配置在测试方法上数据“没写进库” | `@SpringBootTest` + `@Transactional` 默认单测结束后自动回滚 | 需要保留数据时在单测方法上补充 `@Commit` / `@Rollback(false)` |

### 官方文档与参考入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["spring-fw"]} -->

- [Spring Framework 6 官方参考文档](https://docs.spring.io/spring-framework/reference/index.html)：Core IoC、AOP、Transactions、Web MVC 与 WebFlux 全栈技术规范。
