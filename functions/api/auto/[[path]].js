// 📅 매주 자동 올리기 + 카톡 보고 (12-16 대표님: "처음 등록만 하면 매주 올리고, 올린 내용을 사장님 카톡에 자동 전송")
//
// 사장님이 꼭 할 일 (처음 한 번): ① 카카오 로그인 + '카톡 메시지 받기' 동의 ② 내 싸바 홈페이지 고르기(주인 열쇠) ③ 첫 결과 [좋아요]
// 싸바가 할 일 (매주 자동): 그림 3장(피드 4:5 · 스토리 9:16 · 카톡 2:1)·글 만들기 → 싸바 공식 인스타 올리기 → 사장님 카톡 '나에게 보내기'로 보고
// 자동이 안 되는 곳(네이버 블로그·당근·카톡 채널·플레이스 소식)은 이번 주 화면(/auto/w/?id=)에서 [복사]+[열기]로 붙여넣기만.
//
//   GET  /api/auto/me                 → 로그인·카톡 동의·등록 상태·올린 것 목록
//   POST /api/auto/save {slug, key}   → 내 홈페이지 고르기 (홈페이지 주인 열쇠 확인)
//   POST /api/auto/first {imgs, cap}  → 첫 결과 [좋아요]: 이번 주 것을 바로 올리고 켜기 (사장님 폰이 그린 그림)
//   POST /api/auto/state {state}      → on(다시 켜기) · pause(잠시 멈춤) · off(그만하기: 등록·카톡 열쇠 지움)
//   POST /api/auto/test               → 카톡 보고 시험 보내기
//   GET  /api/auto/post/<id>          → 이번 주 올린 것 (누구나 — 카톡 보고 링크)
//   GET  /api/auto/img/<id>/<k>.jpg   → 그림 (인스타·카톡이 가져감)
//   매주 자동 (GitHub Actions .github/workflows/auto-weekly.yml, GitHub 신분증(OIDC)으로만):
//   GET  /api/auto/cron/jobs          → 이번 주 아직 안 올린 가게
//   POST /api/auto/cron/up {uid, wk, imgs, cap}
//
// Cloudflare 환경변수 (넣으면 켜짐): IG_USER_ID · IG_TOKEN (싸바 공식 인스타, Instagram API with Instagram Login 장기 토큰)
//   선택: AUTO_CRON_KEY (OIDC 대신 x-cron-key 로 돌릴 때) · PHONE_KEY (있으면 카톡 열쇠를 암호화해 둠)
import { jobLog } from '../aicost.js'; // 💸 E2 작업 표
import { currentUser } from '../auth/[[path]].js';

const KAKAO_REST_DEFAULT = '8465121e9de2649dac7f2ecb7360f4d2';
const ORIGIN = 'https://sava.kr';
const REPO = 'directorjoo/ssaka-app';
const DAY = 86400e3;

function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); }
async function sha(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join(''); }
const ABC = '0123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ';
function rnd(n) { const a = crypto.getRandomValues(new Uint8Array(n)); let s = ''; for (let i = 0; i < n; i++) s += ABC[a[i] % ABC.length]; return s; }
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n);

// 이번 주 = 한국 시각 월요일 날짜 (2026-12-14)
export function weekOf(t) {
  const k = new Date((t || Date.now()) + 9 * 3600e3), dow = (k.getUTCDay() + 6) % 7;
  return new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() - dow)).toISOString().slice(0, 10);
}

export async function ensure(db) {
  await db.prepare('CREATE TABLE IF NOT EXISTS auto (uid INTEGER PRIMARY KEY, slug TEXT NOT NULL, state TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, last_wk TEXT, made INTEGER NOT NULL, at INTEGER NOT NULL, note TEXT)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS autopost (id TEXT PRIMARY KEY, uid INTEGER NOT NULL, slug TEXT NOT NULL, wk TEXT NOT NULL, n INTEGER NOT NULL, cap TEXT, imgs TEXT, ig TEXT, kakao TEXT, made INTEGER NOT NULL)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS ktok (uid INTEGER PRIMARY KEY, rt TEXT NOT NULL, rexp INTEGER, at TEXT, aexp INTEGER, upd INTEGER)').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS autocfg (k TEXT PRIMARY KEY, v TEXT, at INTEGER)').run();
}

