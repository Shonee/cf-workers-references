---
schema_version: 1
id: "playwright"
title: "Playwright"
summary: "Playwright 安装与 CLI、语义化自动等待定位器、Web-First 断言、storageState 鉴权复用、Trace 调试与 Docker 部署速查。"
category: "web"
version: "Playwright 1.50+ (Node.js / Python)"
lang: "zh-CN"
tags: ["Playwright", "E2E", "自动化测试", "浏览器", "QA"]
aliases: ["playwright", "e2e", "codegen", "trace", "storageState"]
status: "reviewed"
visibility: "public"
updated_at: "2026-12-15"
last_verified_at: null
sources:
  - { id: "pw-docs", url: "https://playwright.dev/docs/intro", label: "Playwright 官方文档" }
---

# Playwright

## 安装初始化与高频 CLI

### 项目初始化与仅安装单浏览器省空间方案
<!--ref:card {"id":"install-init","kind":"steps","priority":100,"width":"wide","source_ids":["pw-docs"]} -->

```sh
# 1) 在已有项目中初始化 Playwright Test 脚手架
npm init playwright@latest

# 2) 本地 / CI 只装 Chromium（避免同时下 Firefox/WebKit 占用数 GB，--with-deps 装系统依赖）
npx playwright install --with-deps chromium

# 3) Python 生态用法（适合爬虫与自动化脚本）
pip install playwright && playwright install chromium
```

### 高频 `playwright` CLI 命令速查表
<!--ref:card {"id":"cli-commands","kind":"parameters","priority":98,"width":"wide","source_ids":["pw-docs"]} -->

| 命令 | 核心用途 | 常用选项 |
| --- | --- | --- |
| `npx playwright test` | 无头运行全量 E2E 用例 | `tests/login.spec.ts` 单文件；`--project=chromium` 指定浏览器 |
| `npx playwright test --ui` | 打开交互式 UI 模式 | 实时时间轴回溯每一步 DOM 快照、网络与控制台 |
| `npx playwright test --headed` | 有头浏览器窗口观察 | 配合 `--debug` 启动 Playwright Inspector 单步调试 |
| `npx playwright codegen <url>` | 录制真实点击操作自动生成定位代码 | 优先输出 `getByRole` / `getByText` 稳健选择器 |
| `npx playwright show-report` | 打开最近一次 HTML 测试报告 | 含失败截图、视频与 Trace 附件 |
| `npx playwright show-trace trace.zip` | 离线分析 CI 失败生成的追踪包 | 逐帧排查请求报错、竞态渲染与超时瞬间 |

## 稳健定位器与 Web-First 断言

### 语义定位器优先级与自动等待断言
<!--ref:card {"id":"locators-assertions","kind":"example","priority":95,"width":"wide","source_ids":["pw-docs"]} -->

Playwright 所有动作与 `await expect(locator)...` **原生自动等待元素可见、稳定且可点击**，严禁手写硬编码 `waitForTimeout(3000)`：

```ts
import { test, expect } from '@playwright/test';

test('用户登录并跳转仪表盘', async ({ page }) => {
  await page.goto('/login');
  // 优先按无障碍角色/标签定位，比脆弱的 CSS 类名更抗改版
  await page.getByLabel('邮箱').fill('dev@example.com');
  await page.getByRole('button', { name: '登录' }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole('heading', { name: '概览' })).toBeVisible();
});
```

### 选择器选型与自动化工具对比
<!--ref:card {"id":"locator-comparison","kind":"comparison","priority":90,"width":"wide","source_ids":["pw-docs"]} -->

| 定位方式 / 实践 | 稳定性 | 推荐场景 |
| --- | --- | --- |
| `getByRole()` / `getByLabel()` / `getByText()` | **最高** | 按钮、输入框、标题与无障碍契约校验 |
| `getByTestId('submit-order')` | **高** | 文案常变的多语言卡片、复杂列表项 |
| `page.locator('.btn-primary')` / XPath | 低 | 易受样式重构影响，尽量只作为容器作用域前缀 |
| `toBeVisible()` / `toHaveText()` | **高（自动重试）** | 异步接口回来后的 UI 状态断言（禁用 `expect(await loc.isVisible()).toBe(true)` 快照瞬断写法） |

## 鉴权复用、网络拦截与 CI 避坑

### `storageState` 登录态复用与 `page.route` Mock
<!--ref:card {"id":"auth-mock","kind":"example","priority":94,"width":"wide","source_ids":["pw-docs"]} -->

```ts
// 1) setup 用例登录一次并将 Cookie / localStorage 保存为状态文件，后续用例直接复用免重复登录
await page.context().storageState({ path: 'playwright/.auth/user.json' });

// 2) 在测试中拦截外部 API 返回固定 Mock JSON（加速 CI 并消除外部波动）
await page.route('**/api/v1/billing', (route) =>
  route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ plan: 'pro' }) }),
);
```

### CI / Docker 部署核心配置（`playwright.config.ts`）
<!--ref:card {"id":"ci-config","kind":"note","priority":88,"width":"wide","source_ids":["pw-docs"]} -->

- **失败才录 Trace 省空间**：在 `playwright.config.ts` 设置 `use: { trace: 'on-first-retry', screenshot: 'only-on-failure' }` 与 `retries: process.env.CI ? 2 : 0`。
- **Docker 镜像选型红线**：浏览器二进制依赖 glibc 与图形库，**严禁在 Alpine（musl）镜像中自行安装 Chromium**，应直接使用官方匹配版本的 `mcr.microsoft.com/playwright:v1.x.y-noble`（版本必须与 `package.json` 严格一致）。

## 排错与官方参考资料

### 高频报错与 Flaky 用例排查表
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":95,"width":"wide","source_ids":["pw-docs"]} -->

| 现象 / 报错 | 常见原因 | 修复办法 |
| --- | --- | --- |
| `Executable doesn't exist at .../chromium-...` | 升级了 `@playwright/test` 版本或 Docker 内未执行下载 | 重新运行 `npx playwright install chromium` 并锁定官方镜像与 npm 同一版本 |
| `strict mode violation: getByRole(...) resolved to 2 elements` | 页面同时出现两个同名按钮/链接 | 用 `.first()`、`.filter({ hasText: '...' })` 或限定在父容器内查找 |
| 本地全绿但 GitHub Actions 偶发超时 | CI 并行度过高抢占 CPU 或未启动 `webServer` 就开始测 | 在配置中配 `webServer: { command, url }` 并开启 `trace: 'on-first-retry'` 看 trace |
| `Target page, context or browser has been closed` | 异步请求未 `await` 或测试超时后触发清理 | 检查所有 Promise 均已 `await`，大文件上传/慢接口调大单个用例 `test.setTimeout(...)` |

### 官方文档与相关入口
<!--ref:card {"id":"official-links","kind":"note","priority":85,"width":"wide","source_ids":["pw-docs"]} -->

- [Playwright 官方文档](https://playwright.dev/docs/intro)：涵盖 Locators、Test Runner、Trace Viewer、CI/CD 与 Docker 官方指南。
- **关联速查**：CI 自动测试流水线集成见 `/r/github-actions/`；Next.js / Node.js 应用开发见 `/r/nextjs/`、`/r/nodejs/`。
