---
schema_version: 1
id: python-json-tool
title: Python 标准库 JSON 格式化与校验速查
summary: 使用 Python 3 标准库中的 json.tool 模块格式化和校验 JSON 数据
lang: zh-CN
category: data
tags:
  - Python
  - JSON
  - 格式化
  - 校验
aliases: []
version: Python 3
status: draft
visibility: public
updated_at: 2026-12-01
last_verified_at: null
sources:
  - id: issue-1
    url: https://github.com/Shonee/cf-workers-references/issues/1
    label: "Issue #1"
---

# Python 标准库 JSON 格式化与校验速查

## JSON 格式化与校验

### 格式化 JSON
<!--ref:card {"id":"json-tool-format","kind":"command","priority":1,"width":"normal","source_ids":["issue-1"]} -->

```sh
printf '%s\n' '{"tool":"reference","count":2}' | python3 -m json.tool
```

### 校验 JSON 语法
<!--ref:card {"id":"json-tool-validate","kind":"command","priority":2,"width":"normal","source_ids":["issue-1"]} -->

```sh
printf '%s\n' '{"count":}' | python3 -m json.tool
```
