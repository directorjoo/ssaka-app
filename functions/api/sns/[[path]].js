// 📣 E4 싸바 공식 인스타·페이스북에 올리기 (12-18) — 관리인(대표)만
//   먼저 싸바 공식 계정에서 시험 → 메타 앱 심사 뒤 사장님 계정 연결(다음 단계)
//
//   GET  /api/sns/m/<id>/<n>.jpg|.mp4   → 올릴 그림·영상 (인스타·페이스북이 가져감, 누구나)
//   GET  /api/sns/me                    → 연결 상태·오늘 남은 개수·최근 올린 것
//   POST /api/sns/key {which:'ig'|'fb', token, page?} · {which, off:1}  → 열쇠 붙여 넣기·끊기
//   POST /api/sns/new {kind, n, cap, to:['ig','fb'], src}   → 올릴 번호 받기
//   PUT  /api/sns/up/<id>/<i>  (몸통 = image/jpeg 또는 video/mp4 그대로) → 저장소(R2 VIDEO) sns/<id>/<i>
//   POST /api/sns/go {id}      → 인스타 그릇 만들기 + 페이스북 올리기 (그림은 그 자리에서 인스타까지 끝)
//   POST /api/sns/check {id}   → 릴스: 인스타가 영상을 다 받았으면 올림 (화면이 5초마다 부름, 5분까지)
//   POST /api/sns/retry {id}   → 실패한 곳만 다시
// 기록: snspost 표 + 💸 작업 표(jobs) 'sns-ig'·'sns-fb'·'sns-th'·'sns-yt' (관리인 탭에서 [다시 하기])
// 📣 E5 (12-19): 🧵 스레드(th) · ▶️ 유튜브 쇼츠(yt, 영상만) 더함 — 열쇠·올리기 조각은 ../thyt.js
//   POST /api/sns/key {which:'th', token} · {which:'yt', cid, sec} → {url: 구글 연결 주소} · {which, off:1}
//   POST /api/sns/ytset {privacy: public|unlisted|private}
//   GET  /api/sns/yt/cb?code&state  → 구글에서 돌아오는 곳 (관리인 탭으로 되돌림)
import { isAdmin } from '../admin.js';
import { jobLog } from '../aicost.js';
import { metaCfg, setIg, setFb, clearMeta, igCreate, igStatus, igPublish, igNow, igLimit, fbPost } from '../meta.js';
import { thCfg, setTh, clearTh, thLimit, thCreate, thStatus, thPublish, ytCfg, ytStart, ytCallback, ytSet, clearYt, ytUpload } from '../thyt.js';

const ORIGIN = 'https://sava.kr';
const KINDS = ['image', 'carousel', 'reels', 'story'];
const ABC = '0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
function rnd(n) { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store' } }); }
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);
const okId = s => /^[0-9a-zA-Z]{12}$/.test(s || '');
const DESTS = ['ig', 'fb', 'th', 'yt'];

