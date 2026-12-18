// 📣 E4 메타(인스타그램·페이스북) 올리기 — 같이 쓰는 조각 (12-18)
// 공식 문서(12-18 확인, Graph API v27.0):
//   인스타 = Instagram API with Instagram Login (graph.instagram.com). 프로페셔널 계정만. 그림은 JPEG + 누구나 열리는 주소.
//     한 장: POST /<IG_ID>/media {image_url, caption} → POST /<IG_ID>/media_publish {creation_id}
//     여러 장: 장마다 {is_carousel_item:true} → {media_type:CAROUSEL, children} (카드뉴스 6장·홍보카드 5장)
//     릴스: {media_type:REELS, video_url} → status_code 가 FINISHED 될 때까지 기다렸다가 publish (1분에 한 번쯤, 5분 넘기지 않기)
//     스토리: {media_type:STORIES}. 하루(24시간) 100개까지 (content_publishing_limit)
//   페이스북 페이지 = graph.facebook.com 페이지 열쇠(pages_manage_posts). 사진 /<PAGE>/photos {url, message},
//     여러 장 = 장마다 published=false → /<PAGE>/feed {message, attached_media}, 영상 = /<PAGE>/videos {file_url, description}
// 열쇠 넣는 곳: 관리인 탭 📣 칸에 붙여 넣기(D1 autocfg, PHONE_KEY 가 있으면 암호화) 또는 Cloudflare IG_USER_ID·IG_TOKEN / FB_PAGE_ID·FB_PAGE_TOKEN.
//   선택: META_APP_ID·META_APP_SECRET (짧은 페이스북 열쇠를 오래가는 열쇠로 바꿀 때) · IG_APP_SECRET (짧은 인스타 열쇠를 60일 열쇠로)
// 사장님 계정 연결(메타 앱 심사 뒤)은 다음 단계 — 지금은 싸바 공식 계정만.

export const V = 'v27.0';
const IG = 'https://graph.instagram.com/' + V, FB = 'https://graph.facebook.com/' + V;
const DAY = 86400e3;

export async function cfgTable(db) { await db.prepare('CREATE TABLE IF NOT EXISTS autocfg (k TEXT PRIMARY KEY, v TEXT, at INTEGER)').run(); }
async function getK(db, k) { try { return await db.prepare('SELECT v, at FROM autocfg WHERE k = ?').bind(k).first(); } catch (e) { return null; } }
async function setK(db, k, v) { await db.prepare('INSERT OR REPLACE INTO autocfg (k, v, at) VALUES (?, ?, ?)').bind(k, v, Date.now()).run(); }

// ---- 열쇠 숨기기 (PHONE_KEY 가 있으면 AES-GCM) ----
async function aes(env) { if (!env.PHONE_KEY) return null; const raw = Uint8Array.from(atob(env.PHONE_KEY), c => c.charCodeAt(0)); return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); }
export async function enc(env, s) {
  const k = await aes(env); if (!k) return 'raw:' + s;
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, new TextEncoder().encode(s)));
  const all = new Uint8Array(12 + ct.length); all.set(iv); all.set(ct, 12); return 'enc:' + btoa(String.fromCharCode(...all));
}
export async function dec(env, s) {
  s = String(s || ''); if (s.indexOf('raw:') === 0) return s.slice(4);
  if (s.indexOf('enc:') !== 0) return s; // 예전(670) ig_token 은 그냥 글자로 둠
  const k = await aes(env); if (!k) return '';
  const all = Uint8Array.from(atob(s.slice(4)), c => c.charCodeAt(0));
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, k, all.slice(12))); } catch (e) { return ''; }
}

async function gj(url, init) {
  try { const r = await fetch(url, init); const j = await r.json().catch(() => ({})); if (!r.ok && !j.error) j.error = { message: 'http ' + r.status }; return j; }
  catch (e) { return { error: { message: 'net' } }; }
}
const emsg = j => String((j && j.error && (j.error.error_user_msg || j.error.message)) || 'fail').slice(0, 140);
const form = o => { const p = new URLSearchParams(); for (const k of Object.keys(o)) if (o[k] != null && o[k] !== '') p.set(k, typeof o[k] === 'object' ? JSON.stringify(o[k]) : String(o[k])); return p; };

