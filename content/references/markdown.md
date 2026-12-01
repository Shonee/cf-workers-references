---
schema_version: 1
id: "markdown"
title: "GitHub Markdown"
summary: "编写可核对的任务列表、参数表格与保留缩进的代码块。"
category: "workflow"
version: "GitHub Flavored Markdown"
lang: "zh-CN"
tags: ["GFM","标记语言"]
aliases: ["GFM","标记语言"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://github.github.com/gfm/","label":"技术手册"}]
---

# GitHub Markdown

## 协作记录

### 编写任务列表
<!--ref:card {"id":"task","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

在列表项开头标记待办和已完成状态。

```markdown
- [x] 核对文档来源
- [ ] 验证示例输出
```

### 对齐参数表
<!--ref:card {"id":"table","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

用分隔行声明列，末尾冒号表示右对齐。

```markdown
| 参数 | 数值 |
| :--- | ---: |
| 超时 | 10 |
```

## 技术写作

### 展示带围栏的示例
<!--ref:card {"id":"fence","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

外层使用比内层更长的围栏，便可展示 Markdown 代码块本身。

````markdown
```sh
git status
```
````

### 添加来源链接
<!--ref:card {"id":"link","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

将可读标题放入方括号，地址放在紧接着的圆括号内。

```markdown
[Git 手册](https://git-scm.com/docs)
```
