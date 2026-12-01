---
schema_version: 1
id: "pandas"
title: "Pandas"
summary: "在独立 Python 环境安装 pandas，创建订单表，练习筛选、聚合、数值清洗与环境排错。"
category: "data"
version: "pandas 2.x / 3.x"
lang: "zh-CN"
tags: ["数据框","DataFrame"]
aliases: ["数据框","DataFrame","Python"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-01"
last_verified_at: "2026-12-01"
sources: [{"id":"manual","url":"https://pandas.pydata.org/docs/getting_started/intro_tutorials/index.html","label":"技术手册"},{"id":"install","url":"https://pandas.pydata.org/docs/getting_started/install.html","label":"pandas 安装指南"},{"id":"numeric","url":"https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html","label":"to_numeric 参数"},{"id":"venv","url":"https://docs.python.org/3/library/venv.html","label":"Python 虚拟环境"}]
---

# Pandas

## 安装与第一个 DataFrame

### 选用 DataFrame 还是 Series
<!--ref:card {"id":"overview","kind":"note","priority":95,"width":"normal","source_ids":["manual"]} -->

一张有行和列的订单表适合用 DataFrame；其中一列金额可以作为 Series 计算。下面的代码卡在同一个 Python 会话中执行，示例变量 `orders` 在「构造示例表」中创建。

### 创建虚拟环境并安装 pandas
<!--ref:card {"id":"install","kind":"steps","priority":90,"width":"normal","source_ids":["install","venv"]} -->

先安装与目标 pandas 版本兼容的 Python。在练习目录使用 macOS / Linux 终端运行：

```sh
python3 -m venv .venv
.venv/bin/python -m pip install pandas
.venv/bin/python -c "import pandas as pd; print(pd.__version__)"
```

Windows PowerShell 用 `py -3 -m venv .venv` 创建环境，将后两条命令中的解释器替换为 `.\.venv\Scripts\python.exe`。输出版本号后，用同一解释器进入交互会话。

### 用两行数据核对表形状
<!--ref:card {"id":"first-frame","kind":"example","priority":85,"width":"normal","source_ids":["manual"]} -->

```python
import pandas as pd
print(pd.DataFrame({"amount": [12, 18]}).shape)
```

输出 `(2, 1)`，表示两行一列。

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

## 数据清洗与环境排错

### 找出不能当作金额的文本
<!--ref:card {"id":"clean-numbers","kind":"example","priority":95,"width":"normal","source_ids":["numeric"]} -->

```python
import pandas as pd
raw = pd.Series(["12", "待补", "8"])
amount = pd.to_numeric(raw, errors="coerce")
print(raw[amount.isna()].tolist())
```

输出 `['待补']`。`errors="coerce"` 会将无法转换的值变为缺失值，汇总前可以先定位这些原始记录。

### 排查安装后仍找不到 pandas
<!--ref:card {"id":"interpreter","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["install","venv"]} -->

在报 `ModuleNotFoundError` 的 Python 会话运行：

```python
import sys
print(sys.executable)
```

若输出路径不在刚创建的 .venv，切换编辑器的解释器或用虚拟环境中的 Python 重开会话。在终端用这个解释器运行 `-m pip show pandas`，可看到该环境中的安装版本和位置。
