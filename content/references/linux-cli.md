---
schema_version: 1
id: "linux-cli"
title: "Linux / macOS 高频效率命令"
summary: "系统剪贴板 pbcopy、管道分流 tee、安全批处理 find/xargs、文本统计、端口进程与磁盘排查。"
category: "workflow"
version: "POSIX / GNU / macOS"
lang: "zh-CN"
tags: ["Linux", "macOS", "Shell", "剪贴板", "排错"]
aliases: ["pbcopy", "pbpaste", "xclip", "xargs", "lsof", "tee", "watch", "rsync", "sed"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-02"
last_verified_at: "2026-12-02"
sources:
  - { id: "ss64-osx", url: "https://ss64.com/mac/pbcopy.html", label: "macOS pbcopy 手册" }
  - { id: "gnu-coreutils", url: "https://www.gnu.org/software/coreutils/manual/coreutils.html", label: "GNU Coreutils 手册" }
  - { id: "gnu-findutils", url: "https://www.gnu.org/software/findutils/manual/html_mono/find.html", label: "GNU findutils 手册" }
---

# Linux / macOS 高频效率命令

## 剪贴板与输出分流

### 终端与系统剪贴板互通（pbcopy / xclip / wl-copy）
<!--ref:card {"id":"clipboard","kind":"command","priority":95,"width":"normal","source_ids":["ss64-osx"]} -->

在 macOS 上用 `pbcopy` / `pbpaste` 无缝连接命令行管道与系统剪贴板。

```sh
cat ~/.ssh/id_ed25519.pub | pbcopy
pbpaste > snippet.txt
```

| 系统环境 | 复制到剪贴板 | 从剪贴板读出 |
| --- | --- | --- |
| macOS | `pbcopy` | `pbpaste` |
| Linux (X11) | `xclip -selection clipboard` | `xclip -selection clipboard -o` |
| Linux (Wayland) | `wl-copy` | `wl-paste` |
| Windows (WSL) | `clip.exe` | `powershell.exe -NoProfile Get-Clipboard` |

### 屏幕查看同时保存日志（tee）与定时刷新（watch）
<!--ref:card {"id":"tee-watch","kind":"command","priority":90,"width":"normal","source_ids":["gnu-coreutils"]} -->

`tee` 把标准输出分流到文件并继续在终端展示；`watch` 周期性观察命令变化。

```sh
npm run build 2>&1 | tee build.log
watch -n 2 'ls -lh dist/'
```

- 追加写入日志使用 `tee -a build.log`。
- macOS 缺少 `watch` 时可用 `brew install watch` 或 `while sleep 2; do ...; done`。

## 文件查找与文本统计

### 安全批量处理含空格文件名（find + xargs）
<!--ref:card {"id":"find-xargs","kind":"example","priority":95,"width":"normal","source_ids":["gnu-findutils"]} -->

用 `-print0` 与 `-0` 以空字符分隔路径，避免路径中的空格或引号破坏命令。

```sh
find ./src -type f -name '*.js' -print0 | xargs -0 wc -l
```

### 按频次分组统计与排序（sort + uniq）
<!--ref:card {"id":"sort-uniq","kind":"example","priority":92,"width":"normal","source_ids":["gnu-coreutils"]} -->

`uniq` 只合并相邻重复行，统计频次前必须先 `sort`。

```sh
cut -d' ' -f1 access.log | sort | uniq -c | sort -nr | head -n 10
```

### 原地替换与字符转换（sed / tr）
<!--ref:card {"id":"sed-tr","kind":"comparison","priority":88,"width":"normal","source_ids":["gnu-coreutils"]} -->

`tr` 适合单字符替换或删去换行/回车；`sed -i` 在 Linux 与 macOS 上的参数语法不同。

```sh
tr '[:upper:]' '[:lower:]' < input.txt
sed -i.bak 's/http:/https:/g' config.txt
```

| 平台 | 无备份原地修改 `sed` | 说明 |
| --- | --- | --- |
| Linux (GNU sed) | `sed -i 's/a/b/g' file` | `-i` 后无须紧跟后缀 |
| macOS (BSD sed) | `sed -i '' 's/a/b/g' file` | 必须传空字符串 `''` 或备份后缀如 `.bak` |

## 进程、端口与磁盘排查

### 查找占用端口的进程并安全结束
<!--ref:card {"id":"ports-kill","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["gnu-coreutils"]} -->

先确认占用了端口的具体进程，再发送平滑退出信号（`TERM`），无响应时再用 `-9`。

```sh
lsof -nP -iTCP:8787 -sTCP:LISTEN
kill -TERM <PID>
```

| 需求 | macOS / 通用 | Linux 常用 |
| --- | --- | --- |
| 查看监听端口 | `lsof -nP -iTCP -sTCP:LISTEN` | `ss -tulpn` |
| 按名称模糊查进程 | `pgrep -fl wrangler` | `ps aux \| grep '[w]rangler'` |

### 快速定位大目录与磁盘剩余空间
<!--ref:card {"id":"disk-usage","kind":"command","priority":90,"width":"normal","source_ids":["gnu-coreutils"]} -->

先用 `df -h` 看挂载点可用空间，再用 `du` 找出占用最高的一级目录。

```sh
df -h
du -sh ./* 2>/dev/null | sort -hr | head -n 10
```

### 打包压缩与增量同步（tar / rsync）
<!--ref:card {"id":"tar-rsync","kind":"command","priority":86,"width":"normal","source_ids":["gnu-coreutils"]} -->

`rsync` 同步目录时注意源路径末尾是否有斜杠（有 `/` 表示同步目录内部内容）。

```sh
tar -czf archive.tar.gz ./dist
rsync -avz --delete ./dist/ user@host:/var/www/site/
```

## 跨平台避坑

### 常见命令差异与误用排查
<!--ref:card {"id":"pitfalls","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["gnu-coreutils","ss64-osx"]} -->

| 现象 | 原因与解决办法 |
| --- | --- |
| macOS 运行 `sed -i 's/a/b/' file` 报错 | BSD `sed` 把表达式当成了备份后缀；改为 `sed -i '' 's/a/b/' file` |
| `pbcopy` 复制的内容末尾多出空行 | 使用 `printf '%s' "$val" \| pbcopy` 替代 `echo` |
| `xargs` 遇空格文件名报错 | 改用 `find ... -print0 \| xargs -0` 或 `find ... -exec cmd {} +` |