export async function snsTable(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS snspost (id TEXT PRIMARY KEY, kind TEXT NOT NULL, n INTEGER NOT NULL, cap TEXT, dest TEXT, src TEXT, st TEXT NOT NULL, up INTEGER NOT NULL DEFAULT 0, ext TEXT, ig_c TEXT, ig_id TEXT, ig_link TEXT, ig_err TEXT, fb_id TEXT, fb_link TEXT, fb_err TEXT, made INTEGER NOT NULL, at INTEGER NOT NULL)').run();
  if (colsDone) return;
  // E5: 674 표에 스레드·유튜브 칸 더하기 (이미 있으면 그냥 지나감)
  const have = new Set(((await db.prepare('PRAGMA table_info(snspost)').all()).results || []).map(r => r.name));
  for (const c of ['th_c', 'th_id', 'th_link', 'th_err', 'yt_id', 'yt_link', 'yt_err']) if (!have.has(c)) { try { await db.prepare('ALTER TABLE snspost ADD COLUMN ' + c + ' TEXT').run(); } catch (e) {} }
  colsDone = true;
}
let colsDone = false;
const urlsOf = (env, p) => Array.from({ length: p.n }, (_, i) => ORIGIN + '/api/sns/m/' + p.id + '/' + i + '.' + (p.ext || 'jpg'));
function pub(p) {
  const dest = (p.dest || '').split(',').filter(Boolean);
  return { id: p.id, kind: p.kind, n: p.n, cap: p.cap, src: p.src, st: p.st, made: p.made, thumb: p.ext === 'mp4' ? '' : '/api/sns/m/' + p.id + '/0.jpg', dest,
    ig: dest.includes('ig') ? { ok: !!p.ig_id, link: p.ig_link || '', err: p.ig_err || '', wait: !!(p.ig_c && !p.ig_id && !p.ig_err) } : null,
    fb: dest.includes('fb') ? { ok: !!p.fb_id, link: p.fb_link || '', err: p.fb_err || '' } : null,
    th: dest.includes('th') ? { ok: !!p.th_id, link: p.th_link || '', err: p.th_err || '', wait: !!(p.th_c && !p.th_id && !p.th_err) } : null,
    yt: dest.includes('yt') ? { ok: !!p.yt_id, link: p.yt_link || '', err: p.yt_err || '' } : null };
}
async function save(db, id, o) { const ks = Object.keys(o); await db.prepare('UPDATE snspost SET ' + ks.map(k => k + ' = ?').join(', ') + ', at = ? WHERE id = ?').bind(...ks.map(k => o[k]), Date.now(), id).run(); }
async function settle(db, env, id) { // 다 끝났으면 st 정리 + 작업 표
  const p = await db.prepare('SELECT * FROM snspost WHERE id = ?').bind(id).first(); if (!p) return null;
  const d = (p.dest || '').split(',').filter(x => DESTS.includes(x));
  if (!d.every(x => p[x + '_id'] || p[x + '_err']) || p.st === 'done' || p.st === 'fail') return p;
  const bad = d.some(x => !p[x + '_id']);
  await save(db, id, { st: bad ? 'fail' : 'done' });
  for (const x of d) await jobLog(env, 'sns-' + x, { ok: p[x + '_id'] ? 1 : 0, err: p[x + '_err'] || null, ref: id, note: p.kind + ' ' + (p.src || '') });
  return await db.prepare('SELECT * FROM snspost WHERE id = ?').bind(id).first();
}

