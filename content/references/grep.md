---
schema_version: 1
id: "grep"
title: "Grep"
summary: "从日志里找出匹配行，按字面量或正则筛选，并在脚本中区分无匹配和读取错误。"
category: "commands"
version: "GNU grep / macOS grep"
lang: "zh-CN"
tags: ["Shell","日志","正则"]
aliases: ["grep","搜索日志","固定字符串","退出码"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://www.gnu.org/software/grep/manual/grep.html","label":"GNU grep 手册"},{"id":"reference","url":"https://github.com/Shonee/reference/blob/main/docs/grep.md","label":"Reference 选题参考"}]
---

# Grep

## 准备样本

### 检查命令并准备日志
<!--ref:card {"id":"setup","kind":"steps","priority":95,"width":"normal","source_ids":["manual","reference"]} -->

在空的练习目录运行。macOS 和常见 Linux 发行版通常自带 `grep`，Debian / Ubuntu 可用 `sudo apt install grep` 安装。

```sh
command -v grep
printf '%s\n' 'INFO ready' 'WARN retry' 'ERROR rpc.timeout' 'INFO done' > sample.log
```

## 匹配与定位

### 原样匹配带点号的错误名
<!--ref:card {"id":"fixed","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

```sh
grep -nF 'rpc.timeout' sample.log
```

输出 `3:ERROR rpc.timeout`。`-F` 把点号当普通字符，`-n` 显示行号。

### 只看告警和错误
<!--ref:card {"id":"pattern","kind":"command","priority":94,"width":"normal","source_ids":["manual"]} -->

```sh
grep -nE '^(WARN|ERROR) ' sample.log
```

`^` 限定行首，`-E` 支持分组和分支。预期返回第 2、3 行。

### 带上下文定位错误
<!--ref:card {"id":"context","kind":"example","priority":93,"width":"normal","source_ids":["manual"]} -->

```sh
grep -C 1 'ERROR' sample.log
```

本例显示第 2 至 4 行。只看前文用 `-B 1`，只看后文用 `-A 1`。

## 脚本与排错

### 区分没有结果和命令失败
<!--ref:card {"id":"exit-status","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual"]} -->

```sh
grep -F 'FATAL' sample.log >/dev/null
printf 'status=%s\n' "$?"
```

退出码 `0` 表示有匹配，`1` 表示无匹配，大于 `1` 时检查报错、路径和权限。

### 查找以减号开头的文本
<!--ref:card {"id":"patterns","kind":"example","priority":94,"width":"normal","source_ids":["manual"]} -->

```sh
printf '%s\n' 'client --retry 2' | grep -F -e '--retry'
```

`-e` 后面是模式，带减号的选项名也能作为搜索内容。

### 常用匹配选项速查
<!--ref:card {"id":"options","kind":"parameters","priority":88,"width":"wide","source_ids":["manual"]} -->

| 选项 | 含义 | 示例 |
| --- | --- | --- |
| `-i` | 忽略大小写匹配 | `grep -i 'timeout' app.log` |
| `-n` | 输出匹配行及其行号 | `grep -n 'ERROR' app.log` |
| `-r` / `-R` | 递归搜索目录下全部文件 | `grep -rn 'fetchData' ./src` |
| `-v` | 反向筛选（排除匹配行） | `grep -v '^#' nginx.conf` |
| `-E` | 启用扩展正则表达式 | `grep -E 'WARN\|ERROR' app.log` |
| `-F` | 按纯字面量匹配（更快、不转义） | `grep -F 'v1.2.3' release.log` |
| `-c` / `-l` | 只统计行数 / 只列出命中文件名 | `grep -rl 'TODO' ./src` |
| `-A` / `-B` / `-C` | 输出后 N 行 / 前 N 行 / 上下文 N 行 | `grep -C 3 'panic' server.log` |
| `--include` | 仅搜索指定后缀文件 | `grep -rn --include='*.ts' 'API' .` |
