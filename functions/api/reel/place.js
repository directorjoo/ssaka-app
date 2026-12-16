// 싸바 숏츠 — 네이버 플레이스 주소 한 곳으로 숏츠 내용 채우기 (12-16 대표님: 자료가 부족한 업체는 플레이스를 참고해 30초 영상, 업주와 이미 약속한 가게)
//   GET /api/reel/place?u=<플레이스 주소 또는 naver.me 짧은 주소 또는 번호>&ok=1
//   → { ok, d: { tpl, title, addr, phone, hours, items:[{n,p,i}], images:[], lines:[], sub, src } }
// 지키는 선 (네이버 약관·저작권 확인 12-16):
//   · 업주가 동의한 가게 한 곳만, 사람이 주소를 넣을 때 한 번 읽음 (ok=1 = 화면의 '사장님이 동의했어요' 체크). 대량·자동 수집 없음
//   · 업주가 올린 사진(business)·메뉴 사진만. 손님 리뷰 사진·블로그 사진·후기 글은 쓰지 않음
//   · 읽은 내용은 저장하지 않음(답만 돌려줌, no-store). 사장님이 화면에서 확인·고친 뒤 영상을 만듦
//   · 남용 막기: IP당 하루 20번, 전체 하루 REEL_PLACE_CAP(기본 300)번
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n || 60);
const IMG = u => typeof u === 'string' && /^https:\/\/[a-z0-9.-]*pstatic\.net\//.test(u) ? u : '';

