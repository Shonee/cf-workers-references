---
schema_version: 1
id: "java"
title: "Java"
summary: "JDK 8/17/21 LTS 多版本安装与切换、Java 8 老项目兼容处理、Maven/Gradle 构建、Record/Stream/虚拟线程及 JVM 命令速查。"
category: "languages"
version: "Java 8 / 17 / 21 LTS"
lang: "zh-CN"
tags: ["Java", "JDK", "JVM", "Maven", "后端"]
aliases: ["java", "jdk", "jdk8", "java8", "jdk21", "zulu", "temurin", "maven", "mvn", "gradle", "javac", "jvm"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "dev-java", url: "https://dev.java/learn/", label: "Oracle Dev.java 官方学习手册" }
  - { id: "jdk21-docs", url: "https://docs.oracle.com/en/java/javase/21/", label: "Java SE 21 官方文档" }
  - { id: "jdk8-docs", url: "https://docs.oracle.com/javase/8/docs/", label: "Java SE 8 官方文档" }
  - { id: "adoptium", url: "https://adoptium.net/", label: "Eclipse Adoptium (Temurin)" }
---

# Java

## JDK 安装、环境变量与构建工具

### 多版本 JDK 安装（含 Java 8 / 17 / 21）与按目录切换
<!--ref:card {"id":"install-jdk","kind":"steps","priority":100,"width":"wide","source_ids":["dev-java","jdk21-docs","jdk8-docs","adoptium"]} -->

新项目建议用 **Java 17 / 21 LTS**；老项目并行维护时，可通过 SDKMAN 或 Homebrew 同时安装 **Java 8** 并按项目目录自动切换（Apple Silicon Mac 上安装原生 ARM64 JDK 8 推荐 **Azul Zulu 8** 或 Corretto 8，Temurin 8 官方包仅提供 x64）：

```sh
# 1) 推荐 SDKMAN（macOS / Linux）安装 JDK 8 与 21，并在项目根生成 .sdkmanrc 自动切换
curl -s "https://get.sdkman.io" | bash
sdk install java 8.0.432-zulu && sdk install java 21.0.5-tem
sdk env init   # 生成 .sdkmanrc 后，进入老项目运行 sdk env（可配自动切换）即时切回 JDK 8

# 2) macOS Homebrew 安装 JDK 8（ARM64 原生推荐 zulu@8）与 JDK 21
brew install --cask zulu@8 temurin@21

# 3) macOS / Linux 验证生效与临时切换 JAVA_HOME（注意 Java 8 版本号写法是 1.8）
/usr/libexec/java_home -V
export JAVA_HOME=$(/usr/libexec/java_home -v 1.8) && java -version
```

### Maven / Gradle 构建与 JVM 常用命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["jdk21-docs"]} -->

| 命令 | 所属工具 | 核心用途与常用参数 |
| --- | --- | --- |
| `./mvnw clean test` / `package -DskipTests` | Maven Wrapper | 清理并执行单测 / 跳过单测快速打包 Jar |
| `./mvnw dependency:tree -Dverbose` | Maven | 排查依赖传递冲突与版本仲裁（查看 `omitted for conflict`） |
| `./gradlew build --refresh-dependencies` | Gradle | 全量构建并强制刷新远程仓库依赖缓存 |
| `java -Xms2g -Xmx2g -jar app.jar` | JVM 运行 | 启动服务（生产建议固定堆初始值与最大值避免抖动） |
| `jps -l` / `jstack <pid>` | JDK 诊断 | 列出 Java 进程主类 / 导出线程栈定位死锁或阻塞 |
| `jmap -dump:format=b,file=heap.hprof <pid>` | JDK 诊断 | 导出堆快照用于 MAT / VisualVM 分析内存泄漏 |

- 生产环境在线热诊断与反编译详见 `/r/arthas/`。

## 现代 Java（17 / 21）核心特性

### `record`、`sealed` 与 `switch` 模式匹配
<!--ref:card {"id":"modern-syntax","kind":"example","priority":95,"width":"wide","source_ids":["dev-java","jdk21-docs"]} -->

