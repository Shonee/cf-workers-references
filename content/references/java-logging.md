---
schema_version: 1
id: "java-logging"
title: "Java 日志与 SLF4J"
summary: "SLF4J 统一门面与桥接关系、Logback/Log4j2 接入与滚动配置、屏蔽二方包日志、动态调级、MDC 链路追踪及依赖冲突排错。"
category: "backend"
version: "SLF4J 2.x · Logback · Log4j2 · Spring Boot 3.x"
lang: "zh-CN"
tags: ["Java", "SLF4J", "Logback", "Log4j2", "Spring Boot", "排错"]
aliases: ["slf4j", "logback", "log4j", "log4j2", "java logging", "logback-spring.xml", "log4j2.xml", "additivity", "MDC", "二方包日志"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-06"
last_verified_at: null
sources:
  - { id: "slf4j", url: "https://www.slf4j.org/manual.html", label: "SLF4J 官方手册" }
  - { id: "slf4j-legacy", url: "https://www.slf4j.org/legacy.html", label: "SLF4J 历史框架桥接指南" }
  - { id: "logback", url: "https://logback.qos.ch/manual/configuration.html", label: "Logback 配置手册" }
  - { id: "log4j2", url: "https://logging.apache.org/log4j/2.x/manual/configuration.html", label: "Apache Log4j 2 配置手册" }
  - { id: "spring-logging", url: "https://docs.spring.io/spring-boot/reference/features/logging.html", label: "Spring Boot 日志参考" }
  - { id: "sofa-issue", url: "https://github.com/sofastack/sofa-common-tools/issues/13", label: "SOFA 二方包日志控制讨论" }
  - { id: "additivity-note", url: "https://blog.csdn.net/csdn_avatar_2019/article/details/121378125", label: "Logback additivity 与包级屏蔽参考" }
---

# Java 日志与 SLF4J

## 门面与桥接架构

### 统一门面模式与调用流向
<!--ref:card {"id":"architecture","kind":"note","priority":100,"width":"wide","source_ids":["slf4j","slf4j-legacy"]} -->

```mermaid
flowchart LR
  App["业务代码 / 二方包"] -->|仅依赖| SLF4J["SLF4J 门面 API"]
  Legacy["JCL / JUL / Log4j 1.x"] -->|桥接包| SLF4J
  SLF4J -->|绑定器| Impl["Logback / Log4j2 实现"]
```

- **核心原则**：业务代码和 SDK / 二方包一律只面向 `slf4j-api` 编程，**由最终运行的主应用决定具体落地实现**（Logback 或 Log4j2）以及输出格式、滚动策略与日志级别。

### 门面、实现、绑定器与桥接包对照
<!--ref:card {"id":"ecosystem","kind":"comparison","priority":95,"width":"full","source_ids":["slf4j","slf4j-legacy","log4j2"]} -->

| 角色 | 常见组件 / Maven 坐标 | 职责与选型注意 |
| --- | --- | --- |
| **日志门面（Facade）** | `org.slf4j:slf4j-api`（推荐）、`commons-logging`（JCL）、`log4j-api` | 只定义统一接口，不直接写文件或控制台 |
| **日志实现（Engine）** | `ch.qos.logback:logback-classic`、`org.apache.logging.log4j:log4j-core`、JUL | 真正执行格式渲染、异步队列、滚动切割与落盘 |
| **SLF4J 绑定器（Binding）** | `logback-classic`（原生实现 SLF4J）、`log4j-slf4j2-impl`（适配 SLF4J 2.x） | 将 SLF4J 调用路由给选定实现，**classpath 内只能存在 1 个** |
| **历史框架桥接（Bridge）** | `jcl-over-slf4j`、`log4j-over-slf4j`、`jul-to-slf4j` | 假冒老框架 API，把第三方依赖的旧日志收口转回 SLF4J |

- **严禁形成桥接死循环**：同一框架的「绑定器」与「反向桥接器」不可共存（例如不可同时引入 `slf4j-log4j12` 与 `log4j-over-slf4j`），否则会直接触发 `StackOverflowError`。

## Maven 接入与配置文件

### 二方包规范与 Spring Boot 切换 Log4j2
<!--ref:card {"id":"maven-setup","kind":"example","priority":95,"width":"wide","source_ids":["slf4j","spring-logging","sofa-issue"]} -->

1. **二方包 / SDK 模块**只声明 `slf4j-api`，绝不把 `logback-classic` 或 `logback.xml` 打进产物包：

```xml
<dependency>
    <groupId>org.slf4j</groupId>
    <artifactId>slf4j-api</artifactId>
</dependency>
```

2. **Spring Boot 主应用默认使用 Logback**；如需切换为高性能异步 **Log4j2**，必须排除默认 starter 并引入 Log4j2 starter（启用全异步还需引入 `com.lmax:disruptor`）：

```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
    <exclusions>
        <exclusion>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-logging</artifactId>
        </exclusion>
    </exclusions>
</dependency>
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-log4j2</artifactId>
</dependency>
```

### Spring 扩展配置文件 vs 原生配置文件
<!--ref:card {"id":"config-files","kind":"comparison","priority":90,"width":"normal","source_ids":["spring-logging","logback","log4j2"]} -->

| 配置文件名 | 加载时机与优势 | 适用场景 |
| --- | --- | --- |
| `logback-spring.xml` / `log4j2-spring.xml` | Spring Boot 托管加载，支持 `<springProfile>` 与 `<springProperty>` | **推荐**：需要读取 `application.yml` 中的应用名、路径或分环境开关 |
| `logback.xml` / `log4j2.xml` | 在 Spring `ApplicationContext` 之前过早初始化 | 非 Spring 纯 Java 工程，或必须绕过 Spring 托管的独立组件 |

## 框架配置与屏蔽二方包日志

### Spring Boot 配置包路径级别（最简方式）
<!--ref:card {"id":"springboot-level","kind":"command","priority":98,"width":"normal","source_ids":["spring-logging","sofa-issue"]} -->

规范的二方包只依赖 SLF4J 接口，主应用可直接按包路径（或自定义 Logger 名称）将级别设为 `OFF` 彻底屏蔽，或设为 `ERROR` 仅保留异常日志。

`application.yml` 写法：

```yaml
logging:
  level:
    # 替换为二方包的实际包路径
    com.company.middleware.sdk: OFF
```

`application.properties` 写法：

```properties
logging.level.com.company.middleware.sdk=OFF
```

### Logback 独立配置与滚动归档（`logback-spring.xml`）
<!--ref:card {"id":"logback-xml","kind":"example","priority":95,"width":"wide","source_ids":["logback","additivity-note","spring-logging"]} -->

单独拦截二方包日志时务必显式设置 `additivity="false"`，防止日志事件继续向上冒泡到 `root` 节点导致规则失效或重复输出：

```xml
<configuration>
    <springProperty scope="context" name="APP_NAME" source="spring.application.name" defaultValue="app"/>

    <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
        <encoder>
            <pattern>%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} [%X{traceId}] - %msg%n</pattern>
        </encoder>
    </appender>

    <appender name="FILE" class="ch.qos.logback.core.rolling.RollingFileAppender">
        <file>logs/${APP_NAME}.log</file>
        <rollingPolicy class="ch.qos.logback.core.rolling.SizeAndTimeBasedRollingPolicy">
            <fileNamePattern>logs/${APP_NAME}.%d{yyyy-MM-dd}.%i.log.gz</fileNamePattern>
            <maxFileSize>100MB</maxFileSize>
            <maxHistory>15</maxHistory>
            <totalSizeCap>5GB</totalSizeCap>
        </rollingPolicy>
        <encoder>
            <pattern>%d{yyyy-MM-dd HH:mm:ss.SSS} [%thread] %-5level %logger{36} [%X{traceId}] - %msg%n</pattern>
        </encoder>
    </appender>

    <!-- 关闭二方包日志，阻止向 root 传递 -->
    <logger name="com.company.middleware.sdk" level="OFF" additivity="false" />

    <root level="INFO">
        <appender-ref ref="CONSOLE" />
        <appender-ref ref="FILE" />
    </root>
</configuration>
```

### Log4j2 独立配置与二方包屏蔽（`log4j2.xml`）
<!--ref:card {"id":"log4j2-xml","kind":"example","priority":94,"width":"wide","source_ids":["log4j2","sofa-issue"]} -->

```xml
<Configuration status="WARN" monitorInterval="30">
    <Properties>
        <Property name="PATTERN">%d{yyyy-MM-dd HH:mm:ss.SSS} [%t] %-5level %logger{36} [%X{traceId}] - %msg%n</Property>
    </Properties>

    <Appenders>
        <Console name="Console" target="SYSTEM_OUT">
            <PatternLayout pattern="${PATTERN}"/>
        </Console>
        <RollingFile name="RollingFile" fileName="logs/app.log"
                     filePattern="logs/app-%d{yyyy-MM-dd}-%i.log.gz">
            <PatternLayout pattern="${PATTERN}"/>
            <Policies>
                <TimeBasedTriggeringPolicy interval="1"/>
                <SizeBasedTriggeringPolicy size="100 MB"/>
            </Policies>
            <DefaultRolloverStrategy max="15"/>
        </RollingFile>
    </Appenders>

    <Loggers>
        <!-- 关闭指定二方包的日志；如需保留报错可改为 level="ERROR" -->
        <Logger name="com.company.middleware.sdk" level="OFF" additivity="false" />

        <Root level="INFO">
            <AppenderRef ref="Console"/>
            <AppenderRef ref="RollingFile"/>
        </Root>
    </Loggers>
</Configuration>
```

- Log4j2 如需开启全局 LMAX Disruptor 异步队列，可添加 JVM 启动参数：`-Dlog4j2.contextSelector=org.apache.logging.log4j.core.async.AsyncLoggerContextSelector`。

### 运行时动态修改日志级别（无需重启）
<!--ref:card {"id":"dynamic-level","kind":"example","priority":90,"width":"normal","source_ids":["spring-logging","sofa-issue"]} -->

1. **Spring Boot Actuator 端点（限内网或鉴权保护下使用）**：暴露 `loggers` 端点后，直接通过 HTTP `POST` 动态调整（`null` 表示恢复继承默认）：

```sh
# 动态关闭二方包日志（如本机接口地址 `http://127.0.0.1:8080/actuator/loggers/com.company.middleware.sdk`）
curl -X POST 'http://127.0.0.1:8080/actuator/loggers/com.company.middleware.sdk' \
  -H 'Content-Type: application/json' \
  -d '{"configuredLevel": "OFF"}'
```

2. **配置中心动态下发**：接入 Nacos / Apollo 时，在配置中心推送 `logging.level.com.company.middleware.sdk: OFF`，`LoggingSystem` 会自动监听配置变更事件并实时刷新生效。

## 日志级别、编码规约与 MDC 链路

### 日志级别语义与生产默认建议
<!--ref:card {"id":"levels","kind":"parameters","priority":92,"width":"wide","source_ids":["slf4j","logback","spring-logging"]} -->

| 级别 | 优先级 | 核心用途与生产使用建议 |
| --- | --- | --- |
| `TRACE` | 最低 | 逐行细粒度追踪（仅本地深度排障临时开启，生产禁止开启） |
| `DEBUG` | 低 | 参数入参、中间状态与流程调试（生产默认关闭，按包临时打开） |
| `INFO` | **生产默认** | 关键业务里程碑、启动自检、跨系统状态变更（严禁打入高频循环） |
| `WARN` | 中高 | 可恢复的降级、超时重试、临界容量告警或参数容错 |
| `ERROR` | 高 | 阻断主流程或需要人工介入告警的异常（必须带上下文与异常堆栈） |
| `OFF` | 最高 | 彻底静音，常用于屏蔽噪声过大的二方包或健康检查探测 |

### SLF4J 编码规约与 MDC 上下文透传
<!--ref:card {"id":"coding-rules","kind":"example","priority":90,"width":"wide","source_ids":["slf4j","logback"]} -->

```java
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

public class OrderService {
    // 1. 始终使用当前类创建 Logger，避免复制粘贴写错类名
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    public void process(String orderNo, String traceId) {
        MDC.put("traceId", traceId);
        try {
            // 2. 使用 {} 占位符延迟拼接；高开销参数拼接前先判断级别
            if (log.isDebugEnabled()) {
                log.debug("开始处理订单 orderNo={}", orderNo);
            }
            // 业务逻辑...
        } catch (Exception ex) {
            // 3. Throwable 作为最后一个参数传入才会打印完整堆栈，禁止写 ex.getMessage() 了事
            log.error("订单处理失败 orderNo={}", orderNo, ex);
            throw ex;
        } finally {
            // 4. 必须在 finally 中清理 MDC，防止线程池复用造成 traceId 串号或内存泄漏
            MDC.clear();
        }
    }
}
```

- 禁用 `System.out.println` 与 `e.printStackTrace()`；日志中禁止打印明文密码、完整银行卡、身份证号与访问令牌。

## 高频故障排查

### 依赖冲突、二方包静音失效与链路丢失排查
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":95,"width":"full","source_ids":["slf4j","sofa-issue","additivity-note","logback"]} -->

| 现象 | 常见根因 | 定位与修复动作 |
| --- | --- | --- |
| 启动提示 `Class path contains multiple SLF4J bindings / providers` | 同时引入了多个日志实现或绑定器（如 `logback-classic` 与 `slf4j-log4j12`） | 运行 `mvn dependency:tree -Dincludes=org.slf4j,ch.qos.logback,org.apache.logging.log4j`，在多余依赖上加 `<exclusion>` 只保留 1 个 |
| 配置二方包为 `OFF` 后依然疯狂输出 | 二方包内使用了自定义字符串名 `LoggerFactory.getLogger("CUSTOM_NAME")` 而非包名 | 在控制台查看打印前缀里的真实 Logger Name，将其填入配置；并检查是否遗漏 `additivity="false"` |
| 主应用日志格式/级别不生效甚至被覆盖 | 二方包错误地把自己的 `logback.xml` 或 `log4j2.xml` 打进了 JAR 根目录 | 执行 `jar tf sdk.jar \| grep -E 'logback\|log4j2'` 核对；要求二方包移除配置文件并重新发版 |
| 启动报 `SLF4J: No SLF4J providers were found` | 只引了 `slf4j-api` 缺少具体实现/绑定器，或桥接包版本与门面不匹配 | 核对主应用已引入 `logback-classic` 或与 `slf4j-api` 主版本一致的 `log4j-slf4j2-impl` |
| `logback.xml` 中 `${spring.application.name}` 原样输出 `IS_UNDEFINED` | 原生 `logback.xml` 在 Spring 环境加载前初始化，读不到 `application.yml` | 将文件名改为 `logback-spring.xml`，并用 `<springProperty>` 注入变量 |
| `@Async` 或线程池异步任务丢失 `traceId` | `MDC` 默认基于 `ThreadLocal`，不跨线程自动传递 | 在线程池配置中传入 `TaskDecorator` 复制与清理 `MDC.getCopyOfContextMap()` |
