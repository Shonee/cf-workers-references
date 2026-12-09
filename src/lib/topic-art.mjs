// Optional display metadata. The Markdown library remains the source of the catalogue.
export const categoryArt = {
  cli: { color: '#1f5b58', glyph: '>_' },
  commands: { color: '#2d5866', glyph: '$_' },
  workflow: { color: '#245d51', glyph: '⌘' },
  data: { color: '#345b83', glyph: '{}' },
  web: { color: '#7a385b', glyph: '</>' },
  platform: { color: '#254f68', glyph: '☁' },
  ai: { color: '#45487e', glyph: '✦' },
  backend: { color: '#6b4228', glyph: '⚙' },
  hardware: { color: '#5d4a79', glyph: '⌨' },
  imported: { color: '#414e66', glyph: '§' },
};

export const topicArt = {
  'agy-cli': { icon: 'google', color: '#1f5a7a', name: 'Antigravity CLI', badge: 'agy', note: '安装、认证、-p 无头与子命令' },
  antigravity: { icon: 'google', color: '#26517c', name: 'Antigravity', badge: 'App / IDE', note: '桌面端、模型选择与定制系统' },
  arthas: { glyph: 'A', color: '#254f68', name: 'Arthas', badge: 'JVM', note: '调用耗时、线程与 Dubbo 服务发现' },
  awk: { glyph: '$1', color: '#71512c', name: 'AWK', note: '按字段过滤、分组与汇总' },
  'claude-code': { glyph: 'CC', color: '#8a4c32', name: 'Claude Code', badge: 'Anthropic', note: '终端编程代理、-p 无头与 MCP' },
  codex: { glyph: '>_', color: '#24594c', name: 'Codex CLI', badge: 'OpenAI', note: '交互会话、exec 与 MCP 配置' },
  compose: { icon: 'docker', color: '#175787', name: 'Docker Compose', note: '服务状态、日志与配置' },
  'copilot-cli': { glyph: 'GH', color: '#394678', name: 'GitHub Copilot CLI', badge: 'AI', note: '独立终端 AI 代理、/login 与委托任务' },
  curl: { glyph: '⇄', color: '#245d51', name: 'Curl', badge: 'HTTP', note: '响应头、请求错误与超时' },
  'docker-cli': { icon: 'docker', color: '#1d6394', name: 'Docker CLI', badge: '容器', note: '镜像构建、容器运行、日志与清理' },
  dsh: { glyph: 'DS', color: '#37477a', name: 'DeepSeek Harness', badge: 'dsh', note: 'Profile、插件架构与无头模式' },
  fde: { glyph: 'FD', color: '#3c527a', name: 'FDE', badge: '前线部署', note: '前线部署工程师职责与交付链路' },
  'gcloud-cli': { icon: 'googlecloud', color: '#2b5f8f', name: 'Google Cloud CLI', badge: 'GCP', note: 'gcloud init、登录认证与 IAP SSH' },
  'gemini-cli': { icon: 'google', color: '#2f5e8e', name: 'Gemini CLI', badge: 'Google', note: '终端交互代理、GEMINI.md 与 MCP' },
  'gh-cli': { glyph: 'gh', color: '#2c3e50', name: 'GitHub CLI', badge: 'GitHub', note: '仓库、PR、Issue、Actions 与 API' },
  git: { icon: 'git', color: '#873d34', name: 'Git', note: '工作区、差异与提交历史' },
  grep: { glyph: '-E', color: '#315e50', name: 'Grep', note: '日志匹配、上下文与退出码' },
  homebrew: { icon: 'homebrew', color: '#8a5a2b', name: 'Homebrew', badge: 'macOS', note: 'Formula、Cask 与 Brewfile' },
  'ilovbee-b87': { glyph: '⌨', color: '#5d4a79', name: 'iLovBee B87', badge: '键盘', note: '三模配对、旋钮与亮度键' },
  istoreos: { glyph: 'iS', color: '#1f6374', name: 'iStoreOS', badge: 'OpenWrt', note: 'quickstart、旁路由与磁盘扩容' },
  'java-bean': { icon: 'java', color: '#7a4526', name: 'Java 命名规范', badge: 'P3C / DDD', note: '标识符、POJO/DO/DTO/VO 分层' },
  'java-logging': { icon: 'java', color: '#6b4228', name: 'Java 日志与 SLF4J', badge: 'Log', note: 'SLF4J、Logback/Log4j2 与静音' },
  javascript: { icon: 'javascript', color: '#725b23', name: 'JavaScript', badge: '数组', note: 'map、filter 与 find' },
  jq: { glyph: '{}', color: '#494277', name: 'JQ', badge: 'JSON', note: '提取字段与过滤数组' },
  'kubectl-cli': { icon: 'kubernetes', color: '#29578c', name: 'kubectl', badge: 'K8s', note: '集群上下文、Pod 排查、日志与发布' },
  'lark-cli': { glyph: '飞书', color: '#1d6b66', name: 'Lark CLI', badge: '飞书', note: '飞书安装、auth login 与文档/日历域' },
  'linux-cli': { icon: 'linux', color: '#2d5866', name: 'Linux 常用命令', badge: 'Shell', note: 'find/xargs、端口进程与磁盘排查' },
  markdown: { glyph: 'M↓', color: '#414e66', name: 'Markdown', badge: 'GitHub', note: '任务列表、表格与代码块' },
  'notion-cli': { icon: 'notion', color: '#3b4252', name: 'Notion CLI', badge: 'API', note: 'Token、页面检索与社区 CLI' },
  'obsidian-cli': { glyph: 'Ob', color: '#53437a', name: 'Obsidian CLI', badge: '知识库', note: 'PATH 注册、TUI、日记追加与搜索' },
  pandas: { icon: 'pandas', color: '#553781', name: 'Pandas', badge: 'Python', note: '选列、筛选与分组聚合' },
  'python-json-tool': { icon: 'python', color: '#345b83', name: 'Python', badge: 'JSON', note: '用 json.tool 格式化与校验' },
  regex: { glyph: '.*', color: '#7a385b', name: '正则表达式', badge: 'JS', note: '文本匹配与捕获组' },
  sqlite: { icon: 'sqlite', color: '#235d74', name: 'SQLite', badge: 'SQL', note: '查询、聚合与执行计划' },
  'tmux-cli': { icon: 'tmux', color: '#275946', name: 'tmux', badge: '终端', note: '会话保持、窗口与分屏快捷键' },
  'vercel-cli': { glyph: '▲', color: '#2d3748', name: 'Vercel CLI', badge: 'Vercel', note: 'link、env pull、preview 与生产发布' },
  vscode: { icon: 'vscode', color: '#214b7d', name: 'VS Code', note: 'macOS 与 Windows 快捷键' },
  wrangler: { icon: 'cloudflareworkers', color: '#82482e', name: 'Wrangler CLI', badge: 'Cloudflare', note: 'Workers 预览、cloudflared 与部署' },
};

export function resolveTopicArt(data) {
  const cat = categoryArt[data.category] || { color: '#315d65', glyph: '#' };
  const custom = topicArt[data.id] || {};
  return {
    color: data.accent || custom.color || cat.color,
    icon: data.icon || custom.icon || '',
    glyph: custom.glyph || cat.glyph || (data.title || '#').slice(0, 2),
    name: custom.name || data.display_title || data.title,
    badge: data.badge || custom.badge || '',
    note: custom.note || data.summary,
  };
}