// ---- 카톡 열쇠 (사장님 동의로 받은 refresh token) — PHONE_KEY 가 있으면 암호화 ----
async function aes(env) { if (!env.PHONE_KEY) return null; const raw = Uint8Array.from(atob(env.PHONE_KEY), c => c.charCodeAt(0)); return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); }
async function enc(env, s) {
  const k = await aes(env); if (!k) return 'raw:' + s;
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(s)));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12); return 'enc:' + btoa(String.fromCharCode(...all));
}
async function dec(env, s) {
  s = String(s || ''); if (s.indexOf('raw:') === 0) return s.slice(4);
  if (s.indexOf('enc:') !== 0) return '';
  const k = await aes(env); if (!k) return '';
  const all = Uint8Array.from(atob(s.slice(4)), c => c.charCodeAt(0));
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, k, all.slice(12))); } catch (e) { return ''; }
}
// 카카오 로그인에서 부름: 'talk_message'(카카오톡 메시지 전송)에 동의했으면 열쇠를 맡아 둠
export async function keepKakao(db, env, uid, tok) {
  try {
    if (!tok || !tok.refresh_token || !/(^|\s)talk_message(\s|$)/.test(String(tok.scope || ''))) return;
    await ensure(db);
    const now = Date.now();
    await db.prepare('INSERT OR REPLACE INTO ktok (uid, rt, rexp, at, aexp, upd) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(uid, await enc(env, tok.refresh_token), now + (+tok.refresh_token_expires_in || 5184000) * 1000, await enc(env, tok.access_token || ''), now + (+tok.expires_in || 21599) * 1000 - 60e3, now).run();
  } catch (e) {}
}
export async function forget(db, uid) { try { await ensure(db); for (const t of ['auto', 'ktok']) await db.prepare('DELETE FROM ' + t + ' WHERE uid = ?').bind(uid).run(); } catch (e) {} }

async function kakaoAccess(db, env, uid) {
  const r = await db.prepare('SELECT rt, rexp, at, aexp FROM ktok WHERE uid = ?').bind(uid).first();
  if (!r) return { err: 'no-consent' };
  const now = Date.now();
  if (r.at && r.aexp > now) { const a = await dec(env, r.at); if (a) return { at: a }; }
  if (r.rexp && r.rexp < now) return { err: 'expired' };
  const rt = await dec(env, r.rt); if (!rt) return { err: 'expired' };
  const body = new URLSearchParams({ grant_type: 'refresh_token', client_id: env.KAKAO_REST_KEY || KAKAO_REST_DEFAULT, refresh_token: rt });
  if (env.KAKAO_CLIENT_SECRET) body.set('client_secret', env.KAKAO_CLIENT_SECRET);
  const res = await fetch('https://kauth.kakao.com/oauth/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded;charset=utf-8' }, body });
  if (!res.ok) return { err: res.status === 401 || res.status === 400 ? 'expired' : 'kakao-' + res.status };
  const t = await res.json();
  // 남은 기간이 한 달보다 짧으면 카카오가 새 refresh token 을 줌 → 매주 쓰면 계속 이어짐
  await db.prepare('UPDATE ktok SET at = ?, aexp = ?, upd = ?' + (t.refresh_token ? ', rt = ?, rexp = ?' : '') + ' WHERE uid = ?')
    .bind(...[await enc(env, t.access_token), now + (+t.expires_in || 21599) * 1000 - 60e3, now].concat(t.refresh_token ? [await enc(env, t.refresh_token), now + (+t.refresh_token_expires_in || 5184000) * 1000] : []).concat([uid])).run();
  return { at: t.access_token };
}
// 사장님 카톡 '나에게 보내기' (피드 모양: 그림 + 제목 + 설명 + [이번 주 올린 것 보기])
async function sendKakao(db, env, uid, m) { try { return await sendKakao0(db, env, uid, m); } catch (e) { return { ok: 0, err: 'net' }; } }
async function sendKakao0(db, env, uid, m) {
  const a = await kakaoAccess(db, env, uid); if (a.err) return { ok: 0, err: a.err };
  const link = { web_url: m.url, mobile_web_url: m.url };
  const tpl = { object_type: 'feed', content: { title: m.title.slice(0, 200), description: m.desc.slice(0, 200), link }, buttons: [{ title: m.btn || '이번 주 올린 것 보기', link }] };
  if (m.img) { tpl.content.image_url = m.img; tpl.content.image_width = 800; tpl.content.image_height = 400; }
  const res = await fetch('https://kapi.kakao.com/v2/api/talk/memo/default/send', { method: 'POST', headers: { authorization: 'Bearer ' + a.at, 'content-type': 'application/x-www-form-urlencoded;charset=utf-8' }, body: new URLSearchParams({ template_object: JSON.stringify(tpl) }) });
  if (res.ok) return { ok: 1 };
  let e = ''; try { e = (await res.json()).code; } catch (x) {}
  return { ok: 0, err: e === -402 ? 'no-consent' : e === -401 ? 'expired' : 'kakao-' + res.status + (e ? ' ' + e : '') };
}

