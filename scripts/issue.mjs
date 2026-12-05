import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { prepare, publish, workersAI, defaultModel, format } from './automation/pipeline.mjs';
import { snapshot } from './automation/source.mjs';

const env = process.env,
  phase = process.argv[2],
  number = Number(env.ISSUE_NUMBER);
if (!['prepare', 'publish'].includes(phase) || !Number.isSafeInteger(number) || number < 1)
  throw Error('用法：ISSUE_NUMBER=N npm run generate -- prepare|publish');
const repo = env.GITHUB_REPOSITORY,
  token = env.GH_TOKEN,
  base = env.BASE_BRANCH;
if (!repo || !token || !base) throw Error('需要 GITHUB_REPOSITORY、GH_TOKEN、BASE_BRANCH');
const mode = env.REFERENCE_MODE || 'organize';
if (!['organize', 'research'].includes(mode)) throw Error('未知生成模式');
const model = env.WORKERS_AI_MODEL || defaultModel;
const file = join(env.RUNNER_TEMP || tmpdir(), 'reference-plan-' + number + '.json');
async function api(path, { method = 'GET', data, optional = false } = {}) {
  const res = await fetch('https://api.github.com/repos/' + repo + path, {
    method,
    signal: AbortSignal.timeout(30000),
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (optional && res.status === 404) return null;
  if (!res.ok) throw Error('GitHub ' + method + ' ' + path.split('?')[0] + ' HTTP ' + res.status);
  return res.json();
}
const io = {
  api,
  async head(name) {
    return (await api('/git/ref/heads/' + name, { optional: true }))?.object.sha || null;
  },
  async file(path, sha) {
    const data = await api('/contents/' + path + '?ref=' + sha, { optional: true });
    if (data && data.encoding !== 'base64') throw Error('不支持的文件类型或大小 ' + path);
    return data ? Buffer.from(data.content, 'base64').toString() : null;
  },
  model: (context, feedback) =>
    workersAI(context, { account: env.CLOUDFLARE_ACCOUNT_ID, token: env.WORKERS_AI_TOKEN, model, feedback }),
  async commit(plan) {
    const parent = plan.head || plan.baseHead;
    const commit = await api('/git/commits/' + parent);
    const tree = await api('/git/trees', {
      method: 'POST',
      data: {
        base_tree: commit.tree.sha,
        tree: Object.entries(plan.files).map(([path, content]) => ({
          path,
          content,
          mode: '100644',
          type: 'blob',
        })),
      },
    });
    const next = await api('/git/commits', {
      method: 'POST',
      data: {
        message: 'docs: draft reference for issue #' + number,
        tree: tree.sha,
        parents: [parent],
      },
    });
    if (plan.head)
      await api('/git/refs/heads/' + plan.branch, {
        method: 'PATCH',
        data: { sha: next.sha, force: false },
      });
    else
      await api('/git/refs', {
        method: 'POST',
        data: { ref: 'refs/heads/' + plan.branch, sha: next.sha },
      });
  },
  async ensurePR(plan) {
    const params = new URLSearchParams({
      state: 'all',
      base,
      head: repo.split('/')[0] + ':' + plan.branch,
    });
    const open = await api('/pulls?' + params);
    if (open.length) {
      if (open[0].state !== 'open')
        throw Error('审核 PR 已关闭，请先在 GitHub 中核对该 PR：' + open[0].html_url);
      console.log(open[0].html_url);
      return;
    }
    const pr = await api('/pulls', {
      method: 'POST',
      data: {
        base,
        head: plan.branch,
        draft: true,
        title: '整理速查文档 · Issue #' + number,
        body:
          '来源 #' +
          number +
          '。请核对 .reference/reviews/issue-' +
          number +
          '.json 的缺失项和人工修改建议，检查示例与适用版本。内容审核后将 Markdown 的 status 设为 reviewed，再合并发布。',
      },
    });
    console.log(pr.html_url);
  },
};
if (phase === 'prepare') {
  const actor = encodeURIComponent(env.GITHUB_ACTOR || '');
  const access = await api('/collaborators/' + actor + '/permission');
  if (!['admin', 'maintain', 'write'].includes(access.permission))
    throw Error('触发者需要仓库写权限');
  const snap = await snapshot(api, number);
  await writeFile(file + '.snapshot', format({ fetched_at: new Date().toISOString(), ...snap }), {
    mode: 0o600,
  });
  const plan = await prepare(io, { number, base, model, mode, snapshot: snap });
  await writeFile(file, format(plan), { mode: 0o600 });
  if (env.GITHUB_OUTPUT)
    await writeFile(env.GITHUB_OUTPUT, 'write=' + plan.pr + '\n', { flag: 'a' });
  console.log('已检查 Issue #' + number + '；需要审核分支：' + plan.pr);
} else {
  const plan = JSON.parse(await readFile(file, 'utf8'));
  if (plan.number !== number || plan.base !== base) throw Error('任务不匹配');
  console.log(await publish(io, plan));
}
