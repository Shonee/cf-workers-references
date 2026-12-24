# cf-workers-references

以 Git 仓库保存 Markdown、以 GitHub Issue 收集材料的中文技术速查手册。Astro 在构建期将 H2 分组和 H3 卡片渲染成静态 HTML，Pagefind 建立中文全文索引。读者可直接定位卡片、复制代码、切换阅读视图、打印或保存选定主题供离线使用。

已收录产品与平台 CLI（Obsidian CLI、Lark CLI、Notion CLI、GitHub CLI、Google Cloud CLI、Vercel CLI、Wrangler CLI、Docker CLI、Docker Compose、kubectl CLI）、常用终端命令（Git、Curl、Grep、AWK、JQ、mv、ln、tmux CLI、Linux 常用命令、Homebrew）、编程语言与运行时（Python、Java、Node.js）、开发工作流（GitHub Actions、IntelliJ IDEA、VS Code 快捷键、GitHub Markdown）、数据库与存储（MySQL、PostgreSQL、SQLite）、数据处理（JSON、Pandas）、Web 开发（Next.js、Playwright、JavaScript 数组、正则表达式）、平台与部署（Vercel、Cloudflare、Cloudflare Workers、Cloudflare Pages、Google Cloud、Firebase、GitHub、GitHub Pages、GitHub Apps、Tailscale、Clash Verge (Mihomo)、V2Ray & Xray、iStoreOS、NAS 接入 Google Drive）、AI 编程与 Agent（Google Antigravity、Antigravity CLI (agy)、Google AI Studio、Google Colab、Google Flow、Google Flow Music、Gemini Notebook (NotebookLM)、Claude Code、OpenAI Codex CLI、Gemini CLI、GitHub Copilot CLI、DeepSeek Harness (dsh)、LangChain、LangGraph、Langfuse、CC Switch、magpie、AGENTS.md、Agent Skills (SKILL.md)、AI Agent 扩展体系、MCP 与 Connector、Agent Plugins、FDE（前线部署工程师））、后端与架构（Spring Framework、Spring Boot、Spring Cloud、Spring AI、流程引擎、规则引擎、Apollo 配置中心、Arthas、Java 命名规范、Java 日志与 SLF4J）与 [iLovBee B87 机械键盘](content/references/ilovbee-b87.md)，共 84 篇速查文档。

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
| Actions variable | `WORKERS_AI_MODEL` | 可选，覆盖默认的 `@cf/meta/llama-3.3-70b-instruct-fp8-fast`，需支持结构化 JSON 输出 |
| Actions variable | `REFERENCE_APP_ID` | 安装在本仓库的 GitHub App |
| Actions secret | `REFERENCE_APP_PRIVATE_KEY` | 生成短期 installation token |
| Actions variable | `DEPLOY_WORKERS` | 启用合并后自动部署时设为 `true` |
| Actions secret | `CLOUDFLARE_DEPLOY_TOKEN` | 目标账户的独立部署 token，可从 Edit Cloudflare Workers 模板创建 |

### 一次性配置流程（Workers AI Token + GitHub App + 仓库凭据）

1. **准备 Cloudflare Workers AI Token（建议单独创建，不建议直接复用部署 Token）**
   - **能否复用之前创建的 `CLOUDFLARE_DEPLOY_TOKEN`？**：技术上，如果之前按 **Edit Cloudflare Workers** 模板创建的令牌额外勾选了 **Account → Workers AI → Read / Edit** 权限，同一个令牌值可以同时通过 Wrangler 部署和 Workers AI `/ai/run` 调用；但默认模板**不包含** Workers AI 权限。按最小权限与安全隔离原则，强烈建议单独创建一张仅含 `Workers AI` 权限的专用 `WORKERS_AI_TOKEN`（只关联当前 `CLOUDFLARE_ACCOUNT_ID`，不附带 Workers 脚本部署或账户修改权限），便于按任务独立吊销和轮换。
   - **创建步骤**：登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → 右上角头像 → **My Profile → API Tokens → Create Token → Create Custom Token**：
     - Permissions：`Account` / `Workers AI` / `Read` 和 `Account` / `Workers AI` / `Edit`；
     - Account Resources：`Include` → 当前账户；
     - 生成后立即复制保存。

