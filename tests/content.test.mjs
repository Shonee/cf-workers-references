import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseReference, cardsOf, isPublished } from '../src/lib/reference.mjs';
import { importLegacy } from '../scripts/import.mjs';
const raw = readFileSync('content/references/git.md', 'utf8');
test('Markdown validates structure, source IDs, raw HTML, code fences and publication gates', () => {
  const doc = parseReference(raw);
  const expectedCards = [...raw.matchAll(/^<!--ref:card (.+) -->$/gm)].map((m) => JSON.parse(m[1]).id);
  assert.deepEqual(cardsOf(doc).map((card) => card.id), expectedCards);
  assert.ok(isPublished(doc));
  for (const broken of [
    raw.replace('"diff"', '"status"'),
    raw.replace('["manual"]', '["unknown"]'),
    raw + '\n<script>alert(1)</script>',
    raw + '\n```sh\nunterminated',
    raw.replace('### 查看修改状态', '## 查看修改状态'),
  ]) {
    assert.throws(() => parseReference(broken));
  }
  assert.equal(
    isPublished(parseReference(raw.replace('visibility: "public"', 'visibility: "private"'))),
    false,
  );
  assert.equal(
    isPublished(parseReference(raw.replace('status: "reviewed"', 'status: "draft"'))),
    false,
  );
});
test('legacy adapters preserve unsupported blocks for manual review and use stable IDs', () => {
  for (const legacy of [
    'Git\n===\n\n简介\n\n命令\n---\n\n### 状态\n<!--rehype:wrap-class=col-span-2-->\n\n`git status`',
    '---\ntitle: Git\nintro: Intro\n---\n## Ops\n### Status {.col-span-2}\n\nRead [upstream](../relative.md)',
  ]) {
    const run = () =>
      importLegacy(legacy, { id: 'old-git', url: 'https://example.com/git.md', license: 'MIT' });
    const result = run(),
      doc = parseReference(result.raw);
    assert.equal(doc.data.status, 'draft');
    assert.equal(cardsOf(doc)[0].width, 'wide');
    assert.equal(run().raw, result.raw);
    if (legacy.includes('relative')) {
      assert.match(result.notices.join(' '), /手动转换/);
      assert.match(result.raw, /relative.md/);
    }
  }
});
