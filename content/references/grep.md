---
schema_version: 1
id: "grep"
title: "grep"
summary: "从日志里找出匹配行，按字面量或正则筛选，并在脚本中区分无匹配和读取错误。"
category: "workflow"
version: "GNU grep / macOS grep"
lang: "zh-CN"
tags: ["Shell","日志","正则"]
aliases: ["搜索日志","固定字符串","退出码"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://www.gnu.org/software/grep/manual/grep.html","label":"GNU grep 手册"},{"id":"reference","url":"https://github.com/Shonee/reference/blob/main/docs/grep.md","label":"Reference 选题参考"}]
---

# grep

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
