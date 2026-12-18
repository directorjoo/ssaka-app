// 📣 E5 서버 점검 — 🧵 스레드 · ▶️ 유튜브 쇼츠 (가짜 메타·구글 서버 + node:sqlite): node --no-warnings tests/sns-e5.mjs
import { DatabaseSync } from 'node:sqlite';
const R = new URL('../functions/api/', import.meta.url).pathname;
const sq = new DatabaseSync(':memory:');
const DB = { async batch(L) { for (const x of L) await x.run(); }, prepare(sql) { const st = { args: [], bind(...a) { st.args = a.map(x => x === undefined ? null : typeof x === 'boolean' ? +x : x); return st; },
  async first() { return sq.prepare(sql).get(...st.args) || null; }, async all() { return { results: sq.prepare(sql).all(...st.args) }; }, async run() { const r = sq.prepare(sql).run(...st.args); return { meta: { last_row_id: Number(r.lastInsertRowid) } }; } }; return st; } };
const store = new Map();
const VIDEO = { async put(k, v) { store.set(k, new Uint8Array(v)); }, async get(k) { const v = store.get(k); return v ? { body: v, size: v.length } : null; } };
const calls = []; let thPolls = 0, ytFail = false, ytBody = null, ytMetaBody = null;
globalThis.fetch = async (url, init = {}) => {
  url = String(url); const body = init.body && typeof init.body === 'string' || init.body instanceof URLSearchParams ? String(init.body) : ''; calls.push(init.method + ' ' + url.replace(/access_token=[^&]+/, 'access_token=…') + (body ? ' ' + body.slice(0, 400) : ''));
  const J = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: h || {} });
  if (url.includes('graph.threads.net/refresh_access_token')) return J({ access_token: 'THREFRESH' + 'x'.repeat(40) });
  if (url.includes('graph.threads.net/v1.0/me?')) return J({ id: '9001', username: 'savacorea' });
  if (url.includes('threads_publishing_limit')) return J({ data: [{ quota_usage: 2, config: { quota_total: 250 } }] });
  if (/graph\.threads\.net\/v1\.0\/9001\/threads$/.test(url)) { const p = new URLSearchParams(body); return J({ id: 'T' + (p.get('media_type') || '?') + calls.length }); }
  if (url.includes('graph.threads.net') && url.includes('fields=status')) { thPolls++; return J({ status: url.includes('/TVIDEO') && thPolls < 3 ? 'IN_PROGRESS' : 'FINISHED' }); }
  if (url.includes('threads_publish')) return J({ id: 'TP' + calls.length });
  if (url.includes('graph.threads.net') && url.includes('fields=permalink')) return J({ permalink: 'https://www.threads.com/@savacorea/post/x' });
  if (url === 'https://oauth2.googleapis.com/token') { const p = new URLSearchParams(body); if (p.get('grant_type') === 'authorization_code') return J({ access_token: 'ya29', refresh_token: '1//rt' + 'r'.repeat(30) }); return ytFail ? J({ error: 'invalid_grant' }, 400) : J({ access_token: 'ya29b' }); }
  if (url.includes('youtube/v3/channels')) return J({ items: [{ id: 'UC1', snippet: { title: '싸바 SAVA' } }] });
  if (url.startsWith('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable')) { ytMetaBody = JSON.parse(init.body); return J({}, 200, { location: 'https://www.googleapis.com/upload/youtube/v3/videos?upload_id=U1' }); }
  if (url.includes('upload_id=U1') && init.method === 'PUT') { ytBody = init.body; return J({ id: 'YT123', status: { privacyStatus: 'private' } }); }
  if (url.includes('graph.instagram.com') || url.includes('graph.facebook.com')) return J({ error: { message: 'not-set-in-this-test' } }, 400);
  return J({ error: { message: 'unmocked ' + url } }, 500);
};
const env = { DB, VIDEO, ADMIN_KEY: 'k'.repeat(20) };
const sns = await import(R + 'sns/[[path]].js');
const thyt = await import(R + 'thyt.js');
const H = { 'x-admin-key': env.ADMIN_KEY };
async function call(m, path, body, ct, noAdmin) {
  const req = new Request('https://sava.kr/api/sns/' + path, { method: m, headers: Object.assign({}, noAdmin ? {} : H, ct ? { 'content-type': ct } : body ? { 'content-type': 'application/json' } : {}), body: body == null ? undefined : ct ? body : JSON.stringify(body), redirect: 'manual' });
  const r = await sns.onRequest({ request: req, env, params: { path: path.split('?')[0].split('/') } });
  const t = r.headers.get('content-type') || ''; return [r.status, r.headers.get('location'), t.includes('json') ? await r.json() : null];
}
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) process.exitCode = 1; };
// 674 예전 표에 칸 더하기
sq.exec('CREATE TABLE snspost (id TEXT PRIMARY KEY, kind TEXT NOT NULL, n INTEGER NOT NULL, cap TEXT, dest TEXT, src TEXT, st TEXT NOT NULL, up INTEGER NOT NULL DEFAULT 0, ext TEXT, ig_c TEXT, ig_id TEXT, ig_link TEXT, ig_err TEXT, fb_id TEXT, fb_link TEXT, fb_err TEXT, made INTEGER NOT NULL, at INTEGER NOT NULL)');
let [s, , j] = await call('GET', 'me'); ok(j.ok && j.th.on === 0 && j.yt.on === 0, 'me: 스레드·유튜브 연결 전');
const cols = sq.prepare('PRAGMA table_info(snspost)').all().map(r => r.name); ok(['th_c', 'th_id', 'th_err', 'yt_id', 'yt_link', 'yt_err'].every(c => cols.includes(c)), '674 표에 칸 더함');
// 스레드 열쇠
[s, , j] = await call('POST', 'key', { which: 'th', token: 'short' }); ok(j.err === 'short', '짧은 열쇠 막음');
[s, , j] = await call('POST', 'key', { which: 'th', token: 'THAA' + 'z'.repeat(60) }); ok(j.ok && j.name === 'savacorea', 'th key ' + JSON.stringify(j));
const raw = sq.prepare("SELECT v FROM autocfg WHERE k='th_token'").get().v; ok(raw.startsWith('raw:') || raw.startsWith('enc:'), '열쇠 저장 모양');
// 유튜브 연결
[s, , j] = await call('POST', 'key', { which: 'yt', cid: 'bad', sec: 'x' }); ok(j.err === 'cid', '틀린 클라이언트 ID 막음');
[s, , j] = await call('POST', 'key', { which: 'yt', cid: '123-abc.apps.googleusercontent.com', sec: 'GOCSPX-secretsecret' }); ok(j.ok && j.url.startsWith('https://accounts.google.com/o/oauth2/v2/auth?') && j.url.includes('access_type=offline') && j.url.includes(encodeURIComponent('https://sava.kr/api/sns/yt/cb')), '구글 연결 주소');
const state = new URL(j.url).searchParams.get('state');
[s, loc] = await call('GET', 'yt/cb?code=c1&state=WRONG', null, null, true); ok(s === 302 && loc.includes('yt=state'), '틀린 state → 막음');
[s, , j] = await call('POST', 'key', { which: 'yt' }); const state2 = new URL(j.url).searchParams.get('state');
var loc; [s, loc] = await call('GET', 'yt/cb?code=c1&state=' + state2, null, null, true); ok(s === 302 && loc.includes('yt=ok'), '구글에서 돌아옴 → 연결 ' + loc);
[s, loc] = await call('GET', 'yt/cb?code=c1&state=' + state2, null, null, true); ok(loc.includes('yt=state'), '같은 state 두 번 못 씀');
[s, , j] = await call('GET', 'me'); ok(j.th.on && j.th.limit.used === 2 && j.yt.on && j.yt.name === '싸바 SAVA' && j.yt.privacy === 'public', 'me: 둘 다 연결 ' + JSON.stringify({ th: j.th, yt: j.yt }));
[s, , j] = await call('POST', 'ytset', { privacy: 'unlisted' }); [s, , j] = await call('GET', 'me'); ok(j.yt.privacy === 'unlisted', '공개 설정 저장');
// 그림 여러 장 → 스레드 (유튜브는 저절로 빠짐)
const jpg = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3, 4, 5, 6, 7, 8]);
[s, , j] = await call('POST', 'new', { kind: 'carousel', n: 3, cap: '홍보 글\n\n#싸바 #소상공인 #압구정', to: ['th', 'yt'], src: 'one-news' }); const id = j.id; ok(!!id, 'new carousel th');
for (let i = 0; i < 3; i++) await call('PUT', 'up/' + id + '/' + i, jpg, 'image/jpeg');
[s, , j] = await call('POST', 'go', { id }); ok(j.post.th && j.post.th.ok && !j.post.yt && j.post.st === 'done', '스레드 여러 장 올림 · 유튜브 빠짐 ' + JSON.stringify(j.post));
ok(calls.filter(c => c.includes('/9001/threads ') && c.includes('is_carousel_item=true')).length === 3 && calls.some(c => c.includes('media_type=CAROUSEL')), '스레드 = 자식 3 + CAROUSEL');
const cc = calls.find(c => c.includes('media_type=CAROUSEL')); ok(decodeURIComponent(cc.replace(/\+/g, ' ')).includes('#싸바') && !decodeURIComponent(cc.replace(/\+/g, ' ')).includes('#소상공인'), '스레드 주제 태그 하나만');
// 글 500자
ok(thyt.thText('가'.repeat(800) + '\n#싸바 #b').length <= 500, '스레드 글 500자 안');
// 영상 → 스레드(기다림) + 유튜브
const mp4 = new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
[s, , j] = await call('POST', 'new', { kind: 'reels', n: 1, cap: '겨울 한정 굴국밥 나왔어요\n\n#싸바', to: ['th', 'yt'], ext: 'mp4', src: 'one-reel' }); const rid = j.id;
await call('PUT', 'up/' + rid + '/0', mp4, 'video/mp4');
[s, , j] = await call('POST', 'go', { id: rid }); ok(j.post.th.wait && j.post.yt.ok && j.post.yt.link === 'https://youtube.com/shorts/YT123', '영상: 유튜브 바로 · 스레드 기다림 ' + JSON.stringify(j.post));
ok(ytMetaBody.snippet.title === '겨울 한정 굴국밥 나왔어요 #Shorts' && ytMetaBody.status.privacyStatus === 'unlisted' && ytMetaBody.status.selfDeclaredMadeForKids === false, '유튜브 제목·공개 설정 ' + JSON.stringify(ytMetaBody));
ok(ytBody && ytBody.length === mp4.length, '유튜브에 영상 그대로 보냄');
[s, , j] = await call('POST', 'check', { id: rid }); ok(j.post.th.wait, 'check 1: 스레드 IN_PROGRESS');
[s, , j] = await call('POST', 'check', { id: rid }); ok(j.post.th.ok && j.post.st === 'done', 'check 2: FINISHED → 올림');
// 유튜브 실패(연결 끊김) → 작업 표 → [다시 하기]
ytFail = true;
[s, , j] = await call('POST', 'new', { kind: 'reels', n: 1, cap: '두 번째', to: ['yt'], ext: 'mp4' }); const yid = j.id;
await call('PUT', 'up/' + yid + '/0', mp4, 'video/mp4');
[s, , j] = await call('POST', 'go', { id: yid }); ok(!j.post.yt.ok && j.post.yt.err === 'yt-expired' && j.post.st === 'fail', '유튜브 연결 끊김 기록');
const jb = sq.prepare("SELECT * FROM jobs WHERE kind='sns-yt' AND ok=0").get(); ok(!!jb && jb.ref === yid, '작업 표 sns-yt 실패 1줄');
ytFail = false;
const rr = await sns.snsRetry(DB, env, yid, 'sns-yt'); ok(rr.ok, '[다시 하기] 유튜브 → 됨');
const ai = await import(R + 'aicost.js'); ok(ai.KINDS['sns-th'] && ai.KINDS['sns-yt'], '💸 작업 이름 sns-th·sns-yt');
// 그림만 + 유튜브만 → 올릴 곳 없음
[s, , j] = await call('POST', 'new', { kind: 'image', n: 1, to: ['yt'] }); ok(j.error === 'no-dest', '그림을 유튜브로 → 막음');
[s, , j] = await call('POST', 'new', { kind: 'story', n: 1, to: ['th'] }); ok(j.error === 'no-dest', '스토리를 스레드로 → 막음');
// 끊기
[s, , j] = await call('POST', 'key', { which: 'th', off: 1 }); [s, , j] = await call('POST', 'key', { which: 'yt', off: 1 }); [s, , j] = await call('GET', 'me'); ok(!j.th.on && !j.yt.on && !j.yt.ready, '스레드·유튜브 끊기');
// 손님은 못 씀, 콜백만 열림
[s, , j] = await call('GET', 'me', null, null, true); ok(s === 403, '관리인 아니면 403');
