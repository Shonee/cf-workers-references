// Optional display metadata. The Markdown library remains the source of the catalogue.
export const categoryArt = {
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
  antigravity: { icon: 'google', color: '#26517c', name: 'Antigravity', badge: 'AGY', note: 'CLI、App 2.0 与定制系统' },
  arthas: { glyph: 'A', color: '#254f68', name: 'Arthas', badge: 'JVM', note: '调用耗时、线程与 Dubbo 服务发现' },
  awk: { glyph: '$1', color: '#71512c', name: 'awk', note: '按字段过滤、分组与汇总' },
  codex: { glyph: '>_', color: '#24594c', name: 'Codex CLI', badge: 'OpenAI', note: '交互会话、exec 与 MCP 配置' },
  compose: { icon: 'docker', color: '#175787', name: 'Docker Compose', note: '服务状态、日志与配置' },
  curl: { glyph: '⇄', color: '#245d51', name: 'curl', badge: 'HTTP', note: '响应头、请求错误与超时' },
  dsh: { glyph: 'DS', color: '#37477a', name: 'DeepSeek Harness', badge: 'dsh', note: 'Profile、插件架构与无头模式' },
  git: { icon: 'git', color: '#873d34', name: 'Git', note: '工作区、差异与提交历史' },
  grep: { glyph: '-E', color: '#315e50', name: 'grep', note: '日志匹配、上下文与退出码' },
  'ilovbee-b87': { glyph: '⌨', color: '#5d4a79', name: 'iLovBee B87', badge: '键盘', note: '三模配对、旋钮与亮度键' },
  istoreos: { glyph: 'iS', color: '#1f6374', name: 'iStoreOS', badge: 'OpenWrt', note: 'quickstart、旁路由、opkg 与磁盘扩容' },
  'java-bean': { icon: 'java', color: '#7a4526', name: 'Java Bean 规范', badge: 'DDD', note: 'POJO/DO/DTO/VO 与转换器分层' },
  javascript: { icon: 'javascript', color: '#725b23', name: 'JavaScript', badge: '数组', note: 'map、filter 与 find' },
  jq: { glyph: '{}', color: '#494277', name: 'jq', badge: 'JSON', note: '提取字段与过滤数组' },
  'linux-cli': { icon: 'linux', color: '#2d5866', name: 'Linux / macOS CLI', badge: '效率', note: 'pbcopy、find、进程与磁盘排查' },
  markdown: { glyph: 'M↓', color: '#414e66', name: 'Markdown', badge: 'GitHub', note: '任务列表、表格与代码块' },
  pandas: { icon: 'pandas', color: '#553781', name: 'Pandas', badge: 'Python', note: '选列、筛选与分组聚合' },
  'python-json-tool': { icon: 'python', color: '#345b83', name: 'Python', badge: 'JSON', note: '用 json.tool 格式化与校验' },
  regex: { glyph: '.*', color: '#7a385b', name: '正则表达式', badge: 'JS', note: '文本匹配与捕获组' },
  sqlite: { icon: 'sqlite', color: '#235d74', name: 'SQLite', badge: 'SQL', note: '查询、聚合与执行计划' },
  vscode: { icon: 'vscode', color: '#214b7d', name: 'VS Code', note: 'macOS 与 Windows 快捷键' },
  wrangler: { icon: 'cloudflareworkers', color: '#82482e', name: 'Workers', badge: 'Cloudflare', note: '本地预览与静态资源部署' },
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
