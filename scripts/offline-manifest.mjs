import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const files = await readdir('dist', { recursive: true, withFileTypes: true });
const resources = files
  .filter((f) => f.isFile())
  .map((f) => (f.parentPath + '/' + f.name).split('dist/').at(-1))
  .filter(
    (p) =>
      p.startsWith('_astro/') ||
      p.startsWith('pagefind/') ||
      ['index.html', 'cards.json', 'build.json', 'favicon.svg', 'manifest.webmanifest'].includes(p),
  )
  .sort();
const digest = createHash('sha256');
for (const path of resources) digest.update(await readFile('dist/' + path));
await writeFile(
  'dist/offline.json',
  JSON.stringify({
    version: digest.digest('hex').slice(0, 16),
    resources: resources.map((p) => (p === 'index.html' ? './' : p)),
  }),
);
