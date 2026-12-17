---
schema_version: 1
id: "github"
title: "GitHub"
category: "platform"
version: "GitHub Docs (2026)"
lang: "zh-CN"
aliases: ["GitHub", "github", "GitHub Issues", "Issue Forms", "Pull Request", "Rulesets", "CODEOWNERS", "GitHub Projects"]
tags: ["github", "issues", "pull-request", "codeowners", "rulesets", "collaboration", "platform"]
summary: "GitHub 平台核心协作速查：账号与双因素认证、Issues 与 YAML 表单模板、Pull Request 协作与 CODEOWNERS/Rulesets 治理、Projects 与高级检索语法。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-17"
last_verified_at: null
sources:
  - { id: "gh-issues-docs", url: "https://docs.github.com/en/issues", label: "GitHub Issues 官方文档" }
  - { id: "gh-issue-forms", url: "https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms", label: "GitHub Issue Forms 语法文档" }
  - { id: "gh-repos-docs", url: "https://docs.github.com/en/repositories", label: "GitHub Repositories 官方文档" }
---

# GitHub

## 平台全景与账号安全基线

### GitHub 核心能力矩阵与产品协同关系
<!--ref:card {"id":"platform-overview","kind":"note","priority":100,"width":"wide","source_ids":["gh-repos-docs","gh-issues-docs"]} -->

```mermaid
flowchart LR
  ISS["Issues 需求与缺陷"] --> PR["Pull Request 评审"]
  PR --> ACT["Actions 构建与校验"]
  ACT --> PG["Pages 静态站点部署"]
  APP["GitHub App 自动化"] -.-> PR
```

| 平台模块 | 核心用途 | 独立速查入口 |
| :--- | :--- | :--- |
| **Repositories & Branches** | Git 托管、分支保护、Rulesets 与 `CODEOWNERS` 强制评审 | 本页 + `/r/git/` |
| **Issues & Projects** | 缺陷跟踪、需求拆分、YAML 结构化表单（Issue Forms）与看板规划 | 本页 |
| **Pull Requests** | 代码审查、Suggestion 行内修改、Squash/Rebase 合并与自动关闭 Issue | 本页 |
| **GitHub Actions** | 原生 CI/CD、矩阵测试、Reusable Workflows 与 OIDC 云端部署 | `/r/github-actions/` |
| **GitHub Pages** | 免费静态站托管、自定义域名与自动 HTTPS 证书 | `/r/github-pages/` |
| **GitHub Apps** | 以独立应用身份获取细粒度 Installation Token、接收 Webhook | `/r/github-apps/` |
| **GitHub CLI (`gh`)** | 终端管理 Issue/PR/Release/Workflow Run 与 API 调用 | `/r/gh-cli/` |

### 账号安全基线：2FA、SSH Key 与 PAT 选型
<!--ref:card {"id":"account-security","kind":"comparison","priority":95,"width":"wide","source_ids":["gh-repos-docs"]} -->

- **强制 2FA（双因素认证）**：GitHub 已对活跃代码贡献者强制要求启用 2FA，推荐配置 **Passkeys** 或验证器 App（TOTP），并妥善离线保存 **Recovery Codes（恢复码）**。
- **Git 推拉协议选型**：日常开发优先使用 **SSH 密钥（Ed25519）** 或 `gh auth login` 托管凭据；HTTPS 密码早已废弃，脚本/CI 必须改用 PAT、OIDC 或 GitHub App Token。

| 凭据形态 | 作用域与有效期 | 推荐场景 |
| :--- | :--- | :--- |
| **SSH Key (`id_ed25519`)** | 绑定个人账号（支持区分认证密钥与提交签名密钥） | 本机日常 `git push/pull`、Commit Verified 签名 |
| **Fine-grained PAT** | 可精确限制到单个仓库 + 具体权限，强制过期时间（最长 1 年） | 个人脚本、临时跨仓读写与本地 MCP/CLI 接入 |
| **Classic PAT (`repo`)** | 权限粗放，横跨账号下所有仓库 | 仅用于尚不支持 Fine-grained PAT 的遗留第三方平台 |
| **GitHub App Token** | 不绑定个人账号、权限最小化、1 小时自动失效 | 团队 CI 机器人、自动开 PR、触发后续流水线（见 `/r/github-apps/`） |

