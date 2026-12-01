import { read } from './storage.js';
import { cardIndex } from './search-index.js';
const $ = (s) => document.querySelector(s);
const base = document.documentElement.dataset.base || '';
let onlySaved = false;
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
