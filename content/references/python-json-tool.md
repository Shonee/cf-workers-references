---
schema_version: 1
id: python-json-tool
title: JSON
summary: "JSON 数据格式语法规范、命令行格式化校验（json.tool / jq）、多语言序列化、JSON Schema 校验与排错速查。"
lang: zh-CN
category: data
tags: ["JSON", "数据格式", "格式化", "校验", "Schema"]
aliases: ["json", "json.tool", "python3 -m json.tool", "JSON Schema", "JSON5", "JSONC", "JSON 格式化", "JSON 校验"]
version: RFC 8259 / ECMA-404
status: reviewed
visibility: public
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "json-org", url: "https://www.json.org/json-en.html", label: "JSON 官方网站" }
  - { id: "rfc-8259", url: "https://datatracker.ietf.org/doc/html/rfc8259", label: "RFC 8259 JSON 规范" }
  - { id: "json-schema", url: "https://json-schema.org/understanding-json-schema", label: "Understanding JSON Schema" }
  - { id: "python-docs", url: "https://docs.python.org/3/library/json.html#command-line-interface", label: "Python json.tool 手册" }
  - { id: "issue-1", url: "https://github.com/Shonee/cf-workers-references/issues/1", label: "Issue #1" }
---

# JSON

## 语法规范与格式对照

### 6 种数据类型与 RFC 8259 严格语法规则
<!--ref:card {"id":"syntax-types","kind":"note","priority":98,"width":"wide","source_ids":["json-org","rfc-8259"]} -->

JSON（JavaScript Object Notation）是轻量级文本数据交换格式，严格标准（RFC 8259）仅支持以下 6 种值类型：

| 类型 | 字面量示例 | 规范与边界注意点 |
| --- | --- | --- |
| 对象 `object` | `{"id": 1, "ok": true}` | 键名**必须使用双引号**；同一对象内键名应保持唯一 |
| 数组 `array` | `["a", 2, {"x": 3}]` | 有序值列表，元素之间以逗号分隔，末尾**禁止尾逗号** |
| 字符串 `string` | `"hello\n\"world\""` | 必须用双引号包裹；反斜杠转义控制字符，支持 `\uXXXX` |
| 数字 `number` | `42`, `-3.14`, `1e-5` | 十进制整数或浮点；**不支持**十六进制、`NaN`、`Infinity` 或前导零 `01` |
| 布尔 `boolean` | `true`, `false` | 必须全小写 |
| 空值 `null` | `null` | 必须全小写；JSON 中没有 `undefined` |

### 标准 JSON vs JSONC vs JSON5 / JSON Lines 对照
<!--ref:card {"id":"json-variants","kind":"comparison","priority":95,"width":"wide","source_ids":["rfc-8259"]} -->

| 格式变体 | 典型用途 | 注释（`//` `/* */`） | 尾逗号与单引号 | 兼容注意 |
| --- | --- | --- | --- | --- |
| **标准 JSON** | HTTP API、前后端数据交换 | 不允许 | 不允许 | 全部语言标准库通用 |
| **JSONC** | VS Code `settings.json`、`tsconfig.json` | 允许 | 多数解析器宽松支持 | 不能直接传给标准 `JSON.parse()` |
| **JSON5** | 人工手写前端工程配置 | 允许 | 允许（键名可省引号） | 需专用 `json5` 解析库 |
| **JSONL / NDJSON** | 日志流、大模型微调数据集 | 不允许 | 不允许 | 每行一条独立合法 JSON，支持流式逐行读取 |

## 命令行格式化与校验

### 使用 `python3 -m json.tool` 零依赖格式化与校验
<!--ref:card {"id":"json-tool-format","kind":"command","priority":98,"width":"wide","source_ids":["issue-1","python-docs"]} -->

Python 3 内置 `json.tool` 模块，无需安装第三方包即可直接从管道或文件完成格式化、压缩和语法定位（报错直接输出行号与列号）：

```sh
# 1) 管道校验与缩进美化（语法有误返回非零退出码并提示行/列号）
printf '%s\n' '{"tool":"reference","count":2}' | python3 -m json.tool

# 2) 文件格式化输出到新文件，并保留中文原文（--no-ensure-ascii）
python3 -m json.tool --no-ensure-ascii input.json pretty.json

# 3) 按键名排序或压缩为单行（Python 3.9+；仅检查合法性时重定向到 /dev/null）
python3 -m json.tool --sort-keys --compact input.json > min.json
python3 -m json.tool input.json >/dev/null && echo "valid"
```

### `jq` / `node` 等常用命令行处理与参数速查
<!--ref:card {"id":"cli-alternatives","kind":"parameters","priority":95,"width":"wide","source_ids":["python-docs","rfc-8259"]} -->

