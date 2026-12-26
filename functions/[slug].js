// 싸바 홈페이지 주소 sava.kr/영어이름 (12-14 대표님) — 만든 홈페이지가 있으면 그 화면, 없으면 원래대로(다른 싸바 화면 그대로)
import { RESERVED, SAME, getSite, seoOf, seoReady } from './api/hp/[[id]].js';

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const slug = String(params.slug || '');
  // 싸바가 쓰는 주소·파일(점 있는 것)은 건드리지 않고 바로 넘김
  if (request.method !== 'GET' || !/^[a-z0-9-]{3,30}$/.test(slug) || RESERVED.indexOf(slug) > -1 || !env.DB) return ctx.next();
  const row = await getSite(env.DB, slug);
  if (!row) return ctx.next();
  let d; try { d = JSON.parse(row.d); } catch (e) { return ctx.next(); }

  // 664 영업용: sava.kr/<가게>?look=xh → 새 모양 12가지를 그 가게 내용으로 미리 보기 (저장 안 함, 검색엔진 안 잡힘)
  const look = new URL(request.url).searchParams.get('look') || '';
  if (LOOKS.some(x => x[0] === look)) return new Response(hpPage(slug, Object.assign({}, d, { skin: look }), { look }), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
  return new Response(hpPage(slug, d), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

// 657 검색 로봇·글자만 읽는 화면용 본문 (화면이 열리면 hp.js가 예쁜 화면으로 바로 바꿈)
function ssr(d, S, addr) {
  const hid = k => (d.hide || []).indexOf(k) > -1; // 680 뺀 챕터는 검색 글에서도 뺌
  d = Object.assign({}, d, hid('sig') ? { sig: [] } : {}, hid('menu') ? { menu: [] } : {}, hid('svc') ? { svc: [] } : {}, hid('faq') ? { faq: [] } : {}, hid('story') ? { story: '' } : {}, hid('where') ? { way: '', park: '' } : {}, hid('np') ? { np: {} } : {});
  const L = (a, f) => { const seen = {}; return (a || []).filter(r => r && r.some(x => x) && !seen[r[0]] && (seen[r[0]] = 1)).slice(0, 30).map(f).join(''); };
  const menu = L((d.sig || []).map(r => [r[0], r[1], r[2]]).concat((d.menu || []).map(r => [r[1] || r[0], r[0] && r[1] ? r[0] : '', r[2]])).concat((d.svc || []).map(r => [r[0], r[1], r[2]])), r => '<li>' + esc(r[0]) + (r[1] ? ' — ' + esc(r[1]) : '') + (r[2] ? ' · ' + esc(r[2]) : '') + '</li>');
  const faq = L(d.faq, r => '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>');
  const story = String(d.story || '').trim();
  return '<article class="hp-ssr"><h1>' + esc(S.core) + '</h1>' + ((S.q || []).length ? '<p>' + S.q.map(esc).join(' · ') + '</p>' : '') + (d.kick ? '<p><b>' + esc(d.kick) + '</b></p>' : '') +
    (d.sub ? '<p>' + esc(d.sub).replace(/\n/g, '<br>') + '</p>' : '') +
    (menu ? '<h2>' + ({ beauty: '시술·가격', academy: '과목', shop: '상품' }[d.ind] || '메뉴') + '</h2><ul>' + menu + '</ul>' : '') +
    (story ? '<h2>' + esc(d.storyTitle || '우리 이야기') + '</h2><p>' + esc(story.slice(0, 1500)).replace(/\n/g, '<br>') + '</p>' : '') +
    '<h2>오시는 길 · 영업시간</h2><ul>' + (addr ? '<li>주소 ' + esc(addr) + '</li>' : '') + (d.way ? '<li>' + esc(d.way) + '</li>' : '') + (d.hours ? '<li>' + esc(d.hours) + '</li>' : '') + (d.off ? '<li>쉬는 날 ' + esc(d.off) + '</li>' : '') + (d.park ? '<li>' + esc(d.park) + '</li>' : '') + (d.phone ? '<li>전화 <a href="tel:' + esc(String(d.phone).replace(/[^0-9+]/g, '')) + '">' + esc(d.phone) + '</a></li>' : '') + '</ul>' +
    (faq ? '<h2>자주 묻는 질문</h2><dl>' + faq + '</dl>' : '') +
    ((d.np || {}).url ? '<p><a href="' + esc(d.np.url) + '" rel="noopener">네이버 플레이스에서 보기</a></p>' : '') + '</article>';
}

// 664 새 모양 12가지 미리 보기 순서 (js/hp.js SKINS_X 와 같은 차례)
const LOOKS = [['xa', '쇼룸 타일', '애플'], ['xn', '풀사진 임팩트', '나이키'], ['xh', '크림 오렌지', '에르메스'], ['xc', '블랙 앤 화이트', '샤넬'], ['xv', '브라운 베이지', '루이비통'], ['xd', '그레이 두 문', '디올'], ['xg', '딥 그린 버건디', '구찌'], ['xp', '화이트 갈래 탭', '프라다'], ['xb', '선명 그린', '보테가 베네타'], ['xr', '트렌치 베이지', '버버리'], ['xj', '크림 블랙', '조말론'], ['xl', '플라워 핑크', '리버티 런던'], ['ya', '쇼룸 전체 구성', '애플'], ['yn', '스포츠 전체 구성', '나이키'], ['yh', '장인 전체 구성', '에르메스'], ['yc', '모노 전체 구성', '샤넬'], ['yv', '여행 전체 구성', '루이비통'], ['yd', '두 문 전체 구성', '디올'], ['yg', '클래식 전체 구성', '구찌'], ['yp', '갈래 탭 전체 구성', '프라다'], ['yb', '사진 모자이크 전체 구성', '보테가 베네타'], ['yr', '런던 전체 구성', '버버리'], ['yj', '선물 상자 전체 구성', '조말론'], ['yl', '백화점 전체 구성', '리버티 런던']];
function lookBar(slug, look) {
  const i = LOOKS.findIndex(x => x[0] === look), n = LOOKS.length;
  const u = k => '/' + slug + (k ? '?look=' + k : '');
  const prev = LOOKS[(i + n - 1) % n][0], next = LOOKS[(i + 1) % n][0];
  return '<style>body.hp-look{padding-top:58px}body.hp-look .hp .top{top:58px}.hp-lookbar{position:fixed;left:0;right:0;top:0;z-index:9999;height:58px;display:flex;align-items:center;gap:8px;padding:0 10px;background:#97090E;color:#fff;font:700 15px/1.2 -apple-system,"Apple SD Gothic Neo",sans-serif;box-shadow:0 2px 12px rgba(0,0,0,.25)}' +
    '.hp-lookbar a{flex:none;display:grid;place-items:center;min-width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;text-decoration:none;font-size:20px}.hp-lookbar .m{flex:1;text-align:center;min-width:0}.hp-lookbar .m small{display:block;font-size:12px;font-weight:600;opacity:.85}.hp-lookbar .m b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#FFE58A;font-size:16px}.hp-lookbar a.x{font-size:13px;padding:0 10px;background:#fff;color:#97090E}</style>' +
    '<div class="hp-lookbar"><a href="' + u(prev) + '" aria-label="앞 모양">‹</a><div class="m"><small>🎨 새 모양 미리 보기 ' + (i + 1) + ' / ' + n + '</small><b>' + esc(LOOKS[i][1]) + '</b></div><a href="' + u(next) + '" aria-label="다음 모양">›</a><a class="x" href="' + u('') + '">원래 모양</a></div>' +
    '<script>document.body.classList.add("hp-look");try{if(localStorage.getItem("sava-full")==="1"){var b=document.querySelector(".hp-lookbar .m b");b.textContent=' + JSON.stringify(LOOKS[i][2] + '식 · ') + '+b.textContent}}catch(e){}</script>';
}

// 12-16 관리인 탭 홈페이지 보관함 미리 보기도 같은 화면을 씀 (opts.preview: 맨 위 '미리 보기' 띠, 검색엔진 안 잡힘)
export function hpPage(slug, d, opts) {
  opts = opts || {};
  const origin = 'https://sava.kr';
  const p0 = (d.photos || []).find(p => p && p.u);
  const img = p0 && !/^(data|blob):/.test(p0.u) ? (/^https?:/.test(p0.u) ? p0.u : origin + p0.u) : origin + '/img/card-share-shop.jpg';
  // 657 네이버 검색: 제목·설명 = 동네 + 업종 + 가게 이름 (예: 논현 쌈밥 영암집)
  const S = seoOf(d, slug), title = S.title, desc = S.desc;
  const addr = [d.addr, d.addr2].filter(Boolean).join(' ');
  const TYPE = { food: 'Restaurant', beauty: 'HairSalon', shop: 'Store', academy: 'EducationalOrganization' }[d.ind] || 'LocalBusiness';
  const abs = u => !u ? '' : /^https?:/.test(u) ? u : origin + u;
  const pics = (d.photos || []).concat(d.album || []).filter(p => p && p.u && !/^(data|blob):/.test(p.u)).slice(0, 10).map(p => abs(p.u));
  const ld = { '@context': 'https://schema.org', '@type': TYPE, name: d.name || '', url: origin + '/' + slug, image: pics };
  if (S.core !== d.name) ld.alternateName = S.core;
  if (desc) ld.description = desc;
  if (d.phone) ld.telephone = String(d.phone);
  if (addr) { // "서울 강남구 강남대로124길 49" → 시·구 따로 (지도·검색이 동네를 알아보게)
    const m = String(d.addr || '').match(/^(\S+[시도]|서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)\s+(\S+[시군구])?/);
    ld.address = { '@type': 'PostalAddress', streetAddress: addr, addressCountry: 'KR' };
    if (m) { ld.address.addressRegion = m[1]; if (m[2]) ld.address.addressLocality = m[2]; }
  }
  if (S.area) ld.areaServed = S.area;
  if (d.ind === 'food' && S.cat && S.cat !== '맛집') ld.servesCuisine = S.cat;
  const oh = /[(（]|토|일요|주말|평일|월|화|수|목|금/.test(String(d.hours || '').replace(/^매일/, '')) ? null : String(d.hours || '').match(/^매일\s*(\d{1,2}:\d{2})\s*[–~-]\s*(\d{1,2}:\d{2})/); // 시간표 형식으로 읽히는 것만
  if (oh) ld.openingHours = 'Mo-Su ' + oh[1].padStart(5, '0') + '-' + (oh[2] === '24:00' ? '23:59' : oh[2].padStart(5, '0'));
  const sameAs = Object.values(d.links || {}).concat([(d.np || {}).url]).filter(v => /^https?:\/\//.test(String(v || ''))); // 649: 네이버 플레이스도
  if (sameAs.length) ld.sameAs = sameAs;
  if ((d.np || {}).url) ld.hasMap = d.np.url;
  const hidM = k => (d.hide || []).indexOf(k) > -1 ? [] : d[k] || [];
  const offer = hidM('sig').concat(hidM('menu')).filter(r => r && r[0]).slice(0, 30);
  if (d.ind === 'food' && offer.length) ld.hasMenu = { '@type': 'Menu', hasMenuSection: { '@type': 'MenuSection', name: '메뉴', hasMenuItem: offer.map(r => { const nm = d.sig && d.sig.indexOf(r) > -1 ? r[0] : (r[1] || r[0]); const pr = String(r[2] || '').replace(/[^0-9]/g, ''); const o = { '@type': 'MenuItem', name: nm }; if (pr) o.offers = { '@type': 'Offer', price: pr, priceCurrency: 'KRW' }; return o; }) } };
  const ldJson = JSON.stringify(ld).replace(/</g, '\\u003c');
  const data = JSON.stringify(Object.assign({}, d, { qs: S.q || [] })).replace(/</g, '\\u003c'); // 668 손님 화면 아래 '이렇게 찾아요' 줄
  const html = `<!DOCTYPE html>
<html lang="ko"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">${(S.q || []).length ? '\n<meta name="keywords" content="' + esc(S.q.join(', ')) + '">' : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="싸바">
<meta property="og:locale" content="ko_KR">
<meta property="og:url" content="${origin}/${SAME[slug] || slug}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="${origin}/${SAME[slug] || slug}">
<meta name="theme-color" content="#ffffff">${opts.preview || opts.look || SAME[slug] || !seoReady(d) ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<script type="application/ld+json">${ldJson}</script>
<style>.hp-ssr{max-width:640px;margin:0 auto;padding:28px 20px;font:17px/1.65 -apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#222;word-break:keep-all}.hp-ssr h1{font-size:26px;margin:0 0 8px}.hp-ssr h2{font-size:19px;margin:22px 0 6px}.hp-ssr a{color:#97090E}</style>
<link rel="stylesheet" href="/css/hp.css?v=4">
<link rel="stylesheet" href="/css/hpx.css?v=6">
<link rel="stylesheet" href="/css/hpf.css?v=3">
<link rel="stylesheet" href="/css/hpb.css?v=2">
<link rel="stylesheet" href="/css/hps.css?v=1">
<link rel="stylesheet" href="/css/hpm.css?v=3">
<link rel="stylesheet" href="/css/hpz.css?v=2">
<link rel="stylesheet" href="/css/hpy.css?v=1">
</head><body class="hp-pub">
${opts.look ? lookBar(slug, opts.look) : ''}<div id="hp">${ssr(d, S, addr)}</div>
<script>window.HP_ID=${JSON.stringify(slug)};window.HP_D=${data};</script>
<script src="/js/nplace.js?v=1"></script>
<script src="/js/hp.js?v=20"></script>
<script src="/js/hpx.js?v=4"></script>
<script>SavaHP.publicPage(document.getElementById('hp'), window.HP_D, window.HP_ID);</script>
</body></html>`;
  return html;
}
