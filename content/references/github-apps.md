---
schema_version: 1
id: "github-apps"
title: "GitHub Apps"
category: "platform"
version: "REST API / Apps v1"
lang: "zh-CN"
aliases: ["GitHub Apps", "github-apps", "GitHub App", "Installation Token", "create-github-app-token", "Webhook"]
tags: ["github", "github-apps", "auth", "jwt", "webhook", "actions", "automation"]
summary: "GitHub Apps 开发与鉴权速查：与 GITHUB_TOKEN / PAT 的差异选型、JWT 换取 Installation Access Token 流程、GitHub Actions 集成、Webhook HMAC-SHA256 验签与排错。"
status: "reviewed"
visibility: "public"
updated_at: "2026-12-17"
last_verified_at: null
sources:
  - { id: "gh-apps-docs", url: "https://docs.github.com/en/apps", label: "GitHub Apps 官方文档" }
  - { id: "gh-apps-auth", url: "https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/about-authentication-with-a-github-app", label: "GitHub App 身份认证指南" }
  - { id: "app-token-action", url: "https://github.com/actions/create-github-app-token", label: "actions/create-github-app-token" }
---

# GitHub Apps

## 定位选型与认证模型

### GitHub App vs `GITHUB_TOKEN` vs PAT 核心差异
<!--ref:card {"id":"auth-comparison","kind":"comparison","priority":100,"width":"wide","source_ids":["gh-apps-docs","gh-apps-auth"]} -->

```mermaid
flowchart LR
  PEM["App ID + 私钥签名"] --> JWT["10 分钟有效期 JWT"]
  JWT -->|"POST access_tokens"| IAT["1 小时 Installation Token"]
  IAT --> API["调用 REST / GraphQL / Git"]
```

当团队自动化不再适合绑定某位员工的个人 PAT（员工离职即全部失效），或默认 `GITHUB_TOKEN` 权限/联动能力受限时，**GitHub App 是官方首选的企业级自动化身份模型**：

| 对比维度 | GitHub App (`Installation Token`) | `GITHUB_TOKEN` (Actions 内置) | Personal Access Token (PAT) |
| :--- | :--- | :--- | :--- |
| **身份归属** | 独立机器人身份（如 `my-bot[bot]`） | 当前单个 Workflow 运行实例 | 特定个人 GitHub 账号 |
| **能否跨仓库 / 组织操作** | **支持**（可授权给指定一批或全部仓库） | 默认仅限**当前触发仓库** | 绑定该用户拥有权限的仓库 |
| **新建 PR / 推送能否继续触发 CI** | **可以触发**后续 `pull_request` / `push` CI | **故意禁止**（防无限递归触发） | 可以触发，但绑定个人账号风险高 |
| **API 速率限制与有效期** | 随安装数量与企业规模弹性提升；Token **1 小时**自动失效 | 1000 次/小时/仓库，随 Job 结束作废 | 5000 次/小时；需人工轮换 |

- **典型必须上 GitHub App 的场景**：自动开 PR（如 Renovate、文档自动采集流水线）后需要立即触发 `Validate` 检查通过；跨多个仓库汇总发版日志；以及接入组织级 Fine-grained Webhook 自动化服务。

### 两阶段鉴权流程与密钥资产清单
<!--ref:card {"id":"two-step-auth","kind":"note","priority":95,"width":"wide","source_ids":["gh-apps-auth"]} -->

1. **生成并下载私钥**：在 GitHub App 设置页生成 RSA `.pem` 私钥（妥善存入 Secret 管理器，切勿入库）。
2. **获取 App ID 与 Installation ID**：
   - `App ID`：位于 App 设置页面顶部（纯数字）；
   - `Installation ID`：将该 App **Install** 到目标账号或组织仓库后，浏览器地址栏 `.../settings/installations/<INSTALLATION_ID>` 中的数字即为安装 ID。
3. **两步换取 API 凭据**：先用 `App ID` + `.pem` 私钥在本地签出 `RS256` 算法 **JWT**（`exp` 最长 **10 分钟**），携带 `Authorization: Bearer <JWT>` 调用 `POST /app/installations/{installation_id}/access_tokens` 换取 1 小时有效的 `ghs_...` Token（只用于直接调用 REST/GraphQL/Git HTTPS）。

## 创建授权与 Actions 集成

### 创建配置与最小权限声明原则
<!--ref:card {"id":"create-and-permissions","kind":"steps","priority":90,"width":"wide","source_ids":["gh-apps-docs"]} -->

1. 入口路径：**个人 Settings / 组织 Settings → Developer settings → GitHub Apps → New GitHub App**。
2. **填写基本信息**：设定名称、Homepage URL；若纯用于 GitHub Actions 自动取令牌，可**取消勾选 Webhook Active**（免去提供公网接收 URL）。
3. **配置 Repository permissions（遵循最小权限）**：
   - 自动改代码、开 PR 常见组合：`Contents: Read & write`、`Pull requests: Read & write`、`Issues: Read & write`；
   - 若需要修改 `.github/workflows/*.yml`，还需额外授予 `Workflows: Read & write`（若涉及提交更新）；
   - 尽量不勾选不使用的 Metadata 以外写权限，减少私钥泄露爆炸半径。