2. **创建并安装仓库专用 GitHub App（用于触发 PR 验证）**
   - 为什么要单独用 GitHub App：`Issue to reference` 需要在生成草稿 PR 后自动触发 `Validate and publish / verify` 检查，GitHub 默认 `GITHUB_TOKEN` 创建的 PR 不会触发后续 Actions 流水线。
   - **创建步骤**：GitHub 右上角头像 → **Settings → Developer settings → GitHub Apps → New GitHub App**：
     - **GitHub App name**：例如 `cf-workers-references-bot`（全局唯一即可），**Homepage URL** 填仓库地址；
     - **Webhook**：取消勾选 **Active**（无需接收 Webhook）；
     - **Repository permissions**：
       - `Contents`：**Read and write**（提交生成分支）
       - `Pull requests`：**Read and write**（创建/维护草稿 PR）
       - `Issues`：**Read-only**（读取 Issue 正文与评论）
     - **Where can this GitHub App be installed?**：选择 `Only on this account`。
   - **获取 App ID 与私钥并安装**：创建完成后记录页面顶部的 **App ID**，滚动到底部点击 **Generate a private key** 下载 `.pem` 私钥文件（**切勿提交到仓库**）；随后在左侧 **Install App** 将该 App 安装到当前仓库（`Only select repositories → cf-workers-references`）。

3. **写入 GitHub 仓库 Variables / Secrets 并确认标签**
   - 打开仓库 **Settings → Secrets and variables → Actions** 分别写入 `REFERENCE_APP_ID`（Variables）、`WORKERS_AI_TOKEN` 与 `REFERENCE_APP_PRIVATE_KEY`（Secrets），以及之前部署阶段已配好的 `CLOUDFLARE_ACCOUNT_ID`；或用 `gh` CLI 一次性配置（确保标签 `ref:generate` 存在）：
     ```sh
     gh variable set REFERENCE_APP_ID --body "<你的GitHub_App_ID>"
     gh secret set WORKERS_AI_TOKEN
     gh secret set REFERENCE_APP_PRIVATE_KEY < path/to/your-app.private-key.pem
     # 若仓库尚未建标签，补建一次即可：
     gh label create "ref:generate" --color "276749" --description "维护者触发速查文档生成" || true
     ```
   - 推荐同步在仓库 **Settings → Rules / Branches** 将默认分支设为合并前必须经过人工审核与 `Validate and publish / verify` 检查。

### 日常使用与审核发布流程

1. **提交或补充 Issue 材料**
   - 通过仓库 Issue 表单（[.github/ISSUE_TEMPLATE/topic.yml](.github/ISSUE_TEMPLATE/topic.yml) 投稿或 [correction.yml](.github/ISSUE_TEMPLATE/correction.yml) 纠错）填写目标文档 ID（更新已有主题时必填，新主题可留空，留空默认生成 `issue-<编号>.md`）、适用版本、命令示例与官方 `https://` 来源。
   - **材料要求**：尽量提供可直接验证的命令、预期输出和来源链接；证据不足（少于一定有效正文且无代码块和外部来源）时，工作流不会硬编内容，而是先生成待补清单。

2. **维护者触发生成（3 种方式任选其一，触发者须具备写权限）**
   - **方式 A（加标签）**：给 Issue 添加 `ref:generate` 标签（首次自动触发；若后续补充了评论，可先移除再重新添加，或改用方式 B）；
   - **方式 B（精准评论指令）**：在 Issue 评论区发送**独立一行、前后不带任何额外文字**的 `/ref generate` 或 `/ref update`（`.github/workflows/reference.yml` 精确校验整条评论内容）；
   - **方式 C（手动运行工作流）**：打开仓库 **Actions → Issue to reference → Run workflow**，填入 Issue 编号并选择模式：
     - `organize`（默认）：仅整理 Issue 正文、分页评论及其中已有信息；
     - `research`：在 `organize` 基础上，额外抓取 Issue 中属于受信任官方文档域名白名单（见 [scripts/automation/source.mjs](scripts/automation/source.mjs)）的页面纯文本补充上下文。

3. **工作流内部执行与冲突保护**
   - `prepare` 阶段：核对触发者仓库写权限 → 抓取 Issue 与全部分页评论（过滤 Bot 与 `/ref` 命令，检测并发修改）→ 调用 Workers AI 生成结构化 JSON 并用 `src/lib/reference.mjs` 校验（最多重试 3 次）。
   - `publish` 阶段：通过 GitHub App 短期令牌以单次 Git 提交写入 `content/references/<id>.md`（`status: draft`）、`.reference/state/issue-<N>.json`、`.reference/baselines/issue-<N>.md` 与 `.reference/reviews/issue-<N>.json` 审核报告，并创建或复用同一轮草稿 PR `reference/issue-<N>-<round>`。
   - `reconcile` 保护机制：同一轮重新触发更新时，仅替换仍与机器基线一致的卡片；人工已修改或删除的卡片会被原样保留，冲突候选写入 `.reference/reviews/issue-<N>.json`。日常有非指令新评论时，`source-status` 任务会自动在运行摘要中提示来源相对基线是否发生变化。

