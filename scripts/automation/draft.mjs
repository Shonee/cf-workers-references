import { z } from 'zod';
import {
  cardMeta,
  cardMarker,
  frontmatter,
  parseReference,
  cardsOf,
  line,
  slug,
} from '../../src/lib/reference.mjs';
const block = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('text'), value: z.string().trim().min(1).max(4000) }),
  z.strictObject({
    type: z.literal('code'),
    language: z.string().regex(/^[a-z0-9#+-]{0,24}$/),
    value: z.string().min(1).max(8000),
  }),
]);
export const draftSchema = z.strictObject({
  title: line,
  summary: line,
  category: slug,
  version: line,
  tags: z.array(line).max(12),
  gaps: z.array(line).max(40),
  groups: z
    .array(
      z.strictObject({
        title: line,
        cards: z
          .array(cardMeta.extend({ title: line, blocks: z.array(block).min(1).max(20) }))
          .min(1)
          .max(25),
      }),
    )
    .max(12),
});
const safeHeading = (s) => {
  if (/[\[\]*_`<>\\#~&]/.test(s)) throw Error('标题包含 Markdown 控制字符');
  return s;
};
export function serialize(draft, id, sources, date) {
  const used = new Set(draft.groups.flatMap((g) => g.cards.flatMap((c) => c.source_ids)));
  const data = {
    schema_version: 1,
    id,
    title: safeHeading(draft.title),
    summary: draft.summary,
    lang: 'zh-CN',
    category: draft.category,
    version: draft.version,
    tags: draft.tags,
    aliases: [],
    updated_at: date,
    last_verified_at: null,
    status: 'draft',
    visibility: 'public',
    sources: sources
      .filter((s) => used.has(s.id))
      .map(({ id, url, label }) => ({ id, url, label })),
  };
  let raw = frontmatter(data) + '# ' + data.title + '\n';
  for (const group of draft.groups) {
    raw += '\n## ' + safeHeading(group.title) + '\n';
    for (const { title, blocks, ...meta } of group.cards) {
      raw += '\n### ' + safeHeading(title) + '\n' + cardMarker(meta) + '\n';
      for (const b of blocks) {
        if (b.type === 'text') {
          if (/https?:\/\/|(^|\n)\s*(?:#|`{3}|~{3}|<)|!\[|\]\(/i.test(b.value))
            throw Error('文本块内有布局标记或未登记链接');
          raw += '\n' + b.value + '\n';
        } else {
          const fence = '`'.repeat(
            Math.max(3, ...[...b.value.matchAll(/`+/g)].map((m) => m[0].length + 1)),
          );
          raw += '\n' + fence + b.language + '\n' + b.value + '\n' + fence + '\n';
        }
      }
    }
  }
  const doc = parseReference(raw);
  if (cardsOf(doc).length !== draft.groups.reduce((n, g) => n + g.cards.length, 0))
    throw Error('卡片数量不匹配');
  return doc;
}
// Start with the human document. Replace only blocks still equal to the last machine version.
// Removed, moved and human-authored cards are never implicitly deleted or resurrected.
export function reconcile(current, baseline, next, date) {
  if (!current) {
    if (baseline) return { raw: null, conflicts: cardsOf(next).map((c) => c.id) };
    return { raw: next.raw, conflicts: [] };
  }
  const known = new Map((baseline ? cardsOf(baseline) : []).map((c) => [c.id, c]));
  const actual = new Map(cardsOf(current).map((c) => [c.id, c]));
  const sources = new Map(current.data.sources.map((s) => [s.id, s]));
  const conflicts = [],
    edits = [],
    appended = new Map();
  for (const group of next.groups)
    for (const candidate of group.cards) {
      const old = known.get(candidate.id),
        now = actual.get(candidate.id);
      if (now?.raw === candidate.raw) continue;
      if ((old && old.raw !== now?.raw) || (now && !old)) {
        conflicts.push(candidate.id);
        continue;
      }
      if (
        candidate.source_ids.some((id) => {
          const s = next.data.sources.find((x) => x.id === id);
          return sources.has(id) && sources.get(id).url !== s.url;
        })
      ) {
        conflicts.push(candidate.id);
        continue;
      }
      if (now) edits.push({ start: now.start, end: now.end, value: candidate.raw + '\n\n' });
      else {
        if (!appended.has(group.title)) appended.set(group.title, []);
        appended.get(group.title).push(candidate.raw);
      }
      for (const id of candidate.source_ids)
        if (!sources.has(id))
          sources.set(
            id,
            next.data.sources.find((s) => s.id === id),
          );
    }
  const insertions = new Map();
  // Several groups may end at EOF. Extend the final existing group first.
  const newGroups = [];
  for (const [title, blocks] of appended) {
    const group = current.groups.find((g) => g.title === title);
    const value = blocks.join('\n\n') + '\n\n';
    if (group) insertions.set(group.cards.at(-1).end, '\n\n' + value);
    else newGroups.push('## ' + title + '\n\n' + value);
  }
  if (newGroups.length)
    insertions.set(
      current.raw.length,
      (insertions.get(current.raw.length) || '\n\n') + newGroups.join(''),
    );
  for (const [at, value] of insertions) edits.push({ start: at, end: at, value });
  let raw = current.raw;
  for (const edit of edits.sort((a, b) => b.start - a.start || b.end - a.end))
    raw = raw.slice(0, edit.start) + edit.value + raw.slice(edit.end);
  if (edits.length) {
    raw = raw.replace(/^---\n[\s\S]*?\n---\n\s*/, () =>
      frontmatter({
        ...current.data,
        sources: [...sources.values()],
        updated_at: date,
        last_verified_at: null,
        status: 'draft',
      }),
    );
  }
  parseReference(raw);
  return { raw, conflicts };
}
const unwrapJson = (value) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  const fenced = /```(?:json)?\s*\n([\s\S]*?)\n```/i.exec(trimmed);
  if (fenced) return JSON.parse(fenced[1]);
  const start = trimmed.indexOf('{'),
    end = trimmed.lastIndexOf('}');
  if (start !== -1 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
  return JSON.parse(trimmed);
};
export async function generate(request, context, check) {
  let feedback = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    let raw;
    try {
      raw = await request(context, feedback);
      const draft = draftSchema.parse(unwrapJson(raw));
      if (!draft.groups.length && !draft.gaps.length) throw Error('空草稿必须说明缺失项');
      return { draft, doc: draft.groups.length ? check(draft) : null, attempt };
    } catch (error) {
      feedback = error.message.slice(0, 1200);
      if (attempt === 3) {
        let parsedKeys = '';
        try {
          const obj = raw && typeof raw === 'string' ? unwrapJson(raw) : raw;
          if (obj && typeof obj === 'object' && !Array.isArray(obj))
            parsedKeys = ' (keys: ' + Object.keys(obj).join(',') + ')';
        } catch {}
        throw Error('模型或结构校验连续失败三次' + parsedKeys + '：' + error.message);
      }
    }
  }
}
