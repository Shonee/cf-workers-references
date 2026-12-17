---
schema_version: 1
id: "github-pages"
title: "GitHub Pages"
category: "platform"
version: "GitHub Pages (Actions v4)"
lang: "zh-CN"
aliases: ["GitHub Pages", "github-pages", "gh-pages", "deploy-pages", "CNAME"]
tags: ["github", "github-pages", "static-site", "ci-cd", "dns", "custom-domain", "actions"]
summary: "GitHub Pages 静态托管速查：站点类型与子路径规则、GitHub Actions 官方发布流水线、Astro/VitePress/Hugo 框架配置、自定义域名 DNS 解析、硬性配额限制与 404/Jekyll 排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-17"
last_verified_at: null
sources:
  - { id: "gh-pages-docs", url: "https://docs.github.com/en/pages", label: "GitHub Pages 官方文档" }
  - { id: "gh-pages-about", url: "https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages", label: "About GitHub Pages 与使用限制" }
---

# GitHub Pages

## 站点类型与部署方式

### 仓库命名、访问域名与构建源选型
<!--ref:card {"id":"site-types-and-sources","kind":"note","priority":100,"width":"wide","source_ids":["gh-pages-docs","gh-pages-about"]} -->

```mermaid
flowchart LR
  SRC["源代码提交"] --> ACT["Actions 构建产物"]
  ACT --> UP["upload-pages-artifact"]
  UP --> DEP["deploy-pages 发布"]
  DEP -.-> CDN["自定义域名 HTTPS"]
```

GitHub Pages 为公开仓库提供免费静态网站托管（GitHub Free 下的**私有仓库**也可构建站点，但托管私有站点通常需要 Pro / Team / Enterprise 付费方案）：

| 站点类型 | 仓库命名规则 | 默认访问 URL | 路径注意点 |
| :--- | :--- | :--- | :--- |
| **用户 / 组织站点** | 必须命名为 `<user>.github.io` 或 `<org>.github.io` | `https://<user>.github.io/` | 根路径部署，`base` 保持 `/` |
| **项目站点（Project Site）** | 任意仓库名 `<repo>` | `https://<user>.github.io/<repo>/` | 处于子路径 `/<repo>/` 下，**前端框架必须配 `base`**（绑自定义域名后恢复为 `/`） |

- **两种发布模式对比**：
  - **GitHub Actions（推荐）**：Settings → Pages → Source 选择 **GitHub Actions**，支持任意现代框架（Astro、VitePress、Next.js、Hugo、Rust mdBook），无需在仓库维护脏的 `gh-pages` 构建分支。
  - **Deploy from a branch（传统分支部署）**：从 `main` 或 `gh-pages` 分支的 `/` 或 `/docs` 目录直接发布，默认会走老旧 Jekyll 管线；纯手写 HTML/静态产物若含 `_` 开头目录需放 `.nojekyll`。

### GitHub Actions 官方发布流水线模板
<!--ref:card {"id":"actions-deploy-pages","kind":"example","priority":95,"width":"wide","source_ids":["gh-pages-docs"]} -->

使用官方三件套 `actions/configure-pages` + `actions/upload-pages-artifact` + `actions/deploy-pages`（必须声明 `pages: write` 与 `id-token: write`）：