async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, keys) {
  const day = kstDay();
  await db.prepare('CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  for (const [k, lim] of keys) { const r = await db.prepare('SELECT n FROM blog_use WHERE k = ? AND day = ?').bind(k, day).first(); if (r && r.n >= lim) return k === 'rpall' ? 'busy' : 'limit'; }
  for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}

// 주소에서 플레이스 번호 찾기 (naver.me 짧은 주소는 한 번 따라가 봄)
async function placeId(u) {
  u = String(u || '').trim();
  if (/^\d{5,13}$/.test(u)) return u;
  const pick = s => { const m = String(s).match(/(?:place|restaurant|cafe|hairshop|nailshop|beauty|hospital|accommodation|academy|entry\/place)\/(\d{5,13})/) || String(s).match(/[?&](?:id|placeId)=(\d{5,13})/); return m ? m[1] : ''; };
  let id = pick(u); if (id) return id;
  let t; try { t = new URL(/^https?:\/\//.test(u) ? u : 'https://' + u); } catch (e) { return ''; }
  if (!/^(naver\.me|m\.place\.naver\.com|place\.naver\.com|map\.naver\.com|m\.map\.naver\.com|pcmap\.place\.naver\.com)$/.test(t.hostname)) return '';
  for (let i = 0; i < 3; i++) { // 짧은 주소 → 진짜 주소
    const r = await fetch(t.toString(), { redirect: 'manual', headers: { 'user-agent': UA } }).catch(() => null);
    const loc = r && r.headers.get('location'); if (!loc) break;
    id = pick(loc); if (id) return id;
    try { t = new URL(loc, t); } catch (e) { break; }
    if (!/naver\.(me|com)$/.test(t.hostname)) break;
  }
  return '';
}

function apollo(html) {
  const i = html.indexOf('window.__APOLLO_STATE__'); if (i < 0) return null;
  const s = html.indexOf('{', i); let depth = 0, inStr = false, esc = false;
  for (let k = s; k < html.length; k++) { // JSON 끝 찾기 (문자열 안 괄호는 건너뜀)
    const c = html[k];
    if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true; else if (c === '{') depth++; else if (c === '}') { depth--; if (!depth) { try { return JSON.parse(html.slice(s, k + 1)); } catch (e) { return null; } } }
  }
  return null;
}

// 요일별 영업시간 → '수–금 10:00–24:00 · 토 10:00–23:00' 같이 짧게
function hoursText(list) {
  const ORD = '월화수목금토일';
  const rows = (list || []).slice().sort((a, b) => ORD.indexOf(a.day) - ORD.indexOf(b.day)).map(h => ({ d: h.day, t: h.businessHours && h.businessHours.start ? h.businessHours.start + '–' + h.businessHours.end : (h.description || '') })).filter(r => r.d);
  if (!rows.length) return '';
  if (rows.every(r => r.t === rows[0].t)) return rows[0].t ? '매일 ' + rows[0].t : '';
  const g = []; rows.forEach(r => { const last = g[g.length - 1]; if (last && last.t === r.t) last.b = r.d; else g.push({ a: r.d, b: r.d, t: r.t }); });
  return g.map(x => (x.a === x.b ? x.a : x.a + '–' + x.b) + ' ' + (x.t || '쉼')).join(' · ');
}

export async function onRequestGet({ request, env }) {
  const q = new URL(request.url).searchParams;
  if (q.get('ok') !== '1') return json({ error: 'consent' }, 400);
  if (env.DB) {
    const ip = request.headers.get('cf-connecting-ip') || '';
    const e = await overLimit(env.DB, [['rpall', +(env.REEL_PLACE_CAP || 300)], ['rpip:' + await sha(ip), 20]]);
    if (e) return json({ error: e }, 429);
  }
  const id = await placeId(q.get('u'));
  if (!id) return json({ error: 'url' }, 400);
  const r = await fetch('https://m.place.naver.com/place/' + id + '/home', { headers: { 'user-agent': UA, 'accept-language': 'ko-KR,ko;q=0.9' } }).catch(() => null);
  if (!r || !r.ok) return json({ error: 'blocked', status: r ? r.status : 0 }, 502);
  const type = (r.url.match(/m\.place\.naver\.com\/([a-z]+)\//) || [])[1] || 'place';
  const st = apollo(await r.text());
  const base = st && st['PlaceDetailBase:' + id];
  if (!base) return json({ error: 'read' }, 502);
  const detail = Object.keys(st.ROOT_QUERY || {}).filter(k => k.indexOf('placeDetail') === 0).map(k => st.ROOT_QUERY[k])[0] || {};
  const ref = x => x && x.__ref ? st[x.__ref] : x;
  // 메뉴 (업주가 올린 메뉴·가격·메뉴 사진)
  const menus = ((detail.placeMenus && detail.placeMenus.items) || []).map(ref).filter(Boolean).filter(m => m.name && !/추가$/.test(m.name));
  const items = menus.slice(0, 12).map(m => ({ n: clean(m.name, 20), p: clean(m.price && m.price.priceType !== 'free' ? m.price.displayText : '', 20), i: IMG((m.images && m.images[0] && m.images[0].url) || m.thumbnailUrl) }));
  // 사진: 업주 사진(business)만 — 손님 리뷰·블로그 사진(visitor)·클립은 빼요
  const biz = ((detail.topPhotos && detail.topPhotos.items) || []).map(ref).filter(p => p && /_business_\d+$/.test(p.id)).map(p => IMG(p.originalUrl));
  const imgs = []; biz.concat(items.map(x => x.i)).forEach(u => { if (u && imgs.indexOf(u) < 0 && imgs.length < 20) imgs.push(u); });
  const hrs = Object.keys(detail).filter(k => k.indexOf('newBusinessHours') === 0).map(k => detail[k])[0];
  const desc = String(Object.keys(detail).filter(k => k.indexOf('description') === 0).map(k => detail[k])[0] || '');
  const firstLine = clean((desc.split(/\n+/).map(s => s.trim()).filter(s => s.length > 6)[0] || '').split(/(?<=[.!?요다])\s/)[0], 40);
  const cat = clean(base.category, 20), dong = (String(base.address || '').match(/([가-힣0-9]+[동읍면])\s/) || [])[1] || '';
  const tpl = /학원|교습|과외|어학/.test(cat) ? 'academy' : 'shop';
  const cv = (base.conveniences || []).map(s => clean(s, 12)).filter(s => s && !/화장실|무선 인터넷|방문접수|출장/.test(s)), conv = [cv.slice(0, 2).join(' · '), cv.slice(2, 4).join(' · ')].filter(Boolean); // 사진 위 자막: 편의 정보 두 개씩
  const d = {
    tpl, title: clean(base.name, 24), sub: firstLine, cat, hook: dong ? dong + '에서\n' + (cat || '맛집') + ' 찾으세요?' : '',
    addr: clean(base.roadAddress || base.address, 40), phone: clean(base.phone || base.virtualPhone, 20),
    hours: clean(hoursText(hrs && hrs[0] && hrs[0].businessHours), 50),
    items: tpl === 'academy' ? [] : items, info: tpl === 'academy' ? items.slice(0, 6).map(x => [x.n, x.p]) : [],
    lines: [dong && cat ? dong + ' ' + cat : ''].concat(conv).filter(Boolean),
    images: imgs, src: 'https://m.place.naver.com/' + type + '/' + id + '/home'
  };
  return json({ ok: true, d });
}