```java
// 1) record 自动生成不可变构造器、getter、equals/hashCode 与 toString
public record ApiResult<T>(int code, String msg, T data) {}

// 2) sealed 密封接口限定允许的子类集合，配合 switch 穷尽检查
public sealed interface Shape permits Circle, Rect {}
public record Circle(double r) implements Shape {}
public record Rect(double w, double h) implements Shape {}

static double area(Shape s) {
    return switch (s) {
        case Circle(double r) -> Math.PI * r * r;
        case Rect(double w, double h) when w > 0 -> w * h;
        case Rect _ -> 0;
    };
}
```

### Stream 流式处理、Optional 与文本块
<!--ref:card {"id":"stream-optional","kind":"example","priority":94,"width":"wide","source_ids":["dev-java"]} -->

```java
// 1) Stream 过滤、映射与分组统计（Java 16+ 可直接 .toList()）
Map<String, List<Order>> byStatus = orders.stream()
    .filter(o -> o.amount() > 0)
    .collect(Collectors.groupingBy(Order::status));

// 2) Optional 链路防空指针（禁用直接 .get()，改用 orElseThrow / orElse）
String city = Optional.ofNullable(user)
    .map(User::address)
    .map(Address::city)
    .orElse("Unknown");

// 3) 多行文本块（Java 15+）
String sql = """
    SELECT id, name
    FROM users
    WHERE active = true
    """;
```

## 集合选型、并发与工程体系

### 高频集合与并发工具选型对照表
<!--ref:card {"id":"collections-concurrency","kind":"comparison","priority":92,"width":"wide","source_ids":["dev-java","jdk21-docs"]} -->

| 场景 | 推荐实现 | 非线程安全 / 避坑提醒 |
| --- | --- | --- |
| 默认动态数组 / 队列 | `ArrayList`、`ArrayDeque` | 比古老 `LinkedList`、`Vector` 局部性更好且更快 |
| 默认哈希查找 / 去重 | `HashMap`、`HashSet` | 自定义 Key 必须同时正确重写 `equals` 与 `hashCode` |
| 并发共享缓存与计数 | `ConcurrentHashMap`、`LongAdder` | 高并发计数用 `LongAdder` 代替 `AtomicLong` |
| 异步编排与任务池 | `CompletableFuture`、`Executors.newVirtualThreadPerTaskExecutor()` | **IO 密集优先 Java 21 虚拟线程**；CPU 密集用有界固定线程池 |
| 高精度金额与日期时间 | `BigDecimal`、`Instant` / `LocalDateTime` | `BigDecimal` 须传字符串 `new BigDecimal("0.1")` 构造，禁用 `double` |

### Java 工程生态速查图谱
<!--ref:card {"id":"java-ecosystem-map","kind":"note","priority":88,"width":"wide","source_ids":["dev-java"]} -->

- **框架开发**：IoC/AOP 基座见 `/r/spring/`，Web 与自动装配见 `/r/spring-boot/`，微服务与 AI 见 `/r/spring-cloud/`、`/r/spring-ai/`。
- **工程规范与排障**：分层对象（POJO/DO/DTO/VO）命名规范见 `/r/java-bean/`，SLF4J/Logback 日志接入见 `/r/java-logging/`，在线诊断见 `/r/arthas/`。

## Java 8 老项目兼容与跨版本升级

### Java 8 vs 17/21 编译配置与常用语法兼容对照
<!--ref:card {"id":"java8-compat","kind":"comparison","priority":96,"width":"wide","source_ids":["jdk8-docs","jdk21-docs"]} -->

| 维度 | Java 17 / 21 现代写法 | Java 8 老项目兼容写法与构建设置 |
| --- | --- | --- |
| Maven 编译目标 | `<maven.compiler.release>17</maven.compiler.release>` | `<source>1.8</source>` + `<target>1.8</target>`（用高版本 JDK 编 8 时改 `<release>8</release>` 防止误调用高版本 API） |
| Stream 转集合 | `stream.toList()`（不可变，Java 16+） | `stream.collect(Collectors.toList())` |
| 集合快捷构造 | `List.of("a", "b")`、`Map.of(...)`（Java 9+） | `Arrays.asList("a", "b")` 或 Guava `ImmutableList.of(...)` |
| `record` / `var` / 文本块 | 原生语法糖（Java 10/15/16+） | 老项目使用标准 POJO / `@Value`（Lombok）、显式类型与传统引号拼接 |
| Spring / Jakarta 命名 | Spring Boot 3+ 使用 **`jakarta.*`** | Spring Boot 2.7.x 及以前绑定 Java 8，使用 **`javax.*`** |

