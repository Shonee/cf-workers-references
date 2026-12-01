import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseReference, isPublished } from '../src/lib/reference.mjs';
test('CLI checks permissions, snapshots sources, writes atomic Git changes, creates one draft PR and resumes updates', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reference-cli-')),
    db = join(dir, 'mock.json');
  const data = {
    permission: 'read',
    issue: {
      number: 8,
      title: '状态',
      body: '维护者的示例：\n```sh\ngit status\n```',
      html_url: 'https://github.com/example/site/issues/8',
      comments: 0,
    },
    draft: {
      title: '状态检查',
      category: 'workflow',
      summary: '读取 Git 状态',
      version: 'Git 2.x',
      tags: ['git'],
      gaps: [],
      groups: [
        {
          title: '查看',
          cards: [
            {
              title: '查看状态',
              id: 'status',
              kind: 'command',
              width: 'normal',
              priority: 95,
              source_ids: ['issue-8'],
              blocks: [{ type: 'code', language: 'sh', value: 'git status' }],
            },
          ],
        },
      ],
    },
    refs: { main: 'root' },
    commits: { root: { files: {} } },
    prs: [],
  };
  const save = (data) => writeFileSync(db, JSON.stringify(data));
  const read = () => JSON.parse(readFileSync(db));
  const run = (phase) =>
    execFileSync(
      process.execPath,
      ['--import', resolve('tests/fixtures/mock-api.mjs'), 'scripts/issue.mjs', phase],
      {
        env: {
          ...process.env,
          MOCK_STATE: db,
          ISSUE_NUMBER: '8',
          GITHUB_ACTOR: 'editor',
          GITHUB_REPOSITORY: 'example/site',
          GH_TOKEN: 'dummy',
          CLOUDFLARE_ACCOUNT_ID: 'dummy',
          WORKERS_AI_TOKEN: 'dummy-ai',
          BASE_BRANCH: 'main',
          RUNNER_TEMP: dir,
          GITHUB_OUTPUT: join(dir, 'outputs'),
        },
        stdio: 'pipe',
      },
    );
  try {
    save(data);
    assert.throws(() => run('prepare'), /写权限/);
    assert.equal(read().prs.length, 0);
    data.permission = 'write';
    save(data);
    run('prepare');
    run('publish');
    run('prepare');
    run('publish');
    const first = read();
    assert.equal(first.prs.length, 1);
    assert.ok(first.prs[0].draft);
    assert.equal(first.prs[0].base, 'main');
    const ref = first.prs[0].head,
      path = 'content/references/issue-8.md';
    const doc = parseReference(first.commits[first.refs[ref]].files[path]);
    assert.ok(!isPublished(doc));
    assert.ok(isPublished(parseReference(doc.raw.replace('status: draft', 'status: reviewed'))));
    first.issue.body += '\n新增简短模式';
    first.draft.groups[0].cards[0].blocks[0].value = 'git status -s';
    save(first);
    run('prepare');
    run('publish');
    const final = read();
    assert.equal(final.prs.length, 1);
    assert.match(final.commits[final.refs[ref]].files[path], /git status -s/);
    assert.equal(final.refs.main, 'root');
    assert.ok(JSON.parse(readFileSync(join(dir, 'reference-plan-8.json.snapshot'))).fetched_at);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
