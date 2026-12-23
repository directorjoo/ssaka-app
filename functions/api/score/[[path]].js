// 📊 E6 우리 가게 성적표 (12-23) — 홈페이지 방문·손님 행동·문의·카드·올린 것을 한 화면에, 매달 1일 카톡 보고
//   홈페이지 숫자는 '횟수'만 셈 (누가 봤는지는 저장하지 않음 · 같은 사람은 하루 한 번만: IP·폰 종류를 섞은 해시를 그날 하루만 보관 = 카드 통계 /api/stats 와 같은 방식)
//
//   POST /api/score/hit {id, ev, f}         → 손님 화면(js/hpstat.js)이 보냄. ev = view(+온 곳 f)·call·sms·map·place·link
//   GET  /api/score/site/<주소>?m=2026-12   x-key(홈페이지 주인 열쇠) 또는 관리인 → 그달 성적
//   POST /api/score/cards {ids, m}          → 내 카드들 열람·행동 (카드 숫자는 원래 누구나 볼 수 있는 /api/stats 와 같은 것)
//   GET  /api/score/all                     → 관리인만: 공개된 홈페이지 전부 이번 달 숫자
//   GET  /api/score/me                      → 카톡 보고 상태 {login, kakao, on, slug}
//   POST /api/score/on {slug, key, cards} · /api/score/off · /api/score/test
//   GET  /api/score/rep/<번호>              → 카톡 보고 링크로 여는 그달 성적 (그때 숫자 그대로)
//   POST /api/score/cron/month              → GitHub Actions 가 날마다 부름. 1~7일에만 지난달 것 보냄 (한 달 한 번)
import { currentUser } from '../auth/[[path]].js';
import { isAdmin } from '../admin.js';
import { jobLog } from '../aicost.js';
import { ensure as autoTables, cronOk, sendKakao, kakaoAccess } from '../auto/[[path]].js';
import { listPublic } from '../../sitemap.xml.js';

const ORIGIN = 'https://sava.kr', DAY = 86400e3;
const EVS = ['view', 'call', 'sms', 'map', 'place', 'link'];
const FROMS = ['naver', 'place', 'google', 'daum', 'kakao', 'insta', 'fb', 'threads', 'youtube', 'tiktok', 'daangn', 'band', 'sava', 'etc', 'direct'];
const BOT = /bot|crawl|spider|slurp|yeti|daum(oa)?\/|facebookexternalhit|kakaotalk-scrap|headless|lighthouse|preview/i;
const ABC = '0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
const okSlug = s => /^[a-z0-9-]{3,30}$/.test(s || ''), okRep = s => /^[0-9a-zA-Z]{16}$/.test(s || '');
function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store' } }); }
function rnd(n) { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
async function sha(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join(''); }
export function kday(t) { return new Date((t || Date.now()) + 9 * 3600e3).toISOString().slice(0, 10); } // 한국 날짜
export function prevM(m) { const [y, n] = m.split('-').map(Number); return n === 1 ? (y - 1) + '-12' : y + '-' + String(n - 1).padStart(2, '0'); }
const lastDay = m => { const [y, n] = m.split('-').map(Number); return new Date(Date.UTC(y, n, 0)).getUTCDate(); };
const mStart = m => Date.parse(m + '-01T00:00:00+09:00');
const cidList = v => [...new Set((Array.isArray(v) ? v : []).map(x => String(x || '')).filter(x => /^[0-9A-Za-z]{6,16}$/.test(x)))].slice(0, 40);

let made = false;
async function tables(db) {
  if (made) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS hpstat (id TEXT NOT NULL, day TEXT NOT NULL, ev TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (id, day, ev))'),
    db.prepare('CREATE TABLE IF NOT EXISTS stat_seen (k TEXT PRIMARY KEY, day TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS card_stats (cid TEXT NOT NULL, day TEXT NOT NULL, ev TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (cid, day, ev))'),
    db.prepare('CREATE TABLE IF NOT EXISTS scoreset (uid INTEGER PRIMARY KEY, slug TEXT NOT NULL, cards TEXT, note TEXT, at INTEGER NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS scorerep (uid INTEGER NOT NULL, m TEXT NOT NULL, id TEXT NOT NULL, d TEXT NOT NULL, ok INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY (uid, m))')
  ]);
  made = true;
}
async function bump(db, id, day, ev) { await db.prepare('INSERT INTO hpstat (id, day, ev, n) VALUES (?, ?, ?, 1) ON CONFLICT(id, day, ev) DO UPDATE SET n = n + 1').bind(id, day, ev).run(); }
async function getHp(db, id) { try { return await db.prepare('SELECT hk, d FROM hp WHERE id = ?').bind(id).first(); } catch (e) { return null; } }

