import { loadLibrary } from '../src/lib/library.mjs';
import { cardsOf, isPublished } from '../src/lib/reference.mjs';
const docs = loadLibrary();
console.log(
  '%d documents · %d cards · %d published',
  docs.length,
  docs.flatMap(cardsOf).length,
  docs.filter(isPublished).length,
);
