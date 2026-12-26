// 싸바 홈페이지 만들기 (12-14 대표님) — 학원(다음엔 카페·미용실·가게…) 홈페이지를 sava.kr/영어이름 으로
// 내용(d)과 디자인(d.skin)을 따로 둠 → 디자인을 바꿔도 쓴 내용은 그대로.
//   GET  /api/hp/<id>              → { ok, d, at } · 없으면 { none:1, free:true|false }
//   PUT  /api/hp/<id> {d, photos:{0:'data:image/jpeg;base64,…'}}  x-key
//        아직 없는 주소면 처음 저장한 폰이 주인(열쇠를 돌려줌), 그다음부턴 그 열쇠로만 고침. 서버엔 열쇠 해시만.
//   GET  /api/hp/<id>/p/<k>.jpg    → 사진 (R2 VIDEO hp/<id>/<k>.jpg)
//   PUT  /api/hp/<id>?draft=1 {d, photos, note}  x-key(주인 열쇠) 또는 x-admin-key/대표 로그인
//        → 12-16 대표님 '바로 올리지 말고 관리인 탭에 저장': 손님 화면(hp 표)은 그대로 두고 보관함(hp_draft)에만 저장.
//          공개는 관리인 탭(admin/) [🚀 공개하기]로만 (functions/api/admin.js op hppub).
// 주소 이름은 영어 소문자·숫자·- 3~30자, 싸바가 쓰는 주소(app·make·c…)는 못 씀.

import { isAdmin } from '../admin.js';

export const RESERVED = ('admin ai-studio alkkagi app b baduk bv c call chosung css demo docs emo eodiya eye fly fonts functions grow idea img join joo ' +
  'jopjipgetoefl js kimchi letter lucky make match mole my omok ottae pack pang pics pool privacy promo radio react reel rps savabien shoot sound star story ' +
  'survey terms today tools updown api hp mig what www mail help home index sava saba ssaka login logout auth site sites shop store pay order cdn static assets ' +
  'manifest robots sitemap favicon sw new edit 33 auto sajang news reels one').split(' ');
export function slugOk(s) { return /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/.test(s) && !/--/.test(s) && RESERVED.indexOf(s) < 0; }

