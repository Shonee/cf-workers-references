---
schema_version: 1
id: "nodejs"
title: "Node.js"
summary: "Node.js 22/24 LTS 安装与版本管理（fnm/nvm）、原生 ESM 与内置 API、npm/pnpm 包管理及事件循环并发排查速查。"
category: "languages"
version: "Node.js 22 / 24 LTS"
lang: "zh-CN"
tags: ["Node.js", "JavaScript", "TypeScript", "npm", "pnpm"]
aliases: ["nodejs", "node", "npm", "pnpm", "fnm", "nvm", "ESM", "CommonJS"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "node-api", url: "https://nodejs.org/docs/latest/api/", label: "Node.js 官方最新 API 文档" }
---

# Node.js

## 安装、多版本切换与包管理

### 使用 `fnm` / Homebrew 安装并管理多版本 Node.js
<!--ref:card {"id":"install-fnm","kind":"steps","priority":100,"width":"wide","source_ids":["node-api"]} -->

日常开发推荐安装 **LTS（偶数长期支持版，如 22 / 24）**，并用 `fnm`（Fast Node Manager，支持读取 `.nvmrc` / `.node-version` 自动切换）：

```sh
# 1) macOS Homebrew 安装 fnm 并初始化 Shell 自动切换（写入 ~/.zshrc）
brew install fnm
echo 'eval "$(fnm env --use-on-cd --shell zsh)"' >> ~/.zshrc && exec zsh

# 2) 安装并启用最新 LTS 版本
fnm install --lts && fnm default lts-latest
node -v && npm -v

# 3) 安装 pnpm（注：Node 25 起 Corepack 不再随官方包默认分发，推荐直接 npm/brew 安装）
npm install -g pnpm
```

### `node`、`npm` 与 `pnpm` 高频命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["node-api"]} -->

| 命令 | 用途说明 | 关键注意点 |
| --- | --- | --- |
| `node --watch server.mjs` | 监听文件改动自动重启（内置） | 现代 Node 原生替代 `nodemon` |
| `node --env-file=.env app.mjs` | 原生加载 `.env` 环境变量（v20.6+） | 简单服务无需额外引入 `dotenv` |
| `node --test` | 运行内置轻量级单元测试器 | 原生支持断言与覆盖率 `--experimental-test-coverage` |
| `npm ci` | 严格按 `package-lock.json` 干净安装 | CI/CD 与 Docker 构建首选（快且不改锁文件） |
| `pnpm install --frozen-lockfile` | 严锁依赖安装，硬链去重节省磁盘 | Monorepo 工作区与多项目并存推荐 |
| `npx <pkg>` / `pnpm dlx <pkg>` | 临时运行 CLI 工具不污染全局 | 执行一次性脚手架或诊断工具 |

## 核心运行时与原生内置能力

### ESM 模块化、原生 `fetch` 与内置 `http` / `fs`
<!--ref:card {"id":"core-apis","kind":"example","priority":95,"width":"wide","source_ids":["node-api"]} -->

现代 Node.js 默认推荐使用 **ES Modules（`"type": "module"`）**，且已内置 `fetch`、`node:fs/promises` 与 Web Crypto：

```js
import http from 'node:http';
import { readFile } from 'node:fs/promises';

const server = http.createServer(async (req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true }));
  }
  const upstream = await fetch('https://api.github.com/zen');
  res.end(await upstream.text());
});

server.listen(3000, () => console.log('listening on 3000'));
```

### ESM vs CommonJS 对比及主流后端框架选型
<!--ref:card {"id":"esm-and-frameworks","kind":"comparison","priority":92,"width":"wide","source_ids":["node-api"]} -->

| 维度 / 定位 | 推荐选择 | 适用场景与工程边界 |
| --- | --- | --- |
| **ES Modules (`import`)** | 新项目首选（`package.json` 设 `"type": "module"`） | 原生支持顶层 `await`、静态 Tree-shaking；引用同包文件需带扩展名 `.js` |
| **CommonJS (`require`)** | 存量老库或需动态同步加载时保留 | 无顶层 `await`；文件后缀常用 `.cjs` 与 ESM 明确区分 |
| **Fastify / Hono** | 高吞吐 HTTP API / 边缘网关 | Fastify Schema 验证性能高；Hono 基于 Web Standards 一套跑 Node 与 Workers |
| **NestJS** | 中大型企业级服务端架构 | 依赖注入 + 模块分层清晰，适合多人协作与复杂业务域 |
| **Next.js** | React 全栈 / BFF 站点 | 页面渲染与 Route Handlers 一体化，详见 `/r/nextjs/` |

## 事件循环、并发与生产规范

### 异步并发、`worker_threads` 与优雅退出
<!--ref:card {"id":"concurrency-graceful","kind":"example","priority":90,"width":"wide","source_ids":["node-api"]} -->

```js
// 1) CPU 密集任务交由 Worker Threads，防止阻塞主线程事件循环
import { Worker } from 'node:worker_threads';

// 2) 容器与 K8s 部署必须监听 SIGTERM 完成连接排空与数据库连接关闭
const shutdown = () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 10_000).unref();
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
```

### 生产环境常用环境变量与内存调优参数
<!--ref:card {"id":"prod-flags","kind":"parameters","priority":88,"width":"wide","source_ids":["node-api"]} -->

| 参数 / 变量 | 推荐设置 | 作用说明 |
| --- | --- | --- |
| `NODE_ENV` | `production` | 关闭框架调试开销，开启模板缓存与精简错误栈 |
| `--max-old-space-size` | `--max-old-space-size=1536` | 显式匹配容器内存限制，预防触发系统 OOM Kill |
| `--enable-source-maps` | 排查 TS 编译产物报错时启用 | 将堆栈行号自动映射回原始 `.ts` 源码 |
| `UV_THREADPOOL_SIZE` | `16`（默认 `4`） | 提高同步文件系统、DNS 查询与加解密底层线程池并发度 |

## 排错与官方参考资料

### 高频报错与工程问题排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["node-api"]} -->

| 现象 / 报错 | 常见根因 | 解决措施 |
| --- | --- | --- |
| `Cannot use import statement outside a module` | 使用 `import` 但 `package.json` 缺少 `"type": "module"` | 添加 `"type": "module"` 或将文件名改为 `.mjs` |
| `ERR_MODULE_NOT_FOUND`（ESM 模式下） | ESM 规范要求相对导入必须包含文件扩展名 | 补全后缀如 `import './utils.js'`（TS 项目配 `moduleResolution: "NodeNext"`） |
| `EADDRINUSE: address already in use :::3000` | 上一次调试进程未退出仍在监听端口 | 用 `lsof -nP -iTCP:3000 -sTCP:LISTEN` 找到 PID 后 `kill` |
| 接口响应缓慢且 CPU 满载 | 主线程执行了同步操作（如 `readFileSync`、大 JSON 正则/解析） | 改用异步 API，或把重计算下沉至 `worker_threads` |
| 依赖安装与构建机器报错不一致 | 开发者只跑 `npm install` 绕过了锁文件或混用了 npm/pnpm | 全员统一包管理器并用 `npm ci` / `pnpm install --frozen-lockfile` |

### 官方文档与关联主题
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["node-api"]} -->

- [Node.js 官方最新 API 文档](https://nodejs.org/docs/latest/api/)：内置模块（`fs`、`http`、`stream`、`test`、`worker_threads`）及各版本废弃变更权威说明。
- **关联速查**：JavaScript 数组操作见 `/r/javascript/`，React 全栈框架见 `/r/nextjs/`，端到端浏览器自动化见 `/r/playwright/`。
