// 싸바 홈페이지 — 학원·가게 홈페이지의 바깥 주소(홈페이지·유튜브·블로그·인스타·카페·카톡채널) 저장 (12-14 대표님, 첫 손님 족집게어학원)
// GET /api/site/<id>                 → { links:{home,youtube,blog,insta,cafe,kakao}, at }  (누구나 — 링크 가진 사람 모두 같은 단추를 봄)
// PUT /api/site/<id> {links} x-key   → 저장. 아직 주인이 없으면 처음 저장한 폰이 주인(열쇠를 돌려줌), 그다음부턴 그 열쇠로만 고침
// 서버엔 열쇠의 해시만 둠. 주소는 http(s)만, 칸마다 300자까지.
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
const KEYS = ['home', 'youtube', 'blog', 'insta', 'cafe', 'kakao'];
function clean(b) {
  const l = (b && b.links) || {}, out = {};
  for (const k of KEYS) {
    let u = String(l[k] || '').trim().slice(0, 300);
    if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
    if (u) { try { const x = new URL(u); if (!/^https?:$/.test(x.protocol)) u = ''; else u = x.href; } catch (e) { u = ''; } }
    out[k] = u;
  }
  return out;
}

export async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json({ error: 'no-db' }, 503);
  await db.prepare('CREATE TABLE IF NOT EXISTS site (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, at INTEGER NOT NULL)').run();
  const id = String((params.id || [])[0] || '').toLowerCase().replace(/[^0-9a-z_-]/g, '').slice(0, 40);
  if (!id) return json({ error: 'bad' }, 400);
  const key = String(request.headers.get('x-key') || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
  const now = Date.now();
  const row = await db.prepare('SELECT hk, d, at FROM site WHERE id = ?').bind(id).first();

  if (request.method === 'GET') {
    if (!row) return json({ links: {}, at: 0 });
    return json({ links: JSON.parse(row.d), at: row.at });
  }
  if (request.method !== 'PUT') return json({ error: 'bad' }, 400);
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  if (await tooMany(db, 'site:' + (await sha(ip)).slice(0, 24), 30, 3600)) return json({ error: 'limit' }, 429);
  let b; try { b = JSON.parse(await request.text()); } catch (e) { return json({ error: 'bad' }, 400); }
  const d = JSON.stringify(clean(b));
  if (!row) {
    const nkey = key && key.length >= 20 ? key : rnd(24);
    await db.prepare('INSERT INTO site (id, hk, d, at) VALUES (?, ?, ?, ?)').bind(id, await sha(nkey), d, now).run();
    return json({ ok: 1, key: nkey, links: JSON.parse(d) });
  }
  if (!key || row.hk !== await sha(key)) return json({ error: 'key' }, 403);
  await db.prepare('UPDATE site SET d = ?, at = ? WHERE id = ?').bind(d, now, id).run();
  return json({ ok: 1, links: JSON.parse(d) });
}
