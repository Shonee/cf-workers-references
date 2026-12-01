---
schema_version: 1
id: python-json-tool
title: Python 标准库 JSON 格式化与校验速查
display_title: JSON 格式化与校验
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
status: reviewed
visibility: public
updated_at: 2026-12-01
last_verified_at: 2026-12-01
sources:
  - id: issue-1
    url: https://github.com/Shonee/cf-workers-references/issues/1
    label: "Issue #1"
  - id: python-docs
    url: https://docs.python.org/3/library/json.html#command-line-interface
    label: Python 标准库命令行手册
---

# Python 标准库 JSON 格式化与校验速查

## JSON 格式化与校验

### 格式化 JSON
<!--ref:card {"id":"json-tool-format","kind":"command","priority":95,"width":"normal","source_ids":["issue-1","python-docs"]} -->

在 POSIX shell 中执行。命令从标准输入读取对象，将两个键值按多行缩进写到标准输出，成功时退出码为 0。

```sh
printf '%s\n' '{"tool":"reference","count":2}' | python3 -m json.tool
```

```output
{
    "tool": "reference",
    "count": 2
}
```

### 定位 JSON 语法错误
<!--ref:card {"id":"json-tool-validate","kind":"command","priority":85,"width":"normal","source_ids":["issue-1","python-docs"]} -->

下面的输入故意省略了 count 的值。命令向标准错误报告解析失败的行、列和字符位置，返回非零退出码。

```sh
printf '%s\n' '{"count":}' | python3 -m json.tool
```

脚本只关心解析是否成功时，可以把标准输出重定向到 `/dev/null`，再用 shell 的 `if` 判断退出状态。
