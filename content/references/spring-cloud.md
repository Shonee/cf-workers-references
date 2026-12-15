---
schema_version: 1
id: "spring-cloud"
title: "Spring Cloud"
summary: "Spring Cloud 2024 (Moorgate) 与 Alibaba 生态：版本兼容矩阵、Gateway 网关、OpenFeign、Nacos 配置导入与熔断排错速查。"
category: "backend"
version: "Spring Cloud 2024.0.x (Boot 3.4)"
lang: "zh-CN"
tags: ["Java", "Spring Cloud", "微服务", "Gateway", "Nacos"]
aliases: ["spring-cloud", "springcloud", "Gateway", "OpenFeign", "Nacos", "LoadBalancer", "Sentinel"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "cloud-home", url: "https://spring.io/projects/spring-cloud", label: "Spring Cloud 官方项目主页" }
  - { id: "sca-github", url: "https://github.com/alibaba/spring-cloud-alibaba", label: "Spring Cloud Alibaba 官方仓库" }
---

# Spring Cloud

## 架构链路与版本兼容矩阵

### 现代微服务调用链路（Gateway → 注册中心 → OpenFeign）
<!--ref:card {"id":"cloud-architecture","kind":"note","priority":98,"width":"wide","source_ids":["cloud-home","sca-github"]} -->

```mermaid
flowchart LR
  C[客户端请求] --> G[Spring Cloud Gateway]
  G -->|服务发现路由| R[Nacos / Consul]
  G --> S[服务 A]
  S -->|LoadBalancer + OpenFeign| B[服务 B]
```

- **版本强绑定铁律**：Spring Boot、Spring Cloud 与 Spring Cloud Alibaba 主版本号**必须按官方列车矩阵严格对齐**，混搭小版本极易触发 `NoSuchMethodError` 或自动装配失效。

### 官方与 Alibaba 主流版本列车兼容对照表
<!--ref:card {"id":"version-matrix","kind":"parameters","priority":100,"width":"wide","source_ids":["cloud-home","sca-github"]} -->

| Spring Cloud 发布列车 | 匹配 Spring Boot | 适配 Spring Cloud Alibaba | 关键时代变化 |
| --- | --- | --- | --- |
| **2024.0.x（Moorgate）** | **3.4.x** | 2023.x 适配分支 / 新一代对齐版 | 全面淘汰 Netflix Ribbon/Hystrix/Zuul，要求 Java 17+ |
| **2023.0.x（Leyton）** | **3.2.x – 3.3.x** | **2023.0.1.x – 2023.0.3.x** | 全面使用 `spring.config.import` 替代 `bootstrap.yml` |
| **2022.0.x（Kilburn）** | **3.0.x – 3.1.x** | **2022.0.0.x** | 首次迁入 Jakarta EE 10 命名空间 |

## Nacos 接入、Gateway 路由与 OpenFeign

### `pom.xml` BOM 锁定与 `spring.config.import` 取代 `bootstrap.yml`
<!--ref:card {"id":"nacos-modern-config","kind":"example","priority":96,"width":"wide","source_ids":["sca-github","cloud-home"]} -->

新版 Spring Boot 3.x + Spring Cloud Alibaba 默认**不再读取 `bootstrap.yml`**，改在 `application.yml` 使用 `spring.config.import` 拉取远端配置：

```yaml
spring:
  application:
    name: order-service
  cloud:
    nacos:
      discovery:
        server-addr: 127.0.0.1:8848
      config:
        server-addr: 127.0.0.1:8848
        file-extension: yaml
  config:
    import:
      - optional:nacos:common-shared.yaml
      - optional:nacos:${spring.application.name}.yaml
```

### Spring Cloud Gateway 路由与 OpenFeign 声明式调用
<!--ref:card {"id":"gateway-feign","kind":"example","priority":95,"width":"wide","source_ids":["cloud-home"]} -->

