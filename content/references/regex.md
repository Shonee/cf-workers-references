---
schema_version: 1
id: "regex"
title: "正则表达式"
summary: "在浏览器练习 JavaScript 正则，区分查找与整串校验，提取捕获组并处理转义和重复测试。"
category: "web"
version: "ECMAScript 2015+"
lang: "zh-CN"
tags: ["regex","regexp"]
aliases: ["regex","regexp","RegExp"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions","label":"技术手册"},{"id":"console","url":"https://developer.chrome.com/docs/devtools/console/javascript","label":"浏览器控制台入门"}]
---

# 正则表达式

## 正则与练习环境

### 先确定是查找还是整串校验
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

正则表达式描述字符模式。查找一段文本是否含数字可以用 `/\d/`；如果要求整串都是数字，就需要起点、终点和重复次数。这里使用 JavaScript 的语法与方法。

### 在浏览器试一个正例和一个反例
<!--ref:card {"id":"playground","kind":"steps","priority":90,"width":"normal","source_ids":["manual","console"]} -->

打开浏览器开发者工具的 Console，无需安装独立的正则工具。逐行运行：

```js
/^\d{3}$/.test("042");
/^\d{3}$/.test("A042")
```

第一行是 true，第二行是 false。去掉开头的 `^`，观察第二个结果为何改变。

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

## 替换与转义问题

### 用捕获组调整日期文本的顺序
<!--ref:card {"id":"replace-capture","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

```js
"2026-12-01".replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$3/$2/$1")
```

返回 `01/12/2026`。替换字符串中的编号与左括号的出现顺序一致。这个模式只约束数字位数，不判断日历日期是否有效。

### 修正点号意外匹配其他字符
<!--ref:card {"id":"escape-dot","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["manual"]} -->

文件名后缀中的点应匹配字面字符。正则字面量写一个反斜杠；通过字符串创建 RegExp 时，反斜杠还要经过字符串解析。

```js
/\.csv$/.test("salesXcsv")                 // false
new RegExp("\\.csv$").test("sales.csv")    // true
```
