---
schema_version: 1
id: "pandas"
title: "Pandas"
summary: "用一个小型 DataFrame 练习选列、筛选与分组聚合。"
category: "data"
version: "pandas 2.x / 3.x"
lang: "zh-CN"
tags: ["数据框","DataFrame"]
aliases: ["数据框","DataFrame","Python"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html","label":"技术手册"}]
---

# Pandas

## 表与列

### 构造示例表
<!--ref:card {"id":"frame","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

后续卡片使用这张表，每一行代表一笔订单。

```python
import pandas as pd
orders = pd.DataFrame({
    "city": ["上海", "深圳", "上海"],
    "total": [30, 20, 15],
})
```

### 选取单列与多列
<!--ref:card {"id":"columns","kind":"comparison","priority":80,"width":"normal","source_ids":["manual"]} -->

单层方括号返回 Series，列名列表返回 DataFrame。

```python
orders["city"]
orders[["city", "total"]]
```

## 筛选与汇总

### 按条件筛选行
<!--ref:card {"id":"filter","kind":"example","priority":95,"width":"normal","source_ids":["manual"]} -->

返回金额至少为 20 的两笔订单，只保留城市和金额。

```python
orders.loc[orders["total"] >= 20, ["city", "total"]]
```

### 按城市汇总
<!--ref:card {"id":"group","kind":"example","priority":80,"width":"normal","source_ids":["manual"]} -->

上海的合计为 45，深圳为 20。as_index=False 将城市保留为普通列。

```python
orders.groupby("city", as_index=False)["total"].sum()
```
