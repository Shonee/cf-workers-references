---
schema_version: 1
id: "regex"
title: "正则表达式"
summary: "在 JavaScript 中匹配文本、提取捕获组，检查重复测试的状态。"
category: "web"
version: "ECMAScript 2015+"
lang: "zh-CN"
tags: ["regex","regexp"]
aliases: ["regex","regexp","RegExp"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions","label":"技术手册"}]
---

# 正则表达式

## 匹配与提取

### 检查字符串格式
<!--ref:card {"id":"test","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

使用首尾锚点要求完整匹配。本例仅检查四位年份的外形。

```js
/^\d{4}$/.test("2026")
```

### 提取捕获组
<!--ref:card {"id":"capture","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

索引 0 是整个匹配，索引 1 是第一组。无匹配时 exec 返回 null。

```js
const result = /^v(\d+)/.exec("v24.1")
result && result[1]
```

## 标志与状态

### 选择匹配标志
<!--ref:card {"id":"flags","kind":"parameters","priority":95,"width":"normal","source_ids":["manual"]} -->

标志跟在正则字面量最后的斜线后。

| 标志 | 用途 |
| --- | --- |
| i | 忽略大小写 |
| m | 让首尾锚点匹配行边界 |
| g | 进行全局匹配 |

### 排查重复测试结果变化
<!--ref:card {"id":"last-index","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["manual"]} -->

全局正则会记录 lastIndex。在重复测试独立输入前重置它，或去掉 g。

```js
const digits = /\d/g
digits.test("1")
digits.lastIndex = 0
```
