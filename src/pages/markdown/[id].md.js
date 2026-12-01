import { published } from '../../lib/library.mjs';
export function getStaticPaths() {
  return published().map((doc) => ({ params: { id: doc.data.id }, props: { raw: doc.raw } }));
}
export function GET({ props }) {
  return new Response(props.raw, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
}
