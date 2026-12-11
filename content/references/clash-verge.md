---
schema_version: 1
id: "clash-verge"
title: "Clash & Clash Verge"
summary: "Mihomo（Clash.Meta）与 Clash Verge Rev 多端安装、Rule/Global/TUN 模式、6 层分流管线、自定义 YAML/Script.js 与排错速查。"
category: "platform"
version: "Clash Verge Rev 2.5.x / Mihomo"
lang: "zh-CN"
tags: ["Clash", "Clash Verge", "Mihomo", "TUN", "代理"]
aliases: ["clash", "clash verge", "clash verge rev", "mihomo", "clash.meta", "tun", "rule", "script.js"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-11"
last_verified_at: null
sources:
  - { id: "verge-repo", url: "https://github.com/clash-verge-rev/clash-verge-rev", label: "Clash Verge Rev 仓库" }
  - { id: "verge-docs", url: "https://clash-verge-rev.github.io/", label: "Clash Verge Rev 文档" }
  - { id: "mihomo-repo", url: "https://github.com/MetaCubeX/mihomo", label: "Mihomo 内核仓库" }
  - { id: "mihomo-wiki", url: "https://wiki.metacubex.one/", label: "Mihomo 官方 Wiki" }
  - { id: "cmfa", url: "https://github.com/MetaCubeX/ClashMetaForAndroid", label: "ClashMetaForAndroid" }
  - { id: "flclash", url: "https://github.com/chen08209/FlClash", label: "FlClash 多端客户端" }
---

# Clash & Clash Verge

## 内核演进与多端下载安装

### 内核演进与跨平台开源客户端
<!--ref:card {"id":"ecosystem","kind":"comparison","priority":95,"width":"normal","source_ids":["verge-repo","mihomo-repo","cmfa","flclash"]} -->

原版 Clash 内核已于 2023 年停止维护，当前社区主力续作与规则引擎均以 **Mihomo（原 Clash.Meta）** 为核心，原生支持 `VLESS`、`Hysteria2`、`TUIC`、`WireGuard`、Fake-IP DNS 与进程匹配规则。

| 平台 | 推荐开源客户端 / 工具 | 说明 |
| --- | --- | --- |
| macOS / Win / Linux | [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev) | 基于 Tauri + Mihomo，支持扩展脚本、合并覆写与 TUN 服务 |
| 跨全端（含 Android） | [FlClash](https://github.com/chen08209/FlClash) | Flutter + Mihomo 内核，桌面与移动端规则一致 |
| Android | [ClashMetaForAndroid](https://github.com/MetaCubeX/ClashMetaForAndroid) | MetaCubeX 官方 Android 端 |
| 纯内核 / 路由器 | [Mihomo](https://github.com/MetaCubeX/mihomo) | CLI 守护程序，OpenWrt 常见配合 OpenClash / NikKi |

### 多端系统安装方法
<!--ref:card {"id":"install-desktop","kind":"steps","priority":92,"width":"normal","source_ids":["verge-repo","verge-docs"]} -->

建议从 GitHub Releases 下载对应架构安装包（macOS Apple Silicon 选 `aarch64.dmg`，Intel 选 `x64.dmg`；Windows 选 `x64-setup.exe`）：

```bash
# macOS Homebrew 安装 Clash Verge Rev 或纯 Mihomo 内核
brew install --cask clash-verge-rev
brew install mihomo

# 若打开未签名安装包提示“已损坏”，按需清理隔离标记
sudo xattr -cr "/Applications/Clash Verge.app"
```

```bash
# Debian / Ubuntu 安装与依赖修复
sudo dpkg -i Clash.Verge_*_amd64.deb
sudo apt-get install -f

# 通用 Linux AppImage 启动
chmod +x Clash.Verge_*_x86_64.AppImage
./Clash.Verge_*_x86_64.AppImage
```

### 订阅导入与 Service Mode 服务模式
<!--ref:card {"id":"service-and-profile","kind":"steps","priority":90,"width":"wide","source_ids":["verge-docs"]} -->

1. **导入配置文件**：进入 **订阅（Profiles）**，粘贴订阅 URL 点击 **导入**，或拖入本地脱敏 `.yaml` 配置并设为当前激活配置。
2. **安装服务模式（TUN 必备前置）**：前往 **设置 → Clash 设置 / 服务模式** 安装并启动 Verge Service；开启后启用 TUN 模式无需每次输入系统管理员密码。
3. **核对本地代理端口**：默认开启 `mixed-port`（如 `7897`），同一端口同时提供 **HTTP/HTTPS** 与 **SOCKS5** 代理供终端或不支持 TUN 的工具调用。

## 运行模式、代理通道与底层心智模型

### 代理通道：系统代理 vs TUN vs 环境变量
<!--ref:card {"id":"traffic-channels","kind":"comparison","priority":96,"width":"wide","source_ids":["verge-docs","mihomo-wiki"]} -->

```mermaid
flowchart LR
  App["应用发起请求"] --> In["系统代理 / TUN"]
  In --> Core["Mihomo 规则引擎"]
  Core --> Out["直连或策略组"]
```

很多「明明写了规则却不生效」的问题，本质上是流量根本没经过内核：

| 通道机制 | 接管范围与工作原理 | 典型盲区与注意点 |
| --- | --- | --- |
| **仅开系统代理** | 写入操作系统 HTTP/SOCKS 设置，浏览器、`curl` 等读取环境变量的应用生效 | 大量终端 CLI、Java/Go 客户端、Electron 后台 Helper 直接发 TCP/UDP 包，**完全绕过且不触发 `PROCESS-*` 规则** |
| **TUN 虚拟网卡** | 在系统创建 L3 虚拟网卡接管全量 TCP/UDP，并靠 `find-process-mode: strict` 识别二进制路径 | 桌面端推荐长期开启；需安装 Service Mode（macOS/Win/Linux）权限 |
| **终端环境变量** | 显式设置 `HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY` | 适合无 TUN 的纯终端、容器构建或 CI 单命令临时调试 |
| **网关 / 旁路由** | 路由器级别拦截局域网默认网关与 DNS，多搭配 Fake-IP 与内网绕过 | 本机开发调试不依赖，配置方式可参见 `/r/istoreos/` |

### 运行模式决定“规则表是否启动”
<!--ref:card {"id":"run-modes","kind":"comparison","priority":95,"width":"normal","source_ids":["verge-docs","mihomo-wiki"]} -->

| 运行模式 | 规则引擎行为 | `PROCESS-*` 应用规则 | 适用场景 |
| --- | --- | --- | --- |
| **`Rule`（规则）** | 从第 0 条到 `MATCH` 逐条匹配，**首条命中即停止** | **生效**，按顺序参与竞合 | 日常分流、带直连白名单的准全局 |
| **`Global`（全局）** | **跳过全部规则表**（含 `127.0.0.0/8` 与 `PROCESS-*`），直接送入 `GLOBAL` 组 | **完全不执行** | 仅适合极简整机切换或单出口验证 |
| **`Direct`（直连）** | 跳过规则与代理节点，全部直连出站 | **不执行** | 临时停用节点、排查本地网络本身问题 |

- **关键误解**：切勿在 `Global` 模式下试图通过「前置直连规则」放行特定应用；要实现「默认全走代理 + 指定开发工具直连」，必须留在 **`Rule` 模式**。

### 策略组独立选点与长连接复用
<!--ref:card {"id":"groups-and-sockets","kind":"note","priority":92,"width":"wide","source_ids":["mihomo-wiki"]} -->

- **策略组类型**：常见有手动选择 `select`、自动测速 `url-test`、故障切换 `fallback` 与负载均衡 `load-balance`。
- **`GLOBAL` 组与业务组选点完全独立**：在 `Global` 模式下选的是 `GLOBAL` 策略组（如节点 A）；切回 `Rule` 后实际走的是订阅业务组（如 `<代理组>` 选中的节点 B）。若 `Rule` 下明显变慢或地区不对，优先对齐目标策略组选中节点。
- **HTTP/2 / gRPC / WebSocket 长连接不会自动迁移**：IDE 或 AI 客户端一旦建立长连接会复用旧 socket，**改完模式、规则或切换节点后必须点击 Verge「关闭全部连接」或重启客户端**，新连接才会按新规则路由。

## 分层规则优先级与高频实战场景

### 分层规则管线与 L2.5 vs L5 差异
<!--ref:card {"id":"rule-pipeline","kind":"parameters","priority":96,"width":"wide","source_ids":["verge-docs","mihomo-wiki"]} -->

在全局扩展脚本与订阅覆写协同下，Mihomo 的 `Rule` 模式严格自上而下按优先级执行（首条命中即终止）：

| 层级 | 来源 / 用途 | 典型规则示例与行为说明 |
| --- | --- | --- |
| **L0** | 应用强制直连 | `PROCESS-PATH-REGEX,^/Applications/App\.app/.*,DIRECT`，最高优先确保本地 IDE / DB 工具永不绕行 |
| **L1** | 应用 × 网址复合例外 | `AND,((PROCESS-PATH-REGEX,...),(DOMAIN-SUFFIX,internal.example.com)),DIRECT`，精准豁免某应用内特定内网域 |
| **L2** | 全局前置 & 回环内网 | `127.0.0.0/8`、`::1/128`、`localhost` 及自定义前置域名，高于一切订阅规则 |
| **L2.5** | 应用强代理（只保留本地/内网直连） | **抢在订阅规则与 `GEOIP,CN,DIRECT` 之前**，把某应用其余外网流量全部送入指定 `<代理组>` |
| **L3/L4** | 订阅增强 + 原始订阅规则 | 各类 `RULE-SET`、直连域名规则与末尾常见的 `GEOIP,CN,DIRECT`，决定普通跟随规则的应用去向 |
| **L5** | 应用默认专属代理（尊重网址直连） | 位于订阅直连与 `GEOIP,CN,DIRECT` 之后、`MATCH` 之前；命中直连/国内 IP 会被 L3/L4 提前截走 |
| **L6 / 兜底** | 全局后置与 `MATCH` | 全局兜底补充与 `MATCH,<默认代理组>`（若订阅结尾是 `MATCH,DIRECT`，未命中规则默认全直连） |

- **进程路径边界提醒**：`^/Applications/Example\.app/.*` 覆盖 `.app` 内部主程序与内置 Helper，但**不会命中外部路径与用户目录二进制**——如 `/Library/Java/...`、`/opt/homebrew/bin/...` 等外部 CLI 需单独按 `PROCESS-NAME` / `PROCESS-PATH` 添加；macOS 下 `~/Library/Application Support/` 内的插件 Language Server 默认可继续按规则走代理。

### 四类高频实战场景配置策略
<!--ref:card {"id":"scenario-recipes","kind":"steps","priority":92,"width":"wide","source_ids":["verge-docs","mihomo-wiki"]} -->

1. **场景 A（日常分流 + 开发工具直连 + AI 工具强制代理）**：保持 **`Rule` + `TUN 开启`** → IDE/数据库设为 **L0 强制直连** → AI 工具设为 **L2.5 强代理** → 校验并关闭旧连接。
2. **场景 B（带白名单的「准全局」代理）**：继续留在 **`Rule`** 模式 → 在 Merge 中确保兜底为 `MATCH,<代理组>` 并按需移除或后置 `GEOIP,CN,DIRECT` → 同时在 **L0** 保留开发工具直连与 `127.0.0.0/8` 本地回环直连。
3. **场景 C（某应用多数走代理 + 指定公司内网域名直连）**：对该应用开启 L2.5 强制代理后，在 **L1** 新增 `AND,((PROCESS-PATH-REGEX,...),(DOMAIN-SUFFIX,internal.example.com)),DIRECT` 抢先直连。
4. **场景 D（外部 JDK / Git / 终端 Agent 分流）**：先确保 **`TUN`** 开启，再针对 `curl`、`git`、`claude`、`codex` 等真实二进制名或 `/opt/homebrew/bin/...` 路径补充 `PROCESS-NAME` / `PROCESS-PATH`。

## YAML 与 Script.js 自定义配置模板

### 脱敏 Mihomo config.yaml 核心模板
<!--ref:card {"id":"yaml-template","kind":"example","priority":90,"width":"wide","source_ids":["mihomo-wiki"]} -->

```yaml
mixed-port: 7897
allow-lan: false
mode: rule
log-level: info
find-process-mode: strict

dns:
  enable: true
  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "localhost.ptlogin2.qq.com"
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

tun:
  enable: true
  stack: mixed
  dns-hijack:
    - any:53
  auto-route: true
  auto-detect-interface: true

proxies:
  - name: "Node-Example"
    type: vless
    server: 198.51.100.10
    port: 443
    uuid: "<UUID>"
    network: tcp
    tls: true
    servername: example.com

proxy-groups:
  - name: "Proxy"
    type: select
    proxies: ["Node-Example", "DIRECT"]

rules:
  - IP-CIDR,127.0.0.0/8,DIRECT,no-resolve
  - PROCESS-PATH-REGEX,^/Applications/ExampleIDE\.app/.*,DIRECT
  - AND,((PROCESS-NAME,ExampleAI),(DOMAIN-SUFFIX,internal.example.com)),DIRECT
  - PROCESS-NAME,ExampleAI,Proxy
  - GEOIP,CN,DIRECT
  - MATCH,Proxy
```

### Verge 全局扩展脚本 Script.js 模板
<!--ref:card {"id":"script-js-override","kind":"example","priority":88,"width":"wide","source_ids":["verge-docs"]} -->

在 Clash Verge Rev 侧边栏 **订阅 → 全局扩展脚本** 写入无侵入 `main(config)`，更新或切换订阅后自定义规则不丢失：

```js
function main(config) {
  config['find-process-mode'] = 'strict';
  config.tun = { ...(config.tun || {}), enable: true, stack: 'mixed', 'auto-route': true };

  const preRules = [
    'IP-CIDR,127.0.0.0/8,DIRECT,no-resolve',
    'PROCESS-PATH-REGEX,^/Applications/IntelliJ IDEA\\.app/.*,DIRECT',
    'AND,((PROCESS-NAME,curl),(DOMAIN-SUFFIX,internal.example.com)),DIRECT',
  ];

  const existing = Array.isArray(config.rules) ? config.rules : [];
  config.rules = [...preRules, ...existing];
  return config;
}
```

## 验收闭环与排错速查

### 四步生效验收与 CLI 验证
<!--ref:card {"id":"verify-checklist","kind":"command","priority":94,"width":"normal","source_ids":["verge-docs"]} -->

1. **核对内核模式**：确认顶栏为 `rule` 且 **`TUN 已开启`**。
2. **核对策略组节点**：确认 `<默认代理组>` / `<AI专用组>` 与 `GLOBAL` 选点健康可用。
3. **关闭旧连接**：每次改规则或切节点后点击一次 **关闭全部连接**。
4. **终端快速测通**：

```bash
# HTTP / SOCKS5h（h 后缀避免本地 DNS 泄漏）实测出口
curl -I -x http://127.0.0.1:7897 https://api.github.com
curl -fsS --socks5-hostname 127.0.0.1:7897 https://ipinfo.io/json
```

### 常见问题排错速查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":92,"width":"wide","source_ids":["verge-docs","mihomo-wiki"]} -->

| 现象 | 真实原因 | 恢复操作 |
| --- | --- | --- |
| 设了应用强制直连，切到 `Global` 仍全部走代理 | `Global` 模式跳过全部规则表，`L0` 不执行 | 切回 **`Rule` 模式**；若临时留 `Global`（且未开 TUN）可在应用内改直连 |
| `Rule` 模式下「专属代理」应用仍然走了直连 | 应用处于 `L5`，访问先被订阅 `GEOIP,CN,DIRECT` 截胡 | 将该规则前移至 **L2.5**（仅保留本地与内网直连，优先于订阅） |
| 同一域名在 `Global` 正常、切回 `Rule` 报错 | `Rule` 业务策略组与 `GLOBAL` 选中的节点不一致 | 在 **代理** 面板同步切换业务组到可用节点 |
| 规则和节点都已修改，客户端仍沿用老线路 | 应用复用了未断开的 HTTP/2、gRPC 或 WebSocket 长连接 | 在 Verge **连接** 页点 **关闭全部连接** 或重启应用 |
| `Rule` 下终端 CLI 或后台 Helper 完全不受规则控制 | 未开 **TUN 模式**，或 CLI 路径位于 `.app` 之外 | 开启 **TUN** 并开启 `find-process-mode: strict`，按进程名/实际路径补加 |
| 开启 TUN 频繁弹管理员密码，或无虚拟网卡生成 | 未安装或未启动 Verge **Service Mode** | 前往 **设置 → 服务模式** 安装并重启 Verge 服务 |
| 更新订阅后手写规则失效 | 直接修改了临时配置而非写入全局扩展脚本/Merge | 统一放入 **全局扩展脚本 `Script.js`** 或 Merge 配置持久化 |
