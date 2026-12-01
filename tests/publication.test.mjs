import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mkdtempSync,
  cpSync,
  symlinkSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  existsSync,
  rmSync,
  mkdirSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { serialize } from '../scripts/automation/draft.mjs';

test('reviewed AI Markdown publishes under a subpath while drafts, private content and baselines stay outside every public output', () => {
  const dir = mkdtempSync(join(tmpdir(), 'reference-public-'));
  try {
    for (const p of ['astro.config.mjs', 'package.json', 'src', 'public', 'scripts', 'content'])
      cpSync(p, join(dir, p), { recursive: true });
    symlinkSync(resolve('node_modules'), join(dir, 'node_modules'), 'dir');
    const sources = [
      { id: 'manual', url: 'https://git-scm.com/docs/git-status', label: 'Git 手册' },
    ];
    const draft = {
      title: '分支状态',
      summary: '读取工作区摘要',
      category: 'workflow',
      version: 'Git 2.x',
      tags: ['git'],
      groups: [
        {
          title: '读取',
          cards: [
            {
              id: 'inspect',
              title: '查看工作区',
              kind: 'command',
              priority: 90,
              width: 'normal',
              source_ids: ['manual'],
              blocks: [{ type: 'code', language: 'bash', value: 'git status --short' }],
            },
          ],
        },
      ],
    };
    for (const [id, visibility, status, title] of [
      ['accepted', 'public', 'reviewed', 'acceptedpublication'],
      ['private-sample', 'private', 'reviewed', 'privatepublicationcanary'],
      ['draft-sample', 'public', 'draft', 'draftpublicationcanary'],
    ]) {
      const doc = serialize({ ...draft, title }, id, sources, '2026-12-01');
      writeFileSync(
        join(dir, 'content/references', id + '.md'),
        doc.raw
          .replace('visibility: public', 'visibility: ' + visibility)
          .replace('status: draft', 'status: ' + status),
      );
    }
    mkdirSync(join(dir, '.reference/baselines'), { recursive: true });
    writeFileSync(join(dir, '.reference/baselines/issue-42.md'), 'baselinepublicationcanary');
    execFileSync('npm', ['run', 'build'], {
      cwd: dir,
      env: { ...process.env, SITE_BASE: '/handbook', ASTRO_TELEMETRY_DISABLED: '1' },
      stdio: 'pipe',
    });
    const dist = join(dir, 'dist');
    for (const file of [
      'r/accepted/index.html',
      'markdown/accepted.md',
      'cards.json',
      'offline.json',
      '404.html',
      'pagefind/pagefind.js',
    ])
      assert.ok(existsSync(join(dist, file)), file);
    const html = readFileSync(join(dist, 'r/accepted/index.html'), 'utf8');
    assert.ok(html.includes('id="inspect"'));
    assert.ok(html.includes('href="/handbook/markdown/accepted.md"'));
    const index = JSON.parse(readFileSync(join(dist, 'cards.json')));
    assert.ok(index.some((c) => c.url === '/handbook/r/accepted/#inspect'));
    const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter((f) =>
      f.isFile(),
    );
    assert.ok(
      !files.some((f) =>
        /private-sample|draft-sample|\.reference/.test(join(f.parentPath, f.name)),
      ),
    );
    for (const f of files) {
      const text = readFileSync(join(f.parentPath, f.name), 'utf8');
      assert.doesNotMatch(text, /(?:private|draft|baseline)publicationcanary/);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