4. **Install App 授权仓库**：创建后在左侧栏点 **Install App**，选择仅授权给特定仓库（Only select repositories）以隔离权限。

### 在 GitHub Actions 中使用 `actions/create-github-app-token`
<!--ref:card {"id":"actions-app-token","kind":"example","priority":88,"width":"wide","source_ids":["app-token-action","gh-apps-auth"]} -->

无需自己手写 JWT 脚本，在 Actions 中将 `App ID` 存为仓库 Variable（非敏感）、将 `.pem` 私钥存为 Secret 后直接生成短效 Token：

```yaml
# .github/workflows/auto-pr.yml
steps:
  - name: Generate GitHub App token
    id: app-token
    uses: actions/create-github-app-token@v1
    with:
      app-id: ${{ vars.REFERENCE_APP_ID }}
      private-key: ${{ secrets.REFERENCE_APP_PRIVATE_KEY }}
      # 可选：指定 owner 与 repositories 进行跨仓访问并进一步收窄当次权限
      # repositories: "repo-a,repo-b"

  - name: Checkout with App token
    uses: actions/checkout@v4
    with:
      token: ${{ steps.app-token.outputs.token }}

  - name: Create Pull Request (will trigger PR CI)
    env:
      GH_TOKEN: ${{ steps.app-token.outputs.token }}
    run: |
      gh pr create --draft --title "chore: sync docs" --body "Automated update"
```

- 传给 `actions/checkout` 的 `token` 会自动写入 `.git/config`，随后直接执行的 `git push` 或 `gh pr create` 都会自动以 `<app-name>[bot]` 身份提交并顺利触发下游 `pull_request` 工作流。

## Webhook 接收与签名校验

### 校验 `X-Hub-Signature-256` 防伪造请求
<!--ref:card {"id":"webhook-signature","kind":"example","priority":84,"width":"wide","source_ids":["gh-apps-docs"]} -->

如果 GitHub App 开启了 Webhook 接收外部事件（如 `issues`、`pull_request`、`check_run`），服务端必须使用配置的 Webhook Secret 对**原始请求体字节流（Raw Body）**做 HMAC-SHA256 常量时间比对，严禁跳过校验或直接信任 JSON Body：

```javascript
// Node.js / Workers 环境标准 Webhook 验签核心逻辑
import crypto from 'node:crypto';

export function verifyWebhookSignature(rawBodyBuffer, signatureHeader, secret) {
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expected =
    'sha256=' + crypto.createHmac('sha256', secret).update(rawBodyBuffer).digest('hex');

  const sigBuf = Buffer.from(signatureHeader, 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}
```

- **验签注意事项**：必须在 Express/Fastify/Hono 反序列化 JSON **之前**读取原始 Buffer/Bytes；否则空格缩进变化会导致签名不匹配。
- 本地联调 Webhook 时，可用 `smee.io` 或 `gh webhook forward --repo=owner/repo --events=issues --url=http://127.0.0.1:3000/webhook` 将公网事件转发到本地端口。

## 排错与官方文档

### 常见问题排查速查
<!--ref:card {"id":"troubleshooting","kind":"troubleshooting","priority":75,"width":"wide","source_ids":["gh-apps-docs","gh-apps-auth","app-token-action"]} -->

| 现象 / 报错 | 常见原因 | 解决方案 |
| :--- | :--- | :--- |
| `Resource not accessible by integration`（HTTP 403） | App 安装时虽然选了仓库，但 **Permissions** 缺少对应资源的写权限；或新增权限后未在安装仓库点 **Review request** 批准生效 | 到 App Developer settings 补充权限，并务必去组织/个人 **Installations** 页面确认新权限授权 |
| `Bad credentials` 或 JWT 时间校验失败 | 宿主机系统时钟偏差较大，或 JWT `iat`/`exp` 超过 10 分钟限制 | `iat` 设为当前时间前 60 秒以兼容时钟漂移，`exp` 设为 `iat + 600`（不超过 10 分钟） |
| `actions/create-github-app-token` 报私钥解析错误 | 复制 `.pem` 内容进入 GitHub Secret 时丢失头尾 `BEGIN RSA PRIVATE KEY` 或换行符被压缩 | 整文件原文写入：`gh secret set REFERENCE_APP_PRIVATE_KEY < key.pem` |
| 用 App 推送含 `.github/workflows/*.yml` 的提交被拒 | 缺少敏感权限 `Workflows: Read & write` | 为 App 添加 `Workflows: Read & write` 并在安装处批准权限升级 |

### 官方文档与延伸阅读
<!--ref:card {"id":"official-links","kind":"note","priority":70,"width":"wide","source_ids":["gh-apps-docs","gh-apps-auth","app-token-action"]} -->

- [GitHub Apps 官方文档](https://docs.github.com/en/apps)：创建流程、权限模型、Webhook 事件与 Marketplace 发布。
- [GitHub App 身份认证指南](https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/about-authentication-with-a-github-app)：JWT 签名、Installation Token 与 User-to-Server OAuth 流程对比。
- [actions/create-github-app-token](https://github.com/actions/create-github-app-token)：官方 Actions 令牌生成动作参数与跨仓配置说明。
- **站内关联速查**：CI 流水线配置见 `/r/github-actions/`；仓库协作治理见 `/r/github/`；CLI 管理见 `/r/gh-cli/`。
