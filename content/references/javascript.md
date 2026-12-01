---
schema_version: 1
id: "javascript"
title: "JavaScript 数组"
summary: "在浏览器直接练习数组，按需要选择转换、筛选、查找或归并，并排查回调返回值。"
category: "web"
version: "ECMAScript 2015+"
lang: "zh-CN"
tags: ["JS","Array.prototype.map"]
aliases: ["JS","Array.prototype.map","数组"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array","label":"技术手册"},{"id":"console","url":"https://developer.chrome.com/docs/devtools/console/javascript","label":"在浏览器控制台运行 JavaScript"}]
---

# JavaScript 数组

## 认识数组与运行环境

### 根据期望结果选数组方法
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

需要每项对应一个新值，用 `map`；需要保留满足条件的若干项，用 `filter`；只要第一个匹配值，用 `find`。空结果也不同：filter 返回空数组，find 返回 undefined。

### 打开控制台运行第一段代码
<!--ref:card {"id":"playground","kind":"steps","priority":90,"width":"normal","source_ids":["console","manual"]} -->

数组是 JavaScript 内建类型。在 Chrome 新标签页打开开发者工具，选 Console，输入下面的表达式并回车。后续代码也可以在这里逐条执行。

```js
[3, 5, 8].length
```

控制台应显示 3。数组下标从 0 开始，因此 `[3, 5, 8][0]` 得到 3。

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

## 汇总与回调排错

### 安全地求和，包括空数组
<!--ref:card {"id":"reduce-total","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

```js
[3, 5, 8].reduce((sum, n) => sum + n, 0)
```

结果是 16。最后一个参数是初始累加值；将输入换成空数组，结果是 0。省略初始值时在空数组上调用 reduce 会抛出 TypeError。

### map 结果为什么全是 undefined
<!--ref:card {"id":"missing-return","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["manual"]} -->

箭头函数用花括号包住多条语句时，需要显式 return。比较两次运行的结果：

```js
[2, 4].map(n => { n * 2 });          // [undefined, undefined]
[2, 4].map(n => { return n * 2 })   // [4, 8]
```

只计算一个表达式时也可写成 `n => n * 2`。
