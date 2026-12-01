---
schema_version: 1
id: "sqlite"
title: "SQLite"
summary: "从临时数据库开始，查询行、聚合结果并查看执行计划。"
category: "data"
version: "SQLite 3.x"
lang: "zh-CN"
tags: ["SQL","数据库"]
aliases: ["SQL","数据库","聚合"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://www.sqlite.org/lang.html","label":"技术手册"}]
---

# SQLite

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
