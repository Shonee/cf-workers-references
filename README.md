# cf-workers-references

以 Git 仓库保存 Markdown、以 GitHub Issue 收集材料的中文技术速查手册。Astro 在构建期将 H2 分组和 H3 卡片渲染成静态 HTML，Pagefind 建立中文全文索引。读者可直接定位卡片、复制代码、切换阅读视图、打印或保存选定主题供离线使用。

已收录产品与平台 CLI（Obsidian CLI、Lark CLI、Notion CLI、GitHub CLI、Google Cloud CLI、Vercel CLI、Wrangler CLI、Docker CLI、Docker Compose、kubectl CLI）、常用终端命令（Git、Curl、Grep、AWK、JQ、tmux CLI、Linux 常用命令）、AI 编程与 Agent（Google Antigravity、Antigravity CLI (agy)、Claude Code、OpenAI Codex CLI、Gemini CLI、GitHub Copilot CLI、DeepSeek Harness (dsh)、FDE（前线部署工程师））与开发生态专题（SQLite、Pandas、Python JSON 工具、JavaScript 数组、正则表达式、GitHub Markdown、VS Code 快捷键、Arthas、Java 命名规范、iStoreOS 与 [iLovBee B87 机械键盘](content/references/ilovbee-b87.md)），共 36 篇速查文档。

## 本地运行

使用 Node.js 24 和 npm。锁文件固定了构建、搜索、Wrangler 和浏览器测试版本。

```sh
npm ci
npm run dev
```

开发模式提供正文和精确检索。生产预览还包含 Pagefind 的分词检索和离线包。

```sh
npm run build
npm run preview
```

在主题目录或任一详情页按 `/` 或 `Ctrl/⌘ + K` 打开搜索，可以尝试 `容器`、`docker compose logs`、`暂存区`、`regexp`、`curl timeout` 或 `Array.prototype.map`。搜索支持多词组合与关键词高亮，并在详情页提供「全站 / 仅当前主题」切换。文档默认使用紧凑的速查排版，构建期完成语法高亮（适配系统明暗色与打印）。速查随窗口自动铺满可用宽度，并在顶部提供章节直达与卡片类型筛选。同一章节的卡片排在标题下，宽屏可并列浏览多个章节。顶栏「目录与工具」打开侧栏，可跳转小节、更新或移除离线副本。页首可直接查看核验日期、收藏主题或切换为单栏阅读，默认舒适排版；两种视图分别记住手动选择的密度。小节标题旁的链环复制直达链接，书签把小节固定到首页，省略号菜单提供本节纠错和来源。代码自动换行，超过 10 行时预览前 3 行，复制和打印均包含完整内容。固定卡片与收藏主题保存在当前浏览器。打开主题的“阅读工具”，点击“离线保存”，等待成功提示，再断网访问该主题或主题索引。静态站需通过 HTTPS 或 localhost 访问才能使用剪贴板和 Service Worker。

## 编写和审核内容

从 `content/references/git.md` 复制一份示例。文件名应为 `<id>.md`。文档元数据与卡片协议由 `src/lib/reference.mjs` 校验，Astro 与生成器共用同一个解析器。

新主题从读者的第一步写起。介绍适用场景，给出安装或练习环境、第一项操作及可观察的结果，再补充进阶任务和具体问题的解决办法。标题优先采用规范品牌拼写或首字母大写/全大写缩写（如 `AWK`、`Curl`、`Grep`、`JQ`），并在 `aliases` 中保留小写命令名。凡 CLI / 命令行工具主题，必须包含一张常用命令或高频参数速查表卡片。平台差异用表格，操作用命令，流转或交互关系可用 `mermaid` 围栏（保持 3–6 个节点、优先 `flowchart LR` 或简短 `sequenceDiagram`，避免宽高过大）或 `diagram` 纯文本围栏绘制。涉及安装、运行与操作报错的主题可补充排错卡片；纯概念介绍或方法论类文档无须强行添加排错内容。语言特性可以直接用浏览器练习；局部投稿可只补一张任务卡，尚待核对的资料写入审核缺口。