4. **人工审核、同步与合并上线**
   - 审核者打开生成的草稿 PR，阅读 `.reference/reviews/issue-<N>.json` 中的 `gaps`（缺失项）和 `conflicts`（冲突建议），逐项核对命令、版本、`https://` 来源与分类（`cli`、`commands`、`workflow`、`data`、`web`、`platform`、`ai`、`backend`、`hardware`）。
   - 如为新主题且需公开发布，补充 [src/lib/topic-art.mjs](src/lib/topic-art.mjs)、`README.md` 收录清单及 [tests/browser.mjs](tests/browser.mjs) 视口校验路径；核验无误后将文档 Frontmatter 改为 `status: reviewed`（如已实测可填写 `last_verified_at`）。
   - 将 PR 标为 Ready for review 并合并到 `master`：自动触发 `Validate and publish`，验证通过后同步部署上线。

5. **常见触发异常排查**
   - **评论了 `/ref generate` 但 Actions 未运行**：检查评论中是否夹带多余空格、说明文字或换行；也可改用 **Run workflow** 手动触发；
   - **`prepare` 报 `触发者需要仓库写权限`**：当前触发人没有 `admin` / `maintain` / `write` 权限；
   - **`prepare` 报 `需要 CLOUDFLARE_ACCOUNT_ID 和 WORKERS_AI_TOKEN`**：检查 `WORKERS_AI_TOKEN` 是否误放成 Variables 或缺少 Workers AI Edit 权限；
   - **`app` / `publish` 阶段失败**：检查 `REFERENCE_APP_ID`（Variables）、`REFERENCE_APP_PRIVATE_KEY`（Secrets）是否已配齐且 App 已安装到当前仓库；
   - **提示 `审核 PR 已关闭`**：先在 GitHub 重新打开对应历史 PR，或在确认弃用该轮分支后按提示处理。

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

## 开源信息与致谢

- **开源仓库**：[Shonee/cf-workers-references](https://github.com/Shonee/cf-workers-references)
- **线上站点**：[cf-workers-references.1048394082.workers.dev](https://cf-workers-references.1048394082.workers.dev)
- **投稿与纠错入口**：[提交速查投稿或内容纠错 Issue](https://github.com/Shonee/cf-workers-references/issues/new/choose)
- **开源协议**：本项目代码与原创整理文档默认以 [MIT License](LICENSE) 开源（允许自由使用、修改与分发，需保留版权与许可声明）；通过 `npm run import:reference` 引入第三方速查资料时，须遵守上游仓库协议并保留来源与版权全文。

### 依赖的开源技术栈与图标许可

| 组件 | 用途 | 许可 / 说明 |
| --- | --- | --- |
| [Astro](https://astro.build/) | 静态站点构建 | MIT License |
| [Pagefind](https://pagefind.app/) | 静态中文分词全文索引 | MIT License |
| [Shiki](https://shiki.style/) | 构建期代码语法高亮（无客户端 JS 运行时） | MIT License |
| [beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid) | 构建期将 `mermaid` 围栏渲染为自包含 SVG | 随上游开源协议 |
| [Devicon](https://devicon.dev/) / [@iconify-json/devicon-plain](https://iconify.design/) | 首页与专题卡片图标 | MIT License（完整许可声明见 [public/licenses/devicon.txt](public/licenses/devicon.txt)） |
| [unified](https://unifiedjs.com/) / remark / rehype / [Zod](https://zod.dev/) | Markdown 解析与 Frontmatter/卡片协议校验 | MIT License |
| [Playwright](https://playwright.dev/) / [Wrangler](https://developers.cloudflare.com/workers/wrangler/) | 四视口 E2E 验收与 Cloudflare Workers Static Assets 发布 | Apache-2.0 / MIT 或 Apache-2.0 |

## 参考依据

- 借鉴按标题分组的卡片组织方式，并在文档上单独记录核验日期。[Fechin/reference](https://github.com/Fechin/reference) · [Issue 列表](https://github.com/Fechin/reference/issues) · [更新时间需求 #770](https://github.com/Fechin/reference/issues/770)
- 首页与阅读页优先呈现能直接完成任务的示例。Pandas 主题来自社区投稿需求。[中文速查库](https://github.com/jaywcjlove/reference) · [开放 Issues](https://github.com/jaywcjlove/reference/issues?q=is%3Aissue+state%3Aopen) · [排版反馈 #1017](https://github.com/jaywcjlove/reference/issues/1017) · [Pandas 请求 #1046](https://github.com/jaywcjlove/reference/issues/1046)
- 镜像使用独立配置和构建来源记录；工作流从当前仓库读取默认分支。[镜像部署讨论 #102](https://github.com/jaywcjlove/reference/issues/102#issue-1451649637) · [Shonee/reference](https://github.com/Shonee/reference)

首期实现使用 GitHub Actions 编排。多仓库任务后台、Cloudflare Workflows、附件归档、语义问答及完整多语言版本导航属于后续扩展。
