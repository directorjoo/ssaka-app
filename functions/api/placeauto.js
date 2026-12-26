// ⚡ 네이버 플레이스 주소 → 홈페이지 초안 자료 (651 대표님: "어느 영업장이든 플레이스 주소만 넣으면 뚝딱")
//   GET /api/placeauto?u=<플레이스 주소 · naver.me 짧은 주소>  → { ok, id, type, url, name, cat, ind, road, phone, hours, photos, menus, … }
//   GET /api/placeauto?img=<pstatic 사진 주소>                → 그 사진을 그대로 넘겨 줌 (폰 캔버스에서 쓰려고, 저장 안 함)
// 지키는 것: ① 사장님이 붙인 그 한 곳만 읽음(목록·검색으로 여러 곳 긁지 않음) ② 업주가 올린 사진·메뉴·영업시간만
//   (손님 리뷰 사진·리뷰 글·블로그 글은 안 가져옴) ③ 서버에 따로 쌓아 두지 않음 — 사장님이 확인·저장한 것만 홈페이지에 남음
import { jobLog } from './aicost.js'; // 💸 E2 작업 표
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
function json(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); }

// 플레이스 주소 모양 (650 nplace.js와 같은 규칙)
export function parsePlace(u) {
  u = String(u || '').trim();
  let m = /^https?:\/\/(?:m\.|pcmap\.)?place\.naver\.com\/([a-z]+)\/(\d{4,})/i.exec(u);
  if (m) return { type: m[1].toLowerCase(), id: m[2] };
  m = /^https?:\/\/(?:m\.)?map\.naver\.com\/.*?(?:place\/|[?&](?:place|pinId)=)(\d{4,})/i.exec(u);
  if (m) return { type: 'place', id: m[1] };
  m = /^https?:\/\/(?:m\.|pcmap\.)?place\.naver\.com\/share\?(?:[^#]*&)?id=(\d{4,})/i.exec(u); // 앱 공유 링크 (naver.me → share?id=)
  if (m) return { type: 'place', id: m[1] };
  m = /^\s*(\d{5,12})\s*$/.exec(u); // 번호만 붙여 넣어도
  if (m) return { type: 'place', id: m[1] };
  return null;
}
async function resolve(u) {
  let p = parsePlace(u), cur = u;
  if (!p && /^https:\/\/(naver\.me|me2\.do)\//i.test(u)) {
    for (let i = 0; i < 5 && !p; i++) {
      const r = await fetch(cur, { redirect: 'manual', headers: { 'user-agent': UA } }).catch(() => null);
      const loc = r && r.headers.get('location'); if (!loc) break;
      cur = new URL(loc, cur).toString();
      if (!/^https:\/\/([a-z0-9-]+\.)*naver\.(com|me)\//i.test(cur)) break;
      p = parsePlace(cur);
    }
  }
  return p;
}

const IMG_OK = /^https:\/\/(ldb-phinf|search|pup-review-phinf|naverbooking-phinf|shop-phinf|myplace-phinf)\.pstatic\.net\//;
const OWNER_IMG = /^https:\/\/(ldb-phinf|naverbooking-phinf|shop-phinf)\.pstatic\.net\//; // 업주·예약·스토어 사진만 (pup-review = 손님 리뷰 사진 X)
const str = v => (v == null ? '' : String(v)).replace(/\s+\n/g, '\n').trim();

export function readState(html) {
  const m = /window\.__APOLLO_STATE__\s*=\s*(\{[\s\S]*?\});\s*\n/.exec(html);
  if (!m) return null;
  try { return JSON.parse(m[1]); } catch (e) { return null; }
}

// 업종 짐작: 네이버 업종 갈래(businessType)·카테고리 이름으로
export function guessInd(biz, cat) {
  const c = String(cat || '');
  if (/학원|교습|어학|과외|교육|공부방|코딩|음악학원|미술학원|태권도|체육관|스터디/.test(c)) return 'academy';
  if (biz === 'beauty' || biz === 'hairshop' || /미용|헤어|네일|피부|에스테틱|왁싱|속눈썹|바버|메이크업|두피|반영구/.test(c)) return 'beauty';
  if (/화장품|의류|옷|액세서리|주얼리|잡화|소품|편집숍|패션|안경|꽃집|플라워|문구|가구|인테리어소품|쇼핑|선물|향수|뷰티샵|아울렛/.test(c)) return 'shop';
  return 'food';
}

export function pick(st, id, type, finalUrl) {
  const R = st.ROOT_QUERY || {};
  const pd = Object.keys(R).filter(k => k.indexOf('placeDetail') === 0).map(k => R[k])[0] || {};
  const ref = o => (o && o.__ref ? st[o.__ref] : o) || {};
  const b = ref(pd.base) || {};
  const out = { ok: 1, id, type, url: 'https://m.place.naver.com/' + type + '/' + id + '/home' };
  out.name = str(b.name); out.cat = str(b.category);
  out.biz = str((b.missingInfo || {}).businessType || type);
  out.ind = guessInd(out.biz === 'restaurant' ? 'restaurant' : out.biz, out.cat);
  out.road = str(b.roadAddress); out.addr = str(b.address);
  out.phone = str(b.phone || b.virtualPhone || (pd.phoneInfo || {}).phone);
  out.desc = str(pd.description).slice(0, 1200);
  out.conv = (b.conveniences || []).map(str).slice(0, 20);
  out.pay = (b.paymentInfo || []).map(str).slice(0, 6);
  out.kw = ((pd.informationTab || {}).keywordList || []).map(str).slice(0, 8);
  out.park = str(((pd.informationTab || {}).parkingInfo || {}).description).slice(0, 400);
  const coord = b.coordinate || {}; out.x = str(coord.x); out.y = str(coord.y);
  // 지하철: 가까운 역 · 걸어서 몇 분
  const sw = (pd.subwayStations || [])[0]; const si = sw && ref(sw.station);
  if (si && si.displayName) out.way = si.displayName + (si.nearestExit ? ' ' + si.nearestExit + '번 출구' : '') + (si.walkingDistance ? '에서 ' + si.walkingDistance + 'm' : '');
  // 영업시간 (요일마다 시작·끝·쉬는 시간·라스트오더)
  const nb = (pd.newBusinessHours || [])[0];
  out.hours = ((nb && nb.businessHours) || []).map(h => ({
    day: str(h.day), s: str((h.businessHours || {}).start), e: str((h.businessHours || {}).end),
    brk: (h.breakHours || []).map(x => [str(x.start), str(x.end)]).slice(0, 2),
    last: str(((h.lastOrderTimes || [])[0] || {}).time), note: str(h.description).slice(0, 60)
  })).slice(0, 10);
  // 업주 사진 (리뷰 사진 X): 맨 위 사진 중 business·style, 대표 사진들
  const photos = [], seen = new Set();
  const add = (u, t, kind) => { u = str(u); if (!OWNER_IMG.test(u) || seen.has(u)) return; seen.add(u); photos.push({ u, t: str(t).slice(0, 30), k: kind }); };
  ((pd.topPhotos || {}).items || []).map(ref).forEach(p => { if (p.mediaSource === 'business' || p.mediaSource === 'style') add(p.originalUrl || p.thumbnailUrl, p.title === out.name ? '' : p.title, p.mediaSource); });
  ((pd.images || {}).images || []).forEach(p => add(p.origin, p.desc || p.infoTitle, 'business'));
  out.photos = photos.slice(0, 30);
  out.menuImgs = (pd.menuImages || []).map(x => str(x.imageUrl)).filter(u => OWNER_IMG.test(u)).slice(0, 6);
  // 메뉴: 식당·카페(placeMenus) / 미용(beautyMenus)
  const pop = new Set((((pd.POS || {}).popularMenus) || []).slice(0, 5).map(x => str(x.name).replace(/\s/g, '')));
  const menus = [];
  const pm = pd.placeMenus || {};
  const catOf = {};
  (pm.categories || []).map(ref).forEach(c => (c.itemIds || []).forEach(i => { catOf[i] = str(c.name); }));
  const prev = new Set(((pm.preview || {}).menuIds) || []);
  (pm.items || []).map(ref).forEach(it => {
    if (!it.name) return;
    const pr = it.price || {};
    menus.push({ c: catOf[it.id] || '', n: str(it.name).slice(0, 40), d: str(it.description).slice(0, 80), p: str(pr.displayText || pr.price), u: OWNER_IMG.test(str(it.thumbnailUrl)) ? str(it.thumbnailUrl) : '', pop: pop.has(str(it.name).replace(/\s/g, '')) || prev.has(it.id) ? 1 : 0, rec: (it.badges || []).length ? 1 : 0 });
  });
  (pd.beautyMenus || []).forEach(g => (g.items || []).map(ref).forEach(it => {
    if (it.name) menus.push({ c: str(g.name), n: str(it.name).slice(0, 40), d: '', p: str(it.price), u: '', pop: it.recommend ? 1 : 0 });
  }));
  out.menus = menus.slice(0, 40);
  out.addPrice = (pd.additionalPrices || []).map(x => [str(x.priceType), str(x.price)]).slice(0, 4);
  // 미용: 디자이너 · 인기 스타일 이름
  const sty = pd.stylists || []; out.staff = (Array.isArray(sty) ? sty : sty.items || []).map(ref).filter(s => s.name).map(s => ({ n: str(s.name).slice(0, 20), d: str(s.desc).split('\n').map(x => x.replace(/^[\s*\-·\[\]]+|[\s\]]+$/g, '')).filter(x => x.length > 3)[0] || '' })).slice(0, 6).map(s => ({ n: s.n, d: s.d.slice(0, 50) }));
  out.styles = ((((pd.hairStyles || {}).myStyle) || {}).styleBookingCounts || []).filter(x => x.isPopular).map(x => str(x.name)).slice(0, 6);
  // 예약 · SNS 링크 (업주가 넣은 것)
  out.book = str((pd.naverBooking || {}).naverBookingUrl);
  const hp = pd.homepages || {}; const links = {};
  [hp.repr].concat(hp.etc || []).forEach(h => {
    if (!h || !h.url || h.isDeadUrl) return; const u = str(h.url);
    if (/instagram\.com/.test(u)) links.insta = links.insta || u;
    else if (/youtube\.com|youtu\.be/.test(u)) links.youtube = links.youtube || u;
    else if (/blog\.naver\.com/.test(u)) links.blog = links.blog || u;
    else if (/cafe\.naver\.com/.test(u)) links.cafe = links.cafe || u;
    else if (/pf\.kakao\.com/.test(u)) links.kakao = links.kakao || u;
    else if (/^https?:\/\//.test(u) && !/sava\.kr/.test(u)) links.home = links.home || u;
  });
  out.links = links;
  if (finalUrl && !out.name) out.ok = 0;
  return out;
}

async function imgProxy(u) {
  if (!IMG_OK.test(u) || !OWNER_IMG.test(u)) return new Response('no', { status: 400 });
  const r = await fetch(u, { headers: { 'user-agent': UA, referer: 'https://m.place.naver.com/' }, cf: { cacheTtl: 86400, cacheEverything: true } }).catch(() => null);
  if (!r || !r.ok) return new Response('no', { status: 502 });
  const ct = r.headers.get('content-type') || '';
  if (!/^image\//.test(ct)) return new Response('no', { status: 415 });
  const len = +(r.headers.get('content-length') || 0);
  if (len > 12e6) return new Response('big', { status: 413 });
  return new Response(r.body, { headers: { 'content-type': ct, 'cache-control': 'public, max-age=86400' } });
}

// 남용 막기 (숏츠 /api/reel/place와 같은 방식): IP당 하루 30번, 전체 하루 PLACE_CAP(기본 500)번
function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, ip, cap) {
  if (!db) return '';
  try {
    const day = kstDay(), keys = [['pa:' + ip, 30], ['pa:all', cap]];
    await db.prepare('CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
    for (const [k, lim] of keys) { const r = await db.prepare('SELECT n FROM blog_use WHERE k = ? AND day = ?').bind(k, day).first(); if (r && r.n >= lim) return k === 'pa:all' ? 'busy' : 'limit'; }
    for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  } catch (e) {}
  return '';
}

export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  const img = q.get('img');
  if (img) return imgProxy(String(img).slice(0, 600));
  const u = String(q.get('u') || '').trim().slice(0, 500);
  if (!u) return json({ ok: 0, error: 'url' }, 400);
  const ip = (request.headers.get('cf-connecting-ip') || 'x').slice(0, 60);
  const lim = await overLimit(env && env.DB, ip, +((env && env.PLACE_CAP) || 500));
  if (lim) return json({ ok: 0, error: lim }, 429);
  const t0 = Date.now(), p = await resolve(u.replace(/^http:/, 'https:'));
  if (!p) { await jobLog(env, 'place', { ok: 0, err: 'not-place', ms: Date.now() - t0 }); return json({ ok: 0, error: 'not-place' }, 400); }
  const out = await readPlace(p);
  // 💸 E2 작업 표: 성공은 숫자만, 실패는 다시 하기용으로 가게 번호만(공개 번호, 내용은 안 남김)
  await jobLog(env, 'place', out.ok ? { ok: 1, ms: Date.now() - t0, note: out.type || '' } : { ok: 0, err: out.error + (out.status ? ' ' + out.status : ''), ms: Date.now() - t0, ref: p.type + '/' + p.id });
  if (!out.ok) return json({ ok: 0, error: out.error, status: out.status }, out.error === 'empty' ? 404 : 502);
  return json(out);
}

// 그 가게 홈 한 장 읽기 (관리인 탭 [다시 하기]도 이것을 씀)
export async function readPlace(p) {
  // 한 곳만: 그 가게 홈 화면 한 장만 읽음 (place → 맞는 업종 주소로 네이버가 넘겨 줌)
  const r = await fetch('https://m.place.naver.com/' + p.type + '/' + p.id + '/home', { headers: { 'user-agent': UA, 'accept-language': 'ko-KR,ko;q=0.9', referer: 'https://m.place.naver.com/' } }).catch(() => null);
  if (!r || !r.ok) return { ok: 0, error: 'fetch', status: r ? r.status : 0 };
  const fm = /place\.naver\.com\/([a-z]+)\/(\d+)/.exec(r.url || '');
  const type = fm ? fm[1] : p.type;
  const st = readState(await r.text());
  if (!st) return { ok: 0, error: 'parse' };
  const out = pick(st, p.id, type, r.url);
  if (!out.ok) return { ok: 0, error: 'empty' };
  return out;
}
