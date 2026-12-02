const prefix = 'ref-offline:' + self.registration.scope + ':';
self.addEventListener('install', (e) => e.waitUntil(self.skipWaiting()));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
const resolve = (p) => new URL(p, self.registration.scope).href;

async function pruneUnusedAssets() {
  const keys = await caches.keys();
  const remaining = keys.filter(
    (k) => k.startsWith(prefix) && !k.startsWith(prefix + 'assets:'),
  );
  for (const key of keys) {
    if (
      key.startsWith(prefix + 'assets:') &&
      !remaining.some((k) => k.split(':').at(-1) === key.split(':').at(-1))
    ) {
      await caches.delete(key);
    }
  }
}

async function save(id) {
  const response = await fetch(resolve('offline.json'), { cache: 'no-store' });
  if (!response.ok) throw Error('无法读取离线清单');
  const manifest = await response.json(),
    shared = prefix + 'assets:' + manifest.version;
  const cache = await caches.open(shared);
  const resources = manifest.resources.map(resolve);
  if (resources.some((url) => !url.startsWith(self.registration.scope)))
    throw Error('资源路径错误');
  const missing = [];
  for (const url of resources) if (!(await cache.match(url))) missing.push(url);
  await cache.addAll(missing);
  const name = prefix + id + ':' + manifest.version,
    topic = await caches.open(name);
  await topic.addAll([resolve('r/' + id + '/'), resolve('markdown/' + id + '.md')]);
  const keys = await caches.keys();
  for (const key of keys)
    if (key.startsWith(prefix + id + ':') && key !== name) await caches.delete(key);
  await pruneUnusedAssets();
}

async function remove(id) {
  const keys = await caches.keys();
  for (const key of keys) {
    if (key.startsWith(prefix + id + ':')) await caches.delete(key);
  }
  await pruneUnusedAssets();
}

async function matchCaches(request) {
  for (const key of (await caches.keys()).reverse()) {
    if (!key.startsWith(prefix)) continue;
    const response = await (await caches.open(key)).match(request, { ignoreSearch: true });
    if (response) return response;
  }
  return null;
}

async function fetchWithTimeout(request, ms = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(request, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

let pending = Promise.resolve();
self.addEventListener('message', (e) => {
  const type = e.data?.type;
  if (!['save', 'delete'].includes(type) || !/^[a-z][a-z0-9-]{0,79}$/.test(e.data.id)) return;
  pending = pending
    .catch(() => {})
    .then(() => (type === 'save' ? save(e.data.id) : remove(e.data.id)));
  e.waitUntil(
    pending.then(
      () => e.ports[0].postMessage(true),
      () => e.ports[0].postMessage(false),
    ),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const relPath = e.request.url.slice(self.registration.scope.length);
  const isImmutableAsset = relPath.startsWith('_astro/');
  e.respondWith(
    (async () => {
      if (isImmutableAsset) {
        const cached = await matchCaches(e.request);
        if (cached) return cached;
      }
      try {
        return await fetchWithTimeout(e.request);
      } catch {
        const cached = await matchCaches(e.request);
        if (cached) return cached;
        return new Response('此主题尚未保存到离线资料。', {
          status: 503,
          headers: { 'content-type': 'text/plain; charset=utf-8' },
        });
      }
    })(),
  );
});
