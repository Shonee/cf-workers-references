---
schema_version: 1
id: "nas-google-drive"
title: "NAS 接入 Google Drive"
summary: "绿联等 NAS 无全局代理接入 Google Drive 完整速查：systemd drop-in 单服务代理加固流程、Docker 部署 Rclone/OpenList 现成 Compose、旁路由分流、Restic 加密灾备与排错。"
category: "platform"
version: "UGOS / Rclone / OpenList"
lang: "zh-CN"
tags: ["NAS", "绿联", "Google Drive", "systemd", "代理", "Rclone", "OpenList", "Docker"]
aliases: ["NAS Google Drive", "nas-google-drive", "绿联 Google Drive", "cloud_serv", "systemd drop-in", "Rclone", "OpenList", "AList", "WebDAV", "Restic"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-24"
last_verified_at: null
sources:
  - { id: "ugnas-7472", url: "https://club.ugnas.com/forum.php?mod=viewthread&tid=7472", label: "绿联社区原帖：网盘工具使用 Google Drive" }
  - { id: "systemd-unit", url: "https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html", label: "systemd.unit 官方手册（Drop-in 机制）" }
  - { id: "rclone-repo", url: "https://github.com/rclone/rclone", label: "rclone/rclone GitHub 仓库" }
  - { id: "rclone-drive", url: "https://rclone.org/drive/", label: "Rclone Google Drive 官方配置文档" }
  - { id: "rclone-crypt", url: "https://rclone.org/crypt/", label: "Rclone Crypt 透明加密文档" }
  - { id: "rclone-mount", url: "https://rclone.org/commands/rclone_mount/", label: "Rclone Mount 与 VFS 缓存文档" }
  - { id: "openlist-repo", url: "https://github.com/OpenListTeam/OpenList", label: "OpenListTeam/OpenList 开源仓库" }
  - { id: "restic-repo", url: "https://github.com/restic/restic", label: "restic/restic 加密备份仓库" }
---

# NAS 接入 Google Drive

## 核心思路与五大方案全景对比

### 定向代理架构：只走 Google，不代理整台 NAS
<!--ref:card {"id":"architecture-overview","kind":"note","priority":100,"width":"wide","source_ids":["ugnas-7472","systemd-unit"]} -->

```mermaid
flowchart LR
  NAS["NAS 网盘 / 容器"] -->|"Drop-in / 容器变量"| PX["局域网代理 Rule 分流"]
  PX -->|"Google 域名"| GD["Google Drive API"]
  PX -.->|"国内网盘 / 内网"| DIR["DIRECT 直连"]
```

- **核心痛点**：Google Drive 需要代理访问，但直接给整台 NAS 开启全局代理会拖慢 BT/PT、Docker 国内镜像、相册与局域网服务。
- **解决原则**：通过 **进程级 `systemd` drop-in** 或 **容器级环境变量** 把代理限制在单个服务内，并在上游代理启用 **`Rule`（规则分流）模式**，确保国内网盘和局域网流量继续直连。

### 五种主流方案横向对比与选型建议
<!--ref:card {"id":"solutions-comparison","kind":"comparison","priority":98,"width":"wide","source_ids":["ugnas-7472","rclone-repo","openlist-repo","restic-repo"]} -->

| 方案 | 侵入 NAS 系统 | 隔离国内网盘 | 加密 / 4K 串流 | 上手门槛 | 最适合的人群 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **绿联 `systemd` Drop-in** | 轻度（改 `/etc/systemd`） | 依赖上游 `Rule` 分流 | 无（仅官方网盘功能） | 低 | 已有常开代理，**想直接用绿联原生网盘工具 UI** |
| **Docker + Rclone** | **无** | **完全隔离** | **极强**（Crypt / VFS / 自建 API） | 中 | **稳定同步、挂 4K 影音库或加密备份首选** |
| **Docker + OpenList** | **无** | **完全隔离** | 中（多网盘聚合 + WebDAV） | 低中 | 同时挂载多个国内外网盘，要统一 Web 入口 |
| **旁路由透明分流** | **无** | **按域名自动分流** | 视具体同步工具 | 中高（需软路由） | **已有软路由/旁路由**，全 NAS 境外服务一次打通 |
| **Restic + Rclone 后端** | **无** | **完全隔离** | **极强**（本地去重+加密） | 中高 | 核心目标是**照片/重要资料的异地冷备份** |

## 方案一：绿联 NAS 单服务 systemd Drop-in 代理

### 加固版操作步骤（不改系统原 Unit）
<!--ref:card {"id":"dropin-steps","kind":"steps","priority":96,"width":"wide","source_ids":["ugnas-7472","systemd-unit"]} -->

`systemd` 在启动服务时会自动合并 `/etc/systemd/system/<服务名>.d/*.conf`，不会破坏绿联原文件：

```bash
# 0. SSH 登录 NAS 后先验证局域网代理可达（替换为你的代理 IP 与端口）
curl -I -m 10 -x http://192.168.1.2:7890 https://www.googleapis.com

# 1. 核实网盘工具对应服务名（UGOS 更新若改名，用 grep 查找）
systemctl status cloud_serv.service
systemctl list-units --type=service | grep -iE 'cloud|drive|sync'

# 2. 创建 drop-in 并同时写入大小写代理变量（兼容 Go/C++ 不同网络库）
sudo mkdir -p /etc/systemd/system/cloud_serv.service.d
sudo tee /etc/systemd/system/cloud_serv.service.d/http-proxy.conf >/dev/null <<'EOF'
[Service]
Environment="HTTP_PROXY=http://192.168.1.2:7890"
Environment="HTTPS_PROXY=http://192.168.1.2:7890"
Environment="http_proxy=http://192.168.1.2:7890"
Environment="https_proxy=http://192.168.1.2:7890"
Environment="NO_PROXY=localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8,172.16.0.0/12"
Environment="no_proxy=localhost,127.0.0.1,::1,192.168.0.0/16,10.0.0.0/8,172.16.0.0/12"
EOF

# 3. 重载单元配置，随后在绿联应用中心「停用 → 启用」网盘工具（或 restart）
sudo systemctl daemon-reload
```

### 生效验证、无痕回滚与三个隐藏前提
<!--ref:card {"id":"dropin-verify-caveats","kind":"command","priority":95,"width":"wide","source_ids":["ugnas-7472","systemd-unit"]} -->

```bash
# 验证 systemd 已合并环境变量
systemctl show cloud_serv.service --property=Environment

# 验证运行中进程实际继承了代理变量
PID=$(systemctl show -p MainPID --value cloud_serv.service)
sudo tr '\0' '\n' < "/proc/${PID}/environ" | grep -i proxy

# 无痕回滚：删除 drop-in 并重载，再去应用中心重启一次网盘工具即可
sudo rm -f /etc/systemd/system/cloud_serv.service.d/http-proxy.conf
sudo systemctl daemon-reload
```

- **前提 1（代理端常开并允许局域网）**：Clash Verge / Mihomo 等上游须开启 `allow-lan: true` 且保持在线；若代理跑在笔记本上，合盖休眠后 NAS 同步即断。
- **前提 2（“单服务代理”≠“仅 Google 代理”）**：若网盘工具同时挂了百度/阿里云盘/115，它们同属 `cloud_serv` 进程——上游代理**务必保持 `Rule` 模式**放行国内域名 `DIRECT`。
- **前提 3（双端 OAuth 授权）**：绑定 Google Drive 时打开授权页的**浏览器设备**也必须能访问 Google。

## 方案二：Docker 部署 Rclone（同步、挂载与加密）

### 现成 Compose：独立代理 + FUSE VFS 挂载
<!--ref:card {"id":"rclone-compose","kind":"example","priority":96,"width":"wide","source_ids":["rclone-repo","rclone-drive","rclone-mount"]} -->

将代理限制在容器内部，**零侵入绿联系统**，重启与升级 UGOS 都不丢失：

```yaml
services:
  rclone-gdrive:
    image: rclone/rclone:latest
    container_name: rclone-gdrive
    restart: unless-stopped
    cap_add:
      - SYS_ADMIN
    devices:
      - /dev/fuse:/dev/fuse
    security_opt:
      - apparmor:unconfined
    environment:
      - HTTP_PROXY=http://192.168.1.2:7890
      - HTTPS_PROXY=http://192.168.1.2:7890
      - NO_PROXY=localhost,127.0.0.1,192.168.0.0/16
    volumes:
      - ./config:/config/rclone
      - ./cache:/cache
      # 关键：使用 rshared 共享传播，宿主机 Emby/Jellyfin 才能看到挂载内容
      - /volume1/cloud/gdrive:/mnt/gdrive:rshared
    command: >
      mount gdrive: /mnt/gdrive
      --allow-other
      --cache-dir /cache
      --vfs-cache-mode full
      --vfs-cache-max-size 20G
      --vfs-read-chunk-size 32M
      --dir-cache-time 72h
      --tpslimit 10
```

```bash
# 首次运行前初始化配置（在有浏览器的电脑用 rclone authorize "drive" 获取 token）
docker run --rm -it -v "$(pwd)/config:/config/rclone" \
  -e HTTPS_PROXY=http://192.168.1.2:7890 rclone/rclone config

# 纯同步场景（替代 mount）：单向增量同步或双向同步
docker exec rclone-gdrive rclone sync /volume1/photos gdrive:nas-backup/photos --progress
```

### 关键调优参数、自建 API 与 `rclone crypt` 加密
<!--ref:card {"id":"rclone-tuning-crypt","kind":"parameters","priority":92,"width":"wide","source_ids":["rclone-drive","rclone-crypt","rclone-mount"]} -->

| 参数 / 技巧 | 推荐值 / 做法 | 作用说明 |
| :--- | :--- | :--- |
| `--vfs-cache-mode full` | 挂载影音/随机读写必开 | 支持文件定位拖动与写入暂存，大幅减少播放卡顿 |
| `--vfs-cache-max-size` | 按 NAS SSD 余量设 `20G–50G` | 防止本地缓存盘被电影撑爆 |
| `--dir-cache-time` | `72h`（配合 `--poll-interval 1m`） | 缓存目录树，避免每次扫描都耗光 API 配额 |
| `--tpslimit` | `10` | 限制每秒请求数，防止触发 Google Drive `403` 限流 |
| **自建 OAuth Client ID** | 在 GCP 创建个人桌面应用 OAuth 凭据 | **强烈推荐**：脱离 Rclone 公共 Client 配额拥堵 |
| **`rclone crypt` 透明加密** | 在 `gdrive:` 上层再套一层 `crypt` Remote | 本地先加密文件名与内容再上传，防隐私泄露与云端风控 |

## 方案三：Docker 部署 OpenList（多网盘聚合与 WebDAV）

### 现成 Compose：干净开源分支 `openlistteam/openlist`
<!--ref:card {"id":"openlist-compose","kind":"example","priority":94,"width":"wide","source_ids":["openlist-repo"]} -->

由于原 AList 发生运营权与遥测信任争议，社区现推荐采用 AGPL-3.0 开源维护的干净分支 **OpenList**：

```yaml
services:
  openlist:
    image: openlistteam/openlist:latest
    container_name: openlist
    restart: unless-stopped
    user: "0:0"                  # v4.1+ 也可按宿主机权限改为 1001:1001
    ports:
      - "5244:5244"
    environment:
      - UMASK=022
      - HTTP_PROXY=http://192.168.1.2:7890
      - HTTPS_PROXY=http://192.168.1.2:7890
      - NO_PROXY=localhost,127.0.0.1,192.168.0.0/16
    volumes:
      - ./data:/opt/openlist/data
```

### 配置 Google Drive 与 WebDAV 挂载流程
<!--ref:card {"id":"openlist-webdav-usage","kind":"steps","priority":90,"width":"wide","source_ids":["openlist-repo"]} -->

1. **初始化登录**：访问 `http://<NAS_IP>:5244`，按初始化向导或容器日志获取管理员密码并立即修改。
2. **添加 Google Drive 存储**：后台 → **存储 → 添加 → GoogleDrive**，填入自建 OAuth `client_id` / `client_secret` 与授权获得的 `refresh_token`（可同时添加阿里云盘、115、夸克等国内盘）。
3. **开启 WebDAV 对外服务**：管理台确认开启 WebDAV（默认路径 `http://<NAS_IP>:5244/dav`），为手机、绿联文件管理器或 Infuse / VidHub 创建**只读或受限专用账号**。
4. **组合玩法（最佳平衡）**：用 OpenList 做日常网页浏览与国内外网盘聚合；对高频拖动播放的 **4K 大码率视频库**，仍建议底层由 Rclone VFS 挂载提供缓存支撑。

## 方案四与五：旁路由透明分流与加密灾备

### 旁路由 / 软路由透明分流（最无感）
<!--ref:card {"id":"side-router-transparent","kind":"note","priority":88,"width":"wide","source_ids":["ugnas-7472"]} -->

如果家里已有 OpenWrt / iStoreOS 软路由（见 `/r/istoreos/`），用 **Mihomo / Sing-box** 做规则分流是最一劳永逸的方式：

- **网络接线**：在绿联 NAS 网络设置中，将默认网关与 DNS 指向旁路由 IP（注意保留原静态 IP 与本机回环）。
- **分流规则**：仅把 `googleapis.com`、`google.com`、`github.com`、TMDB、Docker Hub 等境外域名分流给代理节点，国内网盘、BT/PT、局域网流量全部 `DIRECT`（规则思路见 `/r/clash-verge/`）。
- **核心优势**：**NAS 端零命令行修改**，自带网盘工具、影视刮削、Docker 拉镜像一次全通，且代理运行在 24 小时开机的路由设备上，彻底摆脱个人电脑开机依赖。

### 异地加密冷备份：Restic + Rclone 后端
<!--ref:card {"id":"encrypted-backup-restic","kind":"command","priority":86,"width":"wide","source_ids":["restic-repo","rclone-drive"]} -->

若 Google Drive 5T 空间主要用于**重要资料/照片防勒索与灾备**，推荐使用 **Restic** 通过 Rclone 后端写入（本地分块去重 + 端到端加密 + 快照版本保留）：

```bash
# 依赖已配好的 rclone remote（名为 gdrive）与 HTTPS_PROXY 环境变量
export HTTPS_PROXY="http://192.168.1.2:7890"
export RESTIC_PASSWORD="请替换为强密码并妥善离线备份"

# 1. 初始化加密仓库
restic -r rclone:gdrive:nas-restic-repo init

# 2. 执行增量去重加密备份
restic -r rclone:gdrive:nas-restic-repo backup /volume1/photos /volume1/docs

# 3. 保留策略清理（留最近 7 天 / 4 周 / 12 个月快照）
restic -r rclone:gdrive:nas-restic-repo forget --keep-daily 7 --keep-weekly 4 --keep-monthly 12 --prune
```

## 故障排查与权威参考资料

### 常见问题排查速查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["ugnas-7472","rclone-drive","rclone-mount","openlist-repo"]} -->

| 现象 / 报错 | 常见原因 | 修复办法 |
| :--- | :--- | :--- |
| NAS 上 `curl -x` 连接代理超时或拒绝 | 上游代理未开 `allow-lan: true`，或防火墙拦了代理端口 | 开启局域网连接并在代理机防火墙放行如 `7890` 入站 |
| 配了 Drop-in 后绿联里的国内网盘变慢 | `cloud_serv` 统一转发给代理，且上游误开了 `Global` 模式 | 把上游代理切回 **`Rule`（规则）模式**，确保国内域名 `DIRECT` |
| `systemctl status cloud_serv.service` 找不到 | UGOS 系统大版本更新变更了后台服务名 | 执行 `systemctl list-units --type=service \| grep -iE 'cloud\|drive\|sync'` 核实实际名 |
| 绑定 Google Drive 授权页打不开或超时 | 操作授权的**浏览器设备**本身无法访问 Google | 确保浏览器端代理可用，或先在电脑生成 `refresh_token` 再填入 |
| Rclone 频繁报 `403 rateLimitExceeded` | 多人共享 Rclone 默认公共 Client ID 触顶 | 在 GCP 自建免费桌面应用 OAuth `client_id` 并配 `--tpslimit 10` |
| Docker Rclone 挂载成功但宿主机目录是空的 | Bind Mount 缺少 `:rshared` 传播或未加 `--allow-other` | 确认挂载项写为 `/host:/mnt/gdrive:rshared` 并允许宿主机 `user_allow_other` |
| 夜间定时同步突然全部失败 | 代理部署在随身笔记本上，电脑合盖休眠 | 把代理迁至常开软路由、NAS 旁路网关或家庭服务器 |

### 原帖、开源项目与站内关联文档
<!--ref:card {"id":"official-links","kind":"note","priority":80,"width":"wide","source_ids":["ugnas-7472","systemd-unit","rclone-repo","rclone-drive","rclone-crypt","rclone-mount","openlist-repo","restic-repo"]} -->

- **社区原帖与底层规范**：[绿联社区原帖（tid=7472）](https://club.ugnas.com/forum.php?mod=viewthread&tid=7472) · [systemd.unit Drop-in 官方手册](https://www.freedesktop.org/software/systemd/man/latest/systemd.unit.html)。
- **核心开源项目**：[rclone/rclone](https://github.com/rclone/rclone)（[Google Drive 配置](https://rclone.org/drive/) · [Crypt 加密](https://rclone.org/crypt/) · [Mount/VFS](https://rclone.org/commands/rclone_mount/)） · [OpenListTeam/OpenList](https://github.com/OpenListTeam/OpenList) · [restic/restic](https://github.com/restic/restic)。
- **站内关联速查**：`/r/istoreos/`（软路由旁路由）、`/r/clash-verge/`（`Rule` 分流配置）、`/r/tailscale/`（NAS 异地组网）、`/r/compose/`（Docker Compose 运维）。