## Issues、Issue Forms 与 Projects

### Issues 高效协作：标签、里程碑与搜索语法
<!--ref:card {"id":"issues-and-search","kind":"parameters","priority":90,"width":"wide","source_ids":["gh-issues-docs"]} -->

- **Auto-link 自动引用**：在 Issue/PR 正文写 `#12` 引用同仓编号，写 `owner/repo#12` 跨仓引用，或粘贴完整 Commit/Line URL 自动展开代码预览。
- **PR 自动关联关闭关键字**：在 PR 描述或提交信息中写入 `Closes #42`、`Fixes #42` 或 `Resolves #42`（支持 `owner/repo#42` 跨仓），当该 PR **合入默认分支**时 GitHub 会自动关闭对应 Issue。
- **Tasklist 任务清单**：在 Issue 正文写 `- [ ] 任务项`，GitHub 会在列表页渲染进度条，并支持鼠标悬停一键转为独立追踪的子 Issue。

| Issues / PR 搜索限定符 | 示例写法 | 筛选含义 |
| :--- | :--- | :--- |
| `is:issue` / `is:pr` | `is:issue is:open` | 仅查看打开状态的 Issue |
| `label:` / `-label:` | `label:bug -label:wontfix` | 含 `bug` 且排除 `wontfix` 标签 |
| `assignee:` / `author:` | `assignee:@me no:assignee` | 我负责的或尚未指派负责人的单 |
| `milestone:` / `sort:` | `milestone:v2.0 sort:reactions-+1-desc` | 归属 `v2.0` 里程碑并按点赞数降序 |
| `linked:` / `closed:` | `is:issue is:open -linked:pr` | 筛选尚未绑定任何 PR 的遗留 Issue |

### Issue Forms（YAML 结构化提交模板）与 Projects
<!--ref:card {"id":"issue-forms-yaml","kind":"example","priority":88,"width":"wide","source_ids":["gh-issue-forms","gh-issues-docs"]} -->

将模板放到 `.github/ISSUE_TEMPLATE/bug-report.yml` 可在提交 Issue 时强制校验必填项（替代松散的 Markdown 模板）：

```yaml
# .github/ISSUE_TEMPLATE/bug-report.yml
name: "Bug 反馈"
description: "提交可复现的线上或本地缺陷"
title: "[Bug]: "
labels: ["bug", "triage"]
body:
  - type: markdown
    attributes:
      value: "请先搜索历史 Issue，确认问题尚未被报告。"
  - type: dropdown
    id: component
    attributes:
      label: "影响模块"
      options: ["CLI 工具", "文档构建", "GitHub Actions"]
    validations:
      required: true
  - type: textarea
    id: repro
    attributes:
      label: "复现步骤与预期结果"
      placeholder: "1. 执行...\n2. 实际报错..."
    validations:
      required: true
```

- 同目录可放置 `config.yml` 控制行为（如 `blank_issues_enabled: false` 禁止提交空白无模板 Issue，或添加 `contact_links` 引导提问去 Discussions）。
- **GitHub Projects（v2）**：支持同一份 Issues/PR 数据在 **Board（看板）**、**Table（类电子表格多字段视图）** 与 **Roadmap（时间线甘特图）** 间切换，并可配置状态变更自动归档工作流。

## Pull Request 治理与代码规范

### 分支保护（Rulesets）与 `CODEOWNERS` 路由评审
<!--ref:card {"id":"pr-rulesets-codeowners","kind":"example","priority":84,"width":"wide","source_ids":["gh-repos-docs"]} -->

推荐使用现代 **Repository Rulesets**（支持规则叠加、批量匹配分支模式、Bypass 豁免列表）替代老旧单一分支保护，并配合 `.github/CODEOWNERS` 自动分配审核人：

