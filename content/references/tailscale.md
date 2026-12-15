---
schema_version: 1
id: "tailscale"
title: "Tailscale"
summary: "Tailscale（WireGuard 零配置组网）速查：多端接入、Subnet Router 内网穿透、Exit Node 出口、MagicDNS、SSH/Serve 与排错。"
category: "platform"
version: "Tailscale 1.78+"
lang: "zh-CN"
tags: ["Tailscale", "WireGuard", "内网穿透", "NAS", "组网"]
aliases: ["tailscale", "tailnet", "MagicDNS", "DERP", "subnet-router", "exit-node", "taildrop"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "ts-kb", url: "https://tailscale.com/kb", label: "Tailscale 官方知识库 (KB)" }
---

# Tailscale

## 核心模型与多端安装接入

### Tailnet 身份组网、WireGuard P2P 与三类节点角色
<!--ref:card {"id":"network-model","kind":"note","priority":98,"width":"wide","source_ids":["ts-kb"]} -->

```mermaid
flowchart LR
  C[客户端设备] -->|WireGuard 优先直连| D{直连成功?}
  D -->|是 100.x| N[直达目标节点/NAS]
  D -->|NAT 受阻| R[经 DERP 中继加密转发]
  N -.可开启.-> G[Subnet Router / Exit Node]
```

- **核心原理**：Tailscale 基于 **WireGuard** 为同一账号（`tailnet`）下每台设备分配固定 `100.x.y.z` 虚拟内网 IP，无需公网 IP 或路由器端口转发；仅当 P2P NAT 打洞失败时回退至全局 **DERP** 加密中继。

### Linux / macOS / Docker 安装与首次加入 Tailnet
<!--ref:card {"id":"install-login","kind":"steps","priority":100,"width":"wide","source_ids":["ts-kb"]} -->

```sh
# 1) Linux 一键安装并开启 systemd 自启，macOS 可从 App Store / Homebrew 安装客户端
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up

# 2) Docker / NAS 容器无头部署（使用 auth-key 免扫码登录，挂载持久化状态目录）
docker run -d --name tailscaled --restart=unless-stopped \
  --net=host --cap-add=NET_ADMIN --cap-add=NET_RAW \
  -e TS_AUTHKEY="tskey-auth-..." -e TS_STATE_DIR=/var/lib/tailscale \
  -v ts_state:/var/lib/tailscale tailscale/tailscale

# 3) 验证同网节点分配 IP、直连 vs DERP 状态与连通性
tailscale status && tailscale ip -4 && tailscale ping <node-name>
```

## Subnet Router、Exit Node 与高频 CLI

### 三种组网角色对比：普通节点 vs Subnet Router vs Exit Node
<!--ref:card {"id":"roles-comparison","kind":"comparison","priority":96,"width":"wide","source_ids":["ts-kb"]} -->

| 节点角色 | 解决的场景 | 是否需目标端装客户端 | 开启注意 |
| --- | --- | --- | --- |
| **普通节点** | 访问装了 Tailscale 的电脑、NAS Web、SSH | 是（两端都装） | 零配置开箱即用 |
| **Subnet Router（子网路由）** | 远程访问家里路由器、打印机、摄像头或整段内网 `192.168.1.0/24` | **仅网关设备安装** | Linux 网关需开启内核 IP 转发，并在控制台批准路由 |
| **Exit Node（出口节点）** | 出差在外借助家里宽带或指定机房出口安全上网 | 出口与发起端均需 | **不要**为了访问家庭局域网网段而开 Exit Node |

### `tailscale` 高频 CLI 子命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["ts-kb"]} -->