// 스레드: 그릇을 만들고 잠깐 기다려 보고(그림은 보통 몇 초), 안 끝났으면 check 에서 올림
async function thTry(db, th, id, c, tries) {
  for (let i = 0; i < tries; i++) {
    const s = await thStatus(th, c);
    if (s.st === 'FINISHED') { const r = await thPublish(th, c); await save(db, id, r.id ? { th_id: r.id, th_link: r.link, th_err: null } : { th_err: r.err }); return; }
    if (s.st === 'ERROR' || s.st === 'EXPIRED') { await save(db, id, { th_err: s.err || s.st }); return; }
    if (s.st === 'PUBLISHED') return;
    if (i < tries - 1) await new Promise(ok => setTimeout(ok, 3000));
  }
}
// 올리기 (go·retry가 같이 씀). only = 'ig'|'fb'|'th'|'yt'|'' (다시 할 곳)
export async function goPost(db, env, id, only) {
  await snsTable(db);
  const p = okId(id) ? await db.prepare('SELECT * FROM snspost WHERE id = ?').bind(id).first() : null;
  if (!p) return { error: 'none' };
  if (p.up < p.n) return { error: 'not-up' };
  const C = await metaCfg(db, env), d = (p.dest || '').split(','), urls = urlsOf(env, p), cap = p.cap || '';
  await save(db, id, { st: 'run' });
  if (d.includes('fb') && !p.fb_id && (!only || only === 'fb')) {
    const r = C.fb ? await fbPost(C.fb, p.kind, urls, cap) : { ok: 0, err: 'not-set' };
    await save(db, id, r.ok ? { fb_id: r.id, fb_link: r.link, fb_err: null } : { fb_err: r.err });
  }
  if (d.includes('ig') && !p.ig_id && (!only || only === 'ig')) {
    if (!C.ig) await save(db, id, { ig_err: 'not-set' });
    else if (p.kind === 'reels' || p.ext === 'mp4') { // 영상: 그릇만 만들고 check 에서 올림
      const c = await igCreate(C.ig, p.kind, urls, cap);
      await save(db, id, c.c ? { ig_c: c.c, ig_err: null } : { ig_err: c.err });
    } else {
      const r = await igNow(C.ig, p.kind, urls, cap);
      await save(db, id, r.ok ? { ig_id: r.id, ig_link: r.link, ig_err: null } : { ig_err: r.err });
    }
  }
  if (d.includes('th') && !p.th_id && (!only || only === 'th')) {
    const th = await thCfg(db, env);
    if (!th) await save(db, id, { th_err: 'not-set' });
    else {
      const c = await thCreate(th, p.kind, urls, cap);
      if (c.err) await save(db, id, { th_err: c.err });
      else { await save(db, id, { th_c: c.c, th_err: null }); if (p.ext !== 'mp4') await thTry(db, th, id, c.c, 4); }
    }
  }
  if (d.includes('yt') && !p.yt_id && (!only || only === 'yt')) {
    const r = p.ext === 'mp4' ? await ytUpload(env, await ytCfg(db, env), 'sns/' + id + '/0.mp4', cap) : { ok: 0, err: 'yt-video' };
    await save(db, id, r.ok ? { yt_id: r.id, yt_link: r.link, yt_err: null } : { yt_err: r.err });
  }
  const q = await settle(db, env, id);
  return { ok: 1, post: pub(q) };
}
export async function checkPost(db, env, id) {
  await snsTable(db);
  const p = okId(id) ? await db.prepare('SELECT * FROM snspost WHERE id = ?').bind(id).first() : null;
  if (!p) return { error: 'none' };
  if (p.ig_c && !p.ig_id && !p.ig_err) {
    const C = await metaCfg(db, env);
    if (!C.ig) await save(db, id, { ig_err: 'not-set' });
    else {
      const s = await igStatus(C.ig, p.ig_c);
      if (s.st === 'FINISHED') { const r = await igPublish(C.ig, p.ig_c); await save(db, id, r.id ? { ig_id: r.id, ig_link: r.link } : { ig_err: r.err }); }
      else if (s.st === 'ERROR' || s.st === 'EXPIRED') await save(db, id, { ig_err: s.err || s.st });
      else if (Date.now() - p.at > 10 * 60e3) await save(db, id, { ig_err: 'slow' }); // 10분 넘게 안 끝나면 실패로 (다시 하기 가능)
    }
  }
  if (p.th_c && !p.th_id && !p.th_err) {
    const th = await thCfg(db, env);
    if (!th) await save(db, id, { th_err: 'not-set' });
    else { await thTry(db, th, id, p.th_c, 1); const q = await db.prepare('SELECT th_id, th_err FROM snspost WHERE id = ?').bind(id).first(); if (q && !q.th_id && !q.th_err && Date.now() - p.made > 15 * 60e3) await save(db, id, { th_err: 'slow' }); }
  }
  const q = await settle(db, env, id);
  return { ok: 1, post: pub(q) };
}
// 관리인 탭 💸 실패 목록 [다시 하기]
export async function snsRetry(db, env, id, kind) {
  await snsTable(db);
  const which = { 'sns-fb': 'fb', 'sns-th': 'th', 'sns-yt': 'yt' }[kind] || 'ig';
  await db.prepare('UPDATE snspost SET st = \'run\', ' + which + '_err = NULL' + (which === 'ig' || which === 'th' ? ', ' + which + '_c = NULL' : '') + ' WHERE id = ?').bind(id).run();
  const r = await goPost(db, env, id, which); if (r.error) return { ok: 0, err: r.error };
  const P = r.post[which];
  return P && P.ok ? { ok: 1 } : P && P.wait ? { ok: 1, text: '영상을 인스타가 받는 중 — 📣 칸에서 확인' } : { ok: 0, err: (P && P.err) || 'fail' };
}