export const BAD = [/카지노/, /바카라/, /슬롯\s*머신/, /온라인\s*슬롯/, /토토\s*사이트/, /먹튀/, /사설\s*토토/, /도박/, /베팅|배팅/, /급전/, /작업\s*대출/, /무직자\s*대출/, /당일\s*대출/, /신불자\s*대출/, /조건\s*만남/, /출장\s*(안마|마사지)/, /오피\s*(걸|방)/, /비아그라|시알리스/, /필로폰|대마초|마약\s*판매/, /리딩\s*방/, /(수익|원금)\s*보장/, /불법\s*(자금|환전)/, /t\.me\//i, /bit\.ly|tinyurl|han\.gl|me2\.kr|url\.kr|t\.ly\//i];
function textOf(o, out) { out = out || []; if (typeof o === 'string') out.push(o); else if (Array.isArray(o)) o.forEach(x => textOf(x, out)); else if (o && typeof o === 'object') Object.keys(o).forEach(k => textOf(o[k], out)); return out; }

function json(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const ABC = '0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
function rnd(n) { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
async function tooMany(db, key, limit, perSec) {
  await db.prepare('CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)').run();
  const now = Date.now(), r = await db.prepare('SELECT n, until FROM rate WHERE k = ?').bind(key).first();
  if (!r || r.until < now) { await db.prepare('INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)').bind(key, now + perSec * 1000).run(); return false; }
  if (r.n >= limit) return true;
  await db.prepare('UPDATE rate SET n = n + 1 WHERE k = ?').bind(key).run(); return false;
}

// ---- 내용 정리 (글자 수 제한·주소는 http(s)만) ----
const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
function url(v) {
  let u = s(v, 400); if (!u) return '';
  if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
  try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; }
}
const TEXT = { name: 40, en: 40, phone: 30, addr: 80, addr2: 60, way: 80, hours: 60, ann: 80, kick: 60, title: 80, sub: 160, tileBig: 30, tileSmall: 50,
  stat1n: 12, stat1t: 30, stat2n: 12, stat2t: 30, bossTitle: 40, bossSub: 100, band: 100, bandSub: 160, subjTitle: 40, galTitle: 40, galSub: 60, promo: 120, askSub: 120, off: 40, sigTitle: 30, menuTitle: 30, vt: 12, sigSub: 120,
  lead: 80, stat3n: 12, stat3t: 30, svcTitle: 30, goodsTitle: 30,
  park: 200, story: 3000, storyTitle: 30, bentoTitle: 30, finalT: 40, area: 12, cat: 20, q: 160 }; // 657 네이버 검색 동네·업종 // 644 이용 안내·우리 이야기 // 635 미용실 · 636 🛍️
const LISTS = { boss: [2, 8, [20, 100]], subj: [3, 10, [30, 80, 12]], teach: [3, 10, [20, 30, 100]], faq: [2, 10, [80, 300]], sig: [3, 6, [30, 60, 20]], menu: [3, 30, [20, 40, 20]], times: [2, 8, [20, 40]],
  svc: [4, 10, [20, 30, 60, 20]], staff: [3, 6, [20, 20, 60]], rv: [2, 12, [200, 20]],
  news: [3, 10, [40, 30, 600]], video: [2, 20, [300, 60]], // 644 소식·영상 (유튜브 주소 또는 올린 영상)
  items: [7, 30, [20, 40, 100, 20, 12, 300, 16]], // 7번째: 사진 맞춤 'w|50 30' // 644 사진 메뉴 [묶음·이름·설명·가격·딱지·사진] // 635 미용실
  goods: [6, 20, [20, 40, 60, 20, 20, 300]], bn: [3, 3, [30, 40, 300]],
  proof: [2, 4, [12, 30]], kw: [2, 6, [30, 10]], bento: [3, 6, [4, 30, 80]], steps: [2, 4, [30, 80]], pinfo: [2, 10, [20, 300]] }; // 655 신뢰 숫자·좋은 점 막대·벤토 카드·이용 순서 // 636 🛍️ 상품·기획전 배너
const VIDRE = /^\/api\/hp\/[a-z0-9-]+\/v\/[0-9a-zA-Z]{12}\.(mp4|mov|webm)$/;
const VMAX = 60 * 1024 * 1024; // 영상 한 개 60MB (폰 1분쯤)
const PICRE = /^\/(img\/ex\/[a-z0-9-]+\.jpg|api\/hp\/[a-z0-9-]+\/p\/[0-9a-zA-Z]+\.jpg)$/;
const AMEN = ['park', 'wifi', 'group', 'room', 'takeout', 'deliv', 'resv', 'pet', 'kids', 'wheel', 'card', 'zero', 'gift', 'shuttle', 'study', 'lounge'];
function fit(o, p) { if (p.f === 'w') o.f = 'w'; if (/^\d{1,3} \d{1,3}$/.test(p.p || '')) o.p = p.p; const z = Math.round(+p.z); if (z >= 10 && z <= 300 && z !== 100) o.z = z; return o; } // 644 사진 맞춤
export function cleanD(b) {
  b = b || {};
  const ind = b.ind === 'food' ? 'food' : b.ind === 'beauty' ? 'beauty' : b.ind === 'shop' ? 'shop' : 'academy'; // 629: ☕ 먹는 곳 (디자인 fa·fb·fc·fd) · 635: 💇 미용실 (ba·bb·bc·bd)
  const d = { v: 1, ind, skin: /^[xy][nhacvdgpbrjl]$/.test(b.skin) ? b.skin : ind === 'food' ? (/^f[abcde]$/.test(b.skin) ? b.skin : 'fc') : ind === 'beauty' ? (/^b[abcd]$/.test(b.skin) ? b.skin : 'ba') : ind === 'shop' ? (/^s[abcd]$/.test(b.skin) ? b.skin : 'sa') : (/^[abcd]$/.test(b.skin) ? b.skin : 'a') };
  for (const k in TEXT) d[k] = s(b[k], TEXT[k]);
  d.mt = /^(photo|classic|bakery|salon|member)$/.test(b.mt) ? b.mt : ''; // 12-14 메뉴판 템플릿
  for (const k in LISTS) {
    const [w, max, lens] = LISTS[k];
    d[k] = (Array.isArray(b[k]) ? b[k] : []).slice(0, max).map(r => { r = Array.isArray(r) ? r : []; const o = []; for (let i = 0; i < w; i++) o.push(s(r[i], lens[i])); return o; }).filter(r => r.some(x => x));
  }
  d.photos = (Array.isArray(b.photos) ? b.photos : []).slice(0, 6).map(p => {
    p = p || {}; let u = s(p.u, 300);
    if (!/^\/(img\/ex\/[a-z0-9-]+\.jpg|api\/hp\/[a-z0-9-]+\/p\/[0-9a-zA-Z]+\.jpg)$/.test(u)) u = '';
    return fit({ u, c: s(p.c, 30) }, p);
  });
  while (d.photos.length < 6) d.photos.push({ u: '', c: '' });
  // 644: 사진첩 40장 · 메뉴판 사진 6장 (빈 것은 버림)
  const pic = p => { p = p || {}; let u = s(p.u, 300); if (!PICRE.test(u)) u = ''; return fit({ u, c: s(p.c, 40) }, p); };
  d.album = (Array.isArray(b.album) ? b.album : []).slice(0, 100).map(pic); // 빈 칸은 새 사진 자리 — 올린 뒤 뺌
  d.mpic = (Array.isArray(b.mpic) ? b.mpic : []).slice(0, 6).map(pic);
  d.video = d.video.map(r => [VIDRE.test(r[0]) ? r[0] : /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(url(r[0])) ? url(r[0]) : '', r[1]]).filter(r => r[0]);
  d.items = d.items.map(r => { if (!PICRE.test(r[5])) r[5] = ''; if (!/^w?(\|\d{1,3} \d{1,3}(\|\d{2,3})?)?$/.test(r[6])) r[6] = ''; return r; });
  d.albNo = (Array.isArray(b.albNo) ? b.albNo : []).map(x => s(x, 300)).filter(x => PICRE.test(x)).slice(0, 200); // 사진첩에서만 뺀 사진 (680: 저장 때 사라지던 것)
  d.hide = (Array.isArray(b.hide) ? b.hide : []).map(x => s(x, 12)).filter((x, i, a) => /^[a-z]+$/.test(x) && a.indexOf(x) === i).slice(0, 40); // 680 뺀 챕터
  d.amen = (Array.isArray(b.amen) ? b.amen : []).filter(x => AMEN.indexOf(x) > -1).slice(0, 20);
  const L = b.links || {}; d.links = {};
  for (const k of ['home', 'youtube', 'blog', 'insta', 'cafe', 'kakao']) d.links[k] = url(L[k]);
  d.np = { url: url((b.np || {}).url) }; // 649 네이버 플레이스
  const P = b.pay || {}; d.pay = { link: url(P.link), store: url(P.store), book: url(P.book), bank: s(P.bank, 80) };
  d.ex = (Array.isArray(b.ex) ? b.ex : []).slice(0, 80).map(x => s(x, 20)).filter(x => /^[a-zA-Z0-9.]+$/.test(x));
  return d;
}

// 657 네이버·구글 검색에 '논현 쌈밥 영암집'처럼 뜨게: 동네 + 업종 + 가게 이름 (사장님이 비워 두면 저절로)
const IND_W = { food: '맛집', beauty: '미용실', academy: '학원', shop: '가게' };
// 첫 가게 5곳 업종 말 (사장님이 '검색 업종' 칸을 채우면 그것이 먼저)
const SEO_SEED = { 'apgujeong-suncheonman': '생선구이', yeongamjip: '쌈밥', jogwang: '훠궈', 'bonbe-seongsu': '미용실', jopjipge: '토플학원' };
// 668 대표님 '압구정 맛집 순천만 이런 거 등록되나?': 손님이 검색창에 치는 말 (사장님 칸 q, 비면 첫 가게는 이 말)
const Q_SEED = {
  'apgujeong-suncheonman': '압구정역 맛집, 압구정역 3번출구 맛집, 압구정 생선구이, 압구정역 점심, 신사동 한식',
  suncheonman: '압구정역 맛집, 압구정역 3번출구 맛집, 압구정 생선구이, 압구정역 점심',
  yeongamjip: '논현 맛집, 논현동 쌈밥, 논현역 점심, 강남 쌈밥, 논현 회식',
  jogwang: '논현 맛집, 논현 훠궈, 논현역 중식, 강남 훠궈, 논현 회식',
  'bonbe-seongsu': '성수 미용실, 성수동 헤어샵, 뚝섬역 미용실, 성수 레이어드컷, 성수 펌',
  jopjipge: '선릉 토플학원, 역삼 영어학원, 강남 토플학원, 선릉 SAT 학원, 강남 IELTS 학원'
};
// 12-26 같은 가게 예전 주소 → 검색에는 새 주소 하나만 (예전 페이지는 지우지 않고 그대로 열림, canonical·noindex만)
// suncheonman = 12-15 대표님이 처음 만든 순천만 페이지(주인 열쇠 없음), apgujeong-suncheonman = 12-16 플레이스 자료로 새로 만든 것
export const SAME = { suncheonman: 'apgujeong-suncheonman' };
export function seoQ(d, slug) {
  const raw = String((d && d.q) || '').trim() || Q_SEED[slug] || '';
  const seen = {};
  return raw.split(/[,·\n#]+/).map(x => x.replace(/\s+/g, ' ').trim().slice(0, 24)).filter(x => x && !seen[x] && (seen[x] = 1)).slice(0, 6);
}
export function seoArea(d) {
  const kick = String(d.kick || ''), addr = String(d.addr || ''), way = String(d.way || '');
  const st = t => { const m = String(t).match(/([가-힣]{2,5})역(?![가-힣])/); return m ? m[1] : ''; };
  const dong = t => { const m = String(t).match(/(?:^|[\s·,(])([가-힣]{1,4}?)(?:\d가)?동(?=$|[\s·,)\d])/); return m && !/^(행정|법정|같은|이)$/.test(m[1]) ? m[1] : ''; };
  return String(d.area || '').trim() || st(kick) || dong(kick) || dong(addr) || st(way) || (addr.match(/([가-힣]{1,4})구(?![가-힣])/) || [])[1] || '';
}
export function seoOf(d, slug) {
  const name = String(d.name || '').trim(), area = seoArea(d);
  let cat = String(d.cat || '').trim() || SEO_SEED[slug] || IND_W[d.ind] || '';
  if (cat && name.indexOf(cat) > -1) cat = '';
  const core = (!area || name.indexOf(area) > -1 ? [name, cat] : [area, cat, name]).filter(Boolean).join(' ') || '싸바 홈페이지';
  const kick = String(d.kick || '').replace(/\s+/g, ' ').trim();
  const title = kick && (core + ' - ' + kick).length <= 60 ? core + ' - ' + kick : core;
  const addr = [d.addr, d.addr2].filter(Boolean).join(' ');
  const sub = String(d.sub || d.lead || d.band || '').replace(/\s*\n\s*/g, ' · ').replace(/\s+/g, ' ').trim();
  const where = [addr, d.phone].filter(Boolean).join(' · ');
  const q = seoQ(d, slug), qs = q.filter(x => core.indexOf(x) < 0);
  const desc = [core + '.', qs.length ? qs.slice(0, 4).join(' · ') + '.' : '', kick ? kick + '.' : '', where ? where + '.' : '', sub ? sub + '.' : '', String(d.hours || '').replace(/\s+/g, ' ')].filter(Boolean).join(' ').slice(0, 160);
  return { core, title, desc, area, q, cat: cat || String(d.cat || '') || SEO_SEED[slug] || IND_W[d.ind] || '' };
}
// 검색에 내보낼 만한 홈페이지인지 ('홈페이지 준비 중' 빈 화면은 빼기)
export function seoReady(d) {
  return !!(d && String(d.name || '').trim() && (String(d.sub || d.story || d.title || '').trim() || (d.menu || []).length || (d.sig || []).length || (d.photos || []).some(p => p && p.u)));
}

// 12-16 홈페이지 보관함: 가게마다 고친 안 하나(d) + 공개 전 손님 화면(prev, 되돌리기용)
export async function draftTable(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS hp_draft (id TEXT PRIMARY KEY, d TEXT NOT NULL, note TEXT, st TEXT NOT NULL DEFAULT \'wait\', at INTEGER NOT NULL, prev TEXT, pub_at INTEGER)').run();
}
// 보관함이 쓰는 사진 — 손님 화면 저장 때 '안 쓰는 사진 지우기'에서 빼야 함 (안 그러면 보관한 안의 사진이 사라짐)
export function picsOf(d) {
  if (!d) return [];
  return (d.photos || []).concat(d.album || [], d.mpic || []).map(p => p && p.u).concat((d.items || []).map(r => r && r[5]), (d.video || []).map(r => r && r[0])).filter(Boolean);
}
async function draftPics(db, id) {
  try { await draftTable(db); const r = await db.prepare('SELECT d, prev FROM hp_draft WHERE id = ?').bind(id).first(); if (!r) return []; return picsOf(JSON.parse(r.d)).concat(r.prev ? picsOf(JSON.parse(r.prev)) : []); } catch (e) { return []; }
}

async function table(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS hp (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, at INTEGER NOT NULL, made INTEGER NOT NULL)').run();
}
export async function getSite(db, id) {
  try { return await db.prepare('SELECT d, at FROM hp WHERE id = ?').bind(id).first(); } catch (e) { return null; }
}

export async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json({ error: 'no-db' }, 503);
  const parts = params.id || [];
  const id = String(parts[0] || '').toLowerCase();
  if (!/^[a-z0-9-]{3,30}$/.test(id)) return json({ error: 'bad' }, 400);

  // 사진
  // 644 영상 보내기 (아이폰 재생에 필요한 Range 지원)
  if (parts[1] === 'v' && (request.method === 'GET' || request.method === 'HEAD')) {
    const m = /^([0-9a-zA-Z]{12})\.(mp4|mov|webm)$/.exec(parts[2] || '');
    if (!m || !env.VIDEO) return new Response('not found', { status: 404 });
    const range = request.headers.get('range');
    const obj = await env.VIDEO.get('hp/' + id + '/v/' + parts[2], range ? { range: request.headers } : undefined);
    if (!obj) return new Response('not found', { status: 404 });
    const h = new Headers(); obj.writeHttpMetadata(h); h.set('etag', obj.httpEtag); h.set('accept-ranges', 'bytes'); h.set('cache-control', 'public, max-age=31536000, immutable');
    if (range && obj.range) {
      const st = obj.range.offset || 0, len = obj.range.length != null ? obj.range.length : obj.size - st;
      h.set('content-range', `bytes ${st}-${st + len - 1}/${obj.size}`); h.set('content-length', String(len));
      return new Response(request.method === 'HEAD' ? null : obj.body, { status: 206, headers: h });
    }
    h.set('content-length', String(obj.size));
    return new Response(request.method === 'HEAD' ? null : obj.body, { headers: h });
  }
  if (parts[1] === 'p' && request.method === 'GET') {
    const m = /^([0-9a-zA-Z]{6,30})\.jpg$/.exec(parts[2] || '');
    if (!m || !env.VIDEO) return new Response('not found', { status: 404 });
    const o = await env.VIDEO.get('hp/' + id + '/' + m[1] + '.jpg');
    if (!o) return new Response('not found', { status: 404 });
    return new Response(o.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
  }

  await table(db);
  const row = await db.prepare('SELECT hk, d, at FROM hp WHERE id = ?').bind(id).first();
  // 644 사진·영상 한 개씩 올리기 (사진첩 100장 · 영상 20개 — 한 번에 몰아 보내면 폰에서 끊겨서 나눔). 주인 열쇠만.
  if (parts[1] === 'up' && request.method === 'PUT') {
    const key = String(request.headers.get('x-key') || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
    if (!((row && key && row.hk === await sha(key)) || (await isAdmin(request, env, db)).ok)) return json({ error: 'key' }, 403);
    if (!env.VIDEO) return json({ error: 'no-store' }, 503);
    if (await tooMany(db, 'hpup:' + id, 300, 3600)) return json({ error: 'limit' }, 429);
    const type = (request.headers.get('content-type') || '').split(';')[0].trim().toLowerCase(), size = +request.headers.get('content-length') || 0;
    const VT = { 'video/mp4': 'mp4', 'video/quicktime': 'mov', 'video/webm': 'webm', 'video/x-m4v': 'mp4' };
    const k = rnd(12);
    if (type === 'image/jpeg') {
      if (!size || size > 3 * 1024 * 1024) return json({ error: 'big' }, 413);
      await env.VIDEO.put('hp/' + id + '/' + k + '.jpg', request.body, { httpMetadata: { contentType: 'image/jpeg' } });
      return json({ ok: 1, u: '/api/hp/' + id + '/p/' + k + '.jpg' });
    }
    if (VT[type]) {
      if (!size || size > VMAX) return json({ error: 'big' }, 413);
      const nm = k + '.' + VT[type];
      await env.VIDEO.put('hp/' + id + '/v/' + nm, request.body, { httpMetadata: { contentType: type === 'video/x-m4v' ? 'video/mp4' : type } });
      return json({ ok: 1, u: '/api/hp/' + id + '/v/' + nm });
    }
    return json({ error: 'type' }, 415);
  }
  if (request.method === 'GET') {
    if (!row) return json({ none: 1, free: slugOk(id) });
    return json({ ok: 1, d: JSON.parse(row.d), at: row.at });
  }
  if (request.method !== 'PUT') return json({ error: 'bad' }, 400);

  const ip = request.headers.get('cf-connecting-ip') || 'x';
  if (await tooMany(db, 'hp:' + (await sha(ip)).slice(0, 24), 80, 3600)) return json({ error: 'limit' }, 429); // 644: 저장 한 번에 두 번 보냄(사진 나눠 올리기)
  let b; try { b = JSON.parse(await request.text()); } catch (e) { return json({ error: 'bad' }, 400); }
  const key = String(request.headers.get('x-key') || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
  const draft = new URL(request.url).searchParams.get('draft') === '1';
  if (draft) { // 보관함: 주인 열쇠 또는 대표만, 손님 화면은 안 건드림
    if (!((row && key && row.hk === await sha(key)) || (await isAdmin(request, env, db)).ok)) return json({ error: 'key' }, 403);
  } else {
    if (!row && !slugOk(id)) return json({ error: 'taken' }, 409);
    if (row && (!key || row.hk !== await sha(key))) return json({ error: 'key' }, 403);
  }

  const d = cleanD(b.d);
  if (BAD.some(r => r.test(textOf(d).join(' ')))) return json({ error: 'bad-words' }, 400);

  // 새 사진 올리기 (폰에서 1280px로 줄여 옴)
  const ph = b.photos || {};
  for (const i of Object.keys(ph)) {
    const it = /^i(\d{1,2})$/.exec(i);
    if (it) { // 사진 메뉴 한 칸
      const n2 = +it[1], m2 = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(ph[i] || ''));
      if (!d.items[n2] || !m2 || m2[1].length > 1400000 || !env.VIDEO) continue;
      const k2 = rnd(12); await env.VIDEO.put('hp/' + id + '/' + k2 + '.jpg', Uint8Array.from(atob(m2[1]), c => c.charCodeAt(0)), { httpMetadata: { contentType: 'image/jpeg' } });
      d.items[n2][5] = '/api/hp/' + id + '/p/' + k2 + '.jpg'; continue;
    }
    const am = /^([am])(\d{1,2})$/.exec(i), arr = am ? (am[1] === 'a' ? d.album : d.mpic) : d.photos;
    const n = am ? +am[2] : +i; if (!(n >= 0 && n < arr.length)) continue;
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(ph[i] || ''));
    if (!m || m[1].length > 1400000 || !env.VIDEO) continue;
    const bin = Uint8Array.from(atob(m[1]), c => c.charCodeAt(0));
    const k = rnd(12);
    await env.VIDEO.put('hp/' + id + '/' + k + '.jpg', bin, { httpMetadata: { contentType: 'image/jpeg' } });
    arr[n].u = '/api/hp/' + id + '/p/' + k + '.jpg';
  }
  d.album = d.album.filter(p => p.u); d.mpic = d.mpic.filter(p => p.u);
  if (draft) { // 보관만 — 사진도 지우지 않음
    await draftTable(db);
    await db.prepare('INSERT INTO hp_draft (id, d, note, st, at) VALUES (?, ?, ?, \'wait\', ?) ON CONFLICT(id) DO UPDATE SET d = excluded.d, note = excluded.note, st = \'wait\', at = excluded.at')
      .bind(id, JSON.stringify(d), s(b.note, 300), Date.now()).run();
    return json({ ok: 1, draft: 1, d });
  }
  // 더 안 쓰는 예전 사진 지우기
  if (row && env.VIDEO) {
    try {
      const dp = await draftPics(db, id);
      const keep = new Set(d.photos.concat(d.album, d.mpic).map(p => p.u).concat(d.items.map(r => r[5]), dp)), od = JSON.parse(row.d);
      for (const p of (od.photos || []).concat(od.album || [], od.mpic || [], (od.items || []).map(r => ({ u: r && r[5] })))) if (p && p.u && p.u.indexOf('/api/hp/' + id + '/p/') === 0 && !keep.has(p.u)) await env.VIDEO.delete('hp/' + id + '/' + p.u.split('/').pop());
      const kv = new Set(d.video.map(r => r[0]).concat(dp));
      for (const r of (od.video || [])) if (r && VIDRE.test(r[0]) && !kv.has(r[0])) await env.VIDEO.delete('hp/' + id + '/v/' + r[0].split('/').pop());
    } catch (e) {}
  }

  const now = Date.now(), ds = JSON.stringify(d);
  if (!row) {
    const nkey = key && key.length >= 20 ? key : rnd(24);
    try {
      await db.prepare('INSERT INTO hp (id, hk, d, at, made) VALUES (?, ?, ?, ?, ?)').bind(id, await sha(nkey), ds, now, now).run();
    } catch (e) { return json({ error: 'taken' }, 409); }
    return json({ ok: 1, key: nkey, d });
  }
  await db.prepare('UPDATE hp SET d = ?, at = ? WHERE id = ?').bind(ds, now, id).run();
  return json({ ok: 1, d });
}
