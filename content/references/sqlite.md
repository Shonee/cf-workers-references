---
schema_version: 1
id: "sqlite"
title: "SQLite"
summary: "安装 sqlite3，进入内存数据库练习查询，再用索引、执行计划和表清单定位问题。"
category: "database"
version: "SQLite 3.x"
lang: "zh-CN"
tags: ["SQL","数据库"]
aliases: ["SQL","数据库","聚合"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-09"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://www.sqlite.org/lang.html","label":"技术手册"},{"id":"shell","url":"https://sqlite.org/cli.html","label":"sqlite3 命令行手册"},{"id":"install","url":"https://sqlite.org/download.html","label":"SQLite 工具下载"},{"id":"plan","url":"https://sqlite.org/eqp.html","label":"查询计划说明"}]
---

# SQLite

## 安装与数据库会话

### 区分数据库文件和命令行工具
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["shell"]} -->

`sqlite3` 是终端工具，数据库可存为本地文件。提示符 `sqlite>` 下，SQL 以分号结束，点命令独占一行。

```diagram
sqlite3 CLI            SQLite
    |--- SELECT ...; ---->|
    |<------ rows --------|
```

### 安装 sqlite3 并检查版本
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install","shell"]} -->

| 平台 | 安装或验证 |
| --- | --- |
| macOS | 系统自带可直接运行 `sqlite3 --version`；如需 Homebrew 新版则运行 `brew install sqlite`（属 `keg-only`，按提示将 `$(brew --prefix sqlite)/bin` 加入 `PATH` 前置） |
| Debian / Ubuntu | `sudo apt install sqlite3` |
| Windows | 解压 [sqlite-tools](https://sqlite.org/download.html)，运行 `.\sqlite3.exe --version` |

安装后运行 `which sqlite3 && sqlite3 --version`，确认输出为 3.x。

### 打开内存库做第一次查询
<!--ref:card {"id":"first-session","kind":"command","priority":85,"width":"normal","source_ids":["shell"]} -->

终端执行 `sqlite3 :memory:`，在 `sqlite>` 下输入：

```sql
SELECT 2 + 3 AS total;
```

结果为 **5**。继续用当前会话；`.quit` 会释放内存库。

## 查询

### 创建演示数据
<!--ref:card {"id":"fixture","kind":"steps","priority":95,"width":"normal","source_ids":["manual"]} -->

在同一个 SQLite 会话执行本页示例。临时表随连接关闭而消失。

```sql
CREATE TEMP TABLE sales (city TEXT, total INTEGER);
INSERT INTO sales VALUES ('上海', 30), ('深圳', 20), ('上海', 15);
```

### 查看金额最高的两行
<!--ref:card {"id":"order","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

ORDER BY 先排序，再由 LIMIT 截取结果。

```sql
SELECT city, total FROM sales
ORDER BY total DESC LIMIT 2;
```

## 分析

### 按城市求和
<!--ref:card {"id":"group","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

GROUP BY 对同名城市分组，再对各组金额求和。

```sql
SELECT city, SUM(total) AS revenue
FROM sales GROUP BY city;
```

### 检查查询计划
<!--ref:card {"id":"plan","kind":"troubleshooting","priority":80,"width":"normal","source_ids":["manual"]} -->

观察输出中的 SCAN 或 SEARCH，判断查询如何定位行。

```sql
EXPLAIN QUERY PLAN
SELECT * FROM sales WHERE city = '上海';
```

## 索引与解决方案

### 比较建索引前后的访问路径
<!--ref:card {"id":"indexed-search","kind":"example","priority":95,"width":"normal","source_ids":["manual","plan"]} -->

先在同一连接完成「创建演示数据」。对相同条件分别查看计划：

```sql
EXPLAIN QUERY PLAN SELECT * FROM sales WHERE city = '上海';
CREATE INDEX sales_city ON sales(city);
EXPLAIN QUERY PLAN SELECT * FROM sales WHERE city = '上海';
```

比较 `SCAN` 和 `SEARCH … USING INDEX sales_city`。实际计划取决于版本与数据分布。

### 定位 no such table
<!--ref:card {"id":"missing-table","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["shell"]} -->

在 `sqlite>` 检查所连数据库和表。缺少 `sales` 时，在当前连接重新建临时表。

```text
.databases
.tables
```

### sqlite3 常用点命令速查
<!--ref:card {"id":"dot-commands","kind":"command","priority":88,"width":"wide","source_ids":["shell"]} -->

| 点命令 | 作用 | 示例 |
| --- | --- | --- |
| `.tables` | 列出当前库中的所有表和视图 | `.tables` |
| `.schema [table]` | 查看建表与索引 SQL 语句 | `.schema sales` |
| `.headers on` | 查询结果首行显示列名 | `.headers on` |
| `.mode box` | 切换表格/JSON/CSV 输出格式 | `.mode json` 或 `.mode csv` |
| `.import <file> <table>` | 将 CSV 等文件导入数据表 | `.mode csv` 后执行 `.import a.csv t` |
| `.dump` | 导出全库建表与插入 SQL | `sqlite3 app.db .dump > bak.sql` |
| `.output <file>` | 将后续输出重定向到文件 | `.output out.txt`（恢复用 `stdout`） |
| `.quit` | 退出 `sqlite3` 交互终端 | `.quit`（快捷键 `Ctrl+D`） |