export async function onRequest({ request, env, params }) {
  const db = env.DB; if (!db) return json({ error: 'no-db' }, 503);
  const parts = params.path || [], M = request.method;

  // 그림·영상 (인스타·페이스북 서버가 가져감)
  if (parts[0] === 'm' && M === 'GET') {
    const m = /^(\d{1,2})\.(jpg|mp4)$/.exec(parts[2] || '');
    if (!okId(parts[1]) || !m || !env.VIDEO) return new Response('not found', { status: 404 });
    const o = await env.VIDEO.get('sns/' + parts[1] + '/' + m[1] + '.' + m[2]);
    if (!o) return new Response('not found', { status: 404 });
    return new Response(o.body, { headers: { 'content-type': m[2] === 'mp4' ? 'video/mp4' : 'image/jpeg', 'content-length': String(o.size), 'cache-control': 'public, max-age=31536000, immutable' } });
  }

  // ▶️ 유튜브: 구글 연결을 마치고 돌아오는 곳 (관리인 확인 대신 15분짜리 state 로 확인)
  if (parts[0] === 'yt' && parts[1] === 'cb' && M === 'GET') {
    const u = new URL(request.url);
    const r = u.searchParams.get('error') ? { ok: 0, err: u.searchParams.get('error') } : await ytCallback(db, env, u.searchParams.get('code'), u.searchParams.get('state'));
    return new Response(null, { status: 302, headers: { location: '/admin/?yt=' + (r.ok ? 'ok' : encodeURIComponent(String(r.err || 'fail').slice(0, 60))) + '#s-sns', 'cache-control': 'no-store' } });
  }

  const ad = await isAdmin(request, env, db);
  if (!ad.ok) return json({ error: 'forbidden', login: !!ad.login }, 403);
  const origin = request.headers.get('origin');
  if (M !== 'GET' && origin && origin !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
  await snsTable(db);
  const path = parts.join('/');

  if (path === 'me' && M === 'GET') {
    const C = await metaCfg(db, env), th = await thCfg(db, env), Y = await ytCfg(db, env);
    let lim = null; if (C.ig) try { lim = await igLimit(C.ig); } catch (e) {}
    let tlim = null; if (th) try { tlim = await thLimit(th); } catch (e) {}
    const r = (await db.prepare('SELECT * FROM snspost ORDER BY made DESC LIMIT 20').all()).results || [];
    return json({ ok: 1, store: !!env.VIDEO, ig: C.ig ? { on: 1, name: C.ig.name, src: C.ig.src } : { on: 0 }, fb: C.fb ? { on: 1, name: C.fb.name, src: C.fb.src } : { on: 0 }, limit: lim,
      th: th ? { on: 1, name: th.name, src: th.src, limit: tlim } : { on: 0 },
      yt: { on: Y.on ? 1 : 0, ready: Y.ready ? 1 : 0, name: Y.name, src: Y.src, privacy: Y.privacy, cb: 'https://sava.kr/api/sns/yt/cb' },
      exch: { ig: !!env.IG_APP_SECRET, fb: !!(env.META_APP_ID && env.META_APP_SECRET), th: !!env.TH_APP_SECRET }, posts: r.map(pub) });
  }

  // 그림·영상 받기 (날 몸통 그대로 — 영상도 base64 로 부풀리지 않음)
  if (parts[0] === 'up' && M === 'PUT') {
    const id = parts[1], i = +parts[2];
    if (!okId(id) || !(i >= 0 && i < 10) || !env.VIDEO) return json({ error: 'bad' }, 400);
    const p = await db.prepare('SELECT * FROM snspost WHERE id = ?').bind(id).first(); if (!p || i >= p.n) return json({ error: 'none' }, 404);
    const ct = String(request.headers.get('content-type') || ''), mp4 = /^video\/mp4/.test(ct);
    if (!mp4 && !/^image\/jpeg/.test(ct)) return json({ error: 'type' }, 415);
    if ((mp4 ? 'mp4' : 'jpg') !== (p.ext || 'jpg')) return json({ error: 'type' }, 415);
    const len = +request.headers.get('content-length') || 0, max = mp4 ? 95e6 : 8e6;
    if (len > max) return json({ error: 'big' }, 413);
    const buf = await request.arrayBuffer();
    if (!buf.byteLength) return json({ error: 'empty' }, 400);
    if (buf.byteLength > max) return json({ error: 'big' }, 413);
    const h = new Uint8Array(buf, 0, Math.min(12, buf.byteLength));
    const good = mp4 ? (h[4] === 0x66 && h[5] === 0x74 && h[6] === 0x79 && h[7] === 0x70) : (h[0] === 0xFF && h[1] === 0xD8); // ftyp · JPEG 머리
    if (!good) return json({ error: 'type' }, 415);
    await env.VIDEO.put('sns/' + id + '/' + i + '.' + (mp4 ? 'mp4' : 'jpg'), buf, { httpMetadata: { contentType: mp4 ? 'video/mp4' : 'image/jpeg' } });
    await db.prepare('UPDATE snspost SET up = up + 1, at = ? WHERE id = ?').bind(Date.now(), id).run();
    return json({ ok: 1 });
  }

  if (M !== 'POST') return json({ error: 'bad' }, 400);
  let b = {}; try { const t = await request.text(); if (t.length > 20000) return json({ error: 'big' }, 413); b = JSON.parse(t || '{}'); } catch (e) { return json({ error: 'bad' }, 400); }

  if (path === 'key') {
    const w = DESTS.includes(b.which) ? b.which : '';
    if (!w) return json({ error: 'bad' }, 400);
    if (w === 'th') { if (b.off) { await clearTh(db); return json({ ok: 1 }); } return json(await setTh(db, env, b.token)); }
    if (w === 'yt') { if (b.off) { await clearYt(db); return json({ ok: 1 }); } return json(await ytStart(db, env, { cid: clean(b.cid, 120), sec: clean(b.sec, 80) })); }
    if (b.off) { await clearMeta(db, w); return json({ ok: 1 }); }
    return json(w === 'ig' ? await setIg(db, env, b.token) : await setFb(db, env, b.token, clean(b.page, 80)));
  }
  if (path === 'new') {
    const kind = KINDS.includes(b.kind) ? b.kind : '';
    const n = Math.max(1, Math.min(10, +b.n || 1));
    const ext = b.ext === 'mp4' ? 'mp4' : 'jpg';
    if (!kind || (kind === 'carousel' && n < 2) || (kind !== 'carousel' && n !== 1) || (kind === 'reels' && ext !== 'mp4')) return json({ error: 'bad' }, 400);
    let dest = (Array.isArray(b.to) ? b.to : []).filter(x => DESTS.includes(x));
    if (kind === 'story') dest = dest.filter(x => x === 'ig'); // 페이지·스레드·유튜브 스토리는 안 함
    if (ext !== 'mp4') dest = dest.filter(x => x !== 'yt'); // 유튜브는 영상만
    dest = [...new Set(dest)];
    if (!dest.length) return json({ error: 'no-dest' }, 400);
    if (!env.VIDEO) return json({ error: 'no-store' }, 503);
    const id = rnd(12), now = Date.now();
    await db.prepare('INSERT INTO snspost (id, kind, n, cap, dest, src, st, up, ext, made, at) VALUES (?, ?, ?, ?, ?, ?, \'up\', 0, ?, ?, ?)')
      .bind(id, kind, n, clean(b.cap, 2200), dest.join(','), clean(b.src, 30), ext, now, now).run();
    return json({ ok: 1, id });
  }
  if (path === 'ytset') return json(await ytSet(db, env, b));
  if (path === 'go') return json(await goPost(db, env, b.id));
  if (path === 'check') return json(await checkPost(db, env, b.id));
  if (path === 'retry') {
    const p = okId(b.id) ? await db.prepare('SELECT * FROM snspost WHERE id = ?').bind(b.id).first() : null;
    if (!p) return json({ error: 'none' }, 404);
    await db.prepare('UPDATE snspost SET ig_err = NULL, fb_err = NULL, th_err = NULL, yt_err = NULL, ig_c = CASE WHEN ig_id IS NULL THEN NULL ELSE ig_c END, th_c = CASE WHEN th_id IS NULL THEN NULL ELSE th_c END, st = \'run\' WHERE id = ?').bind(b.id).run();
    return json(await goPost(db, env, b.id));
  }
  return json({ error: 'bad' }, 400);
}
