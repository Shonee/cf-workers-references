---
schema_version: 1
id: "javascript"
title: "JavaScript 数组"
summary: "选择 map、filter 和 find，明确回调和返回值。"
category: "web"
version: "ECMAScript 2015+"
lang: "zh-CN"
tags: ["JS","Array.prototype.map"]
aliases: ["JS","Array.prototype.map","数组"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array","label":"技术手册"}]
---

# JavaScript 数组

## 转换与筛选

### 逐项转换数组
<!--ref:card {"id":"map","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

Array.prototype.map 为每个元素计算新值。本例返回 [6, 12, 18]。

```js
[2, 4, 6].map(n => n * 3)
```

### 保留匹配元素
<!--ref:card {"id":"filter","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

保留偶数。没有匹配项时得到空数组。

```js
[1, 2, 3, 4].filter(n => n % 2 === 0)
```

## 定位与参数

### 定位第一个匹配项
<!--ref:card {"id":"find","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

结果为 8；没有匹配项时返回 undefined。

```js
[3, 8, 12].find(n => n > 5)
```

### 核对回调参数
<!--ref:card {"id":"callback","kind":"parameters","priority":80,"width":"normal","source_ids":["manual"]} -->

map 的回调按下表顺序接收参数。

| 参数 | 含义 |
| --- | --- |
| value | 当前元素 |
| index | 当前索引，从零开始 |
| array | 被遍历的数组 |
