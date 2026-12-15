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

  const origin = 'https://sava.kr';
  const p0 = (d.photos || []).find(p => p && p.u);
  const img = p0 ? origin + p0.u : origin + '/img/card-share-shop.jpg';
  const title = (d.name || '싸바 홈페이지') + (d.kick ? ' — ' + d.kick : '');
  const desc = String(d.sub || d.band || '').replace(/\n/g, ' ');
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
<meta name="theme-color" content="#ffffff">
<link rel="stylesheet" href="/css/hp.css?v=4">
<link rel="stylesheet" href="/css/hpx.css?v=2">
<link rel="stylesheet" href="/css/hpf.css?v=3">
<link rel="stylesheet" href="/css/hpb.css?v=1">
<link rel="stylesheet" href="/css/hps.css?v=1">
<link rel="stylesheet" href="/css/hpm.css?v=2">
</head><body class="hp-pub">
<div id="hp"></div>
<script>window.HP_ID=${JSON.stringify(slug)};window.HP_D=${data};</script>
<script src="/js/hp.js?v=8"></script>
<script src="/js/hpx.js?v=2"></script>
<script>SavaHP.publicPage(document.getElementById('hp'), window.HP_D, window.HP_ID);</script>
</body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
