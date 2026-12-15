// 🎟️ 단골 스탬프 쿠폰 (12-15 대표님 — 사장님 매출 도우미 10번)
// 사장님이 쿠폰을 만들면 주소(sava.kr/sajang/?st=<id>)를 카톡으로 보냄 → 손님 폰에 쿠폰이 저장되고,
// 가게에 오면 사장님이 손님 폰에 '도장 숫자 4자리'를 눌러 도장을 찍어 줌. 서버엔 숫자·열쇠의 해시만.
//   POST /api/stamp                      {nm, goal, gift, pin}  → { id, key } (key는 사장님 폰에만)
//   GET  /api/stamp/<id>                                         → { nm, goal, gift }
//   GET  /api/stamp/<id>/c/<cid>                                 → { n, got } (손님 도장 수·받은 선물 수)
//   POST /api/stamp/<id>/c/<cid>         {pin, add(1~5)}         → 도장 찍기 · goal 넘으면 선물(got+1, n에서 goal 뺌)
//   GET  /api/stamp/<id>/stat            x-key                   → { people, stamps, gifts, today }
//   PUT  /api/stamp/<id>                 x-key {nm, goal, gift, pin?} → 고치기
const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
const ABC = '0123456789abcdefghijkmnopqrstuvwxyz';
function rnd(n) { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
const s = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
async function tooMany(db, key, limit, perSec) {
  await db.prepare('CREATE TABLE IF NOT EXISTS rate (k TEXT PRIMARY KEY, n INTEGER NOT NULL, until INTEGER NOT NULL)').run();
  const now = Date.now(), r = await db.prepare('SELECT n, until FROM rate WHERE k = ?').bind(key).first();
  if (!r || r.until < now) { await db.prepare('INSERT OR REPLACE INTO rate (k, n, until) VALUES (?, 1, ?)').bind(key, now + perSec * 1000).run(); return false; }
  if (r.n >= limit) return true;
  await db.prepare('UPDATE rate SET n = n + 1 WHERE k = ?').bind(key).run(); return false;
}
async function tables(db) {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS stamp (id TEXT PRIMARY KEY, nm TEXT, goal INTEGER, gift TEXT, ph TEXT, hk TEXT, at INTEGER)'),
    db.prepare('CREATE TABLE IF NOT EXISTS stampc (id TEXT NOT NULL, cid TEXT NOT NULL, n INTEGER DEFAULT 0, got INTEGER DEFAULT 0, total INTEGER DEFAULT 0, at INTEGER, up INTEGER, PRIMARY KEY (id, cid))')
  ]);
}
function clean(b) {
  const nm = s(b.nm, 30), gift = s(b.gift, 40) || '선물';
  let goal = parseInt(b.goal, 10); if (!(goal >= 3 && goal <= 20)) goal = 10;
  return { nm, gift, goal };
}

export async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json({ error: 'no-db' }, 503);
  await tables(db);
  const parts = params.id || [], M = request.method, now = Date.now();
  let b = {};
  if (M === 'POST' || M === 'PUT') { try { b = JSON.parse((await request.text()) || '{}') || {}; } catch (e) { return json({ error: 'bad' }, 400); } }
  const ipH = (await sha(request.headers.get('cf-connecting-ip') || 'x')).slice(0, 24);

  // 새 쿠폰 만들기
  if (!parts.length) {
    if (M !== 'POST') return json({ error: 'bad' }, 400);
    const c = clean(b), pin = String(b.pin || '').replace(/[^0-9]/g, '');
    if (!c.nm) return json({ error: 'need-name' }, 400);
    if (pin.length !== 4) return json({ error: 'need-pin' }, 400);
    if (await tooMany(db, 'stampnew:' + ipH, 10, 3600)) return json({ error: 'limit' }, 429);
    const id = rnd(8), key = rnd(32);
    await db.prepare('INSERT INTO stamp (id, nm, goal, gift, ph, hk, at) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, c.nm, c.goal, c.gift, await sha(id + ':' + pin), await sha(key), now).run();
    return json({ ok: 1, id, key });
  }

  const id = String(parts[0] || '').toLowerCase();
  if (!/^[0-9a-z]{6,12}$/.test(id)) return json({ error: 'bad' }, 400);
  const row = await db.prepare('SELECT nm, goal, gift, ph, hk FROM stamp WHERE id = ?').bind(id).first();
  if (!row) return json({ error: 'none' }, 404);
  const what = parts[1] || '';
  const key = String(request.headers.get('x-key') || '').replace(/[^0-9a-z]/g, '');
  const own = key.length >= 20 && (await sha(key)) === row.hk;

  if (!what) {
    if (M === 'GET') return json({ ok: 1, nm: row.nm, goal: row.goal, gift: row.gift });
    if (M === 'PUT') {
      if (!own) return json({ error: 'key' }, 403);
      const c = clean(b); if (!c.nm) return json({ error: 'need-name' }, 400);
      const pin = String(b.pin || '').replace(/[^0-9]/g, '');
      await db.prepare('UPDATE stamp SET nm = ?, goal = ?, gift = ?, ph = ? WHERE id = ?').bind(c.nm, c.goal, c.gift, pin.length === 4 ? await sha(id + ':' + pin) : row.ph, id).run();
      return json({ ok: 1 });
    }
    return json({ error: 'bad' }, 400);
  }

  if (what === 'stat' && M === 'GET') {
    if (!own) return json({ error: 'key' }, 403);
    const t0 = now - 24 * 3600 * 1000;
    const r = await db.prepare('SELECT COUNT(*) AS people, COALESCE(SUM(total),0) AS stamps, COALESCE(SUM(got),0) AS gifts, COALESCE(SUM(CASE WHEN up > ? THEN 1 ELSE 0 END),0) AS today FROM stampc WHERE id = ?').bind(t0, id).first();
    return json({ ok: 1, people: r.people || 0, stamps: r.stamps || 0, gifts: r.gifts || 0, today: r.today || 0 });
  }

  if (what === 'c') {
    const cid = String(parts[2] || '').replace(/[^0-9a-z]/g, '').slice(0, 24);
    if (cid.length < 12) return json({ error: 'bad' }, 400);
    const cur = await db.prepare('SELECT n, got FROM stampc WHERE id = ? AND cid = ?').bind(id, cid).first();
    if (M === 'GET') return json({ ok: 1, n: cur ? cur.n : 0, got: cur ? cur.got : 0 });
    if (M === 'POST') {
      // 숫자 틀림은 쿠폰·손님마다 10분에 5번까지
      if (await tooMany(db, 'stamppin:' + id + ':' + cid, 5, 600)) return json({ error: 'limit' }, 429);
      const pin = String(b.pin || '').replace(/[^0-9]/g, '');
      if ((await sha(id + ':' + pin)) !== row.ph) return json({ error: 'pin' }, 403);
      await db.prepare('DELETE FROM rate WHERE k = ?').bind('stamppin:' + id + ':' + cid).run();
      let add = parseInt(b.add, 10); if (!(add >= 1 && add <= 5)) add = 1;
      let n = (cur ? cur.n : 0) + add, got = cur ? cur.got : 0, gift = 0;
      while (n >= row.goal) { n -= row.goal; got++; gift++; }
      await db.prepare('INSERT INTO stampc (id, cid, n, got, total, at, up) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(id, cid) DO UPDATE SET n = excluded.n, got = excluded.got, total = stampc.total + ?, up = excluded.up')
        .bind(id, cid, n, got, add, now, now, add).run();
      return json({ ok: 1, n, got, gift });
    }
  }
  return json({ error: 'bad' }, 400);
}
