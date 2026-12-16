// 싸바 홈페이지 주소 sava.kr/영어이름 (12-14 대표님) — 만든 홈페이지가 있으면 그 화면, 없으면 원래대로(다른 싸바 화면 그대로)
import { RESERVED, getSite } from './api/hp/[[id]].js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const slug = String(params.slug || '');
  // 싸바가 쓰는 주소·파일(점 있는 것)은 건드리지 않고 바로 넘김
  if (request.method !== 'GET' || !/^[a-z0-9-]{3,30}$/.test(slug) || RESERVED.indexOf(slug) > -1 || !env.DB) return ctx.next();
  const row = await getSite(env.DB, slug);
  if (!row) return ctx.next();
  let d; try { d = JSON.parse(row.d); } catch (e) { return ctx.next(); }

  return new Response(hpPage(slug, d), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

// 12-16 관리인 탭 홈페이지 보관함 미리 보기도 같은 화면을 씀 (opts.preview: 맨 위 '미리 보기' 띠, 검색엔진 안 잡힘)
export function hpPage(slug, d, opts) {
  opts = opts || {};
  const origin = 'https://sava.kr';
  const p0 = (d.photos || []).find(p => p && p.u);
  const img = p0 && !/^(data|blob):/.test(p0.u) ? (/^https?:/.test(p0.u) ? p0.u : origin + p0.u) : origin + '/img/card-share-shop.jpg';
  const title = (d.name || '싸바 홈페이지') + (d.kick ? ' — ' + d.kick : '');
  // 646 벤치마킹(윅스 SEO·구글 비즈니스 프로필): 소개 글이 비어도 검색에 이름·주소·전화가 잡히게
  const addr = [d.addr, d.addr2].filter(Boolean).join(' ');
  const desc = (String(d.sub || d.band || '').replace(/\s+/g, ' ').trim() || [d.name, addr, d.hours, d.phone].filter(Boolean).join(' · ')).slice(0, 160);
  const TYPE = { food: 'Restaurant', beauty: 'BeautySalon', shop: 'Store', academy: 'EducationalOrganization' }[d.ind] || 'LocalBusiness';
  const abs = u => !u ? '' : /^https?:/.test(u) ? u : origin + u;
  const ld = { '@context': 'https://schema.org', '@type': TYPE, name: d.name || '', url: origin + '/' + slug, image: (d.photos || []).filter(p => p && p.u && !/^(data|blob):/.test(p.u)).slice(0, 6).map(p => abs(p.u)) };
  if (desc) ld.description = desc;
  if (d.phone) ld.telephone = String(d.phone);
  if (addr) ld.address = { '@type': 'PostalAddress', streetAddress: addr, addressCountry: 'KR' };
  if (d.hours) ld.openingHours = String(d.hours).replace(/\s+/g, ' ').slice(0, 120);
  const sameAs = Object.values(d.links || {}).concat([(d.np || {}).url]).filter(v => /^https?:\/\//.test(String(v || ''))); // 649: 네이버 플레이스도
  if (sameAs.length) ld.sameAs = sameAs;
  const ldJson = JSON.stringify(ld).replace(/</g, '\\u003c');
  const data = JSON.stringify(d).replace(/</g, '\\u003c');
  const html = `<!DOCTYPE html>
<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${origin}/${slug}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<link rel="canonical" href="${origin}/${slug}">
<meta name="theme-color" content="#ffffff">${opts.preview ? '<meta name="robots" content="noindex, nofollow">' : ''}
<script type="application/ld+json">${ldJson}</script>
<link rel="stylesheet" href="/css/hp.css?v=4">
<link rel="stylesheet" href="/css/hpx.css?v=3">
<link rel="stylesheet" href="/css/hpf.css?v=3">
<link rel="stylesheet" href="/css/hpb.css?v=2">
<link rel="stylesheet" href="/css/hps.css?v=1">
<link rel="stylesheet" href="/css/hpm.css?v=3">
</head><body class="hp-pub">
<div id="hp"><noscript><h1>${esc(d.name || '')}</h1><p>${esc(desc)}</p>${d.phone ? '<p>전화 ' + esc(d.phone) + '</p>' : ''}${addr ? '<p>주소 ' + esc(addr) + '</p>' : ''}</noscript></div>
<script>window.HP_ID=${JSON.stringify(slug)};window.HP_D=${data};</script>
<script src="/js/nplace.js?v=1"></script>
<script src="/js/hp.js?v=12"></script>
<script src="/js/hpx.js?v=3"></script>
<script>SavaHP.publicPage(document.getElementById('hp'), window.HP_D, window.HP_ID);</script>
</body></html>`;
  return html;
}