```yaml
# Gateway 基于 Reactor WebFlux（严禁在网关工程同时引入 spring-boot-starter-web！）
spring:
  cloud:
    gateway:
      routes:
        - id: order_route
          uri: lb://order-service
          predicates:
            - Path=/api/orders/**
          filters:
            - StripPrefix=1
```

```java
// OpenFeign 客户端（启动类标 @EnableFeignClients；配置按客户名控制连接/读超时）
@FeignClient(name = "inventory-service", fallbackFactory = InventoryFallbackFactory.class)
public interface InventoryClient {
    @GetMapping("/internal/stock/{sku}")
    StockDto queryStock(@PathVariable("sku") String sku);
}
```

## 负载均衡、熔断限流与配置选型

### 经典组件演进与替代组件对比表
<!--ref:card {"id":"component-evolution","kind":"comparison","priority":92,"width":"wide","source_ids":["cloud-home","sca-github"]} -->

| 领域 | 已退役传统组件 | 现代推荐替代方案 | 备注 |
| --- | --- | --- | --- |
| 服务网关 | Zuul 1.x | **Spring Cloud Gateway** | 支持 WebFlux 响应式与 Server WebMvc 两种变体 |
| 客户端负载均衡 | Netflix Ribbon | **Spring Cloud LoadBalancer** | 必选，新版已彻底移除 Ribbon（需配连接池如 HttpClient 5） |
| 熔断降级限流 | Netflix Hystrix | **Resilience4j** / **Sentinel** | 国内微服务常用 Sentinel 控制台热配 QPS 限流规则 |
| 动态配置中心 | Spring Cloud Config | **Nacos Config** / **Apollo** | 独立配置中心 Apollo 接入与热更新见 `/r/apollo/` |

### Feign 生产超时与重试配置要点
<!--ref:card {"id":"feign-tuning","kind":"note","priority":90,"width":"wide","source_ids":["cloud-home"]} -->

- 默认 `OpenFeign` 对非幂等 POST 请求**不建议开启全局自动重试**（`Retryer.NEVER_RETRY`），防止重复扣款或创建重复订单；仅对严格幂等读接口通过独立配置按需重试。
- 生产环境必显式设置连接超时与读超时（如 `spring.cloud.openfeign.client.config.default.connect-timeout=2000`、`read-timeout=5000`），配合下游 HttpClient5 / OkHttp 连接池复用 TCP。

## 排错与官方参考资料

### 微服务注册、网关与跨调用常见故障排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["cloud-home","sca-github"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| --- | --- | --- |
| Gateway 启动报错 `Spring MVC found on classpath` | 误引入了阻塞式 `spring-boot-starter-web` 与 WebFlux 冲突 | 从 `pom.xml` 移除 `spring-boot-starter-web`（或显式改用 Gateway MVC 依赖） |
| 服务间调用报 `503 Service Unavailable` 或 `No servers available` | 注册中心实例未上线，或缺少 `spring-cloud-starter-loadbalancer` | 检查 Nacos 实例列表，并确认未误删 LoadBalancer 依赖 |
| Nacos 配置修改后代码里 `@Value` 没实时刷新 | 类上缺少 `@RefreshScope` 或未配 `spring.config.import` | 给配置消费 Bean 加 `@RefreshScope`（推荐改 `@ConfigurationProperties` 原生动态刷新） |
| OpenFeign 传递 Header（如 `Authorization` / `TraceId`）丢失 | Feign 默认新建 HTTP 请求，不会自动复制原请求头 | 实现 `RequestInterceptor` 从当前上下文透传所需白名单请求头 |

### 官方项目与关联指南
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["cloud-home","sca-github"]} -->

- [Spring Cloud 官方项目主页](https://spring.io/projects/spring-cloud)：最新 Release Train 与各子项目参考文档入口。
- [Spring Cloud Alibaba GitHub 仓库](https://github.com/alibaba/spring-cloud-alibaba)：官方版本兼容性矩阵、Nacos 与 Sentinel 接入说明。
- **关联速查**：Apollo 配置中心详见 `/r/apollo/`；Spring Boot 核心基础详见 `/r/spring-boot/`。
