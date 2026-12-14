// 싸바 홈페이지 손님 칸 (12-14 대표님) — 상담 신청 저장 · 자유게시판 · 게시판 켜기/끄기
// 주인(원장님) = 홈페이지(hp 표) 또는 족집게어학원(site 표)을 처음 저장한 폰의 열쇠(x-key). 서버엔 해시만.
//   POST   /api/hpx/<id>/ask            {n,p,c,m}            → 손님 상담 신청 저장 (누구나, 기기·IP당 1시간 8번)
//   GET    /api/hpx/<id>/ask            x-key                 → 주인만 목록(최근 300) · 본 것으로 표시
//   POST   /api/hpx/<id>/ask/<k>/done   x-key {done}          → 상담 끝 표시
//   DELETE /api/hpx/<id>/ask/<k>        x-key                 → 지우기
//   GET    /api/hpx/<id>/stat           x-key                 → { ask: 안 본 신청, bd: 안 본 새 글 }
//   GET    /api/hpx/<id>/bd             (x-key) (x-wk)        → 글 목록 · 비밀글은 쓴 사람·주인만 내용 보임
//   POST   /api/hpx/<id>/bd             x-wk {nm,tx,sec,pin}  → 글쓰기 (같은 폰은 x-wk 열쇠로, 다른 폰은 숫자 4자리)
//   PUT    /api/hpx/<id>/bd/<k>         x-wk | x-pin {tx,sec} → 쓴 사람만 고치기
//   DELETE /api/hpx/<id>/bd/<k>         x-wk | x-pin | x-key  → 쓴 사람 또는 주인 지우기
//   POST   /api/hpx/<id>/bd/<k>/rp      x-key {rp}            → 주인 답글 (빈 글이면 답글 지움)
//   POST   /api/hpx/<id>/seen           x-key                 → 주인이 게시판을 봄(새 글 숫자 0)
//   PUT    /api/hpx/<id>/opt            x-key {board:0|1}     → 게시판 켜기/끄기 (처음엔 켜짐)
import { BAD } from '../hp/[[id]].js';

const BAD2 = [/섹스|야동|19\s*금|성인\s*(용품|사이트|방송)/, /텔레\s*그램|텔레\s*@|tg\s*@/i, /(코인|주식)\s*리딩/, /대출\s*(문의|상담|가능)/, /https?:\/\/[^\s]+[\s\S]*https?:\/\//i];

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
const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const hdr = (req, k, n) => String(req.headers.get(k) || '').replace(/[^0-9A-Za-z]/g, '').slice(0, n || 40);
const bad = t => BAD.some(r => r.test(t)) || BAD2.some(r => r.test(t));

async function tables(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS hpask (id TEXT NOT NULL, k TEXT NOT NULL, n TEXT, p TEXT, c TEXT, m TEXT, at INTEGER NOT NULL, done INTEGER DEFAULT 0, seen INTEGER DEFAULT 0, PRIMARY KEY (id, k))'),
    db.prepare('CREATE TABLE IF NOT EXISTS hpbd (id TEXT NOT NULL, k TEXT NOT NULL, nm TEXT, tx TEXT, sec INTEGER DEFAULT 0, wk TEXT, pin TEXT, rp TEXT, rat INTEGER, at INTEGER NOT NULL, up INTEGER, PRIMARY KEY (id, k))'),
    db.prepare('CREATE TABLE IF NOT EXISTS hpopt (id TEXT PRIMARY KEY, board INTEGER DEFAULT 1, lastb INTEGER DEFAULT 0)')
  ]);
}
// 주인 열쇠인지 — 싸바 홈페이지(hp) 또는 족집게어학원 같은 손수 만든 홈페이지(site)
async function isOwner(db, id, key) {
  if (!key || key.length < 20) return false;
  const h = await sha(key);
  for (const t of ['hp', 'site']) {
    try { const r = await db.prepare('SELECT hk FROM ' + t + ' WHERE id = ?').bind(id).first(); if (r && r.hk === h) return true; } catch (e) {}
  }
  return false;
}
const HAND = ['jopjipgetoefl']; // 손수 만든 홈페이지(주인 열쇠는 site 표)
async function exists(db, id) {
  if (HAND.indexOf(id) > -1) return true;
  for (const t of ['hp', 'site']) {
    try { if (await db.prepare('SELECT 1 AS x FROM ' + t + ' WHERE id = ?').bind(id).first()) return true; } catch (e) {}
  }
  return false;
}
async function opt(db, id) {
  return (await db.prepare('SELECT board, lastb FROM hpopt WHERE id = ?').bind(id).first()) || { board: 1, lastb: 0 };
}

