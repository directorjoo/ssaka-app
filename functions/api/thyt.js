// 📣 E5 스레드(Threads)·유튜브 쇼츠 올리기 — 같이 쓰는 조각 (12-19)
// 공식 문서(12-19 확인):
//   스레드 = Threads API (graph.threads.net v1.0, threads_basic·threads_content_publish 권한)
//     그릇: POST /<TH_ID>/threads {media_type: TEXT|IMAGE|VIDEO|CAROUSEL, image_url|video_url, text, is_carousel_item}
//     올리기: POST /<TH_ID>/threads_publish {creation_id}. 그릇을 만든 뒤 상태(status)가 FINISHED 되면 올림(문서: 30초쯤 기다리기)
//     글 500자 · 여러 장 2~20장 · 그림 JPEG/PNG 8MB · 영상 MP4 5분 1GB · 24시간 250개(threads_publishing_limit)
//     열쇠: 짧은 열쇠 → th_exchange_token(TH_APP_SECRET 있을 때) → 60일 열쇠, th_refresh_token 으로 늘림
//   유튜브 = YouTube Data API v3 videos.insert (OAuth youtube.upload · 업로드 몫 프로젝트당 하루 기본 100)
//     ⚠️ 구글 감사(API 서비스 약관 확인)를 받기 전 프로젝트가 올린 영상은 '비공개'로 잠김 → 감사 뒤 공개
//     ⚠️ OAuth 동의 화면이 '테스트'면 연결이 7일 뒤 끊김 → '프로덕션'으로 바꾸고 다시 연결
//     연결: 관리인 탭에서 클라이언트 ID·비밀 붙여 넣기 → [구글로 연결] → https://sava.kr/api/sns/yt/cb 로 돌아옴 → 새로 고침 열쇠 저장
// 열쇠는 D1 autocfg (th_user·th_token · yt_cfg·yt_rt·yt_state), PHONE_KEY 있으면 암호화 — meta.js 와 같은 방법
//   또는 Cloudflare TH_USER_ID·TH_TOKEN · YT_CLIENT_ID·YT_CLIENT_SECRET·YT_REFRESH_TOKEN
import { cfgTable, enc, dec } from './meta.js';

const TH = 'https://graph.threads.net/v1.0';
const GOAUTH = 'https://accounts.google.com/o/oauth2/v2/auth', GTOKEN = 'https://oauth2.googleapis.com/token';
const YTUP = 'https://www.googleapis.com/upload/youtube/v3/videos', YTAPI = 'https://www.googleapis.com/youtube/v3';
export const YT_CB = 'https://sava.kr/api/sns/yt/cb';
const DAY = 86400e3;

async function getK(db, k) { try { return await db.prepare('SELECT v, at FROM autocfg WHERE k = ?').bind(k).first(); } catch (e) { return null; } }
async function setK(db, k, v) { await db.prepare('INSERT OR REPLACE INTO autocfg (k, v, at) VALUES (?, ?, ?)').bind(k, v, Date.now()).run(); }
async function delK(db, k) { await db.prepare('DELETE FROM autocfg WHERE k = ?').bind(k).run(); }
async function gj(url, init) {
  try { const r = await fetch(url, init); const j = await r.json().catch(() => ({})); if (!r.ok && !j.error) j.error = { message: 'http ' + r.status }; return j; }
  catch (e) { return { error: { message: 'net' } }; }
}
const emsg = j => { const e = j && j.error; return String((e && (e.error_user_msg || e.message || (typeof e === 'string' ? (j.error_description || e) : ''))) || 'fail').slice(0, 140); };
const form = o => { const p = new URLSearchParams(); for (const k of Object.keys(o)) if (o[k] != null && o[k] !== '') p.set(k, String(o[k])); return p; };
const tokOk = t => String(t || '').trim().replace(/^Bearer\s+/i, '').replace(/[^\w.|-]/g, '');

