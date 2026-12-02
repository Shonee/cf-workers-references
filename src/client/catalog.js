import { read, write, toggle } from './storage.js';
import { cardIndex } from './search-index.js';

const $ = (s) => document.querySelector(s);
const base = document.documentElement.dataset.base || '';
const categorySelect = $('#category');
const tagSelect = $('#tag');
const savedButton = $('#saved');
const resetButton = $('#reset-filters');
const offlineBanner = $('#offline-banner');
const personalSection = $('#personal');
const pinsBox = $('[data-personal-pins]');
const recentBox = $('[data-personal-recent]');
const clearRecentBtn = $('#clear-recent');

const allTagOptions = [...tagSelect.options].slice(1).map((opt) => opt.value);
let onlySaved = false;

function syncUrl() {
  const url = new URL(location.href);
  if (categorySelect.value) url.searchParams.set('category', categorySelect.value);
  else url.searchParams.delete('category');
  if (tagSelect.value) url.searchParams.set('tag', tagSelect.value);
  else url.searchParams.delete('tag');
  if (onlySaved) url.searchParams.set('saved', '1');
  else url.searchParams.delete('saved');
  if (url.href !== location.href) history.replaceState(history.state, '', url);
}

function syncTagOptions() {
  const category = categorySelect.value;
  const available = new Set();
  for (const entry of document.querySelectorAll('.topics-grid li')) {
    if (category && entry.dataset.category !== category) continue;
    for (const t of JSON.parse(entry.querySelector('.topic').dataset.tags)) {
      available.add(t);
    }
  }
  const previous = tagSelect.value;
  tagSelect.replaceChildren(new Option('全部标签', ''));
  for (const t of allTagOptions) {
    if (available.has(t)) tagSelect.append(new Option(t, t));
  }
  tagSelect.value = available.has(previous) ? previous : '';
}

function filter(updateUrl = true) {
  const category = categorySelect.value;
  const tag = tagSelect.value;
  const offline = read('offline', []);
  const favorites = read('favorites', []);
  let visible = 0;
  for (const entry of document.querySelectorAll('.topics-grid li')) {
    const topic = entry.querySelector('.topic');
    const { doc, tags } = topic.dataset;
    const isOfflineSaved = offline.includes(doc);
    topic.dataset.offline = String(isOfflineSaved);
    entry.hidden = Boolean(
      (category && entry.dataset.category !== category) ||
      (tag && !JSON.parse(tags).includes(tag)) ||
      (onlySaved && !favorites.includes(doc)) ||
      (!navigator.onLine && !isOfflineSaved),
    );
    if (!entry.hidden) visible++;
  }
  if (offlineBanner) offlineBanner.hidden = navigator.onLine;
  $('#topic-count').textContent = visible + ' 个主题';
  $('#catalog-empty').hidden = visible > 0;
  if (updateUrl) syncUrl();
}

categorySelect.onchange = () => {
  syncTagOptions();
  filter();
};
tagSelect.onchange = () => filter();
savedButton.onclick = () => {
  onlySaved = !onlySaved;
  savedButton.setAttribute('aria-pressed', String(onlySaved));
  filter();
};
if (resetButton) {
  resetButton.onclick = () => {
    categorySelect.value = '';
    syncTagOptions();
    tagSelect.value = '';
    onlySaved = false;
    savedButton.setAttribute('aria-pressed', 'false');
    filter();
  };
}

let cachedRows = null;
async function renderPersonal() {
  const pins = read('pins', []);
  const recent = read('recent', []);
  if (!pins.length && !recent.length) {
    personalSection.hidden = true;
    return;
  }
  const rows = (cachedRows ??= await cardIndex());
  const pinsList = pinsBox.querySelector('ul');
  const recentList = recentBox.querySelector('ul');
  pinsList.replaceChildren();
  recentList.replaceChildren();

  for (const key of pins) {
    const [id, card] = key.split('#');
    if (!card) continue;
    const prefix = base + '/r/' + id + '/';
    const row = rows.find((r) => r.url === prefix + '#' + card);
    if (!row) continue;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = row.url;
    a.textContent = row.doc + ' → ' + row.title;
    const unpin = document.createElement('button');
    unpin.type = 'button';
    unpin.className = 'unpin-btn';
    unpin.setAttribute('aria-label', '取消固定 · ' + row.title);
    unpin.title = '取消固定';
    unpin.textContent = '×';
    unpin.onclick = () => {
      toggle('pins', key);
      renderPersonal().catch(() => {});
    };
    li.append(a, unpin);
    pinsList.append(li);
  }

  for (const id of recent) {
    const prefix = base + '/r/' + id + '/';
    const row = rows.find((r) => r.url.startsWith(prefix + '#'));
    if (!row) continue;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = prefix;
    a.textContent = row.doc;
    li.append(a);
    recentList.append(li);
  }

  pinsBox.hidden = !pinsList.children.length;
  recentBox.hidden = !recentList.children.length;
  personalSection.hidden = pinsBox.hidden && recentBox.hidden;
}

if (clearRecentBtn) {
  clearRecentBtn.onclick = () => {
    write('recent', []);
    renderPersonal().catch(() => {});
  };
}

window.addEventListener('offline', () => filter(false));
window.addEventListener('online', () => filter(false));

const params = new URL(location.href).searchParams;
const requestedCategory = params.get('category');
if (
  requestedCategory &&
  [...categorySelect.options].some((option) => option.value === requestedCategory)
) {
  categorySelect.value = requestedCategory;
}
syncTagOptions();
const requestedTag = params.get('tag');
if (requestedTag && [...tagSelect.options].some((option) => option.value === requestedTag)) {
  tagSelect.value = requestedTag;
}
if (params.get('saved') === '1') {
  onlySaved = true;
  savedButton.setAttribute('aria-pressed', 'true');
}
filter(false);
renderPersonal().catch(() => {});
