import { execFileSync } from 'node:child_process';
import { loadEnv } from 'vite';
const env = { ...loadEnv(import.meta.env.MODE, process.cwd(), 'SITE_'), ...process.env };
export const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
export const href = (path) => base + '/' + path.replace(/^\//, '');
export const siteName = env.SITE_NAME || '开发者速查手册';
export const repo = (
  env.SITE_REPOSITORY || 'https://github.com/Shonee/cf-workers-references'
).replace(/\/$/, '');
export const branch = env.SITE_BRANCH || 'master';
function revision() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return 'local';
  }
}
function dirty() {
  if (process.env.GITHUB_SHA) return false;
  try {
    return Boolean(
      execFileSync('git', ['status', '--porcelain'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim(),
    );
  } catch {
    return true;
  }
}
export const build = { revision: revision(), dirty: dirty(), built_at: new Date().toISOString() };
export const names = {
  command: '命令',
  parameters: '参数',
  example: '示例',
  steps: '步骤',
  troubleshooting: '排错',
  comparison: '对照',
  note: '注意',
};
export const categories = {
  cli: '产品与平台 CLI',
  commands: '常用终端命令',
  languages: '编程语言与运行时',
  workflow: '开发工作流',
  database: '数据库与存储',
  data: '数据处理',
  web: 'Web 开发',
  platform: '平台与部署',
  ai: 'AI 编程与 Agent',
  backend: '后端与架构',
  hardware: '硬件与外设',
};
export const friendLinks = [
  { label: 'Quick Reference (jaywcjlove)', url: 'https://jaywcjlove.github.io/reference/' },
  { label: 'Quick Reference (Shonee)', url: 'https://shonee.github.io/reference/' },
  { label: 'CheatSheets.zip', url: 'https://cheatsheets.zip/' },
  { label: 'Devhints', url: 'https://devhints.io/' },
  { label: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
];
export const siteInfo = {
  tagline: '面向开发者的中文技术速查与离线手册',
  stack: 'Astro · Pagefind · Cloudflare Workers',
  launchDate: '2026-12-01T03:09:30+08:00',
};
