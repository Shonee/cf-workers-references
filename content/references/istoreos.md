---
schema_version: 1
id: "istoreos"
title: "iStoreOS"
summary: "基于 OpenWrt 的软路由与轻 NAS 系统：默认登录、quickstart 向导、x86 安装、旁路由、opkg、磁盘扩容与排错。"
category: "platform"
version: "iStoreOS (OpenWrt)"
lang: "zh-CN"
tags: ["iStoreOS", "OpenWrt", "软路由", "旁路由", "NAS", "x86"]
aliases: ["quickstart", "openwrt", "opkg", "uci", "软路由", "旁路由", "istore", "resize2fs", "parted"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: null
sources:
  - { id: "istoreos-home", url: "https://www.istoreos.com/", label: "iStoreOS 官网" }
  - { id: "linkease-doc", url: "https://doc.linkease.com/zh/guide/istoreos/", label: "易有云 iStoreOS 官方文档" }
  - { id: "istoreos-repo", url: "https://github.com/istoreos/istoreos", label: "iStoreOS GitHub 仓库" }
  - { id: "quickstart-repo", url: "https://github.com/istoreos/quickstart", label: "iStoreOS QuickStart 工具仓库" }
  - { id: "cmdbox", url: "https://cmdbox.meimolihan.eu.org/c/istoreos-quickstart.html", label: "iStoreOS quickstart 命令速查" }
  - { id: "mathpretty", url: "https://mathpretty.com/19518.html", label: "iStoreOS 常用命令参考" }
  - { id: "koolcenter", url: "https://www.koolcenter.com/t/topic/31845", label: "KoolCenter iStoreOS 使用讨论" }
  - { id: "tencent-disk", url: "https://developer.cloud.tencent.com/article/2627035", label: "x86 软路由磁盘分区扩容参考" }
  - { id: "csdn-disk", url: "https://blog.csdn.net/bennybi/article/details/136619720", label: "iStoreOS 分区与扩容操作记录" }
---

# iStoreOS

## 简介与首次安装

### 系统定位、默认登录与网口规则
<!--ref:card {"id":"intro-login","kind":"note","priority":98,"width":"normal","source_ids":["istoreos-home","linkease-doc"]} -->

iStoreOS 基于 OpenWrt，面向 x86 软路由、ARM 设备与轻 NAS 场景，内置 iStore 应用商店、网络向导与磁盘管理工具。

- 默认后台：`http://192.168.100.1` 或 `http://iStoreOS.lan`
- 默认账户：`root` / 默认密码：`password`（首次登录后立即修改）

| 设备网卡数量 | 默认网口角色 | 说明 |
| --- | --- | --- |
| 单网口 | LAN（DHCP 客户端） | 适合接上级路由器作旁路由或测试 |
| 多网口 | 首口 `eth0` 为 WAN，其余为 LAN | 可直接接光猫拨号作主路由 |

### x86 写入硬盘安装步骤
<!--ref:card {"id":"install-x86","kind":"steps","priority":95,"width":"normal","source_ids":["linkease-doc","istoreos-repo","quickstart-repo"]} -->

1. 下载对应架构的 x86 固件镜像（常见为 `.img.gz`）。
2. 用 Rufus 或 BalenaEtcher 将镜像写入 U 盘。
3. 目标主机 BIOS 选择从 U 盘启动，待系统跑码结束后按回车进入终端。
4. 运行 `quickstart`，选择 `Install X86` 按提示写入目标内置硬盘。
5. 写入完成后拔掉 U 盘，执行 `reboot` 从内置硬盘启动。

### quickstart 核心交互向导
<!--ref:card {"id":"quickstart","kind":"command","priority":96,"width":"normal","source_ids":["quickstart-repo","cmdbox","mathpretty","koolcenter"]} -->

SSH 或直连显示器终端登录后，最核心的向导入口是 `quickstart`。

```sh
quickstart
```

| 常见菜单项 | 作用 |
| --- | --- |
| `Show Interfaces` | 查看当前所有网口状态与 IPv4 地址 |
| `Change LAN IP` | 交互式修改 LAN 口管理 IP 地址 |
| `Install X86` | 从 U 盘引导环境将系统安装到硬盘 |
| `Reset` | 重置配置恢复默认状态 |

## 网络配置与旁路由

### 查看与编辑 /etc/config/network
<!--ref:card {"id":"network-config","kind":"command","priority":94,"width":"normal","source_ids":["linkease-doc","mathpretty","koolcenter"]} -->

OpenWrt/iStoreOS 的网口、IP、网关与 DNS 保存在 `/etc/config/network`。

```sh
cat /etc/config/network
vi /etc/config/network
/etc/init.d/network restart
```

- 仅排查后台地址时优先用 `cat` 查看 `config interface 'lan'` 中的 `option ipaddr`。
- 修改配置后建议重启网络服务或执行 `reboot` 验证持久生效。

### 用 uci 命令行改 LAN IP
<!--ref:card {"id":"uci-network","kind":"example","priority":92,"width":"normal","source_ids":["linkease-doc","istoreos-repo"]} -->

相比直接手改文本，`uci` 能按键值修改并持久化写入配置。

```sh
uci get network.lan.ipaddr
uci set network.lan.ipaddr='192.168.1.2'
uci set network.lan.gateway='192.168.1.1'
uci set network.lan.dns='192.168.1.1'
uci commit network
/etc/init.d/network restart
```

### 配置 x86 旁路由清单
<!--ref:card {"id":"side-router","kind":"steps","priority":90,"width":"normal","source_ids":["linkease-doc","koolcenter"]} -->

```mermaid
flowchart LR
  LAN[局域网设备] -->|网关/DNS| OS[iStoreOS 旁路由]
  OS --> GW[主路由与公网]
```

也可在后台「网络向导 -> 配置为旁路由」完成，核心核对项如下：

1. 将 LAN IP 设为主路由同网段未占用静态地址（如 `192.168.1.2`）。
2. 将 LAN 的网关与 DNS 指向主路由地址（如 `192.168.1.1`）。
3. **关闭 iStoreOS 的 LAN DHCP 服务**（勾选忽略此接口），避免与主路由抢占分配。
4. 在终端设备或主路由 DHCP 下发配置中，将默认网关与 DNS 指向旁路由 IP。

## 软件源、磁盘扩容与 Docker

### opkg 软件包与 iStore 商店
<!--ref:card {"id":"opkg","kind":"command","priority":93,"width":"normal","source_ids":["linkease-doc","mathpretty","cmdbox"]} -->

常用插件建议优先通过 Web 后台 **iStore 商店**一键安装；终端装包前需先刷新索引。

```sh
opkg update
opkg install <package>
opkg install /tmp/app.ipk
opkg list-installed | grep <keyword>
opkg remove <package>
```

- 每次重启或首次装包前先执行 `opkg update`，否则易报找不到软件包。

### parted 与 resize2fs 扩容 x86 分区
<!--ref:card {"id":"disk-resize","kind":"steps","priority":91,"width":"wide","source_ids":["tencent-disk","csdn-disk","koolcenter"]} -->

写盘后的 x86 镜像常只占用小部分磁盘空间，扩容前先核对真实磁盘设备与分区号（常见为 `/dev/sda3` 或 `/dev/sda4`）。

```sh
df -h
lsblk
parted /dev/sda
```

1. 在 `parted` 交互提示符内依次输入：`print`（记录目标分区号）→ `resizepart 3 100%`（按实际分区号替换 `3`）→ `quit`。
2. 对已扩大的 ext4 分区执行文件系统在线扩容并核验结果：

```sh
resize2fs -p /dev/sda3
df -h
```

### 挂载新盘并迁移 Docker 根目录
<!--ref:card {"id":"docker-migrate","kind":"steps","priority":88,"width":"normal","source_ids":["linkease-doc"]} -->

若只是为了存 Docker 镜像或 NAS 数据，迁移 Docker 根目录比强扩系统分区更安全。

1. 在 Web 后台打开「系统 -> 磁盘管理」，格式化并挂载新硬盘（记录挂载路径，如 `/mnt/sda1`）。
2. 打开「Docker -> 快速配置」，选择「Docker 根目录迁移」指向新挂载目录并应用。
3. 迁移完成后在终端用 `df -h` 确认存储占用已切换至大容量分区。

## 日常运维与排错

### 系统重启、磁盘与防火墙运维
<!--ref:card {"id":"ops","kind":"command","priority":89,"width":"normal","source_ids":["linkease-doc","mathpretty","cmdbox"]} -->

```sh
passwd                        # 修改 root 登录密码
ip addr                       # 查看各网口 IP 与链路状态
df -h                         # 查看磁盘挂载与可用空间
lsblk                         # 查看块设备与分区号
fw4 restart                   # 重载 nftables 防火墙规则
logread -f                    # 实时查看系统日志
reboot                        # 重启 iStoreOS 软路由
```

### 常见故障排查对照
<!--ref:card {"id":"troubleshoot","kind":"troubleshooting","priority":87,"width":"wide","source_ids":["linkease-doc","cmdbox","tencent-disk","koolcenter"]} -->

| 现象 | 排查命令 / 检查点 | 处理方式 |
| --- | --- | --- |
| 找不到后台或忘记 LAN IP | 接显示器或 SSH 运行 `quickstart` | 选 `Show Interfaces` 或 `cat /etc/config/network` 查看 IP |
| iStore 商店加载失败 | 检查 WAN 联网、`ping` 与 DNS | 修复上级网关/DNS 后运行 `opkg update` 再试 |
| 旁路由开启后全网异常 | 检查 LAN 口 DHCP 是否仍启用 | 关闭 iStoreOS 的 LAN DHCP，确认网关指向主路由 |
| `resize2fs` 报错未生效 | `lsblk` 与 `df -Th` 核对分区 | 确认分区号（`sda3`/`sda4`）及 ext4 类型，按提示 `e2fsck -f` |