// ---- 지금 쓰는 열쇠 ----
// ig: { id, tok, name, src:'tab'|'env' } · fb: { id, tok, name, src }
export async function metaCfg(db, env) {
  await cfgTable(db);
  const out = { ig: null, fb: null };
  const iu = await getK(db, 'ig_user'), it = await getK(db, 'ig_token');
  let igId = '', igName = '', src = '';
  if (iu && iu.v) { try { const o = JSON.parse(iu.v); igId = o.id; igName = o.name || ''; src = 'tab'; } catch (e) {} }
  if (!igId && env.IG_USER_ID) { igId = String(env.IG_USER_ID); src = 'env'; }
  let tok = it && it.v ? await dec(env, it.v) : '';
  if (!tok && env.IG_TOKEN) tok = env.IG_TOKEN;
  if (igId && tok) {
    // 60일 열쇠 → 일주일에 한 번 늘려 둠 (670 매주 자동과 같은 자리 'ig_token')
    if (!it || Date.now() - (it.at || 0) > 7 * DAY) {
      const x = await gj('https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=' + encodeURIComponent(tok));
      if (x.access_token) tok = x.access_token;
      try { await setK(db, 'ig_token', await enc(env, tok)); } catch (e) {}
    }
    out.ig = { id: igId, tok, name: igName, src };
  }
  const fp = await getK(db, 'fb_page');
  if (fp && fp.v) { try { const o = JSON.parse(fp.v); const t = await dec(env, o.tok); if (o.id && t) out.fb = { id: o.id, tok: t, name: o.name || '', src: 'tab' }; } catch (e) {} }
  if (!out.fb && env.FB_PAGE_ID && env.FB_PAGE_TOKEN) out.fb = { id: String(env.FB_PAGE_ID), tok: env.FB_PAGE_TOKEN, name: '', src: 'env' };
  return out;
}

// 관리인 탭에서 붙여 넣은 인스타 열쇠 확인·저장
export async function setIg(db, env, token) {
  token = String(token || '').trim().replace(/^Bearer\s+/i, '').replace(/[^\w.|-]/g, '');
  if (token.length < 40) return { ok: 0, err: 'short' };
  await cfgTable(db);
  if (env.IG_APP_SECRET) { // 짧은(1시간) 열쇠면 60일 열쇠로 바꿔 둠
    const x = await gj('https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=' + encodeURIComponent(env.IG_APP_SECRET) + '&access_token=' + encodeURIComponent(token));
    if (x.access_token) token = x.access_token;
  }
  const me = await gj(IG + '/me?fields=user_id,username,account_type&access_token=' + encodeURIComponent(token));
  if (me.error || !(me.user_id || me.id)) return { ok: 0, err: emsg(me) };
  await setK(db, 'ig_user', JSON.stringify({ id: String(me.user_id || me.id), name: me.username || '' }));
  await setK(db, 'ig_token', await enc(env, token));
  return { ok: 1, name: me.username || '', type: me.account_type || '' };
}
// 페이스북: 페이지 열쇠를 붙여도, 내 열쇠(사용자)를 붙여도 됨 → 페이지 열쇠를 찾아 저장
export async function setFb(db, env, token, want) {
  token = String(token || '').trim().replace(/^Bearer\s+/i, '').replace(/[^\w.|-]/g, '');
  if (token.length < 40) return { ok: 0, err: 'short' };
  await cfgTable(db);
  if (env.META_APP_ID && env.META_APP_SECRET) { // 짧은 사용자 열쇠 → 60일 열쇠 (여기서 받은 페이지 열쇠는 기한 없음)
    const x = await gj(FB + '/oauth/access_token?grant_type=fb_exchange_token&client_id=' + encodeURIComponent(env.META_APP_ID) + '&client_secret=' + encodeURIComponent(env.META_APP_SECRET) + '&fb_exchange_token=' + encodeURIComponent(token));
    if (x.access_token) token = x.access_token;
  }
  const me = await gj(FB + '/me?fields=id,name,category&access_token=' + encodeURIComponent(token));
  if (me.error || !me.id) return { ok: 0, err: emsg(me) };
  let page = null;
  if (me.category) page = { id: me.id, name: me.name || '', tok: token }; // 이미 페이지 열쇠
  else {
    const a = await gj(FB + '/me/accounts?fields=id,name,access_token,tasks&limit=50&access_token=' + encodeURIComponent(token));
    const L = (a.data || []).filter(p => p.access_token);
    if (!L.length) return { ok: 0, err: 'no-page' };
    const p = L.find(x => want && (x.id === want || x.name === want)) || L[0];
    page = { id: p.id, name: p.name || '', tok: p.access_token, all: L.map(x => x.name).slice(0, 8) };
  }
  await setK(db, 'fb_page', JSON.stringify({ id: page.id, name: page.name, tok: await enc(env, page.tok) }));
  return { ok: 1, name: page.name, pages: page.all || null };
}
export async function clearMeta(db, which) {
  await cfgTable(db);
  const ks = which === 'fb' ? ['fb_page'] : ['ig_user', 'ig_token'];
  for (const k of ks) await db.prepare('DELETE FROM autocfg WHERE k = ?').bind(k).run();
}