```yaml
# .github/workflows/pages.yml
name: Deploy to GitHub Pages
on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: "npm"
      - run: npm ci && npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: "./dist" # 替换为对应框架产物目录（如 ./out 或 ./.vitepress/dist）

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## 前端框架适配与自定义域名

### 常见框架 `base` 与静态导出配置速查
<!--ref:card {"id":"framework-config","kind":"parameters","priority":90,"width":"wide","source_ids":["gh-pages-docs"]} -->

未绑定自定义域名且发布在 `<user>.github.io/<repo>/` 时，绝大多数静态资源 404 都源于未配子路径前缀：

| 框架 | 配置文件 | 关键配置项（以项目站 `<repo>` 为例） | 构建输出目录 |
| :--- | :--- | :--- | :--- |
| **Astro** | `astro.config.mjs` | `site: 'https://<user>.github.io'`, `base: '/<repo>'` | `./dist` |
| **VitePress** | `.vitepress/config.mts` | `base: '/<repo>/'`（注意前后双斜杠） | `.vitepress/dist` |
| **Next.js** | `next.config.mjs` | `output: 'export'`, `basePath: '/<repo>'`, `images: { unoptimized: true }` | `./out` |
| **Vite / React** | `vite.config.ts` | `base: '/<repo>/'` | `./dist` |
| **Hugo** | `hugo.toml` | `baseURL = 'https://<user>.github.io/<repo>/'` | `./public` |

- 如果项目仓库日后绑定了自定义域名（例如 `docs.example.com`），根路径变成了 `/`，记得同步把框架配置中的 `base` 改回 `/`（或改为仅在没有自定义域名时注入 `base`）。

### 自定义域名 DNS 记录与 HTTPS 证书配置
<!--ref:card {"id":"custom-domain-dns","kind":"parameters","priority":88,"width":"wide","source_ids":["gh-pages-docs"]} -->

| 域名类型 | DNS 记录类型 | 记录名称 | 指向目标值 |
| :--- | :--- | :--- | :--- |
| **子域名（推荐）** | `CNAME` | `docs` 或 `www` | `<user>.github.io`（不含协议与后缀斜杠） |
| **根域名（Apex Domain）** | `A`（共 4 条） | `@` | `185.199.108.153`、`185.199.109.153`、`185.199.110.153`、`185.199.111.153` |
| **IPv6 支持（可选）** | `AAAA`（共 4 条） | `@` | `2606:50c0:8000::153` 至 `2606:50c0:8003::153` |
| **域名所有权防劫持** | `TXT`（在账号 Pages 设置获取） | `_github-pages-challenge-<user>` | GitHub 控制台生成的随机校验令牌 |

- **操作顺序最佳实践**：先在账号级 **Settings → Pages → Verified domains** 通过 TXT 验证域名所有权（防止仓库改名或删除时域名被他人抢注指向恶意站点），再在仓库 Settings → Pages 填入 Custom domain 并勾选 **Enforce HTTPS**。
- 若使用 **Cloudflare DNS** 代理（橙色云朵），SSL/TLS 模式务必设为 **Full (strict)**，切勿使用 Flexible（会导致重定向死循环）。

## 使用限制与常见排错

### 官方硬性配额与服务边界
<!--ref:card {"id":"limits-and-quotas","kind":"parameters","priority":84,"width":"wide","source_ids":["gh-pages-about"]} -->

GitHub Pages 仅适用于静态内容展示与个人/项目文档，不支持服务端代码（PHP/Python/Node 后端）或商业 SaaS 主站分发：

| 限制维度 | 官方阈值 | 超出或触发后的表现 / 替代建议 |
| :--- | :--- | :--- |
| **发布站点大小** | **1 GB**（打包后静态产物上限） | 超出部署失败；大视频、大数据集请存放在对象存储（如 R2 / S3）或 Release Assets |
| **仓库建议大小** | 建议不超过 **1 GB** | 仓库膨胀过大会拖慢克隆与构建 |
| **单次部署超时** | **10 分钟** | 超过后 `deploy-pages` 报错中止 |
| **软带宽配额** | **100 GB / 月** | 长期超高流量请前接 Cloudflare 缓存或迁移到 Cloudflare Pages |
| **每小时构建上限** | 传统分支构建限制 **10 次/小时** | **改用 GitHub Actions 发布可绕过该构建频率限制** |

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["gh-pages-docs","gh-pages-about"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| 页面打开纯白，控制台报 JS/CSS `404` | 发布在 `<user>.github.io/<repo>/` 子路径但框架 `base` 仍为 `/` | 在框架配置设置正确的 `base: '/<repo>/'` 并重新构建 |
| `_next/`、`_astro/` 等目录返回 `404` | 使用传统分支部署且缺少 `.nojekyll`，Jekyll 自动忽略下划线开头文件夹 | 切到 GitHub Actions 部署模式，或在发布目录根路径放置空文件 `.nojekyll` |
| 单页应用（React/Vue History 路由）刷新报 `404` | Pages 静态托管无后端重定向，刷新子路由按物理文件查找失败 | 复制一份 `index.html` 为 `404.html`（简易兜底），或改用 Hash 路由 / Cloudflare Pages |
| Custom domain 勾选 `Enforce HTTPS` 灰显或报错 | DNS 尚未生效、CAA 记录禁止 Let's Encrypt 签发，或误删了 4 条官方 A 记录之一 | 用 `dig +short example.com` 确认仅解析到官方 IP，清除旧冲突记录后等待约 15–60 分钟重检 |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["gh-pages-docs","gh-pages-about"]} -->

- [GitHub Pages 官方文档](https://docs.github.com/en/pages)：快速建站、GitHub Actions 配置、自定义域名与故障排查。
- [About GitHub Pages 与使用限制](https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages)：账号方案要求、存储与流量配额及合规条款。
- **站内关联速查**：需要更大带宽或服务端 Edge Functions 见 `/r/cloudflare-pages/` 与 `/r/vercel/`；GitHub Actions 细节见 `/r/github-actions/`。
