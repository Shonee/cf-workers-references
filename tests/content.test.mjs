import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseReference, cardsOf, isPublished } from '../src/lib/reference.mjs';
import { resolveTopicArt } from '../src/lib/topic-art.mjs';
import { enhanceCardHtml } from '../src/lib/highlight.mjs';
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
test('Markdown validates table column balance and rejects unescaped pipes in cells', () => {
  const brokenTable =
    raw + "\n\n| 参数 | 示例 |\n| --- | --- |\n| `-E` | `grep -E 'a|b'` |\n";
  assert.throws(() => parseReference(brokenTable), /表格列数不一致/);
  const escapedTable = brokenTable.replace("grep -E 'a|b'", "grep -E 'a\\|b'");
  assert.ok(parseReference(escapedTable));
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
test('topicArt resolves defaults from category and optional frontmatter fields', () => {
  const art = resolveTopicArt({
    id: 'unknown-tool',
    title: '新工具',
    summary: '工具简介',
    category: 'data',
    accent: '#123456',
    badge: 'BETA',
  });
  assert.equal(art.color, '#123456');
  assert.equal(art.badge, 'BETA');
  assert.equal(art.glyph, '{}');
  assert.equal(art.note, '工具简介');
});
test('enhanceCardHtml highlights code with Shiki, decodes entities, unifies single-line headers, and folds >10 line blocks', async () => {
  const longLines = Array.from({ length: 12 }, (_, i) => `echo "line ${i + 1}"`).join('\n');
  const html =
    `<p><a href="https://example.com">docs</a></p>` +
    `<pre><code class="language-js">result &#x26;&#x26; result[1] &#x3C; 10\n</code></pre>` +
    `<pre><code class="language-sh">${longLines}\n</code></pre>`;
  const enhanced = await enhanceCardHtml(html, '长命令', { seq: 0 });
  assert.match(enhanced, /target="_blank" rel="noopener noreferrer"/);
  assert.doesNotMatch(enhanced, /&#x26;|&#x3C;|single-line/);
  assert.match(enhanced, /class="shiki-tok"/);
  assert.match(enhanced, /class="fold-code"/);
  assert.match(enhanced, /展开全部 12 行/);
  const blocks = [...enhanced.matchAll(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/g)];
  assert.equal(blocks.length, 2);
  const decode = (s) =>
    s
      .replace(/<[^>]+>/g, '')
      .replaceAll('&quot;', '"')
      .replaceAll('&lt;', '<')
      .replaceAll('&gt;', '>')
      .replaceAll('&amp;', '&');
  assert.equal(decode(blocks[0][1]).replace(/\n$/, ''), 'result && result[1] < 10');
  assert.equal(decode(blocks[1][1]).replace(/\n$/, ''), longLines);
});
test('enhanceCardHtml renders compact Mermaid SVG diagrams without external font imports', async () => {
  const html = `<pre><code class="language-mermaid">flowchart LR\n  A[工作区] --> B[暂存区]\n</code></pre>`;
  const enhanced = await enhanceCardHtml(html, '流程图', { seq: 0 });
  assert.match(enhanced, /<figure class="mermaid-diagram" data-mermaid="1" data-mermaid-source="[^"]*">/);
  assert.match(enhanced, /data-mermaid-zoom/);
  assert.match(enhanced, /data-mermaid-copy/);
  assert.doesNotMatch(enhanced, /<textarea|<pre[^>]*>[\s\S]*flowchart LR/);
  assert.match(enhanced, /<svg\b[\s\S]*<\/svg>/);
  assert.doesNotMatch(enhanced, /fonts\.googleapis\.com/);
  await assert.rejects(
    () => enhanceCardHtml(`<pre><code class="language-mermaid">not a valid mermaid</code></pre>`, '错图', { seq: 0 }),
    /Mermaid 图表渲染失败/,
  );
});