// ---- 인스타 ----
// kind: image(피드 한 장) · carousel(2~10장) · reels(영상) · story(그림 또는 영상 한 개)
export async function igCreate(ig, kind, urls, cap) {
  const A = IG + '/' + ig.id + '/media', t = { access_token: ig.tok };
  const vid = u => /\.mp4(\?|$)/.test(u);
  let j;
  if (kind === 'carousel') {
    const kids = [];
    for (const u of urls.slice(0, 10)) {
      const c = await gj(A, { method: 'POST', body: form(Object.assign(vid(u) ? { media_type: 'VIDEO', video_url: u } : { image_url: u }, { is_carousel_item: 'true' }, t)) });
      if (!c.id) return { err: emsg(c) };
      kids.push(c.id);
    }
    j = await gj(A, { method: 'POST', body: form(Object.assign({ media_type: 'CAROUSEL', children: kids.join(','), caption: cap }, t)) });
  } else if (kind === 'reels') j = await gj(A, { method: 'POST', body: form(Object.assign({ media_type: 'REELS', video_url: urls[0], caption: cap, share_to_feed: 'true' }, t)) });
  else if (kind === 'story') j = await gj(A, { method: 'POST', body: form(Object.assign({ media_type: 'STORIES' }, vid(urls[0]) ? { video_url: urls[0] } : { image_url: urls[0] }, t)) });
  else j = await gj(A, { method: 'POST', body: form(Object.assign({ image_url: urls[0], caption: cap }, t)) });
  return j.id ? { c: j.id } : { err: emsg(j) };
}
// 준비됐나: FINISHED · IN_PROGRESS · ERROR · EXPIRED · PUBLISHED
export async function igStatus(ig, c) {
  const j = await gj(IG + '/' + c + '?fields=status_code,status&access_token=' + encodeURIComponent(ig.tok));
  return j.error ? { st: 'ERROR', err: emsg(j) } : { st: j.status_code || 'FINISHED', err: j.status_code === 'ERROR' ? String(j.status || 'ERROR').slice(0, 140) : '' };
}
export async function igPublish(ig, c) {
  const j = await gj(IG + '/' + ig.id + '/media_publish', { method: 'POST', body: form({ creation_id: c, access_token: ig.tok }) });
  if (!j.id) return { err: emsg(j) };
  const p = await gj(IG + '/' + j.id + '?fields=permalink&access_token=' + encodeURIComponent(ig.tok));
  return { id: j.id, link: p.permalink || '' };
}
export async function igLimit(ig) {
  const j = await gj(IG + '/' + ig.id + '/content_publishing_limit?fields=quota_usage,config&access_token=' + encodeURIComponent(ig.tok));
  const d = (j.data || [])[0]; return d ? { used: d.quota_usage || 0, max: (d.config && d.config.quota_total) || 100 } : null;
}
// 그림은 바로 준비됨 → 몇 번만 기다렸다 올림 (670 매주 자동과 같은 방법)
export async function igNow(ig, kind, urls, cap) {
  const c = await igCreate(ig, kind, urls, cap); if (c.err) return { ok: 0, err: c.err };
  for (let i = 0; i < 4; i++) {
    const p = await igPublish(ig, c.c); if (p.id) return { ok: 1, id: p.id, link: p.link };
    if (i === 3) return { ok: 0, err: p.err || 'publish' };
    await new Promise(ok => setTimeout(ok, 2500));
  }
}

// ---- 페이스북 페이지 ----
export async function fbPost(fb, kind, urls, cap) {
  const P = FB + '/' + fb.id, t = { access_token: fb.tok };
  let j;
  if (kind === 'reels' || /\.mp4(\?|$)/.test(urls[0])) j = await gj(P + '/videos', { method: 'POST', body: form(Object.assign({ file_url: urls[0], description: cap }, t)) });
  else if (urls.length > 1) {
    const ids = [];
    for (const u of urls.slice(0, 10)) { const x = await gj(P + '/photos', { method: 'POST', body: form(Object.assign({ url: u, published: 'false' }, t)) }); if (!x.id) return { ok: 0, err: emsg(x) }; ids.push(x.id); }
    const body = form(Object.assign({ message: cap }, t)); ids.forEach((id, i) => body.set('attached_media[' + i + ']', JSON.stringify({ media_fbid: id })));
    j = await gj(P + '/feed', { method: 'POST', body });
  } else j = await gj(P + '/photos', { method: 'POST', body: form(Object.assign({ url: urls[0], message: cap }, t)) });
  const pid = j.post_id || j.id;
  if (!pid) return { ok: 0, err: emsg(j) };
  return { ok: 1, id: pid, link: 'https://www.facebook.com/' + pid };
}
