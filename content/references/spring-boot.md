---
schema_version: 1
id: "spring-boot"
title: "Spring Boot"
summary: "Spring Boot 3.4 自动装配原理、application.yml 多环境 Profile、@ConfigurationProperties、全局异常与 Actuator 优雅停机速查。"
category: "backend"
version: "Spring Boot 3.4+ (Java 17/21)"
lang: "zh-CN"
tags: ["Java", "Spring Boot", "后端", "REST", "运维"]
aliases: ["spring-boot", "springboot", "application.yml", "Actuator", "AutoConfiguration"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "boot-docs", url: "https://docs.spring.io/spring-boot/index.html", label: "Spring Boot 官方参考文档" }
---

# Spring Boot

## 起步构建与自动装配机制

### 自动装配链（`@SpringBootApplication` → `AutoConfiguration`）
<!--ref:card {"id":"autoconfig-flow","kind":"note","priority":98,"width":"wide","source_ids":["boot-docs"]} -->

```mermaid
flowchart LR
  M["@SpringBootApplication"] --> I["读 AutoConfiguration.imports"]
  I --> C{"@ConditionalOn* 校验"}
  C -->|类与配置匹配| B[自动注册官方 Bean]
  C -->|用户已自定义| U[优先保留用户 Bean]
```

- **覆盖优先级**：`@ConditionalOnMissingBean` 让用户只要自己定义了 `@Bean` 就能无缝接管框架默认配置；调试哪些自动配置生效可启动时加 `--debug` 查看 `ConditionEvaluationReport`。
- **快速生成脚手架**：使用 `./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` 本地运行并指定环境。

### 常用 Starter 与标准 REST 参数校验示例
<!--ref:card {"id":"rest-validation","kind":"example","priority":95,"width":"wide","source_ids":["boot-docs"]} -->

```java
@RestController
@RequestMapping("/api/orders")
public class OrderController {
    @PostMapping
    public OrderResp create(@Valid @RequestBody CreateOrderReq req) {
        return service.create(req); // 校验失败自动抛 MethodArgumentNotValidException
    }
}

@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, ex.getMessage());
    }
}
```

## 外部化配置、Profile 与强类型绑定

### `application.yml` 多环境、`@ConfigurationProperties` 与优雅停机
<!--ref:card {"id":"config-binding","kind":"example","priority":96,"width":"wide","source_ids":["boot-docs"]} -->

```yaml
server:
  port: 8080
  shutdown: graceful        # 生产必开：拒绝新请求并等待在途请求完成

spring:
  profiles:
    active: @spring.profiles.active@
  lifecycle:
    timeout-per-shutdown-phase: 30s

management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      probes:
        enabled: true       # 自动暴露 K8s /actuator/health/liveness 与 readiness
```

```java
@Validated
@ConfigurationProperties(prefix = "app.storage")
public record StorageProps(@NotBlank String bucket, @Positive int maxRetry) {}
```

### 核心配置优先级、命令行参数与环境变量对照表
<!--ref:card {"id":"config-priority","kind":"parameters","priority":98,"width":"wide","source_ids":["boot-docs"]} -->

| 配置来源（由高到低生效） | 示例写法 | 推荐适用场景 |
| --- | --- | --- |
| 命令行参数 | `java -jar app.jar --server.port=9090` | 容器临时覆盖端口、Profile 或开启 `--debug` |
| OS 环境变量 | `SPRING_DATASOURCE_URL=jdbc:mysql://...` | K8s Secret / Docker Compose 注入密钥 |
| 工作目录外置 `config/` | `./config/application-prod.yml` | 独立于 Jar 包外的运维配置文件 |
| 类路径 Profile 文件 | `classpath:application-prod.yml` | 按环境隔离默认参数 |
| 默认配置文件 | `classpath:application.yml` | 公共基准默认值 |

- 注意 Spring Boot **宽松绑定（Relaxed Binding）**：环境变量 `APP_STORAGE_MAX_RETRY` 会自动映射到 `app.storage.maxRetry`。

## 观测探针、虚拟线程与构建打包

### Java 21 虚拟线程开关与 OCI 分层镜像构建
<!--ref:card {"id":"vt-and-docker","kind":"command","priority":92,"width":"wide","source_ids":["boot-docs"]} -->

```sh
# 1) 无需写 Dockerfile：直接利用内置 Buildpacks 分层构建 OCI 镜像
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=myorg/app:1.0

# 2) 使用 Docker Compose / Java 启动时注入生产 Profile 与限制堆内存
java -Xms1g -Xmx1g -Dspring.profiles.active=prod -jar target/app.jar
```

- 在 `application.yml` 中配置 **`spring.threads.virtual.enabled: true`**（Spring Boot 3.2+ & Java 21+），即可让 Tomcat/Jetty 请求处理线程与 `@Async` 任务自动切换为高吞吐虚拟线程。

### 运行态日志、诊断与配置中心关联入口
<!--ref:card {"id":"boot-ecosystem-links","kind":"note","priority":88,"width":"wide","source_ids":["boot-docs"]} -->

- **日志架构与动态级别调整**：SLF4J + Logback / Log4j2 接入与二方包静音详见 `/r/java-logging/`；动态调级可开 `/actuator/loggers` 或接入 `/r/apollo/`。
- **Bean 分层与运行时排障**：DTO/VO 分层见 `/r/java-bean/`，在线热诊断与反编译见 `/r/arthas/`。

## 排错与官方参考资料

### 高频启动、配置与 Web 报错排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["boot-docs"]} -->

| 现象 / 报错 | 常见原因 | 解决办法 |
| --- | --- | --- |
| `Web server failed to start. Port 8080 was already in use` | 端口被旧进程或 Docker 占用 | `lsof -nP -iTCP:8080 -sTCP:LISTEN` 查杀旧进程或改 `server.port` |
| `@ConfigurationProperties` 配置类编译报错或无法注入 | 未添加 `@ConfigurationPropertiesScan` 或缺少 `spring-boot-configuration-processor` | 在启动类加 `@ConfigurationPropertiesScan` 并引入 `processor`（optional） |
| 注入的 `@Value` 拿不到外部环境变量或 Profile 不生效 | 逗号拼接错误或环境变量名没转成全大写下划线 | 启动时加 `--debug` 查看 `PropertySources`，核对激活的 Profile 列表 |
| 接口返回的 BigInteger/Long ID 在前端精度丢失 | Jackson 默认按 JS 不安全的 JSON 数字输出 64 位整数 | 全局配置 `Jackson2ObjectMapperBuilderCustomizer` 将 Long 序列化为字符串 |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["boot-docs"]} -->

- [Spring Boot 官方参考文档](https://docs.spring.io/spring-boot/index.html)：包含 Core Features、Web、Actuator、Testing 与 Container Images 完整指引。
- **关联速查**：微服务治理见 `/r/spring-cloud/`；大模型集成见 `/r/spring-ai/`。
