import { read } from './storage.js';
import { cardIndex, fullText } from './search-index.js';

const dialog = document.querySelector('[data-picker]');
const field = dialog.querySelector('[data-query]');
const status = dialog.querySelector('[data-search-status]');
const list = dialog.querySelector('[data-matches]');
const scopeBar = dialog.querySelector('[data-search-scope]');
const base = document.documentElement.dataset.base || '';
const currentPageId = () => document.querySelector('[data-page]')?.dataset.page || '';
let generation = 0,
  timer,
  scope = 'all';

function setQuery(value) {
  const url = new URL(location.href);
  if (value) url.searchParams.set('q', value);
  else url.searchParams.delete('q');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function appendHighlighted(container, text, terms) {
  if (!terms.length || !text) {
    container.textContent = text;
    return;
  }
  const unique = [...new Set(terms.filter(Boolean))].sort((a, b) => b.length - a.length);
  if (!unique.length) {
    container.textContent = text;
    return;
  }
  const regex = new RegExp('(' + unique.map(escapeRegExp).join('|') + ')', 'gi');
  let lastIndex = 0;
  for (const match of text.matchAll(regex)) {
    if (match.index > lastIndex) {
      container.append(document.createTextNode(text.slice(lastIndex, match.index)));
    }
    const mark = document.createElement('mark');
    mark.textContent = match[0];
    container.append(mark);
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    container.append(document.createTextNode(text.slice(lastIndex)));
  }
}

function buildSnippet(text, terms, word) {
  const lower = text.toLowerCase();
  let earliest = lower.indexOf(word);
  if (earliest < 0) {
    for (const term of terms) {
      const idx = lower.indexOf(term);
      if (idx >= 0 && (earliest < 0 || idx < earliest)) earliest = idx;
    }
  }
  const start = earliest > 18 ? earliest - 15 : 0;
  const end = start + 88;
  const slice = text.slice(start, end);
  return (start > 0 ? '…' : '') + slice + (end < text.length ? '…' : '');
}

function render(rows, message, terms = []) {
  const focusedUrl = list.contains(document.activeElement) ? document.activeElement.href : null;
  list.replaceChildren(
    ...rows.map((row, idx) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const title = document.createElement('strong');
      const context = document.createElement('small');
      appendHighlighted(title, row.title, terms);
      appendHighlighted(context, row.context, terms);
      a.href = row.url;
      if (idx === 0 && terms.length) a.classList.add('is-default');
      a.append(title, context);
      li.append(a);
      return li;
    }),
  );
  if (focusedUrl)
    [...list.querySelectorAll('a')]
      .find((link) => link.href === focusedUrl)
      ?.focus({ preventScroll: true });
  status.textContent = message;
}