- Frontmatter 包含稳定 ID、标题、简介、语言、分类、标签、别名、适用版本、可见性、状态、日期和 HTTPS 来源。常用分类为 `cli`、`commands`、`workflow`、`data`、`web`、`platform`、`ai`、`backend`、`hardware`。
- H1 与文档标题一致。H2 引入分组，H3 引入任务卡。紧跟 H3 写一条卡片标记，例如 `<!--ref:card {"id":"status","kind":"command","priority":95,"width":"normal","source_ids":["manual"]} -->`。
- 卡片可包含段落、列表、表格、小标题和围栏代码。宽度支持 `normal`、`wide`、`full`。速查视图按分组内优先级显示，阅读与打印共用同一正文。重命名标题时保留 ID，原分享地址即可继续使用。
- 公共输出要求 `visibility: public` 且 `status: reviewed`。首页、HTML、Markdown 下载、精确检索和离线清单均从同一公开集合构建。Pagefind 只索引实际输出的公开主题。
- `updated_at` 表示内容修改日期，`last_verified_at` 由核对示例的维护者填写。未知时保留 `null`。构建时间、源提交 SHA 和本地修改标记单独保存在 `build.json`。运行 `npm run review:due -- 180` 列出待核验或超过 180 天的主题。

```sh
npm run validate
```

公开仓库中的 Git 历史对访客可见。敏感资料应存放在独立的私有仓库和受保护的部署环境。公开构建的过滤器覆盖网站产物。

### 转换已有速查 Markdown

```sh
npm run import:reference -- /path/to/original.md imported-git https://example.org/original.md MIT
```

导入器支持 Fechin 的 Frontmatter、标题属性和中文项目的 Setext 标题、rehype 跨列注释。生成稳定卡片 ID，保存来源与许可标记，以 draft 写入新文件。无法映射的布局会列入终端报告，含不支持语法的卡片以原文代码块保留供人工转换。导入者应核对上游许可、附带必要的版权与许可全文，再审核发布。

## 从 Issue 生成审核 PR

启用仓库 Issues 和 Actions，创建标签 `ref:generate`。生成、内容审核和生产发布分别使用独立的工作流步骤。

| 配置位置 | 名称 | 用途 |
| --- | --- | --- |
| Actions variable | `CLOUDFLARE_ACCOUNT_ID` | Workers AI 和生产发布使用的账户 |
| Actions secret | `WORKERS_AI_TOKEN` | 当前账户的 Workers AI 专用 token，使用 Workers AI Read 和 Edit 权限 |
| Actions variable | `WORKERS_AI_MODEL` | 可选，覆盖默认的 `@cf/meta/llama-3.3-70b-instruct-fp8-fast`，需支持 JSON Mode |
| Actions variable | `REFERENCE_APP_ID` | 安装在本仓库的 GitHub App |
| Actions secret | `REFERENCE_APP_PRIVATE_KEY` | 生成短期 installation token |
| Actions variable | `DEPLOY_WORKERS` | 启用合并后自动部署时设为 `true` |
| Actions secret | `CLOUDFLARE_DEPLOY_TOKEN` | 目标账户的独立部署 token，可从 Edit Cloudflare Workers 模板创建 |

GitHub App 需要 Contents 和 Pull requests 的读写权限及 Issues 读取权限。将默认分支设置为必须审核与通过 `Validate and publish / verify` 后合并。投稿者可用 Issue 表单提供版本、命令、来源，以及已有目标文档 ID。

