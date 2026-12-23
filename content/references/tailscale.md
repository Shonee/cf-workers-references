---
schema_version: 1
id: "tailscale"
title: "Tailscale"
summary: "Tailscale（WireGuard 零配置组网）完整速查：端口映射真相、多端安装、绿联/飞牛/群晖 NAS Docker 部署与 Alpine /bin/sh 避坑、Subnet Router、Exit Node、TUN 共存及排查。"
category: "platform"
version: "Tailscale 1.82+"
lang: "zh-CN"
tags: ["Tailscale", "WireGuard", "内网穿透", "NAS", "绿联", "Docker", "组网"]
aliases: ["tailscale", "tailnet", "MagicDNS", "DERP", "subnet-router", "exit-node", "taildrop", "绿联 NAS", "UGOS", "TS_ROUTES", "Docker Tailscale", "Tailscale SSH"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-23"
last_verified_at: null
sources:
  - { id: "ts-docs", url: "https://tailscale.com/docs", label: "Tailscale 官方文档" }
  - { id: "ts-download", url: "https://tailscale.com/download", label: "Tailscale 全平台客户端下载" }
  - { id: "ts-docker", url: "https://tailscale.com/kb/1282/docker", label: "Tailscale Docker 部署官方文档" }
  - { id: "ts-subnets", url: "https://tailscale.com/kb/1019/subnets", label: "Tailscale Subnet Routers 指南" }
  - { id: "ts-exit-nodes", url: "https://tailscale.com/kb/1103/exit-nodes", label: "Tailscale Exit Nodes 指南" }
  - { id: "ugnas-622", url: "https://support.ugnas.com/knowledgecenter/detail/article/zh-CN/622", label: "绿联云知识中心 Tailscale 搭建说明" }
  - { id: "docker-kb-ts", url: "https://docker-kb.25051700.xyz/deployments/tailscale", label: "Docker KB：NAS 与服务器部署 Tailscale" }
  - { id: "fnnas-ts", url: "https://fnnas.wiki/network/tailscale-setup/", label: "飞牛 OS：Tailscale 组网全指南" }
  - { id: "gh-ssh-guide", url: "https://github.com/QiYongchuan/MyGitBlog/issues/148", label: "Tailscale + SSH 多设备并网完整教程" }
  - { id: "sspai-ts", url: "https://sspai.com/post/66822", label: "少数派：随时随地用 NAS 和家里电脑" }
  - { id: "uuaihub-ts", url: "https://www.uuaihub.com/blog/tailscale-complete-guide/", label: "Tailscale 完全指南（2026）" }
  - { id: "laisky-ts", url: "https://blog.laisky.com/p/tailscale/", label: "Laisky：近期折腾 Tailscale 心得" }
  - { id: "edovia-screens", url: "https://support.edovia.com/zh-Hans/screens-5/connecting-anywhere/tailscale/", label: "Edovia：Screens 5 结合 Tailscale 远程桌面" }
---

# Tailscale

## 核心原理与端口映射真相

### Tailnet 身份组网与 WireGuard 穿透原理
<!--ref:card {"id":"network-model","kind":"note","priority":100,"width":"wide","source_ids":["ts-docs","gh-ssh-guide","uuaihub-ts"]} -->

```mermaid
flowchart LR
  C["客户端设备"] -->|"WireGuard 直连"| D{"直连成功?"}
  D -->|"100.x"| N["目标主机 / NAS"]
  D -->|"NAT 受阻"| R["DERP 加密中继"]
  N -.-> G["Subnet / Exit Node"]
```

- **零配置原理**：Tailscale 基于 **WireGuard** 为同一账号（`tailnet`）下的每台设备分配固定 `100.x.y.z`（CGNAT 段 `100.64.0.0/10`）私有 IP。只要设备能连外网，就会先尝试 **P2P NAT 打洞直连**；打洞失败时自动回退至 **DERP 加密中继**，全程端到端加密。
- **常见协同架构**：对外公开的 Web 站点可通过反向代理发布，所有**私密管理后台（NAS / 路由器 / IPMI / SSH）全部留在 Tailscale 私网内**，无需把管理端口暴露到公网。

### 部署 Tailscale 需要做端口映射吗？
<!--ref:card {"id":"port-mapping-truth","kind":"comparison","priority":98,"width":"wide","source_ids":["ugnas-622","docker-kb-ts","ts-docker"]} -->

**结论：通常不需要。** 无论容器还是家庭路由器，绝大多数场景都无需配置入站端口映射：

| 层级 / 场景 | 是否需要端口映射 | 实际要求与说明 |
| :--- | :--- | :--- |
| **Docker `network_mode: host`** | **不需要** | 推荐模式：容器直接复用宿主机网络栈，不写 `ports:` |
| **Docker `bridge` 模式** | **不需要** | 不要把端口开在 Tailscale 上；若想访问某容器 Web，端口开在该**业务容器**上 |
| **路由器 / 光猫入站 DNAT** | **不需要** | 只需确保**出站流量畅通**（能连接 Tailscale 控制面与 DERP 节点）；严格防火墙放行 UDP 出站 |
| **极致优化 P2P 直连（可选）** | 仅少数折腾场景 | 可在路由器固定并放行 WireGuard UDP 端口（默认随机协商，常用固定值 `41641`） |

- **连不上先查什么**：优先核对 `/dev/net/tun` 挂载、`NET_ADMIN` 权限、同账号登录与控制台子网路由审批，**而不是先去路由器开端口**。

## 多端安装与首次上线流程

### Windows / macOS / Linux / NAS / 移动端安装
<!--ref:card {"id":"multi-platform-install","kind":"steps","priority":96,"width":"wide","source_ids":["ts-download","ts-docs","fnnas-ts","gh-ssh-guide"]} -->

1. **Windows / macOS**：从官网下载安装包登录账号即可；**macOS 首次启动**需在「系统设置 → 隐私与安全性」放行系统扩展（System Extension）与 VPN 配置。
2. **Linux（含 Debian / Ubuntu / 服务器）**：
   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo systemctl enable --now tailscaled
   sudo tailscale up
   # 按终端打印的 URL 在浏览器完成账号授权
   ```
3. **OpenWrt / 软路由**：`opkg update && opkg install tailscale`（详见 `/r/istoreos/`）。
4. **群晖 DSM / 威联通 QNAP**：直接在套件中心/应用中心安装官方套件并登录。
5. **绿联 UGOS / 飞牛 fnOS**：推荐使用下方 **Docker Compose** 部署（`network_mode: host` + `./state` 持久化）。
6. **iOS / Android**：安装官方 App 登录同一账号，并按提示授权系统 VPN 权限。

### 连通性验证与日常远程访问方式
<!--ref:card {"id":"remote-access-and-verify","kind":"command","priority":94,"width":"wide","source_ids":["ts-docs","gh-ssh-guide","edovia-screens","sspai-ts"]} -->

```bash
# 查看同账号组网设备列表、分配 IP 以及当前是 direct 还是 relay
tailscale status
tailscale ip -4
tailscale ping <目标主机名或100.x.y.z>
tailscale netcheck   # 诊断 NAT 类型与各 DERP 节点延迟
```

| 远程访问场景 | 直接填写的地址格式 | 备注 |
| :--- | :--- | :--- |
| **SSH 终端登录** | `ssh user@100.x.y.z` | 若开启 `--ssh` 可免密钥走身份审计 |
| **Windows 文件共享 (SMB)** | `\\100.x.y.z` | 无需公网暴露 `445` 端口 |
| **macOS 访达连接 (SMB)** | `smb://100.x.y.z` | 访达按 `Cmd + K` 输入即可 |
| **NAS / 服务 Web 后台** | `http://100.x.y.z:<服务端口>` | 也可直接用 MagicDNS 主机名 |
| **macOS 远程桌面 (Screens 5)** | 主机填 `100.x.y.z` 或 MagicDNS 名 | 适合出差低延迟控制家里 Mac |

## Docker 与绿联 / 飞牛 / 群晖 NAS 部署实战

### `tailscale/tailscale:v1.82.0` 标准 Compose 模板
<!--ref:card {"id":"docker-compose-nas","kind":"example","priority":96,"width":"wide","source_ids":["docker-kb-ts","ugnas-622","ts-docker"]} -->

绿联、群晖、飞牛 NAS 面板均支持直接粘贴以下 Compose 启动（**先新建 `./state` 目录**；如暂不填 `TS_AUTHKEY`，可先注释该行，启动后从容器日志复制授权链接登录）：

```yaml
services:
  tailscale:
    image: tailscale/tailscale:v1.82.0
    container_name: tailscale-node
    hostname: home-nas-gateway
    restart: unless-stopped
    network_mode: host
    cap_add:
      - NET_ADMIN
      - NET_RAW
    devices:
      - /dev/net/tun:/dev/net/tun
    environment:
      TS_AUTHKEY: "替换为你的tskey"     # 生产环境建议移入 chmod 600 的 .env
      TS_STATE_DIR: /var/lib/tailscale
      # TS_ROUTES: "192.168.1.0/24"     # 按需广播家中局域网段
    volumes:
      - ./state:/var/lib/tailscale
      - /lib/modules:/lib/modules:ro
```

| 环境变量 | 作用与关键避坑 |
| :--- | :--- |
| `TS_HOSTNAME` | 在 Tailnet 与 MagicDNS 中显示的主机名（如 `home-nas-gateway`） |
| `TS_STATE_DIR` | 状态落盘路径，**必须挂载 `./state` 持久化**，否则每次重建变成 `home-nas-1` 幽灵节点 |
| `TS_ROUTES` | 宣告子网路由 CIDR（如 `192.168.1.0/24`），仍须宿主机转发 + 控制台审批 |
| `TS_USERSPACE` | 精简内核老 NAS 缺失 `/dev/net/tun` 时设为 `"true"` 并移除 `devices:` |
| `TS_EXTRA_ARGS` | 附加参数，如 `--advertise-tags=tag:nas` 或 `--advertise-exit-node` |

### NAS 部署后必做 4 步清单（含 Alpine `/bin/sh` 避坑）
<!--ref:card {"id":"nas-post-deploy-checklist","kind":"steps","priority":95,"width":"wide","source_ids":["docker-kb-ts","ugnas-622","ts-subnets"]} -->

1. **认证上线（二选一）**：在 **Admin Console → Settings → Keys** 生成 Auth Key（勾选 **Reusable**、**不要勾选 Ephemeral** 以防重启掉线）；或留空 `TS_AUTHKEY`，直接看容器日志复制 `https://login.tailscale.com/a/...` 登录。
2. **关闭密钥过期（Disable key expiry）**：上线后在控制台 **Machines** 找到节点，点 `...` → **Disable key expiry**，避免默认 180 天后过期导致异地 NAS 失联。
3. **子网路由审批（如配了 `TS_ROUTES`）**：在宿主机开启转发（`net.ipv4.ip_forward = 1`），再去控制台 **Machines → Edit route settings** 勾选批准 CIDR，并在客户端保持 **Accept routes** 开启（Linux 加 `--accept-routes`）。
4. **进入容器终端务必用 `/bin/sh`（不要用 `/bin/bash`）**：官方镜像基于 **Alpine Linux**，不含 `/bin/bash`。在绿联 UGOS / 群晖 / 飞牛 Web 面板开终端须手填 `/bin/sh`，日常查询优先在宿主机免交互执行：
   ```bash
   docker exec tailscale-node tailscale status
   docker exec tailscale-node tailscale ip -4
   docker exec -it tailscale-node /bin/sh
   ```

## 节点角色、CLI 速查与高阶能力

### 三类节点角色选型对比
<!--ref:card {"id":"roles-comparison","kind":"comparison","priority":90,"width":"wide","source_ids":["ts-subnets","ts-exit-nodes","ts-docs"]} -->

| 节点角色 | 解决的场景 | 是否需目标端装客户端 | 开启注意 |
| :--- | :--- | :--- | :--- |
| **普通节点** | 访问装了 Tailscale 的电脑、NAS Web、SSH | 是（两端都装） | 零配置开箱即用 |
| **Subnet Router（子网路由）** | 访问家里路由器、IPMI、打印机或整段 `192.168.1.0/24` | **仅网关节点安装** | 需开启 `ip_forward` 并在控制台批准路由 |
| **Exit Node（出口节点）** | 出差连公共 Wi-Fi 时借家庭宽带或指定机房出口上网 | 出口与发起端均需 | **不要**为了访问家里内网设备而开 Exit Node |

### `tailscale` 高频 CLI 子命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":92,"width":"wide","source_ids":["ts-docs","ts-subnets","ts-exit-nodes"]} -->

| 命令 | 用途说明 | 关键选项与示例 |
| :--- | :--- | :--- |
| `tailscale up` | 登录上线并应用节点声明参数 | 变更参数尽量补全历史标志，或加 `--reset` 重置 |
| `tailscale up --advertise-routes=...` | 宣告本机作为 Subnet Router | `--advertise-routes=192.168.1.0/24` |
| `tailscale up --advertise-exit-node` | 宣告本机作为 Exit Node | 客户端用 `--exit-node=<ip> --exit-node-allow-lan-access` |
| `tailscale up --accept-routes` | 接收其他节点广播的子网路由 | 桌面/移动端默认开启，Linux 需显式加此项 |
| `tailscale up --ssh` | 开启 **Tailscale SSH**（身份鉴权免密） | 由 Admin Console ACL 统一控制与审计 |
| `tailscale file cp <file> <node>:` | **Taildrop** 跨设备加密直传文件 | 接收端执行 `tailscale file get ./downloads` |
| `tailscale status` / `netcheck` | 查 `direct`/`relay` 状态与 NAT/DERP 延迟 | 排查慢速与打洞失败的第一步诊断命令 |
| `tailscale serve` / `funnel` | 将本地端口映射为 Tailnet / 公网 HTTPS | `tailscale serve --bg 3000` / `reset` |

## MagicDNS、Serve / Funnel 与安全治理

### MagicDNS 与 Serve / Funnel 内外分享
<!--ref:card {"id":"magicdns-serve","kind":"example","priority":88,"width":"wide","source_ids":["ts-docs","laisky-ts"]} -->

在 Admin Console → **DNS** 开启 **MagicDNS** 后，可直接用设备名或完整域名互访（如 `ssh user@home-nas-gateway` 或 `https://home-nas-gateway.<tailnet>.ts.net`）：

```bash
# Serve：把本机 3000 端口服务以自动 HTTPS 仅暴露给“自己 Tailnet 内设备”
tailscale serve --bg 3000

# Funnel：临时公开暴露给“全互联网”（如调试 Webhook，需先在 ACL 开启 funnel）
tailscale funnel --bg 3000
tailscale serve status        # 重置关闭：tailscale serve reset
```

### ACL 安全基线与本地代理（TUN）共存避坑
<!--ref:card {"id":"acl-and-proxy-coexistence","kind":"note","priority":86,"width":"wide","source_ids":["ts-docs","fnnas-ts","laisky-ts"]} -->

- **ACL 最小权限与双通道策略**：默认新 Tailnet 允许所有设备互通；共享机器给他人或挂载生产节点时，在 **Access Controls** 用标签（如 `tag:nas`、`tag:prod`）隔离端口权限。
- **与本地 TUN 代理软件共存（Clash Verge / Mihomo 等）**：同时开启 TUN 代理与 Tailscale 时容易互相抢路由或让 P2P 流量误进代理节点。建议在代理规则（见 `/r/clash-verge/`）将以下目标设为 `DIRECT`：
  - `IP-CIDR,100.64.0.0/10,DIRECT,no-resolve`（Tailnet 虚拟网段）
  - `DOMAIN-SUFFIX,ts.net,DIRECT`（MagicDNS 域名）
  - 变更后用 `tailscale netcheck` 与 `tailscale ping` 确认是否恢复直连。

## 故障排查与多渠道权威参考

### 常见问题与排查速查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["docker-kb-ts","ugnas-622","fnnas-ts","ts-docs"]} -->

| 现象 / 报错 | 常见原因 | 修复办法 |
| :--- | :--- | :--- |
| 绿联/Docker 面板开终端报 `Invalid terminal command!` 或 `/bin/bash: no such file` | 官方镜像基于 Alpine Linux，容器内无 `/bin/bash`（仅 `/bin/sh`） | 面板终端改填 **`/bin/sh`**；或宿主机跑 `docker exec tailscale-node tailscale status` |
| 容器反复重启无法上线 | 缺少 `/dev/net/tun` 设备或未授予 `NET_ADMIN` / `NET_RAW` | 补齐 `cap_add` 与 `devices`；老内核无 TUN 时设 `TS_USERSPACE="true"` 并删 `devices` |
| 重建容器后控制台多出 `home-nas-1` | `./state` 未正确持久化，或误用了 `Ephemeral` 临时 Auth Key | 确认挂载 `./state:/var/lib/tailscale`，改用非 Ephemeral 的 Reusable Key |
| `tailscale status` 一直显示 `relay` 且速度慢 | 双端严格对称型 NAT，或 UDP 被代理/防火墙拦截 | 先跑 `tailscale netcheck`；放行 UDP 出站/41641，排查是否与本机 TUN 代理冲突 |
| `100.x` 通但访问不了 `192.168.1.x` | 宿主机未开 IP 转发、控制台未批准子网路由或客户端未开接收路由 | 配 `sysctl -w net.ipv4.ip_forward=1`、控制台 **Edit route settings** 勾选，客户端加 `--accept-routes` |
| `tailscale ping` 通但 Web/SMB 打不开 | 目标防火墙拦截 `tailscale0` 网卡，或服务仅监听 `127.0.0.1` | 改为监听 `0.0.0.0` 或 `100.x` IP，或在防火墙放行 `tailscale0` |
| 重跑 `tailscale up --ssh` 报错 | CLI 防止意外清空历史路由参数 | 补齐 `--advertise-routes=...` 等旧参数后重新执行（或加 `--reset`） |

### 官方文档、绿联 NAS 与社区参考资料
<!--ref:card {"id":"official-links","kind":"note","priority":80,"width":"wide","source_ids":["ts-docs","ts-download","ts-docker","ts-subnets","ts-exit-nodes","ugnas-622","docker-kb-ts","fnnas-ts","gh-ssh-guide","sspai-ts","uuaihub-ts","laisky-ts","edovia-screens"]} -->

- **官方权威资料**：[Tailscale 官方文档](https://tailscale.com/docs) · [全平台客户端下载](https://tailscale.com/download) · [Docker 部署指南](https://tailscale.com/kb/1282/docker) · [Subnet Routers](https://tailscale.com/kb/1019/subnets) · [Exit Nodes](https://tailscale.com/kb/1103/exit-nodes)。
- **NAS 与容器部署实战**：[绿联云知识中心：Tailscale 搭建说明](https://support.ugnas.com/knowledgecenter/detail/article/zh-CN/622) · [Docker KB：NAS 与服务器部署 Tailscale](https://docker-kb.25051700.xyz/deployments/tailscale) · [飞牛 OS：Tailscale 组网全指南](https://fnnas.wiki/network/tailscale-setup/)。
- **多端实践与进阶阅读**：[Tailscale + SSH 多设备并网完整教程](https://github.com/QiYongchuan/MyGitBlog/issues/148) · [Tailscale 完全指南（2026）](https://www.uuaihub.com/blog/tailscale-complete-guide/) · [少数派：随时随地用 NAS 和家里电脑](https://sspai.com/post/66822) · [Laisky 折腾心得](https://blog.laisky.com/p/tailscale/) · [Edovia：Screens 5 结合 Tailscale](https://support.edovia.com/zh-Hans/screens-5/connecting-anywhere/tailscale/)。
- **站内关联速查**：`/r/istoreos/`（软路由旁路由）、`/r/clash-verge/`（TUN 代理规则分流）、`/r/compose/`（Docker Compose 运维）。
