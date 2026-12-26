// 657 네이버 서치어드바이저·구글 서치 콘솔에 내는 사이트맵 — 공개된 가게 홈페이지(sava.kr/<가게주소>)를 저절로 모두 담음
// '홈페이지 준비 중' 빈 화면은 빼고, 사진 한 장씩 같이 알려 이미지 검색에도 나오게
import { RESERVED, SAME, seoReady } from './api/hp/[[id]].js';

const ORIGIN = 'https://sava.kr';
const STATIC = [['/', 'daily', '1.0'], ['/sajang/', 'weekly', '0.8']];
const x = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const day = t => new Date(t || Date.now()).toISOString().slice(0, 10);

export async function listPublic(db) {
  let rows = [];
  try { rows = (await db.prepare('SELECT id, d, at FROM hp ORDER BY at DESC LIMIT 5000').all()).results || []; } catch (e) { rows = []; }
  const out = [];
  for (const r of rows) {
    if (!/^[a-z0-9-]{3,30}$/.test(r.id) || RESERVED.indexOf(r.id) > -1 || SAME[r.id]) continue; // 예전 주소는 빼기
    let d; try { d = JSON.parse(r.d); } catch (e) { continue; }
    if (!seoReady(d)) continue;
    const p = (d.photos || []).concat(d.album || []).find(p => p && p.u && !/^(data|blob):/.test(p.u));
    out.push({ id: r.id, at: r.at, d, img: p ? (/^https?:/.test(p.u) ? p.u : ORIGIN + p.u) : '' });
  }
  return out;
}

export async function onRequest({ env }) {
  const shops = env.DB ? await listPublic(env.DB) : [];
  const urls = STATIC.map(([u, f, pr]) => `<url><loc>${ORIGIN}${u}</loc><changefreq>${f}</changefreq><priority>${pr}</priority></url>`)
    .concat(shops.map(s => `<url><loc>${ORIGIN}/${x(s.id)}</loc><lastmod>${day(s.at)}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>` +
      (s.img ? `<image:image><image:loc>${x(s.img)}</image:loc><image:title>${x(s.d.name || '')}</image:title></image:image>` : '') + '</url>'));
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls.join('\n') + '\n</urlset>\n';
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=600' } });
}