1. 有仓库写权限的维护者添加 `ref:generate`，或单独评论 `/ref generate`、`/ref update`。手动运行 **Issue to reference** 可指定 Issue 编号和模式。
2. 程序获取 Issue 与全部分页评论，核对总数。原始快照仅写入 runner 临时目录。模型输入去除机器人消息、触发命令及重复引文。`organize` 整理已有资料，`research` 额外读取 Issue 中列出的受支持官方域名文本。附件、无法读取的链接、截断和材料缺口写入审核报告。研究模式的域名和读取上限在 `scripts/automation/source.mjs`。
3. Workers AI 输出结构化 JSON。程序校验来源 ID、卡片、内容块和 Markdown，最多尝试三次。极短且缺乏证据的请求直接生成待补清单。超出单次上下文预算的任务会明确失败，可拆成多个主题处理。
4. 写入前重新检查来源与分支。一次 Git 提交写入文档、`.reference/state/` 映射、`.reference/baselines/` 基线，以及 `.reference/reviews/` 审核报告。同一轮复用同一个分支和草稿 PR，合并后的新一轮使用新分支。关闭的 PR 可由维护者选择重新打开。
5. 更新只自动替换与机器基线一致的卡片。人工编辑与删除会保留，冲突建议写入审核报告；人工元数据、卡片顺序和来源条目保留。默认分支正文与审核分支同时变化时，先人工合并并核对，再重新运行。来源讨论的新变化会显示在 **source-status** 运行摘要中。
6. 审核者阅读缺失项和冲突、核对来源与代码，填写核验日期，将通过审核的文档设为 `reviewed`，再合并。只包含缺失清单的 PR 可等待补充资料后重跑。模型失败或构建失败时，现有静态部署继续服务。

## 部署及镜像配置

复制 `.env.example` 为 `.env`，按需设置站名、仓库、默认分支、公共 URL 和挂载路径。站名和编辑链接在构建期生效。镜像应从 Markdown 或导入分支发起内容 PR，保留本仓库配置。构建命令为 `npm run build`，发布目录为 `dist/`。

**Workers Static Assets** 为默认生产目标。`wrangler.jsonc` 指定静态目录和独立 404 页。Actions 在默认分支通过验证后部署本次验证过的产物。也可以在具备凭据的本地环境手动运行。

```sh
npm run build
npx wrangler deploy --dry-run
npx wrangler dev --local
```

手动发布命令为 `npm run deploy`（仅限紧急本地排障或明确要求时使用）。日常协作发布约定见 [项目规范 AGENTS.md](AGENTS.md)：本地命令仅用于验证与预览；推送代码分支与线上部署统一经由 GitHub Actions `Validate and publish` 完成验证并自动发布，每次推送后需确认 `verify`、`deploy` 与线上 `/build.json` 版本一致，若失败须拉取 CI 日志分析故障原因。如果选择 Cloudflare Git 构建集成，将 `DEPLOY_WORKERS` 保持关闭，避免重复部署。

### 启用 GitHub Actions 自动部署（Cloudflare API Token 与 GitHub 配置）

工作流 [`.github/workflows/site.yml`](.github/workflows/site.yml) 已内置“先通过全量测试与浏览器验收、再自动执行 `npx wrangler deploy`”的流水线，默认因安全开关未开启而跳过 `deploy`。按以下步骤配置一次即可实现 `git push` 到默认分支后自动上线：

1. **获取 Cloudflare Account ID**
   - 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 左侧进入 **Workers & Pages**，在右侧栏（或浏览器地址栏账户段）复制 32 位 **Account ID**；
   - 或在已登录本地 CLI 时运行 `npx wrangler whoami` 查看。
2. **创建 Cloudflare API Token**
   - 在 Cloudflare Dashboard 点击右上角头像 → **My Profile（我的个人资料）** → **API Tokens（API 令牌）** → **Create Token（创建令牌）**；
   - 在 **API token templates（模板）** 中找到 **Edit Cloudflare Workers**，点击 **Use template（使用模板）**；
   - **Account Resources**：选择 `Include` → 当前账户；
   - **Zone Resources**：如站点挂载在自定义域名路由下，选择 `All zones` 或对应域名区域；若仅使用 `*.workers.dev` 子域且无自定义域名路由，可按模板默认留空或限定仅读/无区域；
   - 按需设置过期时间（TTL）后点击 **Continue to summary** → **Create Token**，**立即复制并保存令牌**（关闭页面后无法再次查看）。
