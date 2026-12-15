---
schema_version: 1
id: "intellij-idea"
title: "IntelliJ IDEA"
summary: "IntelliJ IDEA 工程与 JDK 配置、macOS/Win 高频快捷键、内置 HTTP Client（.http）接口调试、必备插件与索引卡顿排错。"
category: "workflow"
version: "IntelliJ IDEA 2024.3+"
lang: "zh-CN"
tags: ["IDEA", "Java", "IDE", "快捷键", "HTTP Client"]
aliases: ["intellij-idea", "idea", "jetbrains", "http-client", "shortcuts"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "idea-docs", url: "https://www.jetbrains.com/help/idea/getting-started.html", label: "IntelliJ IDEA 官方文档" }
---

# IntelliJ IDEA

## 工程配置、快捷键与效率核心

### 首次接入工程：Project SDK、Maven 与注解处理
<!--ref:card {"id":"project-setup","kind":"steps","priority":100,"width":"wide","source_ids":["idea-docs"]} -->

1. **统一 JDK 与语言级别**：`Project Structure`（macOS `⌘ ;` / Win `Ctrl+Alt+Shift+S`）确认 **Project SDK** 与 **Language level** 一致，并在 Maven 设置对齐 `Runner` / `Importing` 使用同款 JDK。
2. **开启注解处理器**：使用 Lombok 或 MapStruct 的项目务必勾选 `Settings → Build, Execution, Deployment → Compiler → Annotation Processors → Enable annotation processing`。
3. **统一文件编码**：`Editor → File Encodings` 将 Global、Project 与 Properties 文件均设为 **`UTF-8`**（勾选 `Transparent native-to-ascii conversion`）。

### macOS 与 Windows / Linux 高频导航与重构快捷键表
<!--ref:card {"id":"shortcuts","kind":"parameters","priority":98,"width":"wide","source_ids":["idea-docs"]} -->

| 高频动作 | macOS 快捷键 | Windows / Linux | 效率说明 |
| --- | --- | --- | --- |
| Search Everywhere（随处搜） | 双击 `Shift` | 双击 `Shift` | 搜类、文件、动作、Git 提交、设置项 |
| Find Action（直接调菜单命令） | `⌘ ⇧ A` | `Ctrl + Shift + A` | 记不住菜单位置时的万能入口 |
| 跳转声明 / 查看实现类 | `⌘ B` / `⌘ ⌥ B` | `Ctrl + B` / `Ctrl + Alt + B` | 点进接口或具体实现类的最高频快捷键 |
| 全局文本检索 / 替换 | `⌘ ⇧ F` / `⌘ ⇧ R` | `Ctrl + Shift + F` / `R` | 支持按目录、Module 或正精确正则范围筛选 |
| 智能万能修复（Alt+Enter） | `⌥ Enter` | `Alt + Enter` | 导包、生成局部变量、Lambda 互转与重构入口 |
| Refactor This / 重命名 | `⌃ T` / `⇧ F6` | `Ctrl + Alt + Shift + T` / `Shift + F6` | 安全全局重命名类、方法、字段及引用注释 |
| 最近文件 / 返回上次编辑点 | `⌘ E` / `⌘ [` | `Ctrl + E` / `Ctrl + Alt + Left` | 无鼠标切换多文件、取消关闭 Tab 栏依赖 |
| 生成构造/Getter/Test | `⌘ N` | `Alt + Insert` | 快速生成 `equals`、`hashCode` 与单元测试 |

## 内置 HTTP Client 与插件生态

### 替代 Postman：用 `.http` 文件在仓库内管理与调试 API
<!--ref:card {"id":"http-client","kind":"example","priority":95,"width":"wide","source_ids":["idea-docs"]} -->

IntelliJ IDEA（及免费 CLI 工具 `ijhttp`）原生支持直接提交到 Git 的 `.http` 请求文件与环境变量（敏感密钥写入 `http-client.private.env.json` 并加 `.gitignore`）：