// ---- 카드 숫자 (그달) ----
const MAPS = ['map', 'kakaomap', 'navermap', 'googlemap'];
async function cardSum(db, ids, m) {
  const out = { n: ids.length, view: 0, call: 0, map: 0, resv: 0, share: 0, list: [] };
  if (!ids.length) return out;
  const r = (await db.prepare('SELECT cid, ev, SUM(n) AS n FROM card_stats WHERE day >= ? AND day <= ? AND cid IN (' + ids.map(() => '?').join(',') + ') GROUP BY cid, ev').bind(m + '-01', m + '-31', ...ids).all()).results || [];
  const by = {};
  for (const x of r) {
    const k = MAPS.includes(x.ev) ? 'map' : x.ev === 'reserve' || x.ev === 'rsvp' ? 'resv' : x.ev === 'share' || x.ev === 'sms' ? 'share' : x.ev;
    if (k in out && k !== 'n' && k !== 'list') out[k] += x.n;
    if (k === 'view') by[x.cid] = x.n;
  }
  out.list = Object.keys(by).map(id => ({ id, view: by[id] })).sort((a, b) => b.view - a.view);
  return out;
}
// ---- 홈페이지 한 달 성적 ----
export async function siteMonth(db, id, m, d) {
  const td = kday(), cur = td.slice(0, 7) === m, upto = cur ? +td.slice(8) : lastDay(m);
  const pm = prevM(m), pEnd = pm + '-' + String(cur ? Math.min(upto, lastDay(pm)) : lastDay(pm)).padStart(2, '0'); // 이번 달은 '지난달 같은 날까지'와 견줌
  const rows = (await db.prepare('SELECT day, ev, n FROM hpstat WHERE id = ? AND day >= ? AND day <= ?').bind(id, pm + '-01', m + '-31').all()).results || [];
  const first = await db.prepare('SELECT MIN(day) AS d FROM hpstat WHERE id = ?').bind(id).first();
  const t = { view: 0, call: 0, sms: 0, map: 0, place: 0, link: 0 }, p = Object.assign({}, t), from = {}, days = Array(lastDay(m)).fill(0);
  for (const r of rows) {
    const inM = r.day.slice(0, 7) === m;
    if (r.ev.indexOf('f:') === 0) { if (inM) from[r.ev.slice(2)] = (from[r.ev.slice(2)] || 0) + r.n; continue; }
    if (inM) { if (r.ev in t) t[r.ev] += r.n; if (r.ev === 'view') days[+r.day.slice(8) - 1] = r.n; }
    else if (r.day <= pEnd && r.ev in p) p[r.ev] += r.n;
  }
  const num = async (sql, ...a) => { try { const r = await db.prepare(sql).bind(...a).first(); return (r && r.n) || 0; } catch (e) { return 0; } };
  const a0 = mStart(m), a1 = a0 + lastDay(m) * DAY;
  const ask = await num('SELECT COUNT(*) AS n FROM hpask WHERE id = ? AND at >= ? AND at < ?', id, a0, a1);
  const wait = await num('SELECT COUNT(*) AS n FROM hpask WHERE id = ? AND done = 0', id);
  const auto = await num('SELECT COUNT(*) AS n FROM autopost WHERE slug = ? AND made >= ? AND made < ?', id, a0, a1);
  const since = (first && first.d) || '';
  return { id, name: (d && d.name) || id, ind: (d && d.ind) || '', askW: (d && d.ind) === 'academy' ? '상담 신청' : '문의·예약', m, cur: cur ? 1 : 0, upto, since,
    t, prev: since && since <= pm + '-01' ? p : null, from, days, ask, wait, auto };
}
async function makeRep(db, s, m) {
  const hp = await getHp(db, s.slug); if (!hp) return null;
  let d = {}; try { d = JSON.parse(hp.d); } catch (e) {}
  let ids = []; try { ids = cidList(JSON.parse(s.cards || '[]')); } catch (e) {}
  const o = await siteMonth(db, s.slug, m, d), c = await cardSum(db, ids, m);
  delete o.wait; delete c.list; // 보고 화면엔 합계만
  return Object.assign(o, { cards: c });
}
export function repText(o) { // 카톡 두세 줄
  const c = o.cards || {}, see = o.t.view + (c.view || 0), act = [];
  const call = o.t.call + (c.call || 0), map = o.t.map + (c.map || 0), ask = o.ask + (c.resv || 0);
  if (call) act.push('📞 전화 ' + call); if (map) act.push('📍 길찾기 ' + map); if (ask) act.push('✍️ ' + o.askW + ' ' + ask);
  return { title: '📊 ' + (+o.m.slice(5)) + '월 ' + o.name + ' 성적표', desc: '손님이 우리 가게를 ' + see.toLocaleString('ko-KR') + '번 봤어요.' + (act.length ? '\n' + act.join(' · ') : '') + (o.auto ? '\n📅 싸바가 ' + o.auto + '번 홍보를 만들어 드렸어요' : '') };
}
async function sendRep(db, env, s, m) {
  const old = await db.prepare('SELECT id, d, ok, tries FROM scorerep WHERE uid = ? AND m = ?').bind(s.uid, m).first();
  if (old && (old.ok || old.tries >= 3)) return { skip: 1 };
  const o = await makeRep(db, s, m); if (!o) return { skip: 1 };
  const id = old ? old.id : rnd(16);
  await db.prepare('INSERT INTO scorerep (uid, m, id, d, ok, tries, at) VALUES (?, ?, ?, ?, 0, 1, ?) ON CONFLICT(uid, m) DO UPDATE SET d = excluded.d, tries = tries + 1, at = excluded.at').bind(s.uid, m, id, JSON.stringify(o), Date.now()).run();
  const k = await sendKakao(db, env, s.uid, Object.assign(repText(o), { url: ORIGIN + '/score/?r=' + id, btn: '성적표 자세히 보기' }));
  if (k.ok) await db.prepare('UPDATE scorerep SET ok = 1 WHERE uid = ? AND m = ?').bind(s.uid, m).run();
  await db.prepare('UPDATE scoreset SET note = ? WHERE uid = ?').bind(k.ok ? null : 'kakao:' + k.err, s.uid).run();
  await jobLog(env, 'score-kakao', { ok: k.ok ? 1 : 0, err: k.err || null, ref: id, note: s.slug });
  return k;
}