3. **在 GitHub 仓库中配置 Variables 与 Secrets**
   - 打开仓库 **Settings → Secrets and variables → Actions**：
     - 在 **Variables** 标签页确认或新增：
       - `CLOUDFLARE_ACCOUNT_ID`：第 1 步获取的 32 位 Account ID；
       - `DEPLOY_WORKERS`：`true`（**必须放在仓库级 Variables**，不能放 Secrets 或 Environment Variables，否则 `site.yml` 的 job `if:` 条件无法读取）。
     - 在 **Secrets** 标签页新增：
       - `CLOUDFLARE_DEPLOY_TOKEN`：第 2 步生成的 Cloudflare API Token（工作流执行时会自动映射为 Wrangler 所需的 `CLOUDFLARE_API_TOKEN`）。
   - 若本机已登录 GitHub CLI，也可以用命令配置（Token 通过交互输入，不留在 Shell 历史中）：
     ```sh
     gh variable set CLOUDFLARE_ACCOUNT_ID --body "<你的32位Account_ID>"
     gh variable set DEPLOY_WORKERS --body "true"
     gh secret set CLOUDFLARE_DEPLOY_TOKEN
     ```
4. **触发验证与常见排查**
   - 推送一次提交到 `master`，或在 GitHub 仓库 **Actions → Validate and publish → Run workflow** 手动触发；
   - 查看运行日志：`verify` 通过后，`deploy` 不再跳过并显示 Deployed URL 即完成生效。
   - **常见排查**：
     - `deploy` 仍显示 `0s` 被跳过：检查 `DEPLOY_WORKERS` 是否误放在 Secrets 或 Environment 变量中，需确保在**仓库级 Actions Variables** 且值为小写 `true`；
     - 报权限或 `Authentication error (10000)` / `9109`：确认使用的是 **API Token**（非 Global API Key）、未过期，且权限涵盖当前 `CLOUDFLARE_ACCOUNT_ID`；
     - 出现两次重复部署：如已启用本工作流，请关闭 Cloudflare 控制台原生 Workers Git 自动构建集成。

**Pages** 可直接使用相同构建命令及输出目录。已有 Pages 项目可运行 `npm run deploy:pages`；其他项目名使用 `npx wrangler pages deploy dist --project-name <name>`。自定义域名在对应 Workers 或 Pages 项目中绑定。普通根域名部署保留 `SITE_BASE=/`。子路径镜像可设置如 `SITE_BASE=/handbook`，并让静态宿主将整个 `dist/` 挂载于该前缀。

## 验证

```sh
npx playwright install chromium
npm run verify
```

macOS 已安装 Google Chrome 时测试会直接使用它，也可用 `CHROME_PATH` 指定 Chromium。Linux CI 安装浏览器及其系统依赖。测试会自行启动和关闭本地 Workers 服务。

- `npm test` 验证解析与导入、授权、分页、资料缺口、模型错误重试、来源变化、分支竞争、人工冲突、幂等以及提交后建 PR 失败的恢复。CLI 集成测试通过本地 HTTP 接口替身执行真正的 prepare 和 publish 入口。
- 发布隔离测试在临时项目中生成 Markdown、模拟审核、构建子路径站点，检查草稿、私有文档和机器基线的隔离。
- `npm run test:browser` 使用真实构建和 Wrangler 检查未知路径的 404、原文下载、中文 Pagefind 小节命中、字面参数搜索、剪贴板、主题与密度持久化、固定卡片、打印、断网重载和 320–1440px 四档布局。

## 参考依据

- 借鉴按标题分组的卡片组织方式，并在文档上单独记录核验日期。[Fechin/reference](https://github.com/Fechin/reference) · [Issue 列表](https://github.com/Fechin/reference/issues) · [更新时间需求 #770](https://github.com/Fechin/reference/issues/770)
- 首页与阅读页优先呈现能直接完成任务的示例。Pandas 主题来自社区投稿需求。[中文速查库](https://github.com/jaywcjlove/reference) · [开放 Issues](https://github.com/jaywcjlove/reference/issues?q=is%3Aissue+state%3Aopen) · [排版反馈 #1017](https://github.com/jaywcjlove/reference/issues/1017) · [Pandas 请求 #1046](https://github.com/jaywcjlove/reference/issues/1046)
- 镜像使用独立配置和构建来源记录；工作流从当前仓库读取默认分支。[镜像部署讨论 #102](https://github.com/jaywcjlove/reference/issues/102#issue-1451649637) · [Shonee/reference](https://github.com/Shonee/reference)

首期实现使用 GitHub Actions 编排。多仓库任务后台、Cloudflare Workflows、附件归档、语义问答及完整多语言版本导航属于后续扩展。
