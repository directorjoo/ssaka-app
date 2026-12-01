// 싸바 블로그 글 미리보기 — 블로그에 올리기 전에 카톡으로 보내 보고 고치려고 (12-01 대표님)
// POST /api/bview {ind, n, post}            → { id, key }   (key 는 쓴 사람 폰에만, 서버엔 해시만)
// PUT  /api/bview/<id> {ind, n, post} x-key  → 고친 글로 바꿈 (보낸 링크는 늘 마지막 글)
// GET  /api/bview/<id>                       → { ind, n, post, at }
// 저장하는 것: 업종, 글 번호, 글(제목·본문·태그·사진 주소). 180일 동안 안 고치면 지움.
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
const MAX = 60000, KEEP = 180 * 864e5;
const ind = s => String(s || '').replace(/[^a-z0-9_-]/gi, '').slice(0, 24);

function body(b) {
  const p = b && b.post;
  if (!p || typeof p !== 'object' || !Array.isArray(p.blocks)) return null;
  const post = { title: String(p.title || '').slice(0, 120), blocks: p.blocks.slice(0, 120), tags: (Array.isArray(p.tags) ? p.tags : []).slice(0, 20), link: String(b.link || '').slice(0, 300) };
  const d = JSON.stringify({ ind: ind(b.ind), n: (b.n | 0) || 0, post });
  return d.length > MAX ? null : d;
}

export async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json({ error: 'no-db' }, 503);
  await db.prepare('CREATE TABLE IF NOT EXISTS bview (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, created INTEGER NOT NULL, at INTEGER NOT NULL)').run();
  const id = String((params.id || [])[0] || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 16);
  const key = String(request.headers.get('x-key') || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
  const now = Date.now();

  if (request.method === 'GET' && id) {
    const r = await db.prepare('SELECT d, at FROM bview WHERE id = ?').bind(id).first();
    if (!r || r.at < now - KEEP) return json({ error: 'gone' }, 404);
    return json(Object.assign(JSON.parse(r.d), { at: r.at }));
  }
  let b; try { b = JSON.parse(await request.text()); } catch (e) { return json({ error: 'bad' }, 400); }
  const d = body(b); if (!d) return json({ error: 'bad' }, 400);

  if (request.method === 'POST' && !id) {
    const ip = request.headers.get('cf-connecting-ip') || 'x';
    if (await tooMany(db, 'bv:' + (await sha(ip)).slice(0, 24), 60, 3600)) return json({ error: 'limit' }, 429);
    await db.prepare('DELETE FROM bview WHERE at < ?').bind(now - KEEP).run();
    const nid = rnd(10), nkey = rnd(24);
    await db.prepare('INSERT INTO bview (id, hk, d, created, at) VALUES (?, ?, ?, ?, ?)').bind(nid, await sha(nkey), d, now, now).run();
    return json({ id: nid, key: nkey });
  }
  if (request.method === 'PUT' && id && key) {
    const r = await db.prepare('SELECT hk FROM bview WHERE id = ?').bind(id).first();
    if (!r) return json({ error: 'gone' }, 404);
    if (r.hk !== await sha(key)) return json({ error: 'key' }, 403);
    await db.prepare('UPDATE bview SET d = ?, at = ? WHERE id = ?').bind(d, now, id).run();
    return json({ ok: 1 });
  }
  return json({ error: 'bad' }, 400);
}
