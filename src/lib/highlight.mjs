import { createHighlighter, bundledLanguages } from 'shiki';
import { renderMermaidSVG } from 'beautiful-mermaid';

const THEMES = { light: 'github-light', dark: 'github-dark-dimmed' };
const PRELOADED_LANGS = ['bash', 'sh', 'js', 'json', 'markdown', 'python', 'sql', 'yaml'];
const LANG_ALIASES = {
  sh: 'Shell',
  bash: 'Bash',
  js: 'JavaScript',
  ts: 'TypeScript',
  json: 'JSON',
  sql: 'SQL',
  yaml: 'YAML',
  python: 'Python',
  markdown: 'Markdown',
  output: '标准输出',
  text: '文本',
};

let highlighterPromise;

async function getHighlighter() {
  return (highlighterPromise ??= createHighlighter({
    themes: [THEMES.light, THEMES.dark],
    langs: PRELOADED_LANGS,
  }));
}

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replaceAll('&amp;', '&');
}

function renderTokenLine(tokens) {
  let out = '';
  for (const token of tokens) {
    const style = token.htmlStyle || {};
    const light = style.color || '';
    const dark = style['--shiki-dark'] || '';
    const text = escapeHtml(token.content);
    if (light || dark) {
      const decl = [light ? `color:${light}` : '', dark ? `--shiki-dark:${dark}` : '']
        .filter(Boolean)
        .join(';');
      out += `<span class="shiki-tok" style="${decl}">${text}</span>`;
    } else {
      out += text;
    }
  }
  return out;
}

async function highlightLines(text, lang) {
  if (!lang || ['output', 'text', 'diagram'].includes(lang)) {
    return text.split('\n').map(escapeHtml);
  }
  const h = await getHighlighter();
  let effectiveLang = lang;
  if (!h.getLoadedLanguages().includes(effectiveLang)) {
    if (effectiveLang in bundledLanguages) {
      await h.loadLanguage(effectiveLang);
    } else {
      return text.split('\n').map(escapeHtml);
    }
  }
  const { tokens } = h.codeToTokens(text, {
    lang: effectiveLang,
    themes: THEMES,
  });
  return tokens.map(renderTokenLine);
}

function addExternalLinkTargets(html) {
  return html.replace(/<a href="https:\/\/([^"]*)"([^>]*)>/gi, (match, rest, attrs) => {
    if (/\btarget=/i.test(attrs)) return match;
    return `<a href="https://${rest}"${attrs} target="_blank" rel="noopener noreferrer">`;
  });
}

export async function enhanceCardHtml(html, cardTitle = '', state = { seq: 0 }) {
  const withLinks = addExternalLinkTargets(html);
  const pattern = /<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g;
  const matches = [...withLinks.matchAll(pattern)];
  if (!matches.length) return withLinks;

  let out = '';
  let lastIndex = 0;

  for (const match of matches) {
    out += withLinks.slice(lastIndex, match.index);
    lastIndex = match.index + match[0].length;

    const lang = match[1] || '';
    const rawCode = decodeEntities(match[2]);
    if (lang === 'diagram') {
      out += `<pre class="diagram"><code class="language-diagram">${escapeHtml(rawCode)}</code></pre>`;
      continue;
    }
    if (lang === 'mermaid') {
      const source = rawCode.trim();
      let svg;
      try {
        svg = renderMermaidSVG(source, {
          bg: 'var(--mermaid-bg)',
          fg: 'var(--mermaid-fg)',
          accent: 'var(--mermaid-accent)',
          surface: 'var(--mermaid-surface)',
          border: 'var(--mermaid-border)',
          muted: 'var(--mermaid-muted)',
          line: 'var(--mermaid-line)',
          font: 'system-ui',
          padding: 12,
          nodeSpacing: 16,
          layerSpacing: 24,
          transparent: true,
        });
      } catch (error) {
        throw new Error(
          `Mermaid 图表渲染失败${cardTitle ? '（' + cardTitle + '）' : ''}: ${error?.message || error}`,
        );
      }
      svg = svg.replace(/@import\s+url\([^)]+\);\s*/g, '');
      const actions =
        `<div class="mermaid-actions" data-pagefind-ignore>` +
        `<button type="button" data-mermaid-zoom title="查看大图" aria-label="查看大图">` +
        `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8v6M8 11h6"/></svg>` +
        `</button>` +
        `<button type="button" data-mermaid-copy title="复制 Mermaid 源码" aria-label="复制 Mermaid 源码">` +
        `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>` +
        `</button>` +
        `</div>`;
      out +=
        `<figure class="mermaid-diagram" data-mermaid="1" data-mermaid-source="${escapeHtml(source)}">` +
        actions +
        `<div class="mermaid-canvas" role="button" tabindex="0" data-mermaid-zoom aria-label="点击查看大图">${svg}</div>` +
        `</figure>`;
      continue;
    }

    const hasTrailingNewline = rawCode.endsWith('\n');
    const cleanText = hasTrailingNewline ? rawCode.slice(0, -1) : rawCode;
    const rawLines = cleanText.split('\n');
    const languageLabel = LANG_ALIASES[lang] || lang || '代码';
    const isOutput = lang === 'output';
    const isLong = rawLines.length > 10;

    const renderedLines = await highlightLines(cleanText, lang);
    const labelText = isLong && cardTitle ? `${cardTitle} · ${languageLabel}` : languageLabel;
    const copyLabel = isOutput ? '复制输出' : '复制代码';

    let codeInner;
    let foldButton = '';
    if (isLong) {
      const tailId = `code:tail:${++state.seq}`;
      const headHtml = renderedLines.slice(0, 3).join('\n');
      const tailHtml =
        '\n' + renderedLines.slice(3).join('\n') + (hasTrailingNewline ? '\n' : '');
      codeInner = `${headHtml}<span class="code-tail" id="${tailId}" hidden>${tailHtml}</span>`;
      foldButton =
        `<button type="button" class="fold-code" data-pagefind-ignore` +
        ` aria-controls="${tailId}" aria-expanded="false" data-lines="${rawLines.length}">` +
        `展开全部 ${rawLines.length} 行</button>`;
    } else {
      codeInner = renderedLines.join('\n') + (hasTrailingNewline ? '\n' : '');
    }

    const classes = ['example', isOutput ? 'result' : '']
      .filter(Boolean)
      .join(' ');
    const codeClassAttr = lang ? ` class="language-${escapeHtml(lang)}"` : '';

    out +=
      `<div class="${classes}" data-code-enhanced="1">` +
      `<div class="codehead" data-pagefind-ignore>` +
      `<small>${escapeHtml(labelText)}</small>` +
      `<button type="button" data-code="copy" class="copy-button">${copyLabel}</button>` +
      `</div>` +
      `<pre><code${codeClassAttr}>${codeInner}</code></pre>` +
      foldButton +
      `</div>`;
  }

  out += withLinks.slice(lastIndex);
  return out;
}