| 工具 / 命令 | 典型操作 | 示例命令 |
| --- | --- | --- |
| `jq` | 彩色美化、提取字段与过滤数组 | `curl -s https://api.example.com/u \| jq '.items[].name'` |
| `python3 -m json.tool` | 指定缩进（2 空格或 Tab）、保留中文 | `python3 -m json.tool --indent 2 --no-ensure-ascii a.json` |
| `node -e` | JS 引擎快速校验与重写压缩文件 | `node -e "JSON.parse(require('fs').readFileSync('a.json','utf8'))"` |
| `fx` / `jless` | 终端交互式折叠浏览超大 JSON 树 | `jless payload.json` |

- `jq` 进阶切片与过滤速查见 `/r/jq/`；Python JSON 参数细节亦适配管道批处理脚本。

## 多语言解析与序列化

### JavaScript / TypeScript 与 Python 读写示例
<!--ref:card {"id":"lang-js-python","kind":"example","priority":95,"width":"wide","source_ids":["rfc-8259","python-docs"]} -->

```js
// JavaScript / Node.js：反序列化、2 空格美化与安全解析
const obj = JSON.parse('{"name":"Alice","roles":["dev"]}');
const text = JSON.stringify(obj, null, 2);
```

```python
import json

# Python：保留中文（ensure_ascii=False）、容错读取大文件
with open("data.json", "r", encoding="utf-8") as f:
    data = json.load(f)

output = json.dumps(data, ensure_ascii=False, indent=2)
```

### Java（Jackson）序列化与常用注解
<!--ref:card {"id":"lang-java","kind":"example","priority":90,"width":"wide","source_ids":["rfc-8259"]} -->

```java
// Spring Boot 默认集成 Jackson ObjectMapper（建议全局复用单例，线程安全）
ObjectMapper mapper = new ObjectMapper();
UserDto user = mapper.readValue(jsonText, UserDto.class);
String json = mapper.writeValueAsString(user);

// 常用 DTO 注解控制字段映射、忽略未知字段与空值策略
@JsonIgnoreProperties(ignoreUnknown = true)
public record OrderEvent(
    @JsonProperty("order_id") String orderId,
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime createdAt,
    @JsonInclude(JsonInclude.Include.NON_NULL) String remark
) {}
```

## JSON Schema 与高频排错

### 用 JSON Schema（Draft 2020-12）校验数据结构
<!--ref:card {"id":"json-schema","kind":"example","priority":95,"width":"wide","source_ids":["json-schema"]} -->

语法合法不代表业务合法，结构契约通常由 JSON Schema 定义并配合 `ajv`（JS）或 `jsonschema`（Python）执行校验：

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["id", "status", "email"],
  "additionalProperties": false,
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "status": { "enum": ["pending", "active", "closed"] },
    "email": { "type": "string", "format": "email" },
    "tags": { "type": "array", "items": { "type": "string" }, "maxItems": 10 }
  }
}
```

### 常见报错、精度陷阱与官方参考
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["json-org","rfc-8259","json-schema","python-docs"]} -->

| 现象 / 报错 | 原因分析 | 修复方案 |
| --- | --- | --- |
| `Expecting property name enclosed in double quotes` / `Trailing comma` | 使用了单引号键名、末尾多出逗号或包含 `//` 注释 | 按 RFC 8259 改双引号并删尾逗号和注释（配置类改用 JSONC/JSON5 解析器） |
| 18–19 位雪花 ID 在前端反序列化后末两位变成 `00` | JS `Number` 安全整数上限为 `2^53 - 1`（`9007199254740991`） | 后端序列化 Long/雪花 ID 时改为**字符串输出**（如 `@JsonFormat(shape = STRING)`） |
| `Unexpected token \ufeff` | 文件以 Windows UTF-8 BOM 字节序头保存 | 编辑器转为无 BOM UTF-8，或用 `utf-8-sig` 编码读取 |
| 中文被输出为 `\u4e0a\u6d77` | 工具默认启用 ASCII 转义 | Python 用 `--no-ensure-ascii` 或 `ensure_ascii=False` |
| `TypeError: Converting circular structure to JSON` | 对象存在循环引用 | 序列化前过滤引用或通过自定义 `replacer` 去环 |

- **参考链接**：[JSON 官方](https://www.json.org/json-en.html) · [RFC 8259](https://datatracker.ietf.org/doc/html/rfc8259) · [JSON Schema 文档](https://json-schema.org/understanding-json-schema) · [Python json.tool 手册](https://docs.python.org/3/library/json.html#command-line-interface)
