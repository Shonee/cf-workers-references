---
schema_version: 1
id: "v2ray"
title: "V2Ray & Xray"
summary: "V2Ray（v2fly）/ Xray-core 与 v2rayN、v2rayA 多端安装、系统代理/TUN 通道、Routing 路由规则、JSON 模板与排错。"
category: "platform"
version: "v2fly 5.x / Xray-core / v2rayN 7.x"
lang: "zh-CN"
tags: ["V2Ray", "Xray", "v2rayN", "v2rayA", "TUN", "代理"]
aliases: ["v2ray", "xray", "v2rayn", "v2raya", "v2rayng", "v2fly", "vless", "vmess", "geosite", "geoip"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-11"
last_verified_at: null
sources:
  - { id: "v2fly-docs", url: "https://www.v2fly.org/", label: "Project V (v2fly) 文档" }
  - { id: "v2fly-repo", url: "https://github.com/v2fly/v2ray-core", label: "v2fly/v2ray-core" }
  - { id: "xray-docs", url: "https://xtls.github.io/", label: "Project X (Xray) 文档" }
  - { id: "xray-repo", url: "https://github.com/XTLS/Xray-core", label: "XTLS/Xray-core" }
  - { id: "v2rayn", url: "https://github.com/2dust/v2rayN", label: "2dust/v2rayN 跨平台客户端" }
  - { id: "v2raya", url: "https://github.com/v2rayA/v2rayA", label: "v2rayA Linux/Docker 客户端" }
  - { id: "v2rayng", url: "https://github.com/2dust/v2rayNG", label: "2dust/v2rayNG Android 端" }
---

# V2Ray & Xray

## 核心架构与多端下载安装

### 核心模型：V2Ray (v2fly) 与 Xray-core
<!--ref:card {"id":"architecture","kind":"note","priority":95,"width":"normal","source_ids":["v2fly-docs","xray-docs"]} -->

```mermaid
flowchart LR
  In["Inbound 入站"] --> Sniff["Sniffing 嗅探"]
  Sniff --> Route["Routing 路由"]
  Route --> Out["Outbound 出站"]
```

- **内核演化**：**V2Ray（v2fly）** 是模块化代理核心；**Xray-core** 在其基础上兼容配置并扩展 **VLESS + XTLS-Vision + REALITY** 等低开销传输能力，当前主流客户端普遍默认内置 Xray-core（常辅以 `sing-box` 承担 TUN 网卡封装）。
- **核心概念**：**Inbound**（本地 SOCKS / HTTP / TUN 监听）→ **Sniffing**（从 TLS SNI / HTTP Host 还原真实域名）→ **Routing** → **Outbound**（`proxy` / `freedom` 直连 / `blackhole` 拦截）。

### 多端开源客户端对照
<!--ref:card {"id":"clients-matrix","kind":"comparison","priority":92,"width":"normal","source_ids":["v2rayn","v2raya","v2rayng"]} -->

| 目标平台 | 推荐开源客户端 | 核心特色与适用形态 |
| --- | --- | --- |
| Windows / macOS / Linux | [2dust/v2rayN](https://github.com/2dust/v2rayN) | **v7.x (Avalonia UI)** 全面支持三端桌面系统，统一管理 Xray 与 TUN 模式 |
| Linux / OpenWrt / Docker | [v2rayA](https://github.com/v2rayA/v2rayA) | 浏览器 Web UI 管理，`RoutingA` 声明式语法与透明代理 / System TUN |
| Android | [2dust/v2rayNG](https://github.com/2dust/v2rayNG) | 官方 Android 端，使用系统 VPNService 接管全局或分应用代理 |
| 服务器 / 命令行 | [v2fly](https://github.com/v2fly/v2ray-core) · [Xray-core](https://github.com/XTLS/Xray-core) | 纯 CLI 无头内核，直接读取 `config.json` 运行于服务端或本机后台 |

### 多端下载、安装与权限处理
<!--ref:card {"id":"install-platforms","kind":"steps","priority":90,"width":"wide","source_ids":["v2rayn","v2raya","xray-repo","v2fly-repo"]} -->

1. **Windows（v2rayN）**：从 [2dust/v2rayN Releases](https://github.com/2dust/v2rayN) 下载 `v2rayN-windows-64-desktop.zip` 解压运行（开启 TUN 模式需右键**以管理员身份运行**）。
2. **macOS（v2rayN `.dmg` 或 Homebrew 内核）**：下载 `v2rayN-macos-arm64.dmg` / `x64.dmg` 拖入应用程序；未签名构建出现提示时执行下方解锁命令。若只需 CLI 内核可用 Homebrew 安装：

```bash
# macOS 安装 v2ray / xray 命令行内核
brew install v2ray
brew install xray

# macOS 首次打开 v2rayN 若提示“已损坏 / 无法验证开发者”
sudo xattr -cr /Applications/v2rayN.app
```

3. **Linux（v2rayN / v2rayA）**：桌面端可安装 v2rayN `.deb`/`.rpm`；服务器或 Docker 推荐 **v2rayA**，开启 TUN 需保留 `CAP_NET_ADMIN` 能力与 `/dev/net/tun` 设备。

## 代理模式、流量通道与路由策略

### 四种系统代理与 TUN 通道模式对照
<!--ref:card {"id":"proxy-and-tun","kind":"comparison","priority":96,"width":"wide","source_ids":["v2rayn","v2raya","xray-docs"]} -->

以 `v2rayN` 默认端口为例（本地通常暴露 **SOCKS5 `10808`** 与 **HTTP `10809`**，具体以面板底部显示为准）：

| 客户端模式 | 流量进入内核方式 | 是否按路由规则分流 | 典型场景 |
| --- | --- | --- | --- |
| **清除系统代理** | 不修改系统代理；内核仅在本地端口监听 | 若手动传给 `10808/10809` 则按路由执行 | 仅给个别终端/浏览器插件手动配置代理 |
| **自动配置系统代理（分流）** | 写入操作系统 HTTP/SOCKS 代理并设为 **绕过大陆 / 自定义规则** | **是**（但默认只管读取系统代理的应用） | 日常浏览器访问与省流量办公 |
| **全局模式（Global）** | 系统代理开启，或客户端路由切为全量走 `proxy` 出站 | **仅保留内网或几乎不分流** | 整机临时出国验证节点连通性 |
| **启用 TUN 模式（推荐开发）** | 建立虚拟网卡接管全系统 TCP/UDP/ICMP 并配合 DNS 劫持 | **是**（支持全部 CLI、IDE Helper 与容器流量） | 终端、Docker、Java/Go 客户端全面接管 |

- **Sniffing（流量嗅探）必开原因**：开启 **TUN** 时内核直接收到的往往只有目标 **IP**；启用 `sniffing.destOverride`（`["http", "tls", "quic"]`）后内核从握手包还原真实域名，从而让 `geosite:` 与域名规则依然准确命中。

### domainStrategy 与常用路由规则前缀
<!--ref:card {"id":"routing-strategy","kind":"parameters","priority":94,"width":"wide","source_ids":["v2fly-docs","xray-docs"]} -->

| 配置 / 前缀 | 行为与匹配说明 | 推荐建议 |
| --- | --- | --- |
| `domainStrategy: "AsIs"` | 仅按连接里的域名或 IP 静态匹配，不额外触发 DNS 解析 | 延迟最低；但直连纯 IP 请求无法按域名分流 |
| `domainStrategy: "IPIfNonMatch"` | 先匹配域名规则，**全部未命中时再做 DNS 解析**并匹配 `ip` 规则 | **最平衡默认推荐**，兼顾速度与 `geoip:cn` 命中率 |
| `domainStrategy: "IPOnDemand"` | 遇到含 `ip` 的规则立即先解析域名再继续匹配 | 当必须确保 IP 规则优先于后序域名规则时使用 |
| `geosite:cn` / `geoip:cn` / `geoip:private` | 引用社区维护的国内网站与 IP 段集合及私有内网保留段 | 规则首部务必先放 `geoip:private` 直连以防环路 |
| `domain:example.com` / `full:` / `regexp:` | 子域名匹配（含自身）/ 精确域名匹配 / 正则匹配域名 | `full:` 性能好且精确；正则尽量少写 |

## 自定义配置与校验命令

### 标准 V2Ray / Xray JSON 配置模板
<!--ref:card {"id":"json-config","kind":"example","priority":92,"width":"wide","source_ids":["xray-docs","v2fly-docs"]} -->

```json
{
  "log": { "loglevel": "warning" },
  "inbounds": [
    {
      "tag": "socks-in",
      "listen": "127.0.0.1",
      "port": 10808,
      "protocol": "socks",
      "settings": { "udp": true },
      "sniffing": { "enabled": true, "destOverride": ["http", "tls", "quic"] }
    },
    {
      "tag": "http-in",
      "listen": "127.0.0.1",
      "port": 10809,
      "protocol": "http"
    }
  ],
  "outbounds": [
    {
      "tag": "proxy",
      "protocol": "vless",
      "settings": {
        "vnext": [{ "address": "198.51.100.10", "port": 443, "users": [{ "id": "<UUID>", "encryption": "none" }] }]
      },
      "streamSettings": { "network": "tcp", "security": "tls", "tlsSettings": { "serverName": "example.com" } }
    },
    { "tag": "direct", "protocol": "freedom" },
    { "tag": "block", "protocol": "blackhole" }
  ],
  "routing": {
    "domainStrategy": "IPIfNonMatch",
    "rules": [
      { "type": "field", "ip": ["geoip:private", "geoip:cn"], "outboundTag": "direct" },
      { "type": "field", "domain": ["domain:internal.example.com", "geosite:cn"], "outboundTag": "direct" },
      { "type": "field", "network": "tcp,udp", "outboundTag": "proxy" }
    ]
  }
}
```

### 核心 CLI 校验与 v2rayA RoutingA 速查
<!--ref:card {"id":"cli-and-routinga","kind":"command","priority":90,"width":"wide","source_ids":["xray-repo","v2fly-repo","v2raya"]} -->

| 命令 / 用法 | 说明与用途 |
| --- | --- |
| `xray run -test -c config.json` | 校验 Xray JSON 语法、字段合法性与规则文件完整性（不启动监听） |
| `xray run -c config.json` | 以指定配置启动 Xray-core（多文件拆分目录用 `-confdir ./conf.d`） |
| `v2ray test -c config.json` | V2Ray v5 校验配置文件格式，启动命令为 `v2ray run -c config.json` |
| `curl -fsS -x socks5h://127.0.0.1:10808 https://ipinfo.io/json` | 通过 SOCKS5h（远端解析 DNS）验证当前出口 IP 与链路的真实连通性 |

```text
# v2rayA 自定义 RoutingA 示例（网页端 → 设置 → 分流规则）
default: proxy
domain(geosite:private, domain:internal.example.com) -> direct
domain(geosite:cn) -> direct
ip(geoip:private, geoip:cn) -> direct
```

## 排错速查

### 常见连接失败、DNS 泄漏与 TUN 回环排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":90,"width":"full","source_ids":["v2fly-docs","xray-docs","v2rayn","v2raya"]} -->

| 异常现象 | 常见成因 | 排查与解决措施 |
| --- | --- | --- |
| TLS / VMess 协议持续报错无法握手 | 本机系统时钟与服务器偏差超过 90 秒 | 开启系统 NTP 自动校时（特别是双系统/虚拟机唤醒后） |
| 开启 TUN 模式后本机断网或 CPU 飙升 | 缺少管理员提权、`geoip:private` 未放行，或未排除代理服务端 IP 产生路由回环 | Windows 改管理员启动；确保出站直连出口绕开虚拟网卡 |
| 启动内核报错 `address already in use` | 本地端口 `10808`/`10809` 与 Clash/其他代理工具冲突 | 运行 `lsof -nP -iTCP:10808 -sTCP:LISTEN` 检查后更换端口或停用重复工具 |
| 分流不准、新站仍走直连或国内站走代理 | `geosite.dat` / `geoip.dat` 过旧，或用了 `socks5://` 导致本地先解析了 DNS | 更新路由规则库（Geo 数据），终端统一改用 `socks5h://` 并开启 `sniffing` |
| 修改了路由或切换了节点，已有应用仍走旧线路 | 长连接（HTTP/2 / gRPC / WebSocket）尚未断开 | 重载内核或关闭重开对应应用，建立全新连接验证 |
