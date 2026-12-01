import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { parse as yaml } from 'yaml';
import { toString } from 'mdast-util-to-string';
import { hash } from './automation/source.mjs';
import { markdown, cardMarker, frontmatter, parseReference, slug } from '../src/lib/reference.mjs';

export function importLegacy(raw, { id, url, license }) {
  slug.parse(id);
  if (!license?.trim()) throw Error('请提供来源许可证');
  const header = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(raw);
  const old = header ? yaml(header[1]) : {};
  const body = raw.slice(header?.[0].length || 0);
  const nodes = markdown.parse(body).children,
    notices = [],
    groups = [];
  let title = old.title || id,
    summary = old.intro || '',
    group,
    card;
  const ids = new Set();
  function startGroup(name) {
    group = { title: name, cards: [] };
    groups.push(group);
    card = null;
  }
  function startCard(name) {
    if (!group) startGroup('常用操作');
    const base = 'card-' + hash(group.title + '\n' + name).slice(0, 10);
    let key = base;
    for (let n = 2; ids.has(key); n++) key = base + '-' + n;
    ids.add(key);
    card = { id: key, title: name, blocks: [], width: 'normal' };
    group.cards.push(card);
  }
  function layout(style) {
    if (/col-span-(?:full|3)/.test(style) && card) card.width = 'full';
    else if (/col-span-2/.test(style) && card) card.width = 'wide';
    else notices.push('布局由主题接管：' + style);
  }
  for (const n of nodes) {
    const literal = body.slice(n.position.start.offset, n.position.end.offset);
    if (n.type === 'heading' && n.depth <= 3) {
      const name = toString(n)
        .replace(/\s*\{\.[^}]*\}\s*$/, '')
        .trim();
      if (n.depth === 1) title = name;
      if (n.depth === 2) startGroup(name);
      if (n.depth === 3) startCard(name);
      const style = toString(n).match(/\{\.[^}]*\}/)?.[0];
      if (style) layout(style);
      continue;
    }
    if (n.type === 'html' && literal.startsWith('<!--rehype:')) {
      layout(literal);
      continue;
    }
    if (!group && !card && n.type === 'paragraph' && !summary) {
      summary = toString(n);
      continue;
    }
    if (!card) startCard('概览');
    card.blocks.push(literal);
  }
  const data = {
    schema_version: 1,
    id,
    title,
    summary: (summary || title).slice(0, 240),
    category: 'imported',
    version: '待确认',
    tags: [],
    aliases: [],
    lang: 'zh-CN',
    status: 'draft',
    visibility: 'public',
    updated_at: new Date().toISOString().slice(0, 10),
    last_verified_at: null,
    sources: [{ id: 'upstream', url, label: '上游文档 · ' + license }],
  };
  const prefix = frontmatter(data) + '# ' + title + '\n';
  let out = prefix;
  for (const g of groups) {
    const filled = g.cards.filter((c) => c.blocks.length);
    if (!filled.length) {
      notices.push('空分组：' + g.title);
      continue;
    }
    out += '\n## ' + g.title + '\n';
    for (const c of filled) {
      const heading =
        '### ' +
        c.title +
        '\n' +
        cardMarker({
          id: c.id,
          kind: 'example',
          width: c.width,
          priority: 50,
          source_ids: ['upstream'],
        }) +
        '\n\n';
      let value = c.blocks.join('\n\n');
      try {
        parseReference(prefix + '\n## 检查\n\n' + heading + value);
      } catch {
        const size = Math.max(3, ...[...value.matchAll(/~+/g)].map((m) => m[0].length + 1));
        const fence = '~'.repeat(size);
        value = fence + 'markdown\n' + value + '\n' + fence;
        notices.push('需手动转换原始 Markdown：' + c.title);
      }
      out += '\n' + heading + value + '\n';
    }
  }
  parseReference(out);
  return { raw: out, notices };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [input, id, url, license] = process.argv.slice(2);
  if (!license) throw Error('用法：npm run import:reference -- 文件 文档ID HTTPS来源 许可证');
  const result = importLegacy(await readFile(input, 'utf8'), { id, url, license });
  await writeFile('content/references/' + id + '.md', result.raw, { flag: 'wx' });
  console.log(result.notices.join('\n') || '全部内容已转换');
}