// 스레드 글 500자 — 넘으면 줄 끝에서 자르고, 해시태그 줄은 살림 (스레드는 주제 태그 하나만 잡힘 → 첫 태그 하나만)
export function thText(cap) {
  let t = String(cap || '').trim(); if (!t) return '';
  const lines = t.split('\n'), tagI = lines.findIndex(l => /^\s*#/.test(l));
  let tag = '';
  if (tagI >= 0) { tag = (lines[tagI].match(/#[^\s#]+/) || [''])[0]; t = lines.filter((l, i) => i !== tagI).join('\n').trim(); }
  const room = 500 - (tag ? tag.length + 2 : 0);
  if (t.length > room) { const cut = t.slice(0, room - 1), nl = cut.lastIndexOf('\n'); t = (nl > room * 0.6 ? cut.slice(0, nl) : cut).trim() + '…'; }
  return tag ? t + '\n\n' + tag : t;
}

// ---- 스레드 열쇠 ----
export async function thCfg(db, env) {
  await cfgTable(db);
  const u = await getK(db, 'th_user'), t = await getK(db, 'th_token');
  let id = '', name = '', src = '';
  if (u && u.v) { try { const o = JSON.parse(u.v); id = o.id; name = o.name || ''; src = 'tab'; } catch (e) {} }
  let tok = t && t.v ? await dec(env, t.v) : '';
  if (!id && env.TH_USER_ID) { id = String(env.TH_USER_ID); src = 'env'; }
  if (!tok && env.TH_TOKEN) tok = env.TH_TOKEN;
  if (!id || !tok) return null;
  if (src === 'tab' && (!t || Date.now() - (t.at || 0) > 7 * DAY)) { // 60일 열쇠 → 일주일에 한 번 늘림
    const x = await gj('https://graph.threads.net/refresh_access_token?grant_type=th_refresh_token&access_token=' + encodeURIComponent(tok));
    if (x.access_token) tok = x.access_token;
    try { await setK(db, 'th_token', await enc(env, tok)); } catch (e) {}
  }
  return { id, tok, name, src };
}
export async function setTh(db, env, token) {
  token = tokOk(token);
  if (token.length < 40) return { ok: 0, err: 'short' };
  await cfgTable(db);
  if (env.TH_APP_SECRET) {
    const x = await gj('https://graph.threads.net/access_token?grant_type=th_exchange_token&client_secret=' + encodeURIComponent(env.TH_APP_SECRET) + '&access_token=' + encodeURIComponent(token));
    if (x.access_token) token = x.access_token;
  }
  const me = await gj(TH + '/me?fields=id,username&access_token=' + encodeURIComponent(token));
  if (me.error || !me.id) return { ok: 0, err: emsg(me) };
  await setK(db, 'th_user', JSON.stringify({ id: String(me.id), name: me.username || '' }));
  await setK(db, 'th_token', await enc(env, token));
  return { ok: 1, name: me.username || '' };
}
export async function clearTh(db) { await cfgTable(db); await delK(db, 'th_user'); await delK(db, 'th_token'); }
export async function thLimit(th) {
  const j = await gj(TH + '/' + th.id + '/threads_publishing_limit?fields=quota_usage,config&access_token=' + encodeURIComponent(th.tok));
  const d = (j.data || [])[0]; return d ? { used: d.quota_usage || 0, max: (d.config && d.config.quota_total) || 250 } : null;
}

// ---- 스레드 올리기 ---- kind: image · carousel · reels (스토리는 스레드에 없음)
export async function thCreate(th, kind, urls, cap) {
  const A = TH + '/' + th.id + '/threads', t = { access_token: th.tok }, text = thText(cap);
  const vid = u => /\.mp4(\?|$)/.test(u);
  let j;
  if (kind === 'carousel') {
    const kids = [];
    for (const u of urls.slice(0, 20)) {
      const c = await gj(A, { method: 'POST', body: form(Object.assign(vid(u) ? { media_type: 'VIDEO', video_url: u } : { media_type: 'IMAGE', image_url: u }, { is_carousel_item: 'true' }, t)) });
      if (!c.id) return { err: emsg(c) };
      kids.push(c.id);
    }
    j = await gj(A, { method: 'POST', body: form(Object.assign({ media_type: 'CAROUSEL', children: kids.join(','), text }, t)) });
  } else if (kind === 'reels' || vid(urls[0])) j = await gj(A, { method: 'POST', body: form(Object.assign({ media_type: 'VIDEO', video_url: urls[0], text }, t)) });
  else j = await gj(A, { method: 'POST', body: form(Object.assign({ media_type: 'IMAGE', image_url: urls[0], text }, t)) });
  return j.id ? { c: j.id } : { err: emsg(j) };
}
// 상태: FINISHED · IN_PROGRESS · ERROR · EXPIRED · PUBLISHED
export async function thStatus(th, c) {
  const j = await gj(TH + '/' + c + '?fields=status,error_message&access_token=' + encodeURIComponent(th.tok));
  return j.error ? { st: 'ERROR', err: emsg(j) } : { st: j.status || 'FINISHED', err: j.status === 'ERROR' ? String(j.error_message || 'ERROR').slice(0, 140) : '' };
}
export async function thPublish(th, c) {
  const j = await gj(TH + '/' + th.id + '/threads_publish', { method: 'POST', body: form({ creation_id: c, access_token: th.tok }) });
  if (!j.id) return { err: emsg(j) };
  const p = await gj(TH + '/' + j.id + '?fields=permalink&access_token=' + encodeURIComponent(th.tok));
  return { id: j.id, link: p.permalink || '' };
}

// ---- 유튜브 열쇠 ----
// yt_cfg = { cid, sec(암호), name, ch, privacy } · yt_rt = 새로 고침 열쇠(암호)
export async function ytCfg(db, env) {
  await cfgTable(db);
  const c = await getK(db, 'yt_cfg'), r = await getK(db, 'yt_rt');
  let o = {}; try { o = c && c.v ? JSON.parse(c.v) : {}; } catch (e) {}
  const cid = o.cid || env.YT_CLIENT_ID || '', sec = (o.sec ? await dec(env, o.sec) : '') || env.YT_CLIENT_SECRET || '';
  const rt = (r && r.v ? await dec(env, r.v) : '') || env.YT_REFRESH_TOKEN || '';
  return { cid, sec, rt, name: o.name || '', ch: o.ch || '', privacy: ['public', 'unlisted', 'private'].includes(o.privacy) ? o.privacy : 'public', ready: !!(cid && sec), on: !!(cid && sec && rt), src: o.cid ? 'tab' : cid ? 'env' : '' };
}
async function ytSave(db, env, patch) {
  const c = await getK(db, 'yt_cfg'); let o = {}; try { o = c && c.v ? JSON.parse(c.v) : {}; } catch (e) {}
  if (patch.sec != null) patch.sec = patch.sec ? await enc(env, patch.sec) : '';
  Object.assign(o, patch); await setK(db, 'yt_cfg', JSON.stringify(o));
}
// [구글로 연결] 주소 만들기 (클라이언트 ID·비밀은 처음 한 번 붙여 넣음)
export async function ytStart(db, env, b) {
  await cfgTable(db);
  const cid = String((b && b.cid) || '').trim(), sec = String((b && b.sec) || '').trim();
  if (cid || sec) {
    if (!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(cid)) return { ok: 0, err: 'cid' };
    if (!/^[\w-]{10,}$/.test(sec)) return { ok: 0, err: 'sec' };
    await ytSave(db, env, { cid, sec });
  }
  const C = await ytCfg(db, env); if (!C.ready) return { ok: 0, err: 'cid' };
  const a = crypto.getRandomValues(new Uint8Array(18)), st = btoa(String.fromCharCode(...a)).replace(/[^\w]/g, '');
  await setK(db, 'yt_state', st);
  const q = new URLSearchParams({ client_id: C.cid, redirect_uri: YT_CB, response_type: 'code', scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly', access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state: st });
  return { ok: 1, url: GOAUTH + '?' + q };
}
// 구글에서 돌아옴 → 새로 고침 열쇠 저장 (15분 안의 state 만)
export async function ytCallback(db, env, code, state) {
  await cfgTable(db);
  const s = await getK(db, 'yt_state');
  if (!s || !s.v || !state || s.v !== state || Date.now() - (s.at || 0) > 15 * 60e3) return { ok: 0, err: 'state' };
  await delK(db, 'yt_state');
  const C = await ytCfg(db, env); if (!C.ready || !code) return { ok: 0, err: 'cid' };
  const t = await gj(GTOKEN, { method: 'POST', body: form({ code, client_id: C.cid, client_secret: C.sec, redirect_uri: YT_CB, grant_type: 'authorization_code' }) });
  if (!t.access_token) return { ok: 0, err: emsg(t) };
  if (t.refresh_token) await setK(db, 'yt_rt', await enc(env, t.refresh_token));
  else if (!C.rt) return { ok: 0, err: 'no-refresh' };
  const ch = await gj(YTAPI + '/channels?part=snippet&mine=true', { headers: { authorization: 'Bearer ' + t.access_token } });
  const it = (ch.items || [])[0];
  await ytSave(db, env, { name: it ? String(it.snippet && it.snippet.title || '').slice(0, 60) : '', ch: it ? it.id : '' });
  return { ok: 1, name: it ? it.snippet.title : '' };
}
export async function ytSet(db, env, b) { await cfgTable(db); if (['public', 'unlisted', 'private'].includes(b.privacy)) await ytSave(db, env, { privacy: b.privacy }); return { ok: 1 }; }
export async function clearYt(db) { await cfgTable(db); await delK(db, 'yt_rt'); await delK(db, 'yt_cfg'); await delK(db, 'yt_state'); }
async function ytAccess(C) {
  const t = await gj(GTOKEN, { method: 'POST', body: form({ client_id: C.cid, client_secret: C.sec, refresh_token: C.rt, grant_type: 'refresh_token' }) });
  return t.access_token ? { tok: t.access_token } : { err: t.error === 'invalid_grant' ? 'yt-expired' : emsg(t) };
}
// 쇼츠 제목 100자 (< > 안 됨) · 설명 5000자
export function ytMeta(cap) {
  const t = String(cap || '').replace(/[<>]/g, '').trim(), first = (t.split('\n').find(l => l.trim() && !/^\s*#/.test(l)) || '싸바 홍보 영상').trim();
  let title = first.length > 90 ? first.slice(0, 89) + '…' : first;
  if (!/#shorts/i.test(title)) title = (title + ' #Shorts').slice(0, 100);
  return { title, desc: (t + (/#shorts/i.test(t) ? '' : '\n\n#Shorts')).slice(0, 5000) };
}
// 영상 올리기 (재개 가능 업로드: 1) 자리 받기 → 2) 저장소 영상을 그대로 흘려 보냄)
export async function ytUpload(env, C, key, cap) {
  if (!C || !C.on) return { ok: 0, err: 'not-set' };
  if (!env.VIDEO) return { ok: 0, err: 'no-store' };
  const a = await ytAccess(C); if (a.err) return { ok: 0, err: a.err };
  const o = await env.VIDEO.get(key); if (!o) return { ok: 0, err: 'none' };
  const m = ytMeta(cap);
  let loc = '';
  try {
    const r = await fetch(YTUP + '?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { authorization: 'Bearer ' + a.tok, 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(o.size) },
      body: JSON.stringify({ snippet: { title: m.title, description: m.desc, categoryId: '22', defaultLanguage: 'ko', defaultAudioLanguage: 'ko' }, status: { privacyStatus: C.privacy || 'public', selfDeclaredMadeForKids: false } }) });
    loc = r.headers.get('location') || '';
    if (!r.ok || !loc) { const j = await r.json().catch(() => ({})); return { ok: 0, err: emsg(j.error ? j : { error: { message: 'http ' + r.status } }) }; }
  } catch (e) { return { ok: 0, err: 'net' }; }
  let body = o.body;
  if (typeof FixedLengthStream !== 'undefined' && o.body && o.body.pipeTo) { const f = new FixedLengthStream(o.size); o.body.pipeTo(f.writable); body = f.readable; } // eslint-disable-line no-undef
  const j = await gj(loc, { method: 'PUT', headers: { 'content-type': 'video/mp4', 'content-length': String(o.size) }, body });
  if (!j.id) return { ok: 0, err: emsg(j) };
  return { ok: 1, id: j.id, link: 'https://youtube.com/shorts/' + j.id, priv: j.status && j.status.privacyStatus };
}
