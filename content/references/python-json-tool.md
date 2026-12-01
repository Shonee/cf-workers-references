---
schema_version: 1
id: python-json-tool
title: Python 标准库 JSON 格式化与校验速查
display_title: JSON 格式化与校验
summary: "准备 Python 3 环境，用标准库格式化、校验 JSON，处理文件、字符转义和非法输入。"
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
  - id: install
    url: https://www.python.org/downloads/
    label: Python 官方下载
---

# Python 标准库 JSON 格式化与校验速查

## 准备 Python 环境

### 什么时候使用 json.tool
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["python-docs"]} -->

要确认一段文本能否被 Python 的 JSON 解析器读取，或将压在一行的数据缩进显示，可以直接调用标准库的 json.tool。它检查解析是否成功；必填字段、金额范围等业务规则仍需单独验证。

### 安装 Python 并确认模块可用
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install","python-docs"]} -->

macOS / Linux 先运行 `python3 --version`，Windows 运行 `py -3 --version`。缺少解释器时从 [Python 下载页](https://www.python.org/downloads/) 安装 Python 3，Linux 也可用发行版的 python3 包。json.tool 随解释器提供。

```sh
python3 -m json.tool --help
```

显示帮助即表示可用。Windows 将后续命令的 `python3` 换成 `py -3`；使用管道的示例注明了 POSIX shell。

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

## 文件转换与常见问题

### 将格式化结果写入另一个文件
<!--ref:card {"id":"format-file","kind":"example","priority":95,"width":"normal","source_ids":["python-docs"]} -->

在练习目录新建 UTF-8 编码的 `sample.json`，内容为 `{"city":"上海","n":2}`。运行：

```sh
python3 -m json.tool sample.json pretty.json
```

打开 pretty.json，应看到分行缩进的对象，原文件不变。使用独立的输出文件名。

### 保留可读的中文字符
<!--ref:card {"id":"unicode","kind":"parameters","priority":90,"width":"normal","source_ids":["python-docs"]} -->

在 Python 3.9 及以上，默认输出的 Unicode 转义可以用 `--no-ensure-ascii` 改为可读字符。沿用上面的 sample.json：

```sh
python3 -m json.tool --no-ensure-ascii sample.json
```

应看到文字“上海”。遇到 `unrecognized arguments`，先用 `--help` 确认当前解释器的选项；旧版默认的转义表示同一字符串。
