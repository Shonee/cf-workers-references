import { parse as parseYaml, stringify as yaml } from 'yaml';
import { z } from 'zod';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { visit } from 'unist-util-visit';
import { toString } from 'mdast-util-to-string';

export const slug = z
  .string()
  .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/)
  .max(80);
export const line = z
  .string()
  .trim()
  .min(1)
  .max(240)
  .regex(/^[^\r\n\x00-\x1f]+$/);
export const kinds = [
  'command',
  'parameters',
  'example',
  'steps',
  'troubleshooting',
  'comparison',
  'note',
];
export const source = z.strictObject({
  id: slug,
  url: z.url({ protocol: /^https$/ }),
  label: line.optional(),
});
export const metadata = z.strictObject({
  schema_version: z.literal(1),
  id: slug,
  title: line,
  display_title: line.optional(),
  summary: line,
  lang: line,
  category: line,
  tags: z.array(line),
  aliases: z.array(line),
  version: line,
  accent: line.optional(),
  icon: slug.optional(),
  badge: line.optional(),
  status: z.enum(['draft', 'reviewed']),
  visibility: z.enum(['public', 'private']),
  updated_at: z.iso.date(),
  last_verified_at: z.iso.date().nullable(),
  sources: z.array(source).min(1),
});
export const cardMeta = z.strictObject({
  id: slug,
  kind: z.enum(kinds),
  priority: z.number().int().min(0).max(100),
  width: z.enum(['normal', 'wide', 'full']),
  source_ids: z.array(slug).min(1),
});
export const markdown = unified().use(remarkParse).use(remarkGfm);
const renderer = unified().use(remarkRehype).use(rehypeStringify);
export const cardMarker = (meta) => '<!--ref:card ' + JSON.stringify(cardMeta.parse(meta)) + ' -->';
export const frontmatter = (data) => '---\n' + yaml(metadata.parse(data)) + '---\n\n';

export function parseReference(raw) {
  raw = raw.replace(/\r\n/g, '\n');
  const header = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(raw);
  if (!header) throw Error('缺少 YAML frontmatter');
  const data = metadata.parse(parseYaml(header[1]));
  const sourceIds = new Set(data.sources.map((s) => s.id));
  if (sourceIds.size !== data.sources.length) throw Error('来源 ID 重复');
  const body = raw.slice(header[0].length);
  const nodes = markdown.parse(body).children;
  const groups = [],
    ids = new Set();
  let section, card;
  if (nodes[0]?.depth !== 1 || toString(nodes[0]) !== data.title)
    throw Error('H1 必须与 title 一致');
  function finish(end) {
    if (!card) return;
    if (!card.nodes.length) throw Error('卡片为空 ' + card.id);
    const root = { type: 'root', children: card.nodes };
    card.html = renderer.stringify(renderer.runSync(root));
    card.text = card.nodes.map((node) => toString(node)).join(' ');
    card.end = header[0].length + end;
    card.raw = raw.slice(card.start, card.end).trimEnd();
    delete card.nodes;
    card = undefined;
  }
  for (let i = 1; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.type === 'heading' && node.depth <= 3) {
      finish(node.position.start.offset);
      const title = line.parse(toString(node));
      if (node.depth === 2) {
        section = { title, cards: [] };
        groups.push(section);
        continue;
      }
      if (node.depth !== 3 || !section) throw Error('标题层级错误 ' + title);
      const marker = nodes[++i];
      const match = marker?.type === 'html' && /^<!--ref:card (\{.*\}) -->$/.exec(marker.value);
      if (!match) throw Error('缺少卡片标记 ' + title);
      const meta = cardMeta.parse(JSON.parse(match[1]));
      if (
        /^group-\d+$/.test(meta.id) ||
        [
          'main',
          'theme',
          'notice',
          'toc',
          'view',
          'density',
          'offline',
          'print',
          'favorite',
        ].includes(meta.id)
      )
        throw Error('卡片 ID 与页面控件冲突 ' + meta.id);
      if (ids.has(meta.id)) throw Error('卡片 ID 重复 ' + meta.id);
      ids.add(meta.id);
      for (const ref of meta.source_ids) if (!sourceIds.has(ref)) throw Error('未知来源 ' + ref);
      card = { ...meta, title, start: header[0].length + node.position.start.offset, nodes: [] };
      section.cards.push(card);
      continue;
    }
    if (!card) throw Error('正文必须位于卡片内');
    visit(node, (child) => {
      if (
        [
          'html',
          'image',
          'imageReference',
          'linkReference',
          'definition',
          'footnoteReference',
          'footnoteDefinition',
        ].includes(child.type)
      )
        throw Error('不支持此内容块 ' + child.type);
      if (child.type === 'link' && !/^https:\/\//i.test(child.url))
        throw Error('链接必须使用 HTTPS');
      if (child.type === 'table') {
        const expectedCols = child.children[0]?.children.length || 0;
        const rows = body
          .slice(child.position.start.offset, child.position.end.offset)
          .split('\n')
          .map((row) => row.trim())
          .filter(Boolean);
        const countPipes = (row) => row.replace(/\\\|/g, ' ').split('|').length;
        const expectedPipes = rows[0] ? countPipes(rows[0]) : 0;
        if (
          child.children.some((row) => row.children.length !== expectedCols) ||
          rows.some((row) => countPipes(row) !== expectedPipes)
        )
          throw Error('表格列数不一致（含未转义的 |）');
      }
      if (child.type === 'code') {
        const literal = body.slice(child.position.start.offset, child.position.end.offset);
        const fence = /^\s*(`{3,}|~{3,})/.exec(literal)?.[1];
        if (
          fence &&
          !new RegExp('^ {0,3}' + fence[0] + '{' + fence.length + ',}\\s*$').test(
            literal.split('\n').at(-1),
          )
        )
          throw Error('代码围栏未闭合');
      }
    });
    card.nodes.push(node);
  }
  finish(body.length);
  if (!groups.length || groups.some((g) => !g.cards.length))
    throw Error('每个分组至少需要一张卡片');
  return { data, groups, raw };
}
export const isPublished = ({ data }) => data.visibility === 'public' && data.status === 'reviewed';
export const cardsOf = (doc) => doc.groups.flatMap((g) => g.cards);
