const base = document.documentElement.dataset.base || '';
let exact, engine;
export function cardIndex() {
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
export async function fullText(q) {
  if (import.meta.env.DEV) return [];
  const path = base + '/pagefind/pagefind.js';
  const pf = await (engine ??= import(/* @vite-ignore */ path).catch((error) => {
    engine = null;
    throw error;
  }));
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