// ---- 싸바 공식 인스타 (Instagram API with Instagram Login) ----
async function igToken(db, env) {
  if (!env.IG_TOKEN || !env.IG_USER_ID) return '';
  const r = await db.prepare("SELECT v, at FROM autocfg WHERE k = 'ig_token'").first();
  let tok = r && r.v ? r.v : env.IG_TOKEN;
  // 장기 토큰은 60일 → 일주일에 한 번 늘려 둠 (새 토큰은 D1 에 둠)
  if (!r || Date.now() - r.at > 7 * DAY) {
    try {
      const x = await (await fetch('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(tok))).json();
      if (x.access_token) tok = x.access_token;
      await db.prepare("INSERT OR REPLACE INTO autocfg (k, v, at) VALUES ('ig_token', ?, ?)").bind(tok, Date.now()).run();
    } catch (e) {}
  }
  return tok;
}
async function igPost(db, env, imgUrl, cap, story) { try { return await igPost0(db, env, imgUrl, cap, story); } catch (e) { return { ok: 0, err: 'net' }; } }
async function igPost0(db, env, imgUrl, cap, story) {
  const tok = await igToken(db, env); if (!tok) return { ok: 0, err: 'not-set' };
  const G = 'https://graph.instagram.com/v21.0/' + env.IG_USER_ID;
  const p = new URLSearchParams({ image_url: imgUrl, access_token: tok });
  if (story) p.set('media_type', 'STORIES'); else p.set('caption', cap.slice(0, 2200));
  const c = await (await fetch(G + '/media', { method: 'POST', body: p })).json().catch(() => ({}));
  if (!c.id) return { ok: 0, err: (c.error && c.error.message || 'media').slice(0, 120) };
  for (let i = 0; i < 4; i++) {
    const r = await (await fetch(G + '/media_publish', { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: tok }) })).json().catch(() => ({}));
    if (r.id) {
      let link = '';
      try { link = (await (await fetch('https://graph.instagram.com/v21.0/' + r.id + '?fields=permalink&access_token=' + encodeURIComponent(tok))).json()).permalink || ''; } catch (e) {}
      return { ok: 1, id: r.id, link };
    }
    await new Promise(ok => setTimeout(ok, 2500));
  }
  return { ok: 0, err: 'publish' };
}

// ---- GitHub Actions 신분증(OIDC) 확인: 이 저장소 main 의 매주 일만 ----
function b64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
async function cronOk(request, env) {
  const ck = request.headers.get('x-cron-key');
  if (env.AUTO_CRON_KEY && ck && ck === env.AUTO_CRON_KEY) return true;
  const m = /^Bearer ([\w-]+)\.([\w-]+)\.([\w-]+)$/.exec(request.headers.get('authorization') || ''); if (!m) return false;
  try {
    const h = JSON.parse(new TextDecoder().decode(b64u(m[1]))), p = JSON.parse(new TextDecoder().decode(b64u(m[2])));
    if (h.alg !== 'RS256' || p.iss !== 'https://token.actions.githubusercontent.com' || p.aud !== 'sava-auto' || p.repository !== REPO || p.ref !== 'refs/heads/main' || !(p.exp * 1000 > Date.now())) return false;
    const ks = await (await fetch('https://token.actions.githubusercontent.com/.well-known/jwks', { cf: { cacheTtl: 3600 } })).json();
    const jwk = (ks.keys || []).find(k => k.kid === h.kid); if (!jwk) return false;
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64u(m[3]), new TextEncoder().encode(m[1] + '.' + m[2]));
  } catch (e) { return false; }
}

