import { published } from '../src/lib/library.mjs';
const days = Number(process.argv[2] || 180);
if (!Number.isFinite(days) || days < 0) throw Error('核验期限必须为正数或零');
const cutoff = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
for (const { data: d } of published())
  if (!d.last_verified_at || d.last_verified_at <= cutoff)
    console.log(d.id + '\t' + d.version + '\t' + (d.last_verified_at || '待核验'));
