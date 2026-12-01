import { published } from '../lib/library.mjs';
import { cardsOf } from '../lib/reference.mjs';
import { categories, href } from '../lib/site.mjs';
export const GET = () =>
  Response.json(
    published().flatMap((doc) => {
      const d = doc.data;
      return cardsOf(doc).map((c) => ({
        url: href('r/' + d.id + '/#' + c.id),
        doc: d.title,
        title: c.title,
        version: d.version,
        text: c.text,
        terms: [d.category, categories[d.category], ...d.aliases, ...d.tags]
          .filter(Boolean)
          .join(' '),
      }));
    }),
  );