// ---- 한 주 올리기 (첫 [좋아요]와 매주 자동이 같이 씀) ----
const IMGK = ['feed', 'story', 'kakao'];
async function publish(db, env, row, wk, b) {
  let o; try { o = await publish0(db, env, row, wk, b); } catch (e) { await jobLog(env, 'auto', { ok: 0, err: 'server:' + (e && e.message || ''), note: row.slug }); throw e; }
  if (o.error) await jobLog(env, 'auto', { ok: 0, err: o.error, note: row.slug });
  return o;
}
async function publish0(db, env, row, wk, b) {
  if (!env.VIDEO) return { error: 'no-store' };
  const id = rnd(12), imgs = {};
  for (const k of IMGK) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String((b.imgs || {})[k] || ''));
    if (!m) { if (k === 'feed') return { error: 'img' }; continue; }
    if (m[1].length > 2400000) return { error: 'big' };
    await env.VIDEO.put('auto/' + id + '/' + k + '.jpg', Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)), { httpMetadata: { contentType: 'image/jpeg' } });
    imgs[k] = '/api/auto/img/' + id + '/' + k + '.jpg';
  }
  const cap = clean(b.cap, 2200), name = clean(b.name, 40) || row.slug, now = Date.now();
  await db.prepare('INSERT INTO autopost (id, uid, slug, wk, n, cap, imgs, made) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(id, row.uid, row.slug, wk, row.n, cap, JSON.stringify(imgs), now).run();
  await db.prepare('UPDATE auto SET n = n + 1, last_wk = ?, at = ? WHERE uid = ?').bind(wk, now, row.uid).run();
  // 싸바 공식 인스타 (피드 + 스토리)
  const ig = {};
  if (env.IG_TOKEN && env.IG_USER_ID) {
    ig.feed = await igPost(db, env, ORIGIN + imgs.feed, cap);
    if (imgs.story) ig.story = await igPost(db, env, ORIGIN + imgs.story, '', true);
  } else ig.feed = { ok: 0, err: 'not-set' };
  // 사장님 카톡 보고
  const url = ORIGIN + '/auto/w/?id=' + id;
  const kk = await sendKakao(db, env, row.uid, {
    title: '📅 이번 주 ' + name + ' 홍보, 싸바가 올렸어요',
    desc: (ig.feed && ig.feed.ok ? '싸바 인스타에 올렸어요. ' : '이번 주 그림·글이 준비됐어요. ') + '블로그·당근·카톡 채널에는 [복사]만 눌러 붙여 넣으세요.',
    img: ORIGIN + (imgs.kakao || imgs.feed), url
  });
  if (!kk.ok) await db.prepare('UPDATE auto SET note = ? WHERE uid = ?').bind('kakao:' + kk.err, row.uid).run();
  else await db.prepare('UPDATE auto SET note = NULL WHERE uid = ?').bind(row.uid).run();
  await db.prepare('UPDATE autopost SET ig = ?, kakao = ? WHERE id = ?').bind(JSON.stringify(ig), JSON.stringify(kk), id).run();
  // 💸 E2 작업 표: 한 주 올리기 1줄 + 실패한 카톡·인스타는 따로 1줄씩 (관리인 탭에서 [다시 하기])
  await jobLog(env, 'auto', { ok: 1, ref: id, note: row.slug });
  if (!kk.ok) await jobLog(env, 'auto-kakao', { ok: 0, err: kk.err || 'fail', ref: id, note: row.slug });
  if (ig.feed && !ig.feed.ok && ig.feed.err !== 'not-set') await jobLog(env, 'auto-ig', { ok: 0, err: ig.feed.err || 'fail', ref: id, note: row.slug });
  return { ok: 1, id, url: '/auto/w/?id=' + id, ig, kakao: kk };
}

