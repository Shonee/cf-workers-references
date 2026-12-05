import test from 'node:test';
import assert from 'node:assert/strict';
import { snapshot, enrich } from '../scripts/automation/source.mjs';
import { prepare, publish, workersAI } from '../scripts/automation/pipeline.mjs';
import { parseReference } from '../src/lib/reference.mjs';
const options = { number: 42, base: 'main', mode: 'organize', model: 'test-model' };
function card(id, command) {
  return {
    id,
    title: '查看 ' + id,
    kind: 'command',
    priority: 90,
    width: 'normal',
    source_ids: ['issue-42'],
    blocks: [{ type: 'code', language: 'sh', value: command }],
  };
}
function fixture() {
  const issue = {
    number: 42,
    title: 'Git 检查',
    body: '用 git status 查看状态，用 git diff 查看修改。\n```sh\ngit status\ngit diff\n```',
    comments: 0,
    html_url: 'https://github.com/unit/site/issues/42',
  };
  const draft = {
    title: 'Git 检查',
    summary: '比较版本',
    version: 'Git 2.x',
    category: 'workflow',
    tags: ['git'],
    gaps: [],
    groups: [{ title: '工作区', cards: [card('status', 'git status'), card('diff', 'git diff')] }],
  };
  const branches = new Map([['main', 'base']]),
    trees = new Map([['base', {}]]),
    prs = new Set(),
    comments = [];
  let count = 0;
  const io = {
    api: async (path) =>
      path.includes('/comments')
        ? comments.slice(
            (Number(new URLSearchParams(path.split('?')[1]).get('page')) - 1) * 100,
            Number(new URLSearchParams(path.split('?')[1]).get('page')) * 100,
          )
        : issue,
    model: async () => structuredClone(draft),
    head: async (b) => branches.get(b) || null,
    file: async (p, s) => trees.get(s)?.[p] ?? null,
    commit: async (p) => {
      const sha = 'sha' + ++count;
      trees.set(sha, { ...trees.get(p.head || p.baseHead), ...p.files });
      branches.set(p.branch, sha);
    },
    ensurePR: async (p) => prs.add(p.branch),
  };
  return { io, issue, draft, comments, branches, trees, prs };
}
test('read all comments, remove bot commands from digest, reject changing totals and PRs', async () => {
  const f = fixture();
  for (let i = 0; i < 203; i++)
    f.comments.push({
      id: i + 1,
      body: '资料 ' + i,
      html_url: f.issue.html_url + '#issuecomment-' + i,
      user: { type: 'User' },
    });
  f.issue.comments = 203;
  const a = await snapshot(f.io.api, 42);
  assert.equal(a.sources.length, 204);
  f.comments.push({ id: 204, body: '/ref update', user: { type: 'User' } });
  f.issue.comments++;
  assert.equal((await snapshot(f.io.api, 42)).digest, a.digest);
  f.issue.comments--;
  await assert.rejects(snapshot(f.io.api, 42), /分页/);
  f.issue.pull_request = {};
  await assert.rejects(snapshot(f.io.api, 42), /PR/);
});
test('research uses approved text sources only and records inaccessible attachments', async () => {
  const snap = {
    sources: [],
    links: [
      'https://docs.docker.com/path',
      'https://example.com/photo.png',
      'https://curl.se/missing',
    ],
  };
  const result = await enrich(snap, 'research', async (url) =>
    url.hostname === 'curl.se'
      ? new Response(null, { status: 404 })
      : new Response('official sample', { headers: { 'content-type': 'text/plain' } }),
  );
  assert.equal(result.sources.length, 1);
  assert.equal(result.missing.length, 2);
});
test('source through PR, replay, selective updates, manual conflict, merge and later revision', async () => {
  const f = fixture();
  const first = await prepare(f.io, options);
  await publish(f.io, first);
  const repeat = await prepare(f.io, options);
  assert.deepEqual(repeat.files, {});
  await publish(f.io, repeat);
  assert.equal(f.prs.size, 1);
  const path = 'content/references/issue-42.md',
    tree = f.trees.get(f.branches.get(first.branch));
  tree[path] = tree[path].replace('git status\n', 'git status --short\n');
  f.issue.body += '\n补充日志';
  f.draft.groups[0].cards = [
    card('status', 'git status --branch'),
    card('diff', 'git diff --staged'),
    card('logs', 'git log -1'),
  ];
  const update = await prepare(f.io, options);
  assert.match(update.files[path], /git status --short/);
  assert.match(update.files[path], /git diff --staged/);
  assert.match(update.files[path], /git log -1/);
  assert.deepEqual(JSON.parse(update.files['.reference/reviews/issue-42.json']).conflicts, [
    'status',
  ]);
  await publish(f.io, update);
  const current = f.trees.get(f.branches.get(first.branch));
  current[path] = current[path].replace('status: draft', 'status: reviewed');
  f.trees.set('merged', current);
  f.branches.set('main', 'merged');
  assert.equal((await prepare(f.io, options)).pr, false);
  f.issue.body += '\n更多';
  f.draft.groups[0].cards[1] = card('diff', 'git diff --stat');
  const after = await prepare(f.io, options);
  assert.notEqual(after.branch, first.branch);
  assert.equal(parseReference(after.files[path]).data.status, 'draft');
});
test('partial GitHub failure can be resumed after commit without overwriting the PR', async () => {
  const f = fixture(),
    p = await prepare(f.io, options);
  const ensure = f.io.ensurePR;
  f.io.ensurePR = () => {
    throw Error('503');
  };
  await assert.rejects(publish(f.io, p), /503/);
  f.io.ensurePR = ensure;
  const retry = await prepare(f.io, options);
  assert.deepEqual(retry.files, {});
  await publish(f.io, retry);
  assert.equal(f.prs.size, 1);
});
test('stale issue, changed branch and changed base stop writes', async () => {
  for (const mutate of [
    (f) => (f.issue.body += '!'),
    (f, p) => f.branches.set(p.branch, 'human'),
    (f) => f.branches.set('main', 'new'),
  ]) {
    const f = fixture(),
      p = await prepare(f.io, options);
    mutate(f, p);
    await assert.rejects(publish(f.io, p), /改变/);
    assert.equal(f.prs.size, 0);
  }
});
test('invalid output retries are bounded, unregistered sources fail, sparse requests stay in review', async () => {
  const f = fixture();
  let calls = 0;
  f.io.model = async () => {
    calls++;
    return 'not JSON';
  };
  await assert.rejects(prepare(f.io, options), /三次/);
  assert.equal(calls, 3);
  const seenFeedback = [];
  f.io.model = async (_ctx, feedback) => {
    seenFeedback.push(feedback);
    if (++calls === 4) return '```json\n{\n```';
    return f.draft;
  };
  const recovered = await prepare(f.io, options);
  assert.equal(JSON.parse(recovered.files['.reference/state/issue-42.json']).attempts, 2);
  assert.equal(seenFeedback[0], '');
  assert.ok(seenFeedback[1].length > 0);
  f.draft.groups[0].cards[0].source_ids = ['unregistered'];
  await assert.rejects(prepare(f.io, options));
  f.issue.body = '想要一篇速查';
  f.io.model = async () => ({ ...f.draft, groups: [], gaps: ['缺少示例和版本'] });
  const p = await prepare(f.io, options);
  assert.ok(!p.files['content/references/issue-42.md']);
  assert.match(p.files['.reference/reviews/issue-42.json'], /缺少/);
});
test('Workers AI request uses the schema and surfaces HTTP failures', async () => {
  const cfg = { account: 'account', token: 'dummy', model: '@cf/test', feedback: 'missing summary' };
  const result = await workersAI({}, cfg, async (url, init) => {
    assert.match(url, /ai\/run\/@cf\/test$/);
    const request = JSON.parse(init.body);
    assert.equal(request.stream, false);
    assert.equal(request.response_format, undefined);
    assert.equal(request.temperature, 0.2);
    assert.match(request.messages[0].content, /"groups"/);
    assert.match(request.messages[2].content, /missing summary/);
    return Response.json({ success: true, result: { response: { ok: true } } });
  });
  assert.ok(result.ok);
  const chat = { choices: [{ message: { content: '{"ok":true}' } }] };
  assert.equal(await workersAI({}, cfg, async () => Response.json({success:true, result:chat})), '{"ok":true}');
  await assert.rejects(
    workersAI({}, cfg, async () => new Response(null, { status: 503 })),
    /503/,
  );
});
