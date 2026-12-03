---
schema_version: 1
id: "awk"
title: "AWK"
summary: "把每行拆成字段，筛选慢请求，按服务统计次数与耗时。"
category: "commands"
version: "POSIX awk / GNU awk"
lang: "zh-CN"
tags: ["Shell","日志","聚合"]
aliases: ["awk","gawk","字段","耗时统计"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-03"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://www.gnu.org/software/gawk/manual/gawk.html","label":"GNU awk 手册"},{"id":"reference","url":"https://github.com/Shonee/reference/blob/main/docs/awk.md","label":"Reference 选题参考"}]
---

# AWK

## 准备输入

### 检查环境并建立练习文件
<!--ref:card {"id":"setup","kind":"steps","priority":95,"width":"normal","source_ids":["manual","reference"]} -->

macOS 和常见 Linux 发行版提供 `awk`。Debian / Ubuntu 可用 `sudo apt install gawk` 安装 GNU 实现。在空的练习目录写入服务名和耗时（毫秒）。

```sh
command -v awk
printf '%s\n' 'cart 24' 'pay 160' 'cart 36' > latency.log
```

## 字段与筛选

### 读出行号、服务和耗时
<!--ref:card {"id":"fields","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

```sh
awk '{print NR, $1, $NF}' latency.log
```

`NR` 是记录序号，`$1` 是第一个字段，`$NF` 是最后一个字段；默认按连续空白分隔。

### 只输出超过 100ms 的请求
<!--ref:card {"id":"slow","kind":"example","priority":94,"width":"normal","source_ids":["manual"]} -->

```sh
awk -v limit=100 '$2 > limit {print $1, $2}' latency.log
```

预期输出 `pay 160`。通过 `-v` 传阈值，单引号保护 `$2`。

## 汇总与排错

### 按服务汇总次数和总耗时
<!--ref:card {"id":"aggregate","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->

```sh
awk '{n[$1]++; ms[$1]+=$2} END {for (s in n) print s, n[s], ms[s]}' latency.log | sort
```

结果为 `cart 2 60` 和 `pay 1 160`。数组遍历顺序由实现决定，末尾的 `sort` 固定输出顺序。

### 逗号分隔时明确指定分隔符
<!--ref:card {"id":"delimiter","kind":"troubleshooting","priority":94,"width":"normal","source_ids":["manual"]} -->

```sh
printf '%s\n' 'cart,24' | awk -F ',' '{print NF, $2}'
```

输出 `2 24`。适用于字段内没有逗号的简单文本；含引号、嵌入逗号或跨行字段的 CSV 应交给 CSV 解析器。

### 内置变量与常用参数速查
<!--ref:card {"id":"options","kind":"parameters","priority":88,"width":"wide","source_ids":["manual"]} -->

| 参数 / 变量 | 含义 | 示例 |
| --- | --- | --- |
| `-F` | 指定输入字段分隔符 | `awk -F':' '{print $1}' /etc/passwd` |
| `-v var=val` | 向脚本传入外部变量 | `awk -v n=10 '$2 > n'` |
| `$0` / `$1..$n` | 整行文本 / 第 1..n 个字段 | `awk '{print $1, $NF}'` |
| `NR` / `NF` | 当前行号 / 当前行字段数 | `awk 'NR>1 {print NR, NF}'` |
| `OFS` | 输出字段分隔符（默认空格） | `awk -v OFS=',' '{print $1, $2}'` |
| `BEGIN` / `END` | 读入前初始化 / 读完后汇总 | `awk 'END {print NR}' app.log` |