// 관리인 탭 [다시 하기]: 이미 만든 한 주 것(그림은 R2에 있음)의 카톡 보고·인스타만 다시 보냄
export async function resend(db, env, id, what) {
  await ensure(db);
  const p = /^[0-9a-zA-Z]{12}$/.test(id || '') ? await db.prepare('SELECT * FROM autopost WHERE id = ?').bind(id).first() : null;
  if (!p) return { error: 'none' };
  let ig = {}, imgs = {}, kk = {}; try { ig = JSON.parse(p.ig || '{}'); imgs = JSON.parse(p.imgs || '{}'); kk = JSON.parse(p.kakao || '{}'); } catch (e) {}
  if (what === 'ig') {
    if (!(env.IG_TOKEN && env.IG_USER_ID)) return { ok: 0, err: 'not-set' };
    ig.feed = await igPost(db, env, ORIGIN + imgs.feed, p.cap || '');
    await db.prepare('UPDATE autopost SET ig = ? WHERE id = ?').bind(JSON.stringify(ig), id).run();
    return ig.feed.ok ? { ok: 1 } : { ok: 0, err: ig.feed.err || 'fail' };
  }
  kk = await sendKakao(db, env, p.uid, { title: '📅 이번 주 홍보, 싸바가 준비했어요', desc: '블로그·당근·카톡 채널에는 [복사]만 눌러 붙여 넣으세요.', img: ORIGIN + (imgs.kakao || imgs.feed), url: ORIGIN + '/auto/w/?id=' + id });
  await db.prepare('UPDATE autopost SET kakao = ? WHERE id = ?').bind(JSON.stringify(kk), id).run();
  if (kk.ok) await db.prepare('UPDATE auto SET note = NULL WHERE uid = ?').bind(p.uid).run();
  return kk.ok ? { ok: 1 } : { ok: 0, err: kk.err || 'fail' };
}
function postPub(p) {
  let ig = {}, imgs = {}; try { ig = JSON.parse(p.ig || '{}'); imgs = JSON.parse(p.imgs || '{}'); } catch (e) {}
  return { id: p.id, slug: p.slug, wk: p.wk, n: p.n, cap: p.cap, imgs, ig: { ok: !!(ig.feed && ig.feed.ok), link: (ig.feed && ig.feed.link) || '', story: !!(ig.story && ig.story.ok) }, made: p.made };
}