export async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json({ error: 'no-db' }, 503);
  const parts = params.id || [];
  const id = String(parts[0] || '').toLowerCase();
  if (!/^[a-z0-9_-]{3,40}$/.test(id)) return json({ error: 'bad' }, 400);
  const what = parts[1] || '', k = String(parts[2] || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 20), sub = parts[3] || '';
  const M = request.method;
  await tables(db);
  const key = hdr(request, 'x-key'), own = await isOwner(db, id, key);
  const ipH = (await sha(request.headers.get('cf-connecting-ip') || 'x')).slice(0, 24);
  let b = {};
  if (M === 'POST' || M === 'PUT') { try { b = JSON.parse((await request.text()) || '{}') || {}; } catch (e) { return json({ error: 'bad' }, 400); } }
  const now = Date.now();

  // ---- 상담 신청 ----
  if (what === 'ask') {
    if (M === 'POST' && !k) {
      if (!(await exists(db, id))) return json({ error: 'none' }, 404);
      const n = s(b.n, 30), p = s(b.p, 30), c = s(b.c, 60), m = s(b.m, 1000);
      if (!n || !/[0-9]{3,}/.test(p.replace(/[^0-9]/g, ''))) return json({ error: 'need' }, 400);
      if (bad(n + ' ' + c + ' ' + m)) return json({ error: 'bad-words' }, 400);
      if (await tooMany(db, 'hpask:' + ipH, 8, 3600)) return json({ error: 'limit' }, 429);
      const nk = rnd(10);
      await db.prepare('INSERT INTO hpask (id, k, n, p, c, m, at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, nk, n, p, c, m, now).run();
      return json({ ok: 1 });
    }
    if (!own) return json({ error: 'key' }, 403);
    if (M === 'GET') {
      const r = await db.prepare('SELECT k, n, p, c, m, at, done, seen FROM hpask WHERE id = ? ORDER BY at DESC LIMIT 300').bind(id).all();
      await db.prepare('UPDATE hpask SET seen = 1 WHERE id = ? AND seen = 0').bind(id).run();
      return json({ ok: 1, list: r.results || [] });
    }
    if (M === 'POST' && k && sub === 'done') { await db.prepare('UPDATE hpask SET done = ? WHERE id = ? AND k = ?').bind(b.done ? 1 : 0, id, k).run(); return json({ ok: 1 }); }
    if (M === 'DELETE' && k) { await db.prepare('DELETE FROM hpask WHERE id = ? AND k = ?').bind(id, k).run(); return json({ ok: 1 }); }
    return json({ error: 'bad' }, 400);
  }

  if (what === 'stat') {
    if (!own) return json({ error: 'key' }, 403);
    const o = await opt(db, id);
    const a = await db.prepare('SELECT COUNT(*) AS n FROM hpask WHERE id = ? AND seen = 0').bind(id).first();
    const p = await db.prepare('SELECT COUNT(*) AS n FROM hpbd WHERE id = ? AND at > ?').bind(id, o.lastb || 0).first();
    return json({ ok: 1, ask: a ? a.n : 0, bd: p ? p.n : 0, board: o.board ? 1 : 0 });
  }
  if (what === 'seen' && M === 'POST') {
    if (!own) return json({ error: 'key' }, 403);
    await db.prepare('INSERT INTO hpopt (id, board, lastb) VALUES (?, 1, ?) ON CONFLICT(id) DO UPDATE SET lastb = excluded.lastb').bind(id, now).run();
    return json({ ok: 1 });
  }
  if (what === 'opt' && M === 'PUT') {
    if (!own) return json({ error: 'key' }, 403);
    const on = b.board ? 1 : 0;
    await db.prepare('INSERT INTO hpopt (id, board, lastb) VALUES (?, ?, 0) ON CONFLICT(id) DO UPDATE SET board = excluded.board').bind(id, on).run();
    return json({ ok: 1, board: on });
  }

  // ---- 자유게시판 ----
  if (what === 'bd') {
    const o = await opt(db, id);
    const wk = hdr(request, 'x-wk'), wkh = wk.length >= 20 ? await sha(id + ':' + wk) : '';
    const pin = String(request.headers.get('x-pin') || '').replace(/[^0-9]/g, '').slice(0, 4);
    if (M === 'GET' && !k) {
      if (!o.board && !own) return json({ ok: 1, off: 1, list: [] });
      const r = await db.prepare('SELECT k, nm, tx, sec, wk, rp, rat, at, up FROM hpbd WHERE id = ? ORDER BY at DESC LIMIT 200').bind(id).all();
      const list = (r.results || []).map(x => {
        const mine = !!(wkh && x.wk === wkh), see = !x.sec || mine || own;
        return { k: x.k, nm: x.nm, tx: see ? x.tx : '', sec: x.sec ? 1 : 0, mine: mine ? 1 : 0, rp: see ? (x.rp || '') : (x.rp ? 1 : ''), rat: x.rat || 0, at: x.at, up: x.up || 0 };
      });
      return json({ ok: 1, off: o.board ? 0 : 1, own: own ? 1 : 0, list });
    }
    if (M === 'POST' && !k) {
      if (!o.board) return json({ error: 'off' }, 403);
      if (!(await exists(db, id))) return json({ error: 'none' }, 404);
      const nm = s(b.nm, 20), tx = s(b.tx, 1000), p4 = String(b.pin || '').replace(/[^0-9]/g, '');
      if (!nm || !tx) return json({ error: 'need' }, 400);
      if (!/^[0-9]{4}$/.test(p4)) return json({ error: 'pin' }, 400);
      if (!wkh) return json({ error: 'wk' }, 400);
      if (bad(nm + ' ' + tx)) return json({ error: 'bad-words' }, 400);
      if (await tooMany(db, 'hpbd:' + ipH, 6, 600) || await tooMany(db, 'hpbdd:' + ipH, 30, 86400)) return json({ error: 'limit' }, 429);
      const nk = rnd(10);
      await db.prepare('INSERT INTO hpbd (id, k, nm, tx, sec, wk, pin, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, nk, nm, tx, b.sec ? 1 : 0, wkh, await sha(id + ':' + nk + ':' + p4), now).run();
      return json({ ok: 1, k: nk });
    }
    if (!k) return json({ error: 'bad' }, 400);
    const row = await db.prepare('SELECT wk, pin FROM hpbd WHERE id = ? AND k = ?').bind(id, k).first();
    if (!row) return json({ error: 'gone' }, 404);
    let writer = !!(wkh && row.wk === wkh);
    if (!writer && pin) {
      if (await tooMany(db, 'hppin:' + ipH, 10, 3600)) return json({ error: 'limit' }, 429);
      writer = row.pin === await sha(id + ':' + k + ':' + pin);
      if (!writer) return json({ error: 'pin' }, 403);
    }
    if (M === 'GET') { // 다른 폰에서 숫자 4자리로 내 비밀글 보기
      if (!writer && !own) return json({ error: 'writer' }, 403);
      const x = await db.prepare('SELECT k, nm, tx, sec, rp, rat, at, up FROM hpbd WHERE id = ? AND k = ?').bind(id, k).first();
      return json({ ok: 1, post: Object.assign(x, { mine: 1 }) });
    }
    if (M === 'POST' && sub === 'rp') {
      if (!own) return json({ error: 'key' }, 403);
      const rp = s(b.rp, 1000);
      if (bad(rp)) return json({ error: 'bad-words' }, 400);
      await db.prepare('UPDATE hpbd SET rp = ?, rat = ? WHERE id = ? AND k = ?').bind(rp || null, rp ? now : null, id, k).run();
      return json({ ok: 1 });
    }
    if (M === 'PUT') {
      if (!writer) return json({ error: 'writer' }, 403);
      const tx = s(b.tx, 1000);
      if (!tx) return json({ error: 'need' }, 400);
      if (bad(tx)) return json({ error: 'bad-words' }, 400);
      await db.prepare('UPDATE hpbd SET tx = ?, sec = ?, up = ? WHERE id = ? AND k = ?').bind(tx, b.sec ? 1 : 0, now, id, k).run();
      return json({ ok: 1, mine: wkh && row.wk === wkh ? 1 : 0 });
    }
    if (M === 'DELETE') {
      if (!writer && !own) return json({ error: 'writer' }, 403);
      await db.prepare('DELETE FROM hpbd WHERE id = ? AND k = ?').bind(id, k).run();
      return json({ ok: 1 });
    }
  }
  return json({ error: 'bad' }, 400);
}
