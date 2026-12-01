---
schema_version: 1
id: "sqlite"
title: "SQLite"
summary: "安装 sqlite3，进入内存数据库练习查询，再用索引、执行计划和表清单定位问题。"
category: "data"
version: "SQLite 3.x"
lang: "zh-CN"
tags: ["SQL","数据库"]
aliases: ["SQL","数据库","聚合"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://www.sqlite.org/lang.html","label":"技术手册"},{"id":"shell","url":"https://sqlite.org/cli.html","label":"sqlite3 命令行手册"},{"id":"install","url":"https://sqlite.org/download.html","label":"SQLite 工具下载"},{"id":"plan","url":"https://sqlite.org/eqp.html","label":"查询计划说明"}]
---

# SQLite

## 安装与数据库会话

### 区分数据库文件和命令行工具
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["shell"]} -->

SQLite 将数据保存在本地，无需启动数据库服务器。`sqlite3` 是执行 SQL 的命令行工具。在终端运行它后，提示符变为 `sqlite>`；SQL 通常以分号结束，`.tables` 等点命令单独占一行。

### 安装 sqlite3 并检查版本
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install","shell"]} -->

先在终端运行 `sqlite3 --version`。Debian / Ubuntu 可用 `sudo apt install sqlite3`；macOS 可先检查系统自带的程序。Windows 从 [官方下载页](https://sqlite.org/download.html) 获取匹配架构的 sqlite-tools 压缩包，解压后在该目录的 PowerShell 运行 `.\sqlite3.exe --version`。

### 打开内存库做第一次查询
<!--ref:card {"id":"first-session","kind":"command","priority":85,"width":"normal","source_ids":["shell"]} -->

在终端运行 `sqlite3 :memory:`，然后在出现的提示符下输入：

```sql
SELECT 2 + 3 AS total;
```

应得到 5。保持此会话打开，继续下一组创建演示表；输入 `.quit` 会关闭会话并释放内存库。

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

比较是否由 `SCAN` 变为使用 `sales_city` 的 `SEARCH`。计划取决于数据分布和 SQLite 版本，索引是否提速需用实际数据计时。

### 定位 no such table
<!--ref:card {"id":"missing-table","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["shell"]} -->

在 sqlite3 提示符中运行以下点命令，查看实际打开的文件以及当前连接中的表。若本页的 sales 不在列表里，重新运行建表和插入示例；临时表只在创建它的连接中可见。

```text
.databases
.tables
```
