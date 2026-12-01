---
schema_version: 1
id: "markdown"
title: "GitHub Markdown"
summary: "在 GitHub 预览第一段 Markdown，写任务列表、表格和代码块，用标题链接导航并修复错列。"
category: "workflow"
version: "GitHub Flavored Markdown"
lang: "zh-CN"
tags: ["GFM","标记语言"]
aliases: ["GFM","标记语言"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://github.github.com/gfm/","label":"技术手册"},{"id":"writing","url":"https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax","label":"GitHub 写作与标题链接"},{"id":"tables","url":"https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-tables","label":"GitHub 表格写法"}]
---

# GitHub Markdown

## 认识 Markdown 与预览环境

### 从纯文本组织一份说明
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual","writing"]} -->

GitHub 使用 Markdown 渲染 README、Issue 和拉取请求中的说明。`#` 写文档标题，`##` 划分主题，`###` 表示主题下的任务。保留层级有助于生成可导航的大纲。

### 在 Issue 草稿里预览第一段内容
<!--ref:card {"id":"playground","kind":"steps","priority":90,"width":"normal","source_ids":["writing"]} -->

打开允许你创建 Issue 的仓库，进入新 Issue 的正文编辑框，输入下面的文本，再切到 Preview。应看到一个二级标题和两项列表。预览练习无需提交 Issue，也无需安装软件。

```markdown
## 发布前检查

- 构建文档
- 打开首页
```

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

## 文档导航与表格排错

### 给长 README 加章节跳转
<!--ref:card {"id":"heading-link","kind":"example","priority":95,"width":"normal","source_ids":["writing"]} -->

在 README 中给章节写一个标题，再用片段链接跳过去：

```markdown
[查看安装步骤](#install)

## Install
```

渲染后点击链接应定位到 Install。对于含标点或重名的标题，直接从渲染后的标题旁复制链接，避免猜测生成的片段名。

### 修复单元格里的竖线导致错列
<!--ref:card {"id":"table-pipe","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["tables"]} -->

表格前留一行空白，列名下方写分隔行。单元格里的字面竖线写成 `\|`。预览时下一例应只有两列，第二列显示 a|b。

```markdown
| 名称 | 取值 |
| --- | --- |
| 过滤条件 | a\|b |
```