```http
### 1. 登录获取 Token 并自动存入全局变量
POST {{baseUrl}}/api/auth/login
Content-Type: application/json

{
  "username": "demo",
  "password": "{{secret}}"
}

> {%
  client.test("Login ok", () => client.assert(response.status === 200));
  client.global.set("token", response.body.accessToken);
%}

### 2. 携带 Bearer Token 查询订单列表
GET {{baseUrl}}/api/orders?page=1
Authorization: Bearer {{token}}
```

### Java / Spring 工程高口碑核心插件与 Live Templates
<!--ref:card {"id":"plugins-templates","kind":"comparison","priority":90,"width":"wide","source_ids":["idea-docs"]} -->

| 插件 / 模板 | 适用版本与定位 | 核心提效场景 |
| --- | --- | --- |
| **Maven Helper** | 免费开源 | 可视化排查 Dependency Conflicts 并一键 Exclude 冲突包 |
| **MyBatisX** | 免费 | Mapper 接口方法与 XML SQL 标签双向跳转与代码生成 |
| **GitToolBox** | 基础免费 / 高级收费 | 行尾实时显示 Inline Git Blame 与自动 Fetch 提示 |
| **IdeaVim** | 免费官方 | 在 IDEA 内复用 Vim 模式与重构命令 |
| **内置 Live Templates** | 全版本内置 | 敲 `psvm`、`sout`、`iter`、`fori`、`ifn` + `Tab` 瞬间补全 |

- **Community 社区版注意**：社区版不含 Spring Boot 运行面板与内置 HTTP Client 全部功能，可按需搭配 **Spring Boot Assistant** 等辅助插件，或直接运行 `./mvnw spring-boot:run`。

## 性能调优与排错

### JVM 内存设置（`vmoptions`）与缓存修复步骤
<!--ref:card {"id":"perf-tuning","kind":"command","priority":88,"width":"wide","source_ids":["idea-docs"]} -->

```text
# 入口：Help → Change Memory Settings（或 Edit Custom VM Options）
# 16GB~32GB 内存开发机建议配置合理的堆上限（不要过大导致 GC 停顿或抢占系统内存）：
-Xms1024m
-Xmx4096m
```

- **排除非源码索引目录**：右键 `dist/`、`node_modules/`、`logs/`、`target/` → **Mark Directory as → Excluded**，大幅降低风扇狂转与全文搜索噪音。

### 常见编译失败、索引失效与依赖异常排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["idea-docs"]} -->

| 现象 / 报错 | 常见原因 | 解决方法 |
| --- | --- | --- |
| Maven `pom.xml` 已改且终端能编译，但编辑器满屏报红 | IDEA 本地依赖索引或缓存过期 | 点击右侧 Maven 面板 **Reload All Maven Projects**，仍不行则 `File → Invalidate Caches...` |
| 代码里用 Lombok `@Slf4j` / `@Data` 报错找不到 `log` 或 getter | 未开启注解处理器或 Lombok 插件未启用 | 检查插件启用，并开启 `Annotation Processors → Enable annotation processing` |
| 断点命中时代码行号漂移或“Skipped breakpoint” | 启动了旧 Jar 包或代码修改后未重新编译加载 | 重新触发 `Build Project`（`⌘ F9`），确保调试进程与当前源码同版本 |
| 后台长时间 `Updating indexes` 卡死 | 大体积日志/数据/前端产物目录被纳入索引 | 将构建与日志目录标记为 `Excluded`，必要时使用 `Repair IDE` 向导逐步排查 |

### 官方文档与相关入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["idea-docs"]} -->

- [IntelliJ IDEA 官方文档](https://www.jetbrains.com/help/idea/getting-started.html)：安装设置、调试器、HTTP Client、Maven/Gradle 集成与快捷键完整指南。
- **关联速查**：Java 语言与 Maven 排查见 `/r/java/`；VS Code 快捷键见 `/r/vscode/`。
