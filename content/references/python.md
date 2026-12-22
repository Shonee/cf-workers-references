---
schema_version: 1
id: "python"
title: "Python"
summary: "Python 3.12+ 与 uv 现代环境管理、核心语法（推导式/类型注解/async）、高频标准库、CLI 参数速查与依赖排错。"
category: "languages"
version: "Python 3.12+ / uv"
lang: "zh-CN"
tags: ["Python", "uv", "pip", "后端", "脚本"]
aliases: ["python", "python3", "py", "uv", "pip", "venv", "pyproject.toml", "dataclass"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-22"
last_verified_at: null
sources:
  - { id: "py-docs", url: "https://docs.python.org/3/", label: "Python 3 官方文档" }
  - { id: "py-dl", url: "https://www.python.org/downloads/", label: "Python 官方下载" }
  - { id: "uv-docs", url: "https://docs.astral.sh/uv/", label: "Astral uv 官方文档" }
---

# Python

## 安装、环境隔离与包管理

### 现代首选 `uv` 极速工作流（安装 Python 与依赖管理）
<!--ref:card {"id":"install-uv","kind":"steps","priority":100,"width":"wide","source_ids":["uv-docs","py-dl"]} -->

`uv`（Astral 出品，Rust 编写）集 Python 版本管理、虚拟环境与包解析于一体，速度远超传统 `pip` + `venv`：

```sh
# 1) macOS Homebrew 安装 uv（Linux/macOS 也可用官方安装脚本）
brew install uv

# 2) 安装并固定项目 Python 版本、初始化 pyproject.toml 与 .venv
uv python install 3.12
uv init my-app && cd my-app
uv add httpx pydantic pytest

# 3) 无需手动 source activate，直接在隔离环境中运行脚本或测试
uv run python main.py
uv run pytest -q
```

**国内 PyPI 镜像源配置（二选一，避免同一项目混用 `venv`、`conda` 与 `uv`）**：

```toml
# uv 镜像配置：Linux/macOS 写入 ~/.config/uv/uv.toml，Windows 写入 %AppData%\uv\uv.toml
[[index]]
url = "https://mirrors.tuna.tsinghua.edu.cn/pypi/web/simple/"
default = true
```

```sh
# pip 永久配置清华源（备选中科大：https://mirrors.ustc.edu.cn/pypi/simple）
pip config set global.index-url https://mirrors.tuna.tsinghua.edu.cn/pypi/web/simple
# 仅单次命令临时加速
pip install httpx -i https://mirrors.tuna.tsinghua.edu.cn/pypi/web/simple
```

### 原生 `venv` + `pip` 与高频 CLI 命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["py-docs","uv-docs"]} -->

| 工具 / 命令 | 典型用途 | 说明与常用变体 |
| --- | --- | --- |
| `python3 -m venv .venv` | 创建标准库内置虚拟环境 | 激活：`source .venv/bin/activate`（Win：`.\.venv\Scripts\activate`） |
| `pip install -r requirements.txt` | 从锁文件批量安装依赖 | 导出当前依赖：`pip freeze > requirements.txt` |
| `uv sync` / `uv add <pkg>` | 按 `uv.lock` 精确复现项目环境 | 开发依赖：`uv add --dev ruff pytest` |
| `python3 -m http.server 8000` | 一键启动当前目录静态文件服务 | 仅限本地调试，默认监听 `0.0.0.0:8000` |
| `python3 -m json.tool a.json` | 零依赖校验与格式化 JSON | 详细语法与中文保留参数见 `/r/python-json-tool/` |
| `python3 -c "import sys; print(sys.executable)"` | 确认当前命令真实调用的解释器 | 排查装包后依然 `ModuleNotFoundError` 的首选 |

## 核心语法与现代工程特性

### 推导式、上下文管理器与数据结构速写法
<!--ref:card {"id":"syntax-core","kind":"example","priority":95,"width":"wide","source_ids":["py-docs"]} -->

```python
# 1) 列表 / 字典 / 集合推导式
squares = [x * x for x in range(10) if x % 2 == 0]
name_by_id = {u["id"]: u["name"] for u in users}

# 2) 解包与安全取字典值
first, *middle, last = [10, 20, 30, 40]
port = config.get("port", 8080)

# 3) with 上下文管理（自动关闭文件/连接）与 f-string 调试输出
from pathlib import Path
text = Path("app.log").read_text(encoding="utf-8")
print(f"{port=}, lines={len(text.splitlines())}")
```

### 类型注解、`dataclass` 与 `async/await` 并发
<!--ref:card {"id":"modern-python","kind":"example","priority":92,"width":"wide","source_ids":["py-docs"]} -->

```python
from dataclasses import dataclass, field
import asyncio

@dataclass(slots=True)
class TaskItem:
    id: int
    title: str
    tags: list[str] = field(default_factory=list)

async def fetch_all(urls: list[str]) -> list[str]:
    # 并发调度多个异步协程任务
    return await asyncio.gather(*(fetch_one(u) for u in urls))
```

## 常用内置标准库速查

### `pathlib`、`subprocess`、`logging` 与环境变量
<!--ref:card {"id":"stdlib-recipes","kind":"command","priority":94,"width":"wide","source_ids":["py-docs"]} -->

```python
from pathlib import Path
import logging, os, subprocess

# 1) 面向对象路径拼接（替代繁琐的 os.path.join）
cfg = Path(__file__).resolve().parent / "config" / "app.json"
cfg.parent.mkdir(parents=True, exist_ok=True)

# 2) 安全执行外部命令（避免 shell=True 注入风险，失败抛 CalledProcessError）
res = subprocess.run(["git", "status", "-s"], capture_output=True, text=True, check=True)

# 3) 读取环境变量与配置基础日志
token = os.environ.get("API_TOKEN", "")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
```

### 核心标准库与主流生态选型对照
<!--ref:card {"id":"stdlib-ecosystem","kind":"comparison","priority":90,"width":"wide","source_ids":["py-docs","uv-docs"]} -->

| 领域 | 标准库方案（零依赖） | 主流第三方生态推荐 |
| --- | --- | --- |
| 路径与文件操作 | `pathlib`、`shutil` | —（`pathlib` 已是标准首选） |
| 数据结构与校验 | `dataclasses`、`typing` | `pydantic` v2（API 模型与校验） |
| HTTP 客户端 | `urllib.request` | `httpx`（支持同步 + `async` + HTTP/2） |
| Web API / 微服务 | `http.server` | `FastAPI`（异步+OpenAPI）/ `Django` |
| 代码检查与格式化 | — | `ruff`（极速 Lint + Format 一体） |
| 单元测试 | `unittest` | `pytest`（断言简洁、fixture 生态强） |

## 排错与官方参考资料

### 常见环境与运行报错排查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["py-docs","uv-docs"]} -->

| 现象 / 报错 | 常见原因 | 解决办法 |
| --- | --- | --- |
| `error: externally-managed-environment` | macOS Homebrew / 新版 Ubuntu 系统保护全局 Python（PEP 668） | 禁止直接 `pip install`，改用 `uv` 或先创建 `python3 -m venv .venv` |
| 已用 `pip install` 但运行报 `ModuleNotFoundError` | `pip` 与 `python3` 不属于同一个解释器路径 | 用 `python3 -m pip install <pkg>` 或 `uv add <pkg>` 安装到当前环境 |
| Windows 读取文件报 `UnicodeDecodeError: 'gbk'` | 未显式指定 UTF-8 编码 | 始终传入 `encoding="utf-8"`，或在运行前设 `PYTHONUTF8=1` |
| Windows PowerShell 无法激活 `.venv` 或提示 `pip` 不是命令 | 脚本执行策略受限，或 Python 未加入 `PATH` | 管理员执行 `Set-ExecutionPolicy RemoteSigned`；安装依赖改用 `python -m pip` |
| 列表作为默认参数出现跨实例共享污染 | 写了 `def add(x, items=[]):` 可变默认参数 | 改为 `items: list \| None = None` 并在函数内初始化，或用 `field(default_factory=list)` |
| 多线程 CPU 计算速度没有随核数提升 | 受 CPython GIL 全局解释器锁限制 | CPU 密集用 `multiprocessing` / `ProcessPoolExecutor`；I/O 密集用 `asyncio` 或线程池 |

### 官方文档与工程生态入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["py-docs","py-dl","uv-docs"]} -->

- [Python 3 官方文档](https://docs.python.org/3/)：语言参考、标准库索引与 What's New 版本迁移指南。
- [Python 官方下载页](https://www.python.org/downloads/)：Windows / macOS 官方安装包与历史维护版本周期（PEP 周期表）。
- [Astral uv 官方文档](https://docs.astral.sh/uv/)：现代 Python 包管理、脚本内联依赖与虚拟环境最佳实践。
- **相关速查**：数据筛选与聚合见 `/r/pandas/`；JSON 命令行处理见 `/r/python-json-tool/`。