```text
# .github/CODEOWNERS（越靠后的规则优先级越高）
*                         @org/core-maintainers
/docs/                    @docs-team
/content/references/      @editorial-owners
/.github/workflows/       @security-lead
```

| 关键治理开关 | 推荐配置 | 防护目标 |
| :--- | :--- | :--- |
| **Require a pull request before merging** | 至少 1 人 Approve；开启 `Dismiss stale approvals` | 防止未经 Review 直接 push `master`/`main` |
| **Require review from Code Owners** | 与 `.github/CODEOWNERS` 联动 | 关键目录（如工作流、核心鉴权）必须指定专家批准 |
| **Require status checks to pass** | 勾选 `verify` 等必需 CI Job，开启 `Require branches to be up to date` | 防止带红灯或与主干冲突的代码合入 |
| **Block force pushes / deletions** | 对 `main`/`master` 永久禁止强推与删分支 | 守住公开分支提交历史完整性 |

### Merge 策略对比与 PR 日常提效技巧
<!--ref:card {"id":"merge-strategies","kind":"comparison","priority":80,"width":"wide","source_ids":["gh-repos-docs"]} -->

| 合并方式 | 历史记录形态 | 适用团队习惯 |
| :--- | :--- | :--- |
| **Create a merge commit** | 保留完整分支分叉与中间提交 + 新增 Merge 节点 | 需要完整保留特性分支开发上下文的仓库 |
| **Squash and merge** | 将 PR 内所有碎片提交压扁为 **1 个整洁 Commit** 合入主干 | 推荐大多数开源/业务仓库使用，主干每条记录对应一个完整 PR |
| **Rebase and merge** | 将 PR 内每个 Commit 线性重放至主干顶部，无额外 Merge 节点 | 要求 PR 自身提交粒度已整理干净的严格线性历史仓库 |

- **常用快捷技巧**：① 仓库页面按 `.` 键直接打开网页版 `github.dev` VS Code 编辑器；② Review 代码时用 **Insert a suggestion** 生成一行即可点击 `Commit suggestion` 采纳的修改建议；③ 未完成的 PR 设为 **Draft PR**，可先跑部分测试同时阻止误合并。

## 排错与官方文档

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["gh-issues-docs","gh-repos-docs"]} -->

| 现象 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| PR 写 `Fixes #10` 合入后 Issue 却没关闭 | 关键字与编号间多了冒号以外的错别字，或未合入仓库**默认分支** | 确认写法为 `Closes #10`（跨仓写 `owner/repo#10`），或将 PR 目标指向默认分支 |
| 配置了 `CODEOWNERS` 但未自动指派审核人 | 文件路径未放在根目录 / `.github/` / `docs/`，或团队成员无仓库写权限 | 移至 `.github/CODEOWNERS` 并核对被 `@` 成员至少拥有 Write 权限 |
| 新建 `.yml` Issue 模板在页面不生效 | YAML 缩进/字段合法性校验失败，或模板与仓库内无效配置冲突 | 用 GitHub 网页编辑器查看文件顶部的 Schema 错误提示并修正必填 `name`/`description` |
| `git push` 突然报错 `Password authentication was removed` | 仍在使用账号密码进行 HTTPS 推送 | 改用 SSH 密钥（见 `/r/git/`）或使用 `gh auth login` / Fine-grained PAT |

### 官方文档与站内关联速查
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["gh-issues-docs","gh-issue-forms","gh-repos-docs"]} -->

- [GitHub Issues 官方文档](https://docs.github.com/en/issues)：Issues 工作流、Tasklist、Projects 看板与筛选语法完整说明。
- [GitHub Issue Forms 语法文档](https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms)：输入控件、必填校验、`config.yml` 配置参考。
- [GitHub Repositories 官方文档](https://docs.github.com/en/repositories)：Rulesets、Branch Protection 与 `CODEOWNERS` 语法详解。
- **站内关联文档**：`/r/github-actions/`（CI/CD 自动化）、`/r/github-pages/`（静态站点托管）、`/r/github-apps/`（应用鉴权与机器人）、`/r/gh-cli/`（`gh` 命令行）、`/r/git/`（本地 Git 与密钥初始化）。
