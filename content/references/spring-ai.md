---
schema_version: 1
id: "spring-ai"
title: "Spring AI"
summary: "Spring AI 1.0 GA 实战速查：spring-ai-bom、ChatClient 流式对话、Advisor 记忆/RAG、Java Record 结构化输出与 Tool Calling。"
category: "backend"
version: "Spring AI 1.0+ (Boot 3.4)"
lang: "zh-CN"
tags: ["Java", "Spring AI", "AI", "RAG", "Agent"]
aliases: ["spring-ai", "ChatClient", "QuestionAnswerAdvisor", "VectorStore", "ToolCalling"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "spring-ai-docs", url: "https://docs.spring.io/spring-ai/reference/index.html", label: "Spring AI 官方参考文档" }
  - { id: "spring-ai-repo", url: "https://github.com/spring-projects/spring-ai", label: "spring-projects/spring-ai 开源仓库" }
---

# Spring AI

## 核心架构与依赖起步

### `ChatClient` → `Advisor` 拦截链 → `Model` 调用管线
<!--ref:card {"id":"ai-architecture","kind":"note","priority":98,"width":"wide","source_ids":["spring-ai-docs"]} -->

```mermaid
flowchart LR
  U[Prompt 请求] --> A["Advisors 记忆/RAG"]
  A --> M[ChatModel 模型适配]
  M --> T{"Tool Calling?"}
  T -->|调用 Java 方法| M
  T -->|返回结构化/流式输出| O["Record / Flux"]
```

- **设计核心**：**Portable API（可移植接口）**——业务代码统一面向 `ChatClient`、`EmbeddingModel` 与 `VectorStore` 编程，通过更换 Starter 即可无缝切换 OpenAI、DeepSeek/兼容网关、Ollama 本地模型或 Anthropic。

### Maven BOM、`spring-ai-starter-model-*` 与 `application.yml`
<!--ref:card {"id":"maven-and-config","kind":"example","priority":100,"width":"wide","source_ids":["spring-ai-docs","spring-ai-repo"]} -->

```xml
<!-- 1) 引入 Spring AI 1.0 GA BOM 统一管理全部子模块坐标 -->
<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>org.springframework.ai</groupId>
      <artifactId>spring-ai-bom</artifactId>
      <version>1.0.0</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>
<!-- 1.0 GA 新 Starter 命名规范为 spring-ai-starter-model-<provider> -->
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-model-openai</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    openai:
      api-key: ${OPENAI_API_KEY}
      base-url: https://api.openai.com   # 对接 DeepSeek / 自建 AI 网关时改此处，勿带 /v1
      chat:
        options:
          model: gpt-4o-mini
          temperature: 0.2
```

## ChatClient、结构化输出与函数调用

### Fluent `ChatClient`、SSE 流式输出与 `.entity(Record.class)`
<!--ref:card {"id":"chatclient-structured","kind":"example","priority":96,"width":"wide","source_ids":["spring-ai-docs"]} -->

```java
public record TicketSummary(String category, String urgency, String nextStep) {}

@RestController
public class AiSupportController {
    private final ChatClient chatClient;
    public AiSupportController(ChatClient.Builder builder) { this.chatClient = builder.build(); }

    // 1) 强类型结构化输出：自动生成 JSON Schema 约束并反序列化为 Java Record
    @GetMapping("/ai/classify")
    public TicketSummary classify(@RequestParam String text) {
        return chatClient.prompt().user(text).call().entity(TicketSummary.class);
    }

    // 2) SSE 逐字流式响应
    @GetMapping(value = "/ai/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> stream(@RequestParam String q) {
        return chatClient.prompt().user(q).stream().content();
    }
}
```

### `@Tool` 方法调用（Tool Calling）注册与执行
<!--ref:card {"id":"tool-calling","kind":"example","priority":94,"width":"wide","source_ids":["spring-ai-docs"]} -->

