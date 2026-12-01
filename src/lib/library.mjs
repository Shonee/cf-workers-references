import { readdirSync, readFileSync } from 'node:fs';
import { parseReference, isPublished } from './reference.mjs';

export function loadLibrary(dir = 'content/references') {
  const docs = readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((file) => {
      try {
        const doc = parseReference(readFileSync(dir + '/' + file, 'utf8'));
        if (file !== doc.data.id + '.md') throw Error('文件名必须匹配文档 ID');
        return doc;
      } catch (error) {
        throw Error(file + ' · ' + error.message);
      }
    });
  return docs;
}
export const published = () => loadLibrary().filter(isPublished);