function syncScopeUI() {
  const pageId = currentPageId();
  if (!pageId) scope = 'all';
  if (!scopeBar) return;
  scopeBar.hidden = !pageId;
  for (const btn of scopeBar.querySelectorAll('[data-scope]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.scope === scope));
  }
}

async function lookup(value, ticket) {
  const rows = await cardIndex();
  const saved = read('offline', []);
  const pageId = currentPageId();
  const pagePrefix = pageId ? base + '/r/' + pageId + '/' : '';
  const available = (row) =>
    (navigator.onLine || saved.some((id) => row.url.startsWith(base + '/r/' + id + '/'))) &&
    (scope !== 'page' || !pagePrefix || row.url.startsWith(pagePrefix));
  if (ticket !== generation) return;
  if (!value) {
    const pinnedAndRecent = [...read('pins', []), ...read('recent', [])];
    const quickItems = [];
    const seen = new Set();
    for (const key of pinnedAndRecent) {
      const [id, card] = key.split('#');
      const prefix = base + '/r/' + id + '/';
      const match = rows.find((r) =>
        (card ? r.url === prefix + '#' + card : r.url.startsWith(prefix + '#')) && available(r),
      );
      if (!match) continue;
      const targetUrl = card ? match.url : prefix;
      if (seen.has(targetUrl)) continue;
      seen.add(targetUrl);
      quickItems.push({
        url: targetUrl,
        title: card ? match.title : match.doc,
        context: (read('pins', []).includes(key) ? '已固定 · ' : '最近访问 · ') + match.doc,
      });
      if (quickItems.length >= 6) break;
    }
    const topics = new Map();
    for (const row of rows.filter(available)) {
      const url = row.url.split('#')[0];
      if (!seen.has(url) && !topics.has(url)) {
        topics.set(url, { title: row.doc, context: row.version, url });
      }
    }
    const items = [...quickItems, ...topics.values()];
    const label = scope === 'page' && pageId ? '当前主题目录' : quickItems.length ? '快捷入口与主题目录' : '主题目录';
    render(items, label);
    return;
  }

  const word = value.toLowerCase();
  const terms = word.split(/\s+/).filter(Boolean);
  const scoreRow = (row) => {
    const fields = [
      row.title.toLowerCase(),
      row.text.toLowerCase(),
      row.doc.toLowerCase(),
      (row.terms || '').toLowerCase(),
      (row.version || '').toLowerCase(),
    ];
    let total = 0;
    for (const term of terms) {
      const idx = fields.findIndex((f) => f.includes(term));
      if (idx < 0) return -1;
      total += idx;
    }
    const exactBonus = fields.some((f) => f.includes(word)) ? -2 : 0;
    const samePageBonus = pagePrefix && row.url.startsWith(pagePrefix) ? -0.5 : 0;
    return total + exactBonus + samePageBonus;
  };

  const literal = rows
    .map((row) => ({ row, rank: scoreRow(row) }))
    .filter((hit) => hit.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((hit) => hit.row);

  const combined = new Map();
  function add(hits) {
    for (const row of hits.filter(available)) {
      if (combined.has(row.url)) continue;
      combined.set(row.url, {
        url: row.url,
        title: row.title,
        context: row.doc + ' · ' + buildSnippet(row.text, terms, word),
      });
    }
  }
  const show = () =>
    render(
      [...combined.values()].slice(0, 50),
      combined.size ? '找到 ' + combined.size + ' 项' : '没有找到匹配的命令或主题。',
      terms,
    );
  add(literal);
  if (combined.size) show();
  const extra = await fullText(value).catch(() => []);
  if (ticket !== generation) return;
  const size = combined.size;
  add(extra);
  if (!size || size !== combined.size) show();
}

function search() {
  const ticket = ++generation,
    value = field.value.trim();
  clearTimeout(timer);
  setQuery(value);
  list.replaceChildren();
  status.textContent = '正在检索…';
  timer = setTimeout(
    () =>
      lookup(value, ticket).catch(() => {
        if (ticket === generation) status.textContent = '索引读取失败，请重新输入查询。';
      }),
    value ? 80 : 0,
  );
}

function openSearch() {
  const spotlight = document.querySelector('[data-card-spotlight][open]');
  if (spotlight) spotlight.close();
  syncScopeUI();
  if (!dialog.open) {
    field.value = new URL(location.href).searchParams.get('q') || '';
    dialog.showModal();
    search();
  }
  field.focus();
}

for (const button of document.querySelectorAll('[data-open-search]')) {
  button.onclick = openSearch;
  button.disabled = false;
}
if (scopeBar) {
  for (const btn of scopeBar.querySelectorAll('[data-scope]')) {
    btn.onclick = () => {
      scope = btn.dataset.scope;
      syncScopeUI();
      search();
      field.focus();
    };
  }
}
function closeSearch() {
  setQuery('');
  dialog.close();
}
dialog.querySelector('[data-close-search]').onclick = closeSearch;
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      closeSearch();
  }
  if (event.target.closest('a') && !event.metaKey && !event.ctrlKey && !event.shiftKey)
    dialog.close('navigate');
});
dialog.addEventListener('close', () => {
  generation++;
  clearTimeout(timer);
  if (dialog.returnValue !== 'navigate') setQuery('');
  dialog.returnValue = '';
});
field.oninput = search;
dialog.querySelector('form').onsubmit = (event) => {
  event.preventDefault();
  list.querySelector('a')?.click();
};
document.addEventListener('keydown', (event) => {
  if (event.isComposing) return;
  if (dialog.open && event.key === 'Escape') {
    event.preventDefault();
    closeSearch();
    return;
  }
  const editing = event.target.closest('input,select,textarea,[contenteditable=true]');
  if (
    ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') ||
    (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey)
  ) {
    event.preventDefault();
    openSearch();
    return;
  }
  if (!dialog.open) return;
  if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
    const links = [...list.querySelectorAll('a')];
    if (!links.length) return;
    const current = links.indexOf(document.activeElement);
    const next =
      event.key === 'ArrowDown'
        ? (current + 1) % links.length
        : current < 1
          ? links.length - 1
          : current - 1;
    event.preventDefault();
    links[next].focus();
    return;
  }
  if (
    list.contains(document.activeElement) &&
    !event.ctrlKey &&
    !event.metaKey &&
    !event.altKey &&
    (event.key === 'Backspace' || event.key.length === 1)
  ) {
    field.focus();
  }
});
document.querySelector('[data-shortcut]').textContent = /Mac|iPhone|iPad/.test(navigator.platform)
  ? '⌘ K'
  : 'Ctrl K';
window.addEventListener('pageshow', () => {
  if (new URL(location.href).searchParams.get('q')) openSearch();
});
