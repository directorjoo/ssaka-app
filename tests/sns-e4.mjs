// 📣 E4 서버 점검 (가짜 메타 서버 + node:sqlite 로 D1 흉내): node --no-warnings tests/sns-e4.mjs
import { DatabaseSync } from 'node:sqlite';
const R = new URL('../functions/api/', import.meta.url).pathname;
const sq = new DatabaseSync(':memory:');
const DB = { async batch(L) { for (const x of L) await x.run(); }, prepare(sql) { const st = { args: [], bind(...a) { st.args = a.map(x => x === undefined ? null : typeof x === 'boolean' ? +x : x); return st; },
  async first() { return sq.prepare(sql).get(...st.args) || null; }, async all() { return { results: sq.prepare(sql).all(...st.args) }; }, async run() { const r = sq.prepare(sql).run(...st.args); return { meta: { last_row_id: Number(r.lastInsertRowid) } }; } }; return st; } };
const store = new Map();
const VIDEO = { async put(k, v) { store.set(k, new Uint8Array(v)); }, async get(k) { const v = store.get(k); return v ? { body: v, size: v.length } : null; } };
const calls = []; let reelPolls = 0, failFb = false;
globalThis.fetch = async (url, init = {}) => {
  url = String(url); const body = init.body ? String(init.body) : ''; calls.push(url.replace(/access_token=[^&]+/, 'access_token=…') + (body ? ' ' + body.replace(/access_token=[^&]+/, '').slice(0, 400) : ''));
  const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
  if (url.includes('refresh_access_token')) return J({ access_token: 'IGREFRESHED' + 'x'.repeat(40) });
  if (url.includes('graph.instagram.com') && url.includes('/me?')) return J({ user_id: '1789', username: 'savacorea', account_type: 'BUSINESS' });
  if (url.includes('content_publishing_limit')) return J({ data: [{ quota_usage: 3, config: { quota_total: 100 } }] });
  if (url.includes('graph.instagram.com') && url.endsWith('/media')) { const p = new URLSearchParams(body); return J({ id: 'C' + (p.get('media_type') || 'IMG') + calls.length }); }
  if (url.includes('graph.instagram.com') && url.includes('fields=status_code')) { reelPolls++; return J({ status_code: reelPolls < 2 ? 'IN_PROGRESS' : 'FINISHED' }); }
  if (url.includes('media_publish')) return J({ id: 'M' + calls.length });
  if (url.includes('fields=permalink')) return J({ permalink: 'https://www.instagram.com/p/abc/' });
  if (url.includes('graph.facebook.com') && url.includes('/me?')) return J({ id: 'U1', name: '나' });
  if (url.includes('/me/accounts')) return J({ data: [{ id: 'P77', name: '싸바 SAVA', access_token: 'PAGETOK' + 'y'.repeat(40) }] });
  if (url.includes('graph.facebook.com') && /\/photos$/.test(url)) { if (failFb) return J({ error: { message: '(#200) permission' } }, 400); const p = new URLSearchParams(body); return J(p.get('published') === 'false' ? { id: 'PH' + calls.length } : { id: 'PH1', post_id: 'P77_1' }); }
  if (url.includes('graph.facebook.com') && /\/feed$/.test(url)) return J({ id: 'P77_2' });
  if (url.includes('graph.facebook.com') && /\/videos$/.test(url)) return J({ id: 'V9' });
  return J({ error: { message: 'unmocked ' + url } }, 500);
};
const env = { DB, VIDEO, ADMIN_KEY: 'k'.repeat(20) };
const sns = await import(R + 'sns/[[path]].js');
const H = { 'x-admin-key': env.ADMIN_KEY };
async function call(m, path, body, ct) {
  const req = new Request('https://sava.kr/api/sns/' + path, { method: m, headers: Object.assign({}, H, ct ? { 'content-type': ct } : body ? { 'content-type': 'application/json' } : {}), body: body == null ? undefined : ct ? body : JSON.stringify(body) });
  const r = await sns.onRequest({ request: req, env, params: { path: path.split('/') } }); return [r.status, r.headers.get('content-type'), r.headers.get('content-type').includes('json') ? await r.json() : null];
}
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) process.exitCode = 1; };
// not admin
{ const r = await sns.onRequest({ request: new Request('https://sava.kr/api/sns/me'), env, params: { path: ['me'] } }); ok(r.status === 403, 'not admin → 403'); }
let [s, , j] = await call('GET', 'me'); ok(j.ig.on === 0 && j.fb.on === 0, 'me: 연결 전');
[s, , j] = await call('POST', 'key', { which: 'ig', token: 'IGAA' + 'z'.repeat(60) }); ok(j.ok && j.name === 'savacorea', 'ig key ' + JSON.stringify(j));
[s, , j] = await call('POST', 'key', { which: 'fb', token: 'EAA' + 'z'.repeat(60) }); ok(j.ok && j.name === '싸바 SAVA', 'fb key ' + JSON.stringify(j));
[s, , j] = await call('GET', 'me'); ok(j.ig.on && j.fb.on && j.limit.used === 3, 'me: 둘 다 연결 · limit');
// carousel 3
[s, , j] = await call('POST', 'new', { kind: 'carousel', n: 3, cap: '홍보 #싸바', to: ['ig', 'fb'], src: 'news' }); const id = j.id; ok(!!id, 'new carousel');
const jpg = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3, 4, 5, 6, 7, 8]);
[s, , j] = await call('PUT', 'up/' + id + '/0', new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2]), 'image/jpeg'); ok(s === 415, 'not-jpeg 막음');
[s, , j] = await call('POST', 'go', { id }); ok(j.error === 'not-up', 'go before upload → not-up');
for (let i = 0; i < 3; i++) { [s, , j] = await call('PUT', 'up/' + id + '/' + i, jpg, 'image/jpeg'); ok(j.ok, 'up ' + i); }
[s, , j] = await call('PUT', 'up/' + id + '/3', jpg, 'image/jpeg'); ok(s === 404, 'up 넘침 막음');
[s, , j] = await call('POST', 'go', { id }); ok(j.post && j.post.ig.ok && j.post.fb.ok && j.post.st === 'done', 'carousel 인스타·페북 올림 ' + JSON.stringify(j.post));
ok(calls.filter(c => c.includes('is_carousel_item=true')).length === 3 && calls.some(c => c.includes('media_type=CAROUSEL')), '인스타 여러 장 = 자식 3 + CAROUSEL');
ok(calls.some(c => c.includes('/feed ') && c.includes('attached_media')), '페북 여러 장 = attached_media');
// media get
{ const r = await sns.onRequest({ request: new Request('https://sava.kr/api/sns/m/' + id + '/1.jpg'), env, params: { path: ['m', id, '1.jpg'] } }); ok(r.status === 200 && r.headers.get('content-type') === 'image/jpeg', '그림 주소 누구나 열림'); }
// reels
[s, , j] = await call('POST', 'new', { kind: 'reels', n: 1, cap: '릴스', to: ['ig', 'fb'], ext: 'mp4' }); const rid = j.id;
const mp4 = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
[s, , j] = await call('PUT', 'up/' + rid + '/0', mp4, 'video/mp4'); ok(j.ok, 'mp4 up');
[s, , j] = await call('POST', 'go', { id: rid }); ok(j.post.ig.wait && j.post.fb.ok, 'reels: 페북 바로·인스타 기다림');
[s, , j] = await call('POST', 'check', { id: rid }); ok(j.post.ig.wait, 'check 1: IN_PROGRESS');
[s, , j] = await call('POST', 'check', { id: rid }); ok(j.post.ig.ok && j.post.st === 'done', 'check 2: FINISHED → 올림');
ok(calls.some(c => c.includes('media_type=REELS') && c.includes('share_to_feed=true')), 'REELS 그릇');
ok(calls.some(c => c.includes('/videos ') && c.includes('file_url')), '페북 영상 file_url');
// story → fb 빠짐
[s, , j] = await call('POST', 'new', { kind: 'story', n: 1, to: ['ig', 'fb'] }); const sid = j.id;
await call('PUT', 'up/' + sid + '/0', jpg, 'image/jpeg'); [s, , j] = await call('POST', 'go', { id: sid }); ok(j.post.ig.ok && !j.post.fb, 'story: 인스타만');
// fb fail → retry via admin path
failFb = true;
[s, , j] = await call('POST', 'new', { kind: 'image', n: 1, cap: 'x', to: ['ig', 'fb'] }); const fid = j.id;
await call('PUT', 'up/' + fid + '/0', jpg, 'image/jpeg'); [s, , j] = await call('POST', 'go', { id: fid }); ok(j.post.ig.ok && !j.post.fb.ok && j.post.st === 'fail', '페북 실패 기록 ' + j.post.fb.err);
const jb = sq.prepare("SELECT * FROM jobs WHERE kind='sns-fb' AND ok=0").get(); ok(!!jb && jb.ref === fid, '작업 표 sns-fb 실패 1줄');
failFb = false;
const igCalls = calls.filter(c => c.includes('media_publish')).length;
const rr = await sns.snsRetry(DB, env, fid, 'sns-fb'); ok(rr.ok, '[다시 하기] 페북만 → 됨');
ok(calls.filter(c => c.includes('media_publish')).length === igCalls, '다시 하기 때 인스타는 다시 안 올림');
// bad inputs
[s, , j] = await call('POST', 'new', { kind: 'carousel', n: 1, to: ['ig'] }); ok(s === 400, 'carousel 1장 막음');
[s, , j] = await call('POST', 'new', { kind: 'reels', n: 1, to: ['ig'] }); ok(s === 400, 'reels jpg 막음');
[s, , j] = await call('POST', 'new', { kind: 'image', n: 1, to: [] }); ok(j.error === 'no-dest', '올릴 곳 없음');
// auto weekly uses meta (ig+fb)
const auto = await import(R + 'auto/[[path]].js');
await auto.ensure(DB);
sq.prepare("INSERT INTO auto (uid, slug, state, n, made, at) VALUES (5, 'shop', 'on', 0, 1, 1)").run();
const b64 = 'data:image/jpeg;base64,' + Buffer.from(jpg).toString('base64');
const before = calls.length;
const req = new Request('https://sava.kr/api/auto/cron/up', { method: 'POST', headers: { 'x-cron-key': 'ck', 'content-type': 'application/json' }, body: JSON.stringify({ uid: 5, wk: auto.weekOf(), imgs: { feed: b64, story: b64 }, cap: '이번 주', name: '가게' }) });
const r2 = await auto.onRequest({ request: req, env: Object.assign({ AUTO_CRON_KEY: 'ck' }, env), params: { path: ['cron', 'up'] } }); const j2 = await r2.json();
ok(j2.ok && j2.ig.feed.ok && j2.ig.story.ok && j2.ig.fb.ok, '매주 자동: 인스타 피드·스토리 + 페북 ' + JSON.stringify(j2.ig));
ok(calls.slice(before).some(c => decodeURIComponent(c).includes('api/auto/img/') && c.includes('graph.facebook.com')), '매주 자동 페북 = 피드 그림');
// disconnect
[s, , j] = await call('POST', 'key', { which: 'fb', off: 1 }); [s, , j] = await call('GET', 'me'); ok(!j.fb.on && j.ig.on, '페북 연결 끊기');