export async function onRequest({ request, env, params }) {
  const db = env.DB; if (!db) return json({ error: 'no-db' }, 503);
  const parts = params.path || [], path = parts.join('/'), M = request.method, url = new URL(request.url), td = kday();
  await tables(db);
  let b = {};
  if (M === 'POST') { try { const t = await request.text(); if (t.length > 8000) return json({ error: 'big' }, 413); b = JSON.parse(t || '{}') || {}; } catch (e) { return json({ error: 'bad' }, 400); } }
  const origin = request.headers.get('origin');
  if (M === 'POST' && origin && origin !== url.origin) return json({ error: 'origin' }, 403);
  const mq = v => { v = String(v || ''); return /^20\d\d-(0[1-9]|1[0-2])$/.test(v) && v <= td.slice(0, 7) ? v : td.slice(0, 7); };

  // 손님 화면에서 온 숫자
  if (path === 'hit' && M === 'POST') {
    const id = String(b.id || ''), ev = String(b.ev || '');
    if (!okSlug(id) || !EVS.includes(ev)) return json({ error: 'bad' }, 400);
    if (BOT.test(request.headers.get('user-agent') || '')) return json({ ok: 1, bot: 1 });
    const k = (await sha((request.headers.get('cf-connecting-ip') || 'x') + '|hp:' + id + '|' + ev + '|' + td + '|' + (request.headers.get('user-agent') || ''))).slice(0, 24); // 통신사 공용 IP 때문에 폰 종류도 같이 섞음 (그날만 보관)
    if (Math.random() < 0.05) await db.prepare('DELETE FROM stat_seen WHERE day < ?').bind(td).run();
    if (await db.prepare('SELECT 1 AS x FROM stat_seen WHERE k = ?').bind(k).first()) return json({ ok: 1, dup: 1 });
    if (!await getHp(db, id)) return json({ error: 'none' }, 404);
    const ins = await db.prepare('INSERT OR IGNORE INTO stat_seen (k, day) VALUES (?, ?)').bind(k, td).run();
    if (ins.meta && ins.meta.changes === 0) return json({ ok: 1, dup: 1 });
    await bump(db, id, td, ev);
    if (ev === 'view') await bump(db, id, td, 'f:' + (FROMS.includes(b.f) ? b.f : 'etc'));
    return json({ ok: 1 });
  }
  if (parts[0] === 'rep' && M === 'GET') {
    const r = okRep(parts[1]) ? await db.prepare('SELECT d FROM scorerep WHERE id = ?').bind(parts[1]).first() : null;
    return r ? json({ ok: 1, rep: JSON.parse(r.d) }) : json({ error: 'none' }, 404);
  }
  if (parts[0] === 'site' && M === 'GET') {
    const id = String(parts[1] || ''); if (!okSlug(id)) return json({ error: 'bad' }, 400);
    const hp = await getHp(db, id); if (!hp) return json({ error: 'none' }, 404);
    const key = String(request.headers.get('x-key') || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
    let own = key.length >= 20 && (await sha(key)) === hp.hk;
    if (!own) own = !!(await isAdmin(request, env, db)).ok;
    if (!own) return json({ error: 'key' }, 403);
    let d = {}; try { d = JSON.parse(hp.d); } catch (e) {}
    return json({ ok: 1, s: await siteMonth(db, id, mq(url.searchParams.get('m')), d) });
  }
  if (path === 'cards' && M === 'POST') return json({ ok: 1, cards: await cardSum(db, cidList(b.ids), mq(b.m)) });
  if (path === 'all' && M === 'GET') {
    if (!(await isAdmin(request, env, db)).ok) return json({ error: 'forbidden' }, 403);
    const m = mq(url.searchParams.get('m'));
    const sum = {}; for (const r of (await db.prepare('SELECT id, ev, SUM(n) AS n FROM hpstat WHERE day >= ? AND day <= ? AND ev IN (\'view\', \'call\', \'map\') GROUP BY id, ev').bind(m + '-01', m + '-31').all()).results || []) (sum[r.id] = sum[r.id] || {})[r.ev] = r.n;
    const L = (await listPublic(db)).map(x => ({ id: x.id, name: (x.d && x.d.name) || x.id, view: (sum[x.id] || {}).view || 0, call: (sum[x.id] || {}).call || 0, map: (sum[x.id] || {}).map || 0 }));
    return json({ ok: 1, m, list: L.sort((x, y) => y.view - x.view) });
  }

  // 매달 1일 (GitHub Actions 가 날마다 10시에 부름: 1~7일에만 보내고, 나머지 날은 카톡 열쇠가 끊기지 않게 늘려 두기만)
  if (path === 'cron/month' && M === 'POST') {
    if (!await cronOk(request, env)) return json({ error: 'auth' }, 401);
    await autoTables(db);
    const old = (await db.prepare('SELECT k.uid FROM ktok k JOIN scoreset s ON s.uid = k.uid WHERE k.rexp > ? AND k.rexp < ? LIMIT 10').bind(Date.now(), Date.now() + 29 * DAY).all()).results || [];
    for (const r of old) { try { await kakaoAccess(db, env, r.uid); } catch (e) {} }
    if (+td.slice(8) > 7) return json({ ok: 1, skip: 'day', kept: old.length });
    const m = prevM(td.slice(0, 7));
    // 켠 지 얼마 안 된 분도 지난달 숫자가 있으면 보냄. 오늘 이미 해 본 것은 내일 다시
    const L = (await db.prepare('SELECT s.* FROM scoreset s LEFT JOIN scorerep r ON r.uid = s.uid AND r.m = ? WHERE r.uid IS NULL OR (r.ok = 0 AND r.tries < 3 AND r.at < ?) ORDER BY s.at LIMIT 10').bind(m, Date.now() - 12 * 3600e3).all()).results || [];
    let ok = 0, bad = 0, skip = 0;
    for (const s of L) { let r; try { r = await sendRep(db, env, s, m); } catch (e) { r = { ok: 0 }; } r.skip ? skip++ : r.ok ? ok++ : bad++; }
    return json({ ok: 1, m, sent: ok, bad, skip, more: L.length === 10 && ok + bad > 0 ? 1 : 0 });
  }

  // 카톡 보고 켜기·끄기 (사장님)
  const u = await currentUser(request, db);
  if (path === 'me' && M === 'GET') {
    if (!u) return json({ login: 0 });
    await autoTables(db);
    const s = await db.prepare('SELECT slug, note FROM scoreset WHERE uid = ?').bind(u.id).first();
    const k = await db.prepare('SELECT rexp FROM ktok WHERE uid = ?').bind(u.id).first();
    return json({ login: 1, kakao: k && (!k.rexp || k.rexp > Date.now()) ? 1 : 0, on: s ? 1 : 0, slug: s ? s.slug : '', note: (s && s.note) || '' });
  }
  if (M !== 'POST') return json({ error: 'bad' }, 400);
  if (!u) return json({ error: 'login' }, 401);
  if (path === 'on') {
    const slug = String(b.slug || ''), key = String(b.key || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
    if (!okSlug(slug) || key.length < 20) return json({ error: 'bad' }, 400);
    const hp = await getHp(db, slug); if (!hp) return json({ error: 'none' }, 404);
    if (hp.hk !== await sha(key)) return json({ error: 'key' }, 403);
    await autoTables(db);
    if (!await db.prepare('SELECT 1 AS x FROM ktok WHERE uid = ?').bind(u.id).first()) return json({ error: 'consent' }, 409);
    await db.prepare('INSERT INTO scoreset (uid, slug, cards, at) VALUES (?, ?, ?, ?) ON CONFLICT(uid) DO UPDATE SET slug = excluded.slug, cards = excluded.cards').bind(u.id, slug, JSON.stringify(cidList(b.cards)), Date.now()).run();
    return json({ ok: 1 });
  }
  if (path === 'off') { await db.prepare('DELETE FROM scoreset WHERE uid = ?').bind(u.id).run(); await db.prepare('DELETE FROM scorerep WHERE uid = ?').bind(u.id).run(); return json({ ok: 1 }); }
  if (path === 'test') { // 이번 달 지금까지 것을 한 번 보내 보기 (보고 기록엔 안 남김)
    const s = await db.prepare('SELECT * FROM scoreset WHERE uid = ?').bind(u.id).first(); if (!s) return json({ error: 'none' }, 404);
    const o = await makeRep(db, s, td.slice(0, 7)); if (!o) return json({ error: 'none' }, 404);
    const k = await sendKakao(db, env, u.id, Object.assign(repText(o), { url: ORIGIN + '/score/', btn: '성적표 열기' }));
    if (k.ok) await db.prepare('UPDATE scoreset SET note = NULL WHERE uid = ?').bind(u.id).run();
    return json(k);
  }
  return json({ error: 'bad' }, 400);
}
