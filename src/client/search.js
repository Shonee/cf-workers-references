import { read } from './storage.js';
const $ = (s) => document.querySelector(s);
const query = $('#query'),
  results = $('#results'),
  catalog = $('#catalog'),
  matches = $('#matches');
const base = document.documentElement.dataset.base || '';
let exact,
  engine,
  timer,
  serial = 0,
  onlySaved = false;
function index() {
  return (exact ??= fetch(base + '/cards.json')
    .then((r) => {
      if (!r.ok) throw Error('index');
      return r.json();
    })
    .catch((e) => {
      exact = null;
      throw e;
    }));
}
async function fullText(q) {
  if (import.meta.env.DEV) return [];
  const path = base + '/pagefind/pagefind.js';
  const pf = await (engine ??= import(/* @vite-ignore */ path));
  await pf.options({ baseUrl: base + '/' });
  const response = await pf.search(q);
  const pages = await Promise.all(response.results.slice(0, 8).map((hit) => hit.data()));
  return pages.flatMap((p) =>
    (p.sub_results || []).map((s) => {
      const temp = document.createElement('template');
      temp.innerHTML = s.excerpt;
      return {
        url: s.url,
        doc: p.meta.title,
        title: s.title,
        version: p.meta.version,
        text: temp.content.textContent,
      };
    }),
  );
}
function item(row) {
  const li = document.createElement('li'),
    a = document.createElement('a'),
    snippet = document.createElement('p');
  a.href = row.url;
  a.textContent = row.doc + ' → ' + row.title;
  const q = query.value.trim().toLowerCase();
  const pos = Math.max(0, row.text.toLowerCase().indexOf(q) - 25);
  snippet.textContent = row.version + ' · ' + row.text.slice(pos, pos + 140);
  li.append(a, snippet);
  return li;
}
function search() {
  clearTimeout(timer);
  const ticket = ++serial,
    q = query.value.trim();
  results.hidden = !q;
  catalog.hidden = Boolean(q);
  matches.replaceChildren();
  if (!q) return;
  $('#search-status').textContent = '正在检索…';
  timer = setTimeout(async () => {
    try {
      const rows = await index(),
        word = q.toLowerCase();
      const rank = (row) =>
        [row.title, row.text, row.doc, row.terms, row.version].findIndex((t) =>
          t.toLowerCase().includes(word),
        );
      const hits = rows
        .map((row) => ({ row, rank: rank(row) }))
        .filter((x) => x.rank >= 0)
        .sort((a, b) => a.rank - b.rank)
        .map((x) => x.row);
      let extra = [];
      try {
        extra = await fullText(q);
      } catch {
        engine = null;
      }
      if (ticket !== serial) return;
      const offline = read('offline', []);
      const available = (row) =>
        navigator.onLine || offline.some((id) => row.url.startsWith(base + '/r/' + id + '/'));
      const urls = new Set(),
        unique = [...hits, ...extra]
          .filter(available)
          .filter((r) => !urls.has(r.url) && urls.add(r.url));
      matches.replaceChildren(...unique.slice(0, 50).map(item));
      $('#search-status').textContent = unique.length
        ? '找到 ' + unique.length + ' 项'
        : '未找到匹配卡片';
    } catch {
      if (ticket === serial) $('#search-status').textContent = '索引读取失败，请重试。';
    }
  }, 100);
}
query.oninput = search;
$('#search-form').onsubmit = (e) => {
  e.preventDefault();
  search();
};
document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !e.ctrlKey &&
    !e.metaKey &&
    !e.altKey &&
    !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)
  ) {
    e.preventDefault();
    query.focus();
  }
});
function filter() {
  for (const shelf of document.querySelectorAll('.shelf')) {
    for (const a of shelf.querySelectorAll('.topic'))
      a.hidden = Boolean(
        (!navigator.onLine && !read('offline', []).includes(a.dataset.doc)) ||
        ($('#tag').value && !JSON.parse(a.dataset.tags).includes($('#tag').value)) ||
        (onlySaved && !read('favorites', []).includes(a.dataset.doc)),
      );
    shelf.hidden = Boolean(
      ($('#category').value && shelf.dataset.category !== $('#category').value) ||
      !shelf.querySelector('.topic:not([hidden])'),
    );
  }
  $('#catalog-empty').hidden = Boolean(document.querySelector('.shelf:not([hidden])'));
}
$('#category').onchange = $('#tag').onchange = filter;
$('#saved').onclick = () => {
  onlySaved = !onlySaved;
  $('#saved').setAttribute('aria-pressed', onlySaved);
  filter();
};
async function personal() {
  const ids = [...read('pins', []), ...read('recent', [])];
  if (!ids.length) return;
  const rows = await index(),
    list = $('#personal ul');
  for (const key of ids) {
    const [id, card] = key.split('#');
    const prefix = base + '/r/' + id + '/';
    const row = rows.find((r) =>
      card ? r.url === prefix + '#' + card : r.url.startsWith(prefix + '#'),
    );
    if (!row) continue;
    const a = document.createElement('a'),
      li = document.createElement('li');
    a.href = card ? row.url : prefix;
    a.textContent = card ? row.doc + ' → ' + row.title : row.doc;
    li.append(a);
    list.append(li);
  }
  $('#personal').hidden = !list.children.length;
}
window.addEventListener('offline', filter);
window.addEventListener('online', filter);
filter();
personal().catch(() => {});
query.value = new URL(location.href).searchParams.get('q') || '';
search();
