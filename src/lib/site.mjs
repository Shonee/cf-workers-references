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
  workflow: '开发工作流',
  data: '数据处理',
  web: 'Web 开发',
  platform: '平台与部署',
  hardware: '硬件与外设',
};
export const symbols = {
  'python-json-tool': '{ }',
  git: '±',
  compose: '⬡',
  pandas: '▥',
  sqlite: '▤',
  javascript: 'JS',
  regex: '.*',
  curl: '⇄',
  markdown: 'M↓',
  vscode: '⌘',
  wrangler: '☁',
  jq: '{}',
};
