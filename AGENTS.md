# cf-workers-references 项目规范

本仓库是以 Git 维护 Markdown、通过 Astro + Pagefind 构建静态站并部署到 Cloudflare Workers Static Assets 的中文开发者速查手册。任何本地改动、分支推送与线上发布都必须遵守以下规则。

## 1. 本地验证与线上部署边界

### 仅本地验证

- 仅做开发调试或发版前检查时，使用本地命令完成验证与预览：
  - `npm run validate`（文档结构、Frontmatter 与卡片协议校验）
  - `npm test`（单元测试与隔离/工作流测试）
  - `ASTRO_TELEMETRY_DISABLED=1 npm run build`（完整构建 + Pagefind 中文索引 + 离线清单）
  - `HOME=/tmp/cf-ref-home npm run test:browser`（本地 Wrangler + Playwright 全功能与 320–1440px 四视口验收）
  - `npm run preview:local` / `npx wrangler deploy --dry-run`（限时自动关闭的本地预览与部署预演）
- **本地验证后启动限时预览并附完整目录命令**：本地构建与全部验证通过后，自动运行 `HOME=/tmp/cf-ref-home npm run preview:local` 拉起本地单实例预览服务（默认 10 分钟后自动退出并回收进程组，再次启动会自动回收旧实例，不长期占用端口），并在回复中同时提供：
  1. 当前已启动的可访问本地服务地址、本次变更页面的直达 URL 及自动关闭超时时间；
  2. 包含切换项目目录的一键本地启动命令（`cd /Users/dushouxin/WorkSpace/github/cf-workers-references && npm run preview:local`），方便用户在任意终端目录直接复制运行或延长预览。

### 推送分支与线上部署

- **禁止默认在本机直接运行 `wrangler deploy` 或 `npm run deploy` 覆盖生产环境**（仅在用户明确要求紧急本地发布或回滚时例外）。
- 所有分支验证与线上发布，统一通过提交并推送到 GitHub 后由 `.github/workflows/site.yml`（`Validate and publish`）自动执行：
  - Pull Request / 非默认分支推送：触发 `verify` 进行完整自动化验证；
  - 默认分支（`master`）推送：先通过 `verify`，再由 `deploy` 下载同一份构建产物执行 `npx wrangler deploy`。
- **推送后必须确认验证与部署完整成功**，不得只做 `git push` 即结束任务：
  1. 跟踪对应提交触发的 GitHub Actions（如 `gh run list` / `gh run watch`），确认 `verify` 与 `deploy` 两个 job 均为 `success`（且 `deploy` 未被跳过）；
  2. 确认部署产物与线上访问正常：核对 `https://cf-workers-references.1048394082.workers.dev/build.json` 返回的 `revision` 与刚推送的 commit SHA 一致，并验证变更页面可正常返回 `HTTP 200`；
  3. **故障分析要求**：如果 `verify` 失败、`deploy` 失败或被意外跳过（`0s`），必须拉取对应 job 日志（如 `gh run view --job=<job-id> --log-failed` 或检查 `DEPLOY_WORKERS` / `CLOUDFLARE_DEPLOY_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` 配置），明确分析故障原因并给出定位结论与修复建议。

## 2. 文档编写与变更规范

- **新增或修改速查文档**：位于 `content/references/<id>.md`，必须严格遵守 `src/lib/reference.mjs` 校验规则（`schema_version: 1`、`id` 与文件名一致、H2 分组 + H3 卡片配 `<!--ref:card {...} -->`、所有外链为 `https://`、本地 HTTP 示例地址使用行内代码、无裸 HTML/图片）。
- **标题命名规范**：文档 `title`、H1 与首页展示名优先采用官方品牌拼写或首字母大写/全大写缩写（如 `AWK`、`Curl`、`Grep`、`JQ`、`Git`、`Docker Compose`），正文与代码块保留真实小写命令，并在 `aliases` 中保留小写词条以确保搜索命中。
- **命令类文档必填规范**：凡 CLI / 命令行工具类文档（如 `curl`、`docker compose`、`git`、`grep`、`awk`、`jq`、`sqlite`、`wrangler` 等），正文必须包含一张高频命令或核心参数速查表卡片（`kind: "parameters"` 或 `"command"`），清晰列出最常用子命令/选项及其用途。
- **排错章节按需编写原则**：排错（`troubleshooting`）卡片不是所有文档的强制项；涉及安装、配置、命令行或运行故障的文档建议补充排错卡片，纯概念科普、角色介绍或方法论类速查文档（如 `fde`、`java-bean`）无须强行堆砌故障排查条目。
- **Mermaid 图表克制原则**：卡片内支持 ` ```mermaid ` 围栏（构建期编译为自适应明暗色 SVG），但必须保持简洁：优先 3–6 个节点的横向流程图（`flowchart LR`）或简短时序图（`sequenceDiagram`），短节点文案，避免过多分支或过深层级导致图片过宽/过高。
- **诚实标记核验日期**：仅在真实环境实测通过时填写 `last_verified_at`；未在本机或目标环境实测的条目保留 `last_verified_at: null`。
- **关联文件同步**：新增公开主题时同步更新 `src/lib/topic-art.mjs`（视觉元数据）、`README.md`（已收录清单）与 `tests/browser.mjs`（四视口零横向溢出检查路径）。
- **凭据安全**：严禁将 `CLOUDFLARE_DEPLOY_TOKEN`、其他 API Token 或私密信息写入代码、Markdown、日志或 Git 提交。
