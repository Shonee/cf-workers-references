---
schema_version: 1
id: "apollo"
title: "Apollo 配置中心"
summary: "Apollo 2.x 与 Client 2.1+ 多环境部署、Java/Spring Boot/Spring Cloud 接入、@RefreshScope 热更新、规范与排错。"
category: "backend"
version: "Apollo 2.x · Client 2.1+"
lang: "zh-CN"
tags: ["Apollo", "Java", "Spring Boot", "Spring Cloud", "配置中心", "热更新"]
aliases: ["apollo", "apollo config", "apolloconfig", "apollo-client", "配置中心", "热更新", "RefreshScope", "ApolloConfigChangeListener"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-14"
last_verified_at: null
sources:
  - { id: "home", url: "https://www.apolloconfig.com/#/", label: "Apollo 官网（英文）" }
  - { id: "docs", url: "https://www.apolloconfig.com/#/zh/README", label: "Apollo 中文文档首页" }
  - { id: "repo", url: "https://github.com/apolloconfig/apollo", label: "apolloconfig/apollo 仓库" }
  - { id: "quickstart", url: "https://github.com/apolloconfig/apollo-quick-start", label: "apollo-quick-start" }
  - { id: "use-cases", url: "https://github.com/apolloconfig/apollo-use-cases", label: "apollo-use-cases 示例" }
  - { id: "java-sdk", url: "https://www.apolloconfig.com/#/zh/client/java-sdk-user-guide", label: "Java 客户端使用指南" }
  - { id: "distributed", url: "https://www.apolloconfig.com/#/zh/deployment/distributed-deployment-guide", label: "分布式部署指南" }
---

# Apollo 配置中心

## 架构模型与部署方式

### 核心组件与四层配置模型
<!--ref:card {"id":"architecture","kind":"note","priority":95,"width":"normal","source_ids":["repo","docs"]} -->

```mermaid
flowchart LR
  Portal["Portal (8070)"] --> Admin["Admin / ConfigDB"]
  Admin --> Config["Config Service (8080)"]
  Config --> Client["Client 长轮询推送"]
```

- **服务分工**：`apollo-portal`（8070，多环境统一控制台 + `ApolloPortalDB`）、`apollo-adminservice`（8090，修改与发布 REST 接口）、`apollo-configservice`（8080，配置读取、长轮询通知、内置 Meta/Eureka + `ApolloConfigDB`）。
- **四层模型**：`AppId`（应用）→ `Env`（`DEV`/`FAT`/`UAT`/`PRO`）→ `Cluster`（默认 `default`）→ `Namespace`（默认 `application`，支持 Properties/YAML/JSON 与跨应用公共关联）。
- **官方入口**：[Apollo 中文文档](https://www.apolloconfig.com/#/zh/README) · [apolloconfig/apollo](https://github.com/apolloconfig/apollo)

### 本地 Quick Start 一键启动
<!--ref:card {"id":"deploy-quickstart","kind":"steps","priority":92,"width":"normal","source_ids":["quickstart"]} -->

```bash
git clone https://github.com/apolloconfig/apollo-quick-start.git
cd apollo-quick-start
docker compose up -d
```

1. 等待容器健康启动后，浏览器访问 `http://localhost:8070` 登录（默认账号 `apollo`，密码 `admin`）。
2. 验证 Config Service 端口 `http://localhost:8080` 可达（Meta Server 默认即复用该地址）。
3. 进入示例应用 `SampleApp`，试改一条配置并点击 **发布** 即可联动本地应用测试。

### 不同部署方式对比（单机 / 分布式 / K8s）
<!--ref:card {"id":"deploy-modes","kind":"comparison","priority":90,"width":"wide","source_ids":["docs","distributed"]} -->

| 部署模式 | 适用阶段 | 组件与数据库拓扑 | 关键环境变量 / 注意点 |
| --- | --- | --- | --- |
| **Quick Start** | 本地联调、功能验证 | 单容器捆绑 Portal + Admin + Config + 单库 MySQL | 一条 `docker compose up -d` 拉起，勿直接用于线上生产 |
| **生产分布式** | 生产微服务集群 | 每个环境（DEV/PRO）独立部署 `configservice` + `adminservice` + `ApolloConfigDB`，全司共用一套 `portal` + `ApolloPortalDB` | `portal` 需配置 `APOLLO_PORTAL_ENVS=dev,pro` 与 `DEV_META` / `PRO_META`；客户端按环境连对应负载均衡后的 Meta 地址 |
| **Kubernetes / Helm** | 容器云与 K8s 平台 | 通过官方 Helm Chart 部署；可用 `apollo-service` 替代自建 Eureka，Meta 指向 K8s Service | 容器内须为 `/opt/data` 挂载持久化或可写卷，或显式覆盖 `apollo.cache-dir` |

## 版本选型与多技术栈接入

### 客户端版本、JDK 与框架接入矩阵
<!--ref:card {"id":"version-matrix","kind":"parameters","priority":96,"width":"wide","source_ids":["docs","java-sdk"]} -->

| 接入形态 / 技术栈 | 推荐 Client 版本 | 核心 Maven 坐标与触发配置 | 关键兼容性说明 |
| --- | --- | --- | --- |
| **纯 Java 应用** | `2.x`（如 `2.5.0`） | `com.ctrip.framework.apollo:apollo-client` | 直接 `ConfigService.getAppConfig()`，通过 `-Dapp.id` 与 `-Dapollo.meta` 指定 |
| **Spring Boot 2.x（Bootstrap）** | `2.1.0+` / `2.5.0` | `apollo-client` + `apollo-spring-boot-starter` + `apollo.bootstrap.enabled=true` | 适合沿用 `@ApolloConfigChangeListener` 与早期 `bootstrap.yml` 架构 |
| **Spring Boot 2.4+ / 3.x（Config Data）** | **必须 `2.1.0+`**（适配 JDK 17 + `jakarta.*`） | `apollo-client-config-data` + `spring.config.import=apollo://application` | 低于 `2.1.0` 在 Spring Boot 3 会因 `javax.*` 与 `AutoConfiguration.imports` 变更报错 |
| **Spring Cloud 微服务** | `2.1.0+` | 上述 Apollo 依赖 + `spring-cloud-starter` | 配合 `@RefreshScope` 与 `RefreshScope.refresh()` 实现配置类热重绑定 |

### Maven 依赖与优先级配置 Demo
<!--ref:card {"id":"java-boot-setup","kind":"example","priority":92,"width":"wide","source_ids":["java-sdk"]} -->

```xml
<!-- 方式 A：传统 Boot Starter（Spring Boot 2.x / 3.x 需 Apollo 2.1.0+） -->
<dependency>
  <groupId>com.ctrip.framework.apollo</groupId>
  <artifactId>apollo-spring-boot-starter</artifactId>
  <version>2.5.0</version>
</dependency>

<!-- 方式 B：Spring Boot 2.4+ / 3.x 现代 Config Data 方式 -->
<dependency>
  <groupId>com.ctrip.framework.apollo</groupId>
  <artifactId>apollo-client-config-data</artifactId>
  <version>2.5.0</version>
</dependency>
```

```yaml
# application.yml：Bootstrap 模式（如用 Config Data 则改为 spring.config.import: apollo://application）
app:
  id: order-service
apollo:
  meta: http://127.0.0.1:8080
  bootstrap:
    enabled: true
    namespaces: application,common.yaml
    eagerLoad:
      enabled: true   # 关键：在日志系统初始化前拉取配置，使 logging.level.* 生效
```

- **配置读取优先级（从高到低）**：JVM `-Dapp.id` / `-Dapollo.meta` / `-Denv` → 系统环境变量 → `/opt/settings/server.properties` → 本地 `application.yml`。

## 配置读取、监听与热更新实现

### 四种配置读取方式与热更新差异
<!--ref:card {"id":"hot-reload-patterns","kind":"comparison","priority":95,"width":"wide","source_ids":["java-sdk"]} -->

| 接入方式 | 是否自动热更新 | 触发机制与注意点 |
| --- | --- | --- |
| **纯 Java `ConfigService`** | **自动**（实时读最新值 + 回调监听） | 每次 `config.getProperty(key, def)` 返回最新缓存；结构变化可用 `config.addChangeListener(...)` 刷新内部对象 |
| **`@Value` / `@ApolloJsonValue`** | **自动（`autoUpdateInjectedSpringProperties=true`）** | Apollo 长轮询推新值后自动反射注入 Bean 字段，适合简单阈值与开关 |
| **`@ConfigurationProperties`** | **默认不自动刷新** | 须搭配 Spring Cloud `@RefreshScope` + `@ApolloConfigChangeListener` 调用 `refreshScope.refresh(beanName)` 重绑定 |
| **动态日志级别** | **自动（需开启 `eagerLoad`）** | Spring Boot 下 `logging.level.<package>` 更改并发布后实时生效；二方包静音配置详见 `/r/java-logging/` |

### 热更新监听完整代码 Demo（Java + Spring）
<!--ref:card {"id":"hot-reload-demo","kind":"example","priority":92,"width":"wide","source_ids":["java-sdk"]} -->

```java
// 1. 纯 Java 应用读取与监听示例
Config config = ConfigService.getAppConfig();
String timeout = config.getProperty("rpc.timeout.ms", "3000");
config.addChangeListener(event -> {
    for (String key : event.changedKeys()) {
        ConfigChange c = event.getChange(key);
        System.out.printf("key=%s old=%s new=%s type=%s%n",
            key, c.getOldValue(), c.getNewValue(), c.getChangeType());
    }
});
```

```java
// 2. Spring Boot / Spring Cloud：@ConfigurationProperties 热更新标准写法
@Component("featureConfig")
@RefreshScope
@ConfigurationProperties(prefix = "app.feature")
public class FeatureConfig {
    private boolean enabled;
    private int maxRetries = 2;
    // 必须提供标准 getter / setter 供绑定使用
}

@Component
public class ApolloRefreshListener {
    private final RefreshScope refreshScope;
    public ApolloRefreshListener(RefreshScope refreshScope) { this.refreshScope = refreshScope; }

    @ApolloConfigChangeListener(value = {"application"}, interestedKeyPrefixes = {"app.feature."})
    public void onChange(ConfigChangeEvent event) {
        refreshScope.refresh("featureConfig");
    }
}
```

## 工程规范与启动/热更新验证

### 生产使用规范与容灾边界
<!--ref:card {"id":"best-practices","kind":"note","priority":90,"width":"wide","source_ids":["docs","java-sdk"]} -->

- **Namespace 治理**：应用私有配置放默认 `application`；中间件、数据库、通用白名单抽离为公共（Public）Namespace 关联复用，避免多服务重复拷贝。
- **权限与防篡改**：生产环境务必开启 **AccessKey Secret**（`apollo.access-key.secret`）防止 Config Service 被越权拉取；重要发布配合双人复核、灰度与回滚记录。
- **本地容灾缓存目录**：Client 默认缓存到 `/opt/data/{appId}/config-cache`（Windows 为 `C:\opt\data`），Docker/K8s 部署如以非 root 运行须显式挂载或指定 `-Dapollo.cache-dir=/tmp/apollo-cache`。
- **热更新禁区**：数据源连接池（DataSource URL）、核心线程池队列容量或监听端口等有状态基础设施参数，**不要仅依赖热刷新覆盖**，应通过重构数据源或滚动重启生效。

### 验证配置、启动成功与热更新生效
<!--ref:card {"id":"verify-and-smoke","kind":"command","priority":94,"width":"wide","source_ids":["java-sdk"]} -->

1. **验证 Config Service 源接口有数据**：确认配置已点击 **发布（Publish）** 且远端 JSON 已有新键。
2. **验证应用启动接入成功**：启动日志无 `ConnectException`，且在 Portal → **实例列表（Instances）** 能看到应用 IP、版本与最新 `ReleaseKey`。
3. **验证本地缓存落地与热更新（~1 秒生效）**：修改键值并发布后，观察日志触发 `@ApolloConfigChangeListener` 回调，并请求应用调试接口或 Actuator `/actuator/env` 核对新值。

```bash
# 1) 直接测试 Config Service 无缓存配置接口与 JSON 接口
curl -fsS "http://127.0.0.1:8080/configs/order-service/default/application"
curl -fsS "http://127.0.0.1:8080/configfiles/json/order-service/default/application"

# 2) 检查客户端本地容灾缓存文件是否已生成及更新时间
ls -lh /opt/data/order-service/config-cache/

# 3) 若接入 Spring Boot Actuator，核对当前生效值
curl -fsS "http://127.0.0.1:8081/actuator/env/app.feature.enabled"
```

## 高频故障排错与官方资源

### 常见启动失败、未刷新与权限异常排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":92,"width":"wide","source_ids":["docs","java-sdk"]} -->

| 异常现象 | 真实原因 | 排查与解决措施 |
| --- | --- | --- |
| Spring Boot 3 启动报 `NoClassDefFoundError` 或配置不加载 | `apollo-client` 版本低于 `2.1.0`，仍依赖 `javax.*` 与旧 `spring.factories` | 升级 Apollo Client / Starter / Config Data 至 **`2.1.0+`**（推荐 `2.5.0`） |
| Portal 改了值但应用死活读不到最新配置 | 仅保存草稿未点击 **发布（Publish）**；或客户端连接的 `env`/`cluster` 不匹配 | 确认该环境页面右上角已显示 **已发布**；核对启动 `-Denv` 与 `-Didc` |
| `@Value` 能刷新，但 `@ConfigurationProperties` 类不更新 | Spring `@ConfigurationProperties` 单例默认不会随 `EnvironmentChange` 自动重建 | 为配置类加 `@RefreshScope`，并用 `@ApolloConfigChangeListener` 触发 `refreshScope.refresh(...)` |
| Apollo 中配置了 `logging.level.*` 但启动早期日志不生效 | 日志初始化发生在 Apollo 拉取配置之前 | 开启 `apollo.bootstrap.eagerLoad.enabled=true`（或确认 `Config Data` 加载顺序） |
| 容器中启动提示 `Permission denied` 或断网无法容灾降级 | 进程用户对 `/opt/data` 无写入权限，本地容灾缓存未生成 | 挂载可写卷或启动参数增加 `-Dapollo.cache-dir=/app/cache` |
| 报错 `401 Unauthorized` 拉取失败 | Portal 启用了 AccessKey 密钥校验而客户端未配置 | 在客户端补齐 `apollo.access-key.secret=<Secret>` 并核对系统时钟偏差 |
| 本地测试意外连到了测试/预发环境配置 | 遗留的 `/opt/settings/server.properties` 或环境变量优先级高于 `application.yml` | 清理 `/opt/settings/server.properties` 或用 `-Dapollo.meta=...` 显式覆盖 |

### 官网、开源仓库与参考文档
<!--ref:card {"id":"official-links","kind":"note","priority":90,"width":"wide","source_ids":["home","docs","repo","quickstart","use-cases","java-sdk","distributed"]} -->

| 资源类别 | 快捷入口 | 用途说明 |
| --- | --- | --- |
| 官方网站 | [apolloconfig.com（英文）](https://www.apolloconfig.com/#/) | Apollo 官方主页与英文技术文档导航 |
| 中文文档 | [Apollo 中文文档首页](https://www.apolloconfig.com/#/zh/README) | 架构设计、安装部署、客户端与常见问题总索引 |
| GitHub 主仓库 | [apolloconfig/apollo](https://github.com/apolloconfig/apollo) | 服务端、Portal 与核心 Java 客户端开源源码 |
| 版本发布 | [Apollo Releases](https://github.com/apolloconfig/apollo/releases) | 发行包下载、2.x 升级日志与 Spring Boot 3 兼容说明 |
| 快速启动 | [apolloconfig/apollo-quick-start](https://github.com/apolloconfig/apollo-quick-start) | Docker Compose 本地一键评估环境 |
| 实战示例 | [apolloconfig/apollo-use-cases](https://github.com/apolloconfig/apollo-use-cases) | 官方与社区多场景接入、Spring 与中间件热更新 Demo |
| Java SDK 手册 | [Java 客户端使用指南](https://www.apolloconfig.com/#/zh/client/java-sdk-user-guide) | `@ApolloConfig`、`@ApolloConfigChangeListener` 与 Boot 参数详解 |
| 生产部署 | [分布式部署指南](https://www.apolloconfig.com/#/zh/deployment/distributed-deployment-guide) | 多环境分库部署、Meta Server 路由与高可用配置 |
