import { createHash } from 'node:crypto';
export const hash = (value) =>
  createHash('sha256')
    .update(typeof value === 'string' ? value : JSON.stringify(value))
    .digest('hex');
const clean = (body) =>
  (body || '')
    .split(/^-- $/m)[0]
    .split('\n')
    .filter((s) => !s.startsWith('>'))
    .join('\n')
    .trim();
const commands = /^\/ref (generate|update)$/;
const trusted = new Set([
  'developers.cloudflare.com',
  'docs.docker.com',
  'git-scm.com',
  'pandas.pydata.org',
  'developer.mozilla.org',
  'www.sqlite.org',
  'sqlite.org',
  'code.visualstudio.com',
  'curl.se',
  'jqlang.org',
  'github.github.com',
  'docs.github.com',
  'docs.python.org',
  'www.python.org',
  'developer.chrome.com',
  'learn.microsoft.com',
  'antigravity.google',
  'kubernetes.io',
  'vercel.com',
  'cloud.google.com',
  'cli.github.com',
  'help.obsidian.md',
  'developers.notion.com',
  'open.feishu.cn',
  'arthas.aliyun.com',
  'alibaba.github.io',
  'code.claude.com',
  'geminicli.com',
  'openai.com',
]);
export async function snapshot(api, number) {
  const issue = await api('/issues/' + number);
  if (issue.pull_request) throw Error('不支持 PR 对象');
  const comments = [];
  for (let page = 1; ; page++) {
    const rows = await api('/issues/' + number + '/comments?per_page=100&page=' + page);
    comments.push(...rows);
    if (rows.length < 100) break;
  }
  if (
    comments.length !== issue.comments ||
    new Set(comments.map((c) => c.id)).size !== comments.length
  )
    throw Error('评论在分页期间变化，请重试');
  const human = comments.filter((c) => c.user?.type !== 'Bot' && !commands.test(c.body.trim()));
  const sources = [
    {
      id: 'issue-' + number,
      url: issue.html_url,
      label: 'Issue #' + number,
      text: clean(issue.body),
    },
    ...human.map((c) => ({
      id: 'comment-' + c.id,
      url: c.html_url,
      label: '评论 ' + c.id,
      text: clean(c.body),
    })),
  ];
  const links = [
    ...new Set(
      [issue.body, ...human.map((c) => c.body)].flatMap((s) =>
        [...(s || '').matchAll(/https:\/\/[^\s<>)\]"']+/g)].map((m) => m[0]),
      ),
    ),
  ];
  return {
    issue,
    comments,
    sources,
    links,
    digest: hash([issue.title, issue.body, human.map((c) => [c.id, c.body, c.updated_at])]),
  };
}
export async function enrich(snap, mode, fetcher = fetch) {
  const sources = [...snap.sources],
    missing = [];
  for (const link of snap.links) {
    let url;
    try {
      url = new URL(link);
    } catch {
      missing.push('无效链接 ' + link);
      continue;
    }
    if (
      mode !== 'research' ||
      !trusted.has(url.hostname) ||
      url.username ||
      url.password ||
      url.port ||
      sources.length - snap.sources.length >= 6
    ) {
      missing.push('未读取链接或附件 ' + link);
      continue;
    }
    try {
      const response = await fetcher(url, {
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
        headers: { Accept: 'text/markdown, text/plain, text/html' },
      });
      if (
        !response.ok ||
        !/text\/(?:html|plain|markdown)/i.test(response.headers.get('content-type') || '')
      )
        throw Error('非可读文本');
      let size = 0;
      const chunks = [];
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > 1500000) throw Error('资料过大');
        chunks.push(chunk);
      }
      const text = Buffer.concat(chunks)
        .toString()
        .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!text) throw Error('空文档');
      sources.push({
        id: 'web-' + hash(link).slice(0, 12),
        url: link,
        label: url.hostname,
        text: text.slice(0, 14000),
      });
      if (text.length > 14000) missing.push('资料仅摘取前段 ' + link);
    } catch {
      missing.push('获取失败 ' + link);
    }
  }
  return { sources, missing };
}
