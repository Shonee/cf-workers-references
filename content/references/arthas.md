---
schema_version: 1
id: "arthas"
title: "Arthas"
summary: "从运行中的 JVM 观察慢调用、线程与异常，逐层核对 Dubbo 服务暴露、注册和发现。"
category: "platform"
version: "Arthas 4.x · Dubbo 2.7 / 3.x"
lang: "zh-CN"
tags: ["Java","JVM","Dubbo","诊断"]
aliases: ["阿尔萨斯","watch","trace","vmtool","注册中心","线程池"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"start","url":"https://arthas.aliyun.com/doc/quick-start.html","label":"Arthas 快速入门"},{"id":"commands","url":"https://arthas.aliyun.com/doc/commands.html","label":"命令索引"},{"id":"vmtool","url":"https://arthas.aliyun.com/doc/vmtool.html","label":"实例与类加载器"},{"id":"case","url":"https://dubbo.apache.org/en/blog/2019/02/02/when-dubbo-meets-arthas-problem-diagnosis-in-practice/","label":"Dubbo 官方诊断案例"},{"id":"provider","url":"https://github.com/apache/dubbo/blob/dubbo-2.7.23/dubbo-config/dubbo-config-api/src/main/java/org/apache/dubbo/config/ServiceConfig.java","label":"2.7.23 服务暴露"},{"id":"registry","url":"https://github.com/apache/dubbo/blob/dubbo-2.7.23/dubbo-registry/dubbo-registry-api/src/main/java/org/apache/dubbo/registry/support/FailbackRegistry.java","label":"2.7.23 注册与重试"},{"id":"directory","url":"https://github.com/apache/dubbo/blob/dubbo-2.7.23/dubbo-registry/dubbo-registry-api/src/main/java/org/apache/dubbo/registry/integration/RegistryDirectory.java","label":"2.7.23 消费端目录"},{"id":"discovery","url":"https://dubbo.apache.org/en/overview/mannual/java-sdk/tasks/service-discovery/registry/","label":"Dubbo 3 服务发现"},{"id":"watch","url":"https://arthas.aliyun.com/doc/watch.html","label":"watch 手册"},{"id":"monitor","url":"https://arthas.aliyun.com/doc/monitor.html","label":"monitor 手册"},{"id":"trace","url":"https://arthas.aliyun.com/doc/trace.html","label":"trace 手册"},{"id":"thread","url":"https://arthas.aliyun.com/doc/thread.html","label":"thread 手册"},{"id":"tt","url":"https://arthas.aliyun.com/doc/tt.html","label":"tt 手册"}]
---

# Arthas

## 接入 JVM

### 安装并连接目标进程
<!--ref:card {"id":"attach","kind":"steps","priority":95,"width":"normal","source_ids":["start"]} -->

在目标进程所在主机或容器内，使用相同的操作系统用户运行。交互列表中按主类和 PID 选择应用。

```sh
curl -fLo arthas-boot.jar https://arthas.aliyun.com/arthas-boot.jar
java -jar arthas-boot.jar
```

出现 `[arthas@PID]` 后输入 `version` 核对版本。下文命令均在这个提示符中执行。

### 找到服务实现类和类加载器
<!--ref:card {"id":"identify","kind":"command","priority":94,"width":"normal","source_ids":["commands","case"]} -->

```text
sc -d '*GreetingServiceImpl'
sm demo.GreetingServiceImpl sayHello
```

用实际实现类替换 `demo.GreetingServiceImpl`。若同名类有多个，记录应用对应的 `code-source` 和 `classLoaderHash`。

### 结束一次诊断
<!--ref:card {"id":"session","kind":"note","priority":93,"width":"normal","source_ids":["commands"]} -->

`Ctrl+C` 结束当前采样。`quit` 断开这次会话，`stop` 关闭目标 JVM 上的 Arthas 服务并结束其他 Arthas 会话。

## 定位 Dubbo 服务

### 区分已加载的类与 Spring Bean
<!--ref:card {"id":"configs","kind":"steps","priority":95,"width":"normal","source_ids":["commands","vmtool","case"]} -->

```text
sc -d '*dubbo.config.spring.ServiceBean'
sc -d '*dubbo.config.spring.ReferenceBean'
```

`sc` 命中说明类已加载。在使用 Spring 的 Apache Dubbo 应用中，将 `HASH` 换成应用加载器的哈希，再按类型查 Bean 名。查询引用时把 `ServiceBean` 换为 `ReferenceBean`。

```text
vmtool -c HASH --action getInstances --className org.springframework.context.ApplicationContext --limit 3 --express 'instances.{#this.getBeanNamesForType(@org.apache.dubbo.config.spring.ServiceBean@class,true,false)}' -x 2
```

### Provider 是否已暴露目标接口
<!--ref:card {"id":"export","kind":"command","priority":94,"width":"normal","source_ids":["provider","vmtool"]} -->

```text
vmtool --action getInstances --className org.apache.dubbo.config.ServiceConfig --limit 10 --express 'instances.{#this.getInterface() + " | " + #this.getGroup() + " | " + #this.getVersion() + " | exported=" + #this.isExported()}'
```

以上以 2.7.23 为例。按接口、group、version 找目标；`exported=true` 表示本地暴露状态。用 `getExportedUrls()` 核对协议，只见 `injvm` 时检查远程协议配置。`--limit` 限制样本数，空样本需复核 PID 和加载器。

### 在注册中心核对实际记录
<!--ref:card {"id":"registration","kind":"troubleshooting","priority":93,"width":"normal","source_ids":["registry","discovery"]} -->