```java
class WeatherTools {
    @Tool(description = "根据城市名查询当前实时天气与温度")
    public String getWeather(@ToolParam(description = "城市中文名") String city) {
        return city + ": 晴, 24°C";
    }
}

String reply = chatClient.prompt()
    .user("今天杭州需要带伞吗？")
    .tools(new WeatherTools())   // 1.0 GA 新 API：.tools(...) 替代旧版 .functions(...)
    .call()
    .content();
```

## RAG 向量检索、Advisor 与 MCP 集成

### 常用 `Advisor` 拦截器与 RAG / VectorStore 对比
<!--ref:card {"id":"advisors-rag","kind":"parameters","priority":95,"width":"wide","source_ids":["spring-ai-docs"]} -->

| 组件 / 类名 | 职责定位 | 典型配置写法 |
| --- | --- | --- |
| `MessageChatMemoryAdvisor` | 自动注入并持久化多轮对话历史 | 搭配 `InMemoryChatMemoryRepository` 或 JDBC 持久库 |
| `QuestionAnswerAdvisor` | RAG 检索增强（查向量库拼上下文） | `QuestionAnswerAdvisor.builder(vectorStore).build()` |
| `SimpleLoggerAdvisor` | 打印发往大模型的 Prompt 与耗时 | 调试 Prompt 拼装与 Token 用量首选 |
| `VectorStore` 生态 | PgVector / Redis / Chroma / Milvus | 统一步骤：`vectorStore.add(documents)` 与 `.similaritySearch(...)` |
| **MCP Client / Server Starter** | 原生接入外部模型上下文工具 | `spring-ai-starter-mcp-client` / `spring-ai-starter-mcp-server-webmvc` |

### 生产级 RAG 与观测实践要点
<!--ref:card {"id":"rag-best-practices","kind":"note","priority":90,"width":"wide","source_ids":["spring-ai-docs"]} -->

- **RAG 权限隔离**：多租户检索务必结合 `Filter.Expression` 在向量库查询阶段按 `tenant_id` / `visibility` 过滤（如 `.advisors(a -> a.param(QuestionAnswerAdvisor.FILTER_EXPRESSION, "dept == 'eng'"))`），切勿先查全库再在内存过滤。
- **Observability**：Spring AI 原生接入 Micrometer，开启 Actuator 指标即可直接监测各模型调用延迟与消耗 Input/Output Token 数。

## 排错与官方参考资料

### 升级 1.0 GA 与调用常见报错排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["spring-ai-docs","spring-ai-repo"]} -->

| 现象 / 报错 | 常见原因 | 修复方案 |
| --- | --- | --- |
| 升级到 1.0 GA 后 Maven 报找不到旧 `spring-ai-openai-spring-boot-starter` | 1.0 GA 前夕官方重构了所有 Starter 命名 | 统一改用 `spring-ai-starter-model-openai`、`spring-ai-starter-vector-store-*` |
| 对接第三方 OpenAI 兼容网关返回 404 | `base-url` 多写了 `/v1` 导致拼成 `/v1/v1/chat/completions` | `spring.ai.openai.base-url` 只写协议与域名（由客户端默认拼接 `/v1`） |
| `.entity(MyRecord.class)` 抛出 JSON 解析异常 | 模型输出前后夹带 Markdown 代码围栏或字段缺漏 | 对支持原生 JSON Schema 的模型启用 `response-format: JSON_SCHEMA` 或调低 `temperature` |
| `@Tool` 方法参数模型传错或描述不清导致不调用 | `@Tool` / `@ToolParam` 缺少精确的 `description` 说明 | 补充明确业务语义、参数格式示例与返回约定 |

### 官方文档与开源仓库
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["spring-ai-docs","spring-ai-repo"]} -->

- [Spring AI 官方参考文档](https://docs.spring.io/spring-ai/reference/index.html)：ChatClient、Advisors、RAG ETL Pipeline、Tool Calling 与 MCP 完整规范。
- [spring-projects/spring-ai 开源仓库](https://github.com/spring-projects/spring-ai)：官方源码、Release Notes 与各模型集成示例。
- **关联速查**：Spring Boot 基座见 `/r/spring-boot/`；多模型 API 路由/网关管控可参见 `/r/cc-switch/` 与 `/r/magpie/`。
