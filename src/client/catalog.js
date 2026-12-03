import { read } from './storage.js';

const offlineBanner = document.querySelector('#offline-banner');

function refreshCatalog() {
  const offline = read('offline', []);
  const online = navigator.onLine;
  for (const section of document.querySelectorAll('.category-section')) {
    let visible = 0;
    for (const entry of section.querySelectorAll('.topics-grid li')) {
      const topic = entry.querySelector('.topic');
      const isOfflineSaved = offline.includes(topic.dataset.doc);
      topic.dataset.offline = String(isOfflineSaved);
      entry.hidden = !online && !isOfflineSaved;
      if (!entry.hidden) visible++;
    }
    section.hidden = visible === 0;
  }
  if (offlineBanner) offlineBanner.hidden = online;
}

window.addEventListener('offline', refreshCatalog);
window.addEventListener('online', refreshCatalog);

const requestedCategory = new URL(location.href).searchParams.get('category');
if (requestedCategory) {
  document.getElementById('cat-' + requestedCategory)?.scrollIntoView({ block: 'start' });
}
refreshCatalog();
