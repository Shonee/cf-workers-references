---
schema_version: 1
id: "jq"
title: "jq"
summary: "安装 jq 并从标准输入读取 JSON，提取字段、筛选数组，处理缺失值和输入类型错误。"
category: "data"
version: "jq 1.6+"
lang: "zh-CN"
tags: ["JSON","命令行"]
aliases: ["JSON","命令行","过滤器"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://jqlang.org/manual/","label":"技术手册"},{"id":"install","url":"https://jqlang.org/download/","label":"jq 下载与安装"},{"id":"v16","url":"https://jqlang.org/manual/v1.6/","label":"jq 1.6 手册"}]
---

# jq

## 安装与第一次过滤

### 阅读 jq 命令的三个部分
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["v16"]} -->

| 调用 | 输入 |
| --- | --- |
| `jq '.city' data.json` | 文件 |
| `jq '.city'` | 标准输入 |

`.` 原样输出当前值，`.city` 取字段。

### 安装 jq 并检查版本
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install"]} -->

| 平台 | 安装 |
| --- | --- |
| macOS（Homebrew） | `brew install jq` |
| Debian / Ubuntu | `sudo apt install jq` |
| Windows | 从[下载页](https://jqlang.org/download/)取对应架构，命名为 `jq.exe` 并加入 PATH |

重开终端运行 `jq --version`，应输出 `jq-…`。

### 从标准输入读取数组
<!--ref:card {"id":"first-input","kind":"example","priority":85,"width":"normal","source_ids":["v16"]} -->

在 POSIX shell 中运行。此处输入一个 JSON 数组，过滤器 `length` 统计元素个数，输出为 3。

```sh
printf '%s\n' '[10,20,30]' | jq 'length'
```

## 字段与输出

### 选取对象字段
<!--ref:card {"id":"field","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

默认输出仍是 JSON 字符串，包含引号。

```sh
echo '{"city":"上海"}' | jq '.city'
```

### 输出原始字符串
<!--ref:card {"id":"raw","kind":"parameters","priority":80,"width":"normal","source_ids":["manual"]} -->

加 -r 后只输出字符串内容，方便交给下一条命令。

```sh
echo '{"city":"上海"}' | jq -r '.city'
```

## 数组与过滤

### 筛选数组元素
<!--ref:card {"id":"select","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

先逐个输出元素，再筛选大于 2 的值。

```sh
echo '[1,3,5]' | jq '.[] | select(. > 2)'
```

### 把结果收集为数组
<!--ref:card {"id":"collect","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

用方括号将结果收集为单个 JSON 数组。

```sh
echo '[1,3,5]' | jq '[.[] | select(. > 2)]'
```

## 缺失值与类型排错

### 为缺失字段提供默认值
<!--ref:card {"id":"fallback","kind":"example","priority":95,"width":"normal","source_ids":["v16"]} -->

```sh
printf '%s\n' '{"city":null}' | jq -r '.city // "未知"'
```

结果为 `未知`。备选操作符 `//` 也会替换布尔值 false；如果 false 是业务上的有效值，应显式判断 null。

### 排查无法按字段索引数组
<!--ref:card {"id":"inspect-type","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["v16"]} -->

`Cannot index array with string` → 用 `type` 检查输入 → 若为 `array`，先 `.[]` 再 `.city`。

```sh
printf '%s\n' '[{"city":"上海"}]' | jq -r '.[] | .city'
```

输出一行 `上海`。