### Java 8 运行与向高版本 JDK 升级常见兼容报错
<!--ref:card {"id":"java8-migration-flags","kind":"troubleshooting","priority":94,"width":"wide","source_ids":["jdk8-docs","jdk21-docs","adoptium"]} -->

| 现象 / 报错 | 原因分析 | 解决与兼容参数 |
| --- | --- | --- |
| Apple Silicon Mac 跑老 JDK 8 卡顿或底层 JNI/Netty 报错 | 安装了仅 x64 的 JDK 8 走了 Rosetta 2 转译 | 改装原生 ARM64 的 `zulu@8` 或 Corretto 8（`java -XshowSettings:properties` 查 `os.arch=aarch64`） |
| 老项目放上 JDK 11+ 报 `ClassNotFoundException: javax.xml.bind.JAXBException` | JDK 11 彻底移除了 Java EE 内置模块（JAXB / Activation） | 在 `pom.xml` 显式引入 `jakarta.xml.bind-api` 与实现依赖 |
| 升级 JDK 17/21 后老框架/Lombok 抛 `InaccessibleObjectException` | JPMS 模块系统默认禁止跨模块深度反射内部 JDK 类 | 升级 Lombok/Fastjson/Kryo，或启动参数临时加 `--add-opens java.base/java.lang=ALL-UNNAMED` 等 |
| Java 8 JVM 调优老参数如 `-XX:+UseConcMarkSweepGC` 启动报错 | JDK 14+ 移除了 CMS 垃圾回收器（JDK 8 已移除 `PermSize`） | Java 8 改用 `-XX:MetaspaceSize=128m -XX:MaxMetaspaceSize=512m` 与 G1GC（`-XX:+UseG1GC`） |
| 字节码版本不匹配（`class file version 61.0` vs `52.0`） | 编译和运行版本错位：`52`=Java 8、`55`=11、`61`=17、`65`=21 | 用 `javap -v Foo.class \| grep major` 核对并统一 `JAVA_HOME` |

## 排错与官方参考资料

### 常见编译、依赖与运行报错排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["jdk21-docs"]} -->

| 现象 / 报错 | 原因分析 | 解决办法 |
| --- | --- | --- |
| `NoSuchMethodError` / `ClassNotFoundException` | Maven 传递依赖引入了同一 Jar 的多个不兼容版本 | 用 `mvn dependency:tree` 找出冲突坐标并用 `<exclusion>` 排除 |
| `java.lang.OutOfMemoryError: Java heap space` | 堆内存不足或大对象/集合未释放 | 加上 `-XX:+HeapDumpOnOutOfMemoryError`，配合 MAT 分析 `.hprof` |
| `Unsupported class file major version 65` | 用高版本 JDK（如 21）编译的 class 跑在了低版本 JRE（如 17）上 | 统一 `JAVA_HOME` 或在 `pom.xml` 配 `<maven.compiler.release>17</maven.compiler.release>` |
| 虚拟线程（Java 21）并发吞吐没有提升 | 虚拟线程在 `synchronized` 块中执行阻塞 I/O 触发载体线程 Pinning | 将长时间锁改为 `ReentrantLock`（或升级至已优化该问题的 JDK 24+） |

### 官方文档与学习入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["dev-java","jdk21-docs","jdk8-docs","adoptium"]} -->

- [Oracle Dev.java 官方学习手册](https://dev.java/learn/)：现代 Java 语法、集合、并发、虚拟线程与官方最佳实践指南。
- [Java SE 21 官方文档](https://docs.oracle.com/en/java/javase/21/) 与 [Java SE 8 官方文档](https://docs.oracle.com/javase/8/docs/)：不同 LTS 代际的 API 与 `javac`/`java`/`jcmd` 工具参考。
- [Eclipse Adoptium (Temurin)](https://adoptium.net/)：开源免费、生产广泛使用的跨平台 OpenJDK LTS 发行版下载。
