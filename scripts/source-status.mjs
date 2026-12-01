import { writeFile } from 'node:fs/promises';
import { snapshot } from './automation/source.mjs';
const env = process.env,
  number = Number(env.ISSUE_NUMBER);
async function api(path, optional = false) {
  const res = await fetch('https://api.github.com/repos/' + env.GITHUB_REPOSITORY + path, {
    headers: { Authorization: 'Bearer ' + env.GH_TOKEN },
  });
  if (optional && res.status === 404) return null;
  if (!res.ok) throw Error('GitHub HTTP ' + res.status);
  return res.json();
}
async function state(ref) {
  const data = await api(
    '/contents/.reference/state/issue-' + number + '.json?ref=' + encodeURIComponent(ref),
    true,
  );
  return data ? JSON.parse(Buffer.from(data.content, 'base64').toString()) : null;
}
const merged = await state(env.BASE_BRANCH);
const pending = await state('reference/issue-' + number + '-' + ((merged?.round || 0) + 1));
const last = pending || merged;
const changed = last && (await snapshot(api, number)).digest !== last.sourceHash;
const message = !last
  ? '尚未生成文档'
  : changed
    ? '来源已更新，可通过 /ref update 整理新材料'
    : '来源与生成基线一致';
await writeFile(env.GITHUB_STEP_SUMMARY, 'Issue #' + number + ' · ' + message + '\n', {
  flag: 'a',
});