| 命令 | 用途说明 | 关键选项与示例 |
| --- | --- | --- |
| `tailscale up` | 登录上线并应用节点声明参数 | 注意每次传参尽量带全（例如加 `--reset` 清空旧参数） |
| `tailscale up --advertise-routes=192.168.1.0/24` | 将设备设为 Subnet Router 宣告局域网段 | 需到 Admin Console → Machines 开启批准开关 |
| `tailscale up --advertise-exit-node` | 将当前主机宣告为 Exit Node | 客户端用 `--exit-node=<ip>`（加 `--exit-node-allow-lan-access` 保留本地局域网） |
| `tailscale up --ssh` | 启用 **Tailscale SSH**（基于 Tailnet 身份免密钥登录） | 无需手动维护 `authorized_keys`，受控制台 ACL 审计 |
| `tailscale file cp <file> <node>:` | **Taildrop** 跨设备点对点安全传文件 | 接收端执行 `tailscale file get ./downloads`（Mac/Win 客户端自动接收） |
| `tailscale status` / `netcheck` | 查看节点是 `direct` 还是 `relay` / 检测 NAT 与 DERP 延迟 | 排查连接慢或无法打洞的第一条诊断命令 |

## MagicDNS、Serve / Funnel 与访问控制

### MagicDNS 域名解析与 Serve / Funnel 内外分享
<!--ref:card {"id":"magicdns-serve","kind":"example","priority":92,"width":"wide","source_ids":["ts-kb"]} -->

在 Admin Console → **DNS** 开启 **MagicDNS** 后，无需记 `100.x.y.z` IP，直接用设备名互通（如 `ssh user@home-nas` 或 `http://home-nas.<tailnet>.ts.net`）。

```sh
# 1) Serve：把本机 3000 端口服务以 HTTPS 安全暴露给“仅自己 Tailnet 内设备”访问
tailscale serve --bg 3000

# 2) Funnel：公开暴露给“全互联网访客”（如临时调试 Webhook，需先在 ACL 开启 funnel 属性）
tailscale funnel --bg 3000
tailscale serve status        # 查看与关闭：tailscale serve reset
```

### ACL 安全基线与家用 NAS 部署建议
<!--ref:card {"id":"acl-security","kind":"note","priority":88,"width":"wide","source_ids":["ts-kb"]} -->

- 默认新账号 ACL 策略允许同 tailnet 下所有设备全互通；共享特定机器给朋友（Node Sharing）或团队协作时，建议在 Admin Console **Access Controls** 收紧标签权限（`tag:prod`、`tag:nas`）与 Tailscale SSH 策略。
- Linux / NAS 容器开启 Subnet Router 或 Exit Node 前，宿主机须允许 IP 转发（`net.ipv4.ip_forward = 1` 与 `net.ipv6.conf.all.forwarding = 1`）。

## 排错与官方参考资料

### 组网不通、DERP 降速与路由失效排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["ts-kb"]} -->

| 现象 / 报错 | 常见原因 | 修复办法 |
| --- | --- | --- |
| `tailscale status` 显示 `relay "sin"` 一直走中继很慢 | 两端均为对称型严格 NAT，或 UDP 防火墙拦截打洞 | 先运行 `tailscale netcheck`；确认路由器启用 UPnP/NAT-PMP 或放行 UDP 41641 |
| 配置 `--advertise-routes` 后依然访问不到内网其他设备 | 未到 Admin Console 审批路由，或 Linux 未开启 `ip_forward` | 在控制台 Machines → Edit route settings 勾选启用，并配 `sysctl -w net.ipv4.ip_forward=1` |
| `tailscale ping` 通但浏览器访问服务仍失败 | 目标主机防火墙拦截了 `tailscale0` 网卡，或服务仅监听 `127.0.0.1` | 服务改为监听 `0.0.0.0` 或 Tailscale IP，或在系统防火墙放行 `tailscale0` |
| 重新运行 `tailscale up --ssh` 报错提示会重置已设置的旧参数 | CLI 要求显式带上历史标志防止意外清除路由设置 | 按提示补齐 `--advertise-routes=...` 等旧参数后重新执行 |

### 官方文档与关联指南
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["ts-kb"]} -->

- [Tailscale 官方知识库 (KB)](https://tailscale.com/kb)：Subnet Routers、Exit Nodes、MagicDNS、ACL、Tailscale SSH 与 DERP 完整技术手册。
- **关联速查**：家庭软路由 / 旁路由实战详见 `/r/istoreos/`；本机代理工具规则见 `/r/clash-verge/`。
