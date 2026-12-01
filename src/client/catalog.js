import { read } from './storage.js';
import { cardIndex } from './search-index.js';
const $ = (s) => document.querySelector(s);
const base = document.documentElement.dataset.base || '';
let onlySaved = false;
function filter() {
  const category = $('#category').value, tag = $('#tag').value;
  const offline = read('offline', []), favorites = read('favorites', []);
  let visible = 0;
  for (const entry of document.querySelectorAll('.topics-grid li')) {
    const { doc, tags } = entry.querySelector('.topic').dataset;
    entry.hidden = Boolean(
      (category && entry.dataset.category !== category) ||
      (tag && !JSON.parse(tags).includes(tag)) ||
      (onlySaved && !favorites.includes(doc)) ||
      (!navigator.onLine && !offline.includes(doc)),
    );
    if (!entry.hidden) visible++;
  }
  $('#topic-count').textContent = visible + ' 个主题';
  $('#catalog-empty').hidden = visible > 0;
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
  const rows = await cardIndex(),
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
const requestedCategory = new URL(location.href).searchParams.get('category');
if (
  requestedCategory &&
  [...$('#category').options].some((option) => option.value === requestedCategory)
) {
  $('#category').value = requestedCategory;
}
filter();
personal().catch(() => {});
