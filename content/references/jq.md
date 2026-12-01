---
schema_version: 1
id: "jq"
title: "jq"
summary: "从 JSON 对象中选字段、过滤数组，并输出适合管道处理的文本。"
category: "data"
version: "jq 1.6+"
lang: "zh-CN"
tags: ["JSON","命令行"]
aliases: ["JSON","命令行","过滤器"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://jqlang.org/manual/","label":"技术手册"}]
---

# jq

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
