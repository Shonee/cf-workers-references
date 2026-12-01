import { read } from './storage.js';
import { cardIndex, fullText } from './search-index.js';

const dialog = document.querySelector('[data-picker]');
const field = dialog.querySelector('[data-query]');
const status = dialog.querySelector('[data-search-status]');
const list = dialog.querySelector('[data-matches]');
const base = document.documentElement.dataset.base || '';
let generation = 0,
  timer;

function setQuery(value) {
  const url = new URL(location.href);
  if (value) url.searchParams.set('q', value);
  else url.searchParams.delete('q');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}
function render(rows, message) {
  const focusedUrl = list.contains(document.activeElement) ? document.activeElement.href : null;
  list.replaceChildren(
    ...rows.map((row) => {
      const li = document.createElement('li'),
        a = document.createElement('a');
      const title = document.createElement('strong'),
        context = document.createElement('small');
      title.textContent = row.title;
      context.textContent = row.context;
      a.href = row.url;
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
async function lookup(value, ticket) {
  const rows = await cardIndex();
  const saved = read('offline', []);
  const available = (row) =>
    navigator.onLine || saved.some((id) => row.url.startsWith(base + '/r/' + id + '/'));
  if (ticket !== generation) return;
  if (!value) {
    const topics = new Map();
    for (const row of rows.filter(available)) {
      const url = row.url.split('#')[0];
      if (!topics.has(url)) topics.set(url, { title: row.doc, context: row.version, url });
    }
    render([...topics.values()], '主题目录');
    return;
  }
  const word = value.toLowerCase();
  const rank = (row) =>
    [row.title, row.text, row.doc, row.terms, row.version].findIndex((s) =>
      s.toLowerCase().includes(word),
    );
  const literal = rows
    .map((row) => ({ row, rank: rank(row) }))
    .filter((hit) => hit.rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map((hit) => hit.row);
  const combined = new Map();
  function add(hits) {
    for (const row of hits.filter(available)) {
      if (combined.has(row.url)) continue;
      const position = Math.max(0, row.text.toLowerCase().indexOf(word) - 15);
      combined.set(row.url, {
        url: row.url,
        title: row.title,
        context: row.doc + ' · ' + row.text.slice(position, position + 85),
      });
    }
  }
  const show = () =>
    render(
      [...combined.values()].slice(0, 50),
      combined.size ? '找到 ' + combined.size + ' 项' : '没有找到匹配的命令或主题。',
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
dialog.querySelector('[data-close-search]').onclick = () => dialog.close();
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) {
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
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
    dialog.close();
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
  if (!dialog.open || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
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
});
document.querySelector('[data-shortcut]').textContent = /Mac|iPhone|iPad/.test(navigator.platform)
  ? '⌘ K'
  : 'Ctrl K';
window.addEventListener('pageshow', () => {
  if (new URL(location.href).searchParams.get('q')) openSearch();
});