export async function onRequest({ request, env, params }) {
  const db = env.DB; if (!db) return json({ error: 'no-db' }, 503);
  const parts = params.path || [], path = parts.join('/'), M = request.method;

  // 그림 (인스타·카톡이 가져감)
  if (parts[0] === 'img' && M === 'GET') {
    if (!/^[0-9a-zA-Z]{12}$/.test(parts[1] || '') || !/^(feed|story|kakao)\.jpg$/.test(parts[2] || '') || !env.VIDEO) return new Response('not found', { status: 404 });
    const o = await env.VIDEO.get('auto/' + parts[1] + '/' + parts[2]);
    if (!o) return new Response('not found', { status: 404 });
    return new Response(o.body, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=31536000, immutable' } });
  }
  await ensure(db);
  if (parts[0] === 'post' && M === 'GET') {
    const p = /^[0-9a-zA-Z]{12}$/.test(parts[1] || '') ? await db.prepare('SELECT * FROM autopost WHERE id = ?').bind(parts[1]).first() : null;
    return p ? json({ ok: 1, post: postPub(p) }) : json({ error: 'none' }, 404);
  }

  // 매주 자동 (GitHub Actions)
  if (parts[0] === 'cron') {
    if (!await cronOk(request, env)) return json({ error: 'auth' }, 401);
    const wk = weekOf();
    if (path === 'cron/jobs' && M === 'GET') {
      const r = await db.prepare("SELECT uid, slug, n FROM auto WHERE state = 'on' AND (last_wk IS NULL OR last_wk < ?) ORDER BY at LIMIT 80").bind(wk).all();
      return json({ ok: 1, wk, jobs: (r.results || []) });
    }
    if (path === 'cron/up' && M === 'POST') {
      let b = {}; try { b = await request.json(); } catch (e) {}
      const row = await db.prepare("SELECT * FROM auto WHERE uid = ? AND state = 'on'").bind(+b.uid || 0).first();
      if (!row) return json({ error: 'none' }, 404);
      if (b.wk !== wk || (row.last_wk && row.last_wk >= wk)) return json({ ok: 1, skip: 'done' });
      if (b.gone) { await db.prepare("UPDATE auto SET state = 'pause', note = 'hp-gone' WHERE uid = ?").bind(row.uid).run(); return json({ ok: 1, skip: 'hp-gone' }); }
      return json(await publish(db, env, row, wk, b));
    }
    return json({ error: 'bad' }, 400);
  }

  const u = await currentUser(request, db);
  if (path === 'me' && M === 'GET') {
    if (!u) return json({ login: 0 });
    const a = await db.prepare('SELECT slug, state, n, last_wk, note FROM auto WHERE uid = ?').bind(u.id).first();
    const k = await db.prepare('SELECT rexp FROM ktok WHERE uid = ?').bind(u.id).first();
    const ps = await db.prepare('SELECT * FROM autopost WHERE uid = ? ORDER BY made DESC LIMIT 12').bind(u.id).all();
    return json({ login: 1, nick: u.alias || u.nick || '', kakao: !!(k && (!k.rexp || k.rexp > Date.now())), reg: a || null, wk: weekOf(), ig: !!(env.IG_TOKEN && env.IG_USER_ID), posts: (ps.results || []).map(postPub) });
  }
  if (!u) return json({ error: 'login' }, 401);
  let b = {}; if (M === 'POST') { try { b = await request.json(); } catch (e) {} }

  if (path === 'save' && M === 'POST') {
    const slug = String(b.slug || '').toLowerCase(), key = String(b.key || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 40);
    if (!/^[a-z0-9-]{3,30}$/.test(slug) || !key) return json({ error: 'bad' }, 400);
    let hp = null; try { hp = await db.prepare('SELECT hk FROM hp WHERE id = ?').bind(slug).first(); } catch (e) {}
    if (!hp) return json({ error: 'no-hp' }, 404);
    if (hp.hk !== await sha(key)) return json({ error: 'key' }, 403);
    const now = Date.now(), old = await db.prepare('SELECT slug, state FROM auto WHERE uid = ?').bind(u.id).first();
    if (old) await db.prepare('UPDATE auto SET slug = ?, state = ?, at = ? WHERE uid = ?').bind(slug, old.slug === slug ? old.state : 'wait', now, u.id).run();
    else await db.prepare("INSERT INTO auto (uid, slug, state, n, made, at) VALUES (?, ?, 'wait', 0, ?, ?)").bind(u.id, slug, now, now).run();
    return json({ ok: 1 });
  }
  const row = await db.prepare('SELECT * FROM auto WHERE uid = ?').bind(u.id).first();
  if (path === 'first' && M === 'POST') {
    if (!row) return json({ error: 'none' }, 404);
    const wk = weekOf();
    await db.prepare("UPDATE auto SET state = 'on' WHERE uid = ?").bind(u.id).run(); row.state = 'on';
    if (row.last_wk && row.last_wk >= wk) return json({ ok: 1, skip: 'done' }); // 이번 주 것은 이미 올림 → 다음 주부터
    return json(await publish(db, env, row, wk, b));
  }
  if (path === 'state' && M === 'POST') {
    if (b.state === 'off') { await forget(db, u.id); return json({ ok: 1 }); }
    if (!row) return json({ error: 'none' }, 404);
    if (b.state === 'pause' || (b.state === 'on' && row.n > 0)) await db.prepare('UPDATE auto SET state = ?, at = ? WHERE uid = ?').bind(b.state, Date.now(), u.id).run();
    return json({ ok: 1 });
  }
  if (path === 'test' && M === 'POST') {
    const r = await sendKakao(db, env, u.id, { title: '🍒 싸바 카톡 보고 시험', desc: '이렇게 매주 올린 것을 보내 드려요. 받으셨으면 준비 끝!', img: ORIGIN + '/img/today-share.jpg', url: ORIGIN + '/auto/', btn: '자동 올리기 열기' });
    return json(r);
  }
  return json({ error: 'bad' }, 400);
}