2.7.23 接口级模式下，在 Provider 查询本地缓存。将接口名换为实际服务，结果只列地址。

```text
vmtool --action getInstances --className org.apache.dubbo.registry.support.AbstractRegistry --limit 5 --express 'instances.{#this.getRegistered().{? #this.getServiceInterface().equals("demo.GreetingService")}.{#this.getAddress()}}' -x 2
```

| 检查位置 | 应核对的证据 |
| --- | --- |
| Provider JVM | 2.7 的 `getRegistered()` 是客户端集合；外部注册失败仍可进入重试。 |
| Nacos | 进入应用配置的 namespace、group，在服务详情核对目标实例 IP、端口、健康及启用状态。 |
| ZooKeeper | 接口级模式查看配置根路径下的 `接口名/providers` 子节点，解码 URL 并匹配地址、group、version。 |
| Dubbo 3 | 先看 `register-mode`。实例级按应用名找实例，再核对接口到应用的映射及元数据；双注册分别检查。 |

`Registry.isAvailable()` 反映客户端实现报告的可用状态。确认具体服务登记需要注册中心侧对应的实例记录。

### Consumer 是否发现了地址
<!--ref:card {"id":"consumer","kind":"troubleshooting","priority":92,"width":"normal","source_ids":["directory","discovery"]} -->

```text
vmtool --action getInstances --className org.apache.dubbo.registry.integration.RegistryDirectory --limit 10 --express 'instances.{#this.getInterface().getName() + " | endpoints=" + (#this.getUrlInvokerMap() == null ? 0 : #this.getUrlInvokerMap().size())}'
```

适用于 2.7.23 接口级目录。数量大于零表示该目录持有地址，路由仍可过滤。`ReferenceConfig` 持有集群 Invoker 也不足以证明有可调用实例。Dubbo 3 实例级模式按服务映射、订阅应用、实例列表、路由结果依次核对。

### 核对 Consumer 引用的接口与超时
<!--ref:card {"id":"reference-config","kind":"command","priority":91,"width":"normal","source_ids":["vmtool","case"]} -->

```text
vmtool --action getInstances --className org.apache.dubbo.config.ReferenceConfig --limit 10 --express 'instances.{#this.getInterface() + " | group=" + #this.getGroup() + " | version=" + #this.getVersion() + " | timeout=" + #this.getTimeout()}'
```

在调用方执行，与 Provider 同接口的 group、version 对照。timeout 单位为毫秒；返回 null 时继续检查继承配置，核对方法级覆盖后再判断实际超时。

## 观察一次调用

### 查看入参、返回值和异常
<!--ref:card {"id":"observe","kind":"example","priority":95,"width":"normal","source_ids":["watch"]} -->

```text
watch demo.GreetingServiceImpl sayHello '{params[0],returnObj,throwExp}' -f -n 3 -x 1
```

示例假定方法有一个演示参数。在方法结束时输出，最多 3 次；实际服务宜选择需要核对且可展示的字段。

### 统计失败率，再跟踪慢调用
<!--ref:card {"id":"latency","kind":"command","priority":94,"width":"normal","source_ids":["monitor","trace"]} -->

```text
monitor -c 5 demo.GreetingServiceImpl sayHello
trace demo.GreetingServiceImpl sayHello '#cost > 100' -n 3
```

先按 5 秒窗口读 `total`、`fail`、平均耗时，再按 `Ctrl+C` 切换到 `trace`。阈值单位为毫秒，树中显示当前 JVM 内被跟踪方法的直接子调用。

### 查看已记录调用，按需复现
<!--ref:card {"id":"history","kind":"steps","priority":93,"width":"normal","source_ids":["tt"]} -->

```text
tt -t demo.GreetingServiceImpl sayHello -n 2
tt -l
tt -i 1000
```

用列表中的实际 INDEX 替换 `1000`。在隔离测试环境中，纯查询可用 `tt -i 1000 -p` 再执行一次；写入和发消息会重复发生，线程上下文也可能不同。记录占用堆内存，检查后用 `tt -d -i 1000` 删除本条。

## 线程与故障定位

### 找不到类或实例时检查版本
<!--ref:card {"id":"class-not-found","kind":"troubleshooting","priority":96,"width":"normal","source_ids":["commands","vmtool","case"]} -->

```text
sc -d '*dubbo.config.ServiceConfig'
sc -d '*dubbo.config.ReferenceConfig'
```

先核对 Provider / Consumer 的 PID，再用返回的实际包名和加载器。老版本可能使用 `com.alibaba.dubbo`；Dubbo 3 的实例级目录与 2.7 的 `RegistryDirectory` 不同。找到配置类后仍需查询实例，核对接口、版本和分组。

### 定位忙线程与锁等待
<!--ref:card {"id":"threads","kind":"command","priority":95,"width":"normal","source_ids":["thread","commands"]} -->

```text
dashboard
thread -n 3
thread -b
```

看完面板按 `Ctrl+C`。用 `thread ID` 打开采样到的线程栈。`thread -b` 可定位部分持有 synchronized 锁的阻塞者；排查 Dubbo 池耗尽还要对照活动线程数、队列和拒绝日志。

### 从 No provider available 缩小范围
<!--ref:card {"id":"no-provider","kind":"steps","priority":94,"width":"normal","source_ids":["registry","discovery","case"]} -->

```diagram
Provider 暴露 → 中心登记 → Consumer 发现 → 路由 → 调用
```

- 中心无记录：比对环境、暴露协议、注册开关和注册失败重试日志。
- 中心有记录，消费端无地址：核对接口、分组、版本和发现模式。
- 消费端有地址仍失败：核对路由标签、禁用状态及实际调用异常。
