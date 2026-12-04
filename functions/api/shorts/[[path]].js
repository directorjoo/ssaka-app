// 🎬 쇼핑 쇼츠 자동 만들기 (시험판, 2026-12-04) — shorts/ 화면이 부르는 서버 일
//   GET  /api/shorts/info?u=상품주소   네이버 스마트스토어·브랜드스토어·쿠팡 → 이름·가격·사진 (막히면 { ok:false })
//   GET  /api/shorts/img?u=사진주소    상품 사진 중계 (캔버스에 그려 영상으로 만들려면 같은 주소에서 받아야 함)
//   POST /api/shorts/script            { name, price, desc, dev } → { lines:[...] }  (Claude, BLOG_AI_KEY/ANTHROPIC_API_KEY)
//   GET  /api/shorts/tts               어떤 목소리를 쓸 수 있는지
//   POST /api/shorts/tts               { text, voice, dev } → mp3
//        목소리: GOOGLE_TTS_KEY 가 있으면 구글(자연스러움, 여자·남자) → 없거나 실패하면 Cloudflare AI(MeloTTS 한국어)
// 남용 막기: 기기·IP·전체 하루 한도 (blog_use 표 같이 씀). 대본·목소리 내용은 저장하지 않음.
const MODEL_DEFAULT = 'claude-haiku-5-5';
const SHOP_HOST = /(^|\.)(smartstore\.naver\.com|brand\.naver\.com|shopping\.naver\.com|naver\.me|coupang\.com|coupa\.ng)$/i;
const IMG_HOST = /(^|\.)(pstatic\.net|coupangcdn\.com)$/i;
const UA_PHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const GOOGLE_VOICES = { f: 'ko-KR-Neural2-A', m: 'ko-KR-Neural2-C' };

const json = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const unesc = s => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}
const kstDay = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
async function overLimit(env, request, kind, dev, caps) {
  if (!env.DB) return '';
  const db = env.DB, day = kstDay(), ip = request.headers.get('cf-connecting-ip') || '';
  const keys = [[kind + 'all', caps[0]], [kind + 'ip:' + await sha(ip), caps[1]], [kind + 'dev:' + clean(dev, 40), caps[2]]];
  await db.prepare('CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  for (const [k, lim] of keys) {
    const r = await db.prepare('SELECT n FROM blog_use WHERE k = ? AND day = ?').bind(k, day).first();
    if (r && r.n >= lim) return k.endsWith('all') ? 'busy' : 'limit';
  }
  for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}
function meta(html, name) {
  const m = html.match(new RegExp('<meta[^>]+(?:property|name)=["\']' + name + '["\'][^>]*>', 'i'));
  if (!m) return '';
  const c = m[0].match(/content=["']([^"']*)["']/i);
  return c ? unesc(c[1]) : '';
}

// ---------- 상품 정보 ----------
async function info(request, env) {
  const u = new URL(request.url).searchParams.get('u') || '';
  let url; try { url = new URL(u.trim()); } catch (e) { return json({ ok: false, why: 'url' }, 400); }
  if (!/^https?:$/.test(url.protocol) || !SHOP_HOST.test(url.hostname)) return json({ ok: false, why: 'host' }, 400);
  if (await overLimit(env, request, 'shi', '', [3000, 60, 1e9])) return json({ ok: false, why: 'many' }, 429);
  try {
    let cur = url.href, res;
    for (let i = 0; i < 5; i++) {
      res = await fetch(cur, { redirect: 'manual', headers: { 'user-agent': UA_PHONE, 'accept': 'text/html,application/xhtml+xml', 'accept-language': 'ko-KR,ko;q=0.9' } });
      const loc = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && loc) {
        const next = new URL(loc, cur);
        if (!SHOP_HOST.test(next.hostname)) return json({ ok: false, why: 'host' });
        cur = next.href; continue;
      }
      break;
    }
    if (!res.ok) return json({ ok: false, why: 'blocked', status: res.status });
    const html = (await res.text()).slice(0, 1500000);
    const coupang = /coupang/i.test(new URL(cur).hostname);
    let name = meta(html, 'og:title') || unesc((html.match(/<title>([^<]*)<\/title>/i) || [])[1]);
    name = name.replace(/\s*[-|]\s*쿠팡!?\s*$/, '').replace(/^쿠팡!?\s*[-|]\s*/, '').replace(/\s+:\s+[^:]+$/, '').slice(0, 100);
    let desc = meta(html, 'og:description').slice(0, 200);
    let price = '';
    for (const k of ['discountedSalePrice', 'salePrice', 'finalPrice', 'price']) {
      const m = html.match(new RegExp('"' + k + '"\\s*:\\s*"?([\\d,]{3,})'));
      if (m && +m[1].replace(/,/g, '') > 0) { price = m[1].replace(/,/g, ''); break; }
    }
    if (!price) price = (meta(html, 'product:price:amount') || '').replace(/[^\d]/g, '');
    const imgs = [], seen = new Set();
    const add = s => {
      if (!s) return; if (s.startsWith('//')) s = 'https:' + s;
      s = s.replace(/\\u002F/g, '/').replace(/\\\//g, '/');
      let h; try { h = new URL(s); } catch (e) { return; }
      if (!IMG_HOST.test(h.hostname)) return;
      const key = h.origin + h.pathname; if (seen.has(key)) return;
      seen.add(key); imgs.push(key);
    };
    add(meta(html, 'og:image'));
    const re = coupang ? /(?:https?:)?\/\/[a-z0-9.-]*coupangcdn\.com\/[^"'\s\\)]+?\.(?:jpe?g|png|webp)/gi
      : /https?:(?:\/|\\u002F|\\\/){2}shop-phinf\.pstatic\.net[^"'\s)]+?\.(?:jpe?g|png|webp)/gi;
    for (const m of html.matchAll(re)) { add(m[0]); if (imgs.length >= 8) break; }
    if (!name && !imgs.length) return json({ ok: false, why: 'empty' });
    return json({ ok: true, name, price, desc, images: imgs.slice(0, 8), url: cur });
  } catch (e) {
    return json({ ok: false, why: 'fetch' });
  }
}

// ---------- 사진 중계 ----------
async function img(request) {
  const u = new URL(request.url).searchParams.get('u') || '';
  let url; try { url = new URL(u); } catch (e) { return new Response('bad', { status: 400 }); }
  if (url.protocol !== 'https:' || !IMG_HOST.test(url.hostname)) return new Response('host', { status: 400 });
  if (/pstatic\.net$/i.test(url.hostname) && !url.search) url.search = '?type=m1000_pd';
  const r = await fetch(url.href, { headers: { 'user-agent': UA_PHONE, 'referer': /coupang/.test(url.hostname) ? 'https://www.coupang.com/' : 'https://smartstore.naver.com/' }, cf: { cacheTtl: 86400 } });
  const type = r.headers.get('content-type') || '';
  if (!r.ok || !/^image\//.test(type)) return new Response('fail', { status: 502 });
  const len = +(r.headers.get('content-length') || 0);
  if (len > 8e6) return new Response('big', { status: 413 });
  return new Response(r.body, { headers: { 'content-type': type, 'cache-control': 'public, max-age=86400' } });
}

// ---------- 대본 ----------
const LEN = { 15: '4~5', 30: '7~9', 45: '10~12', 60: '13~16' };
const rules = sec => `너는 유튜브 쇼츠·인스타 릴스용 쇼핑 영상 내레이션 작가다. 상품 정보로 ${sec}초짜리 대본을 쓴다.
- ${LEN[sec]}문장. 한 문장은 25자 안쪽, 소리 내어 읽기 좋은 짧은 말투(해요체). 한 문장이 영상 한 장면이 된다.
- 첫 문장은 스크롤을 멈추게 하는 공감 한마디나 질문.
- 가운데는 이 상품이 덜어 주는 불편, 쓰는 장면, 장점을 길이에 맞게 풀어 쓴다(같은 말 되풀이 금지). 주어진 정보에 없는 성능·수치·효능·후기·인기 순위는 절대 지어내지 않는다.
- 가격을 알면 한 번 말한다(숫자는 '19,900원'처럼).
- 마지막 문장은 '고정 댓글 링크에서 확인하세요' 같은 행동 유도.
- 과장·단정 표현(최고, 1위, 무조건, 완치, 100%) 금지. 이모티콘·별표·따옴표 금지.
답은 JSON 하나만, 코드블록 없이: {"lines":["문장1","문장2",...]}`;
async function script(request, env) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: 'nokey' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  const sec = [15, 30, 45, 60].indexOf(+b.sec) >= 0 ? +b.sec : 30;
  const name = clean(b.name, 100), price = clean(b.price, 20).replace(/[^\d]/g, ''), desc = clean(b.desc, 400);
  if (name.length < 2) return json({ error: 'short' }, 400);
  const lim = await overLimit(env, request, 'shs', b.dev, [+(env.SHORTS_DAILY_CAP || 1500), 60, 30]);
  if (lim) return json({ error: lim }, 429);
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'authorization': 'Bearer ' + key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.SHORTS_MODEL || env.BLOG_MODEL || MODEL_DEFAULT, max_tokens: 1400, system: rules(sec),
      messages: [{ role: 'user', content: '상품명: ' + name + '\n가격: ' + (price ? (+price).toLocaleString('ko-KR') + '원' : '모름') + '\n설명·특징: ' + (desc || '없음') }] })
  });
  if (!r.ok) return json({ error: 'ai', status: r.status }, 502);
  const j = await r.json();
  const txt = ((j.content || []).map(c => c.text || '').join('')).trim();
  let o; try { o = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { return json({ error: 'parse' }, 502); }
  const lines = (Array.isArray(o.lines) ? o.lines : []).map(x => clean(x, 60).replace(/[*"“”]/g, '')).filter(Boolean).slice(0, 18);
  if (lines.length < 3) return json({ error: 'empty' }, 502);
  return json({ lines });
}

// ---------- 목소리 ----------
function b64ToBytes(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
async function ttsGoogle(env, text, voice, rate) {
  const r = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(env.GOOGLE_TTS_KEY), {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: { text }, voice: { languageCode: 'ko-KR', name: GOOGLE_VOICES[voice] || GOOGLE_VOICES.f },
      audioConfig: { audioEncoding: 'MP3', speakingRate: rate, sampleRateHertz: 24000 } })
  });
  if (!r.ok) throw new Error('google ' + r.status);
  const j = await r.json();
  if (!j.audioContent) throw new Error('google empty');
  return b64ToBytes(j.audioContent);
}
async function ttsCloudflare(env, text) {
  let out = null, err = null;
  for (const lang of ['kr', 'ko']) { try { out = await env.AI.run('@cf/myshell-ai/melotts', { prompt: text, lang }); break; } catch (e) { err = e; } }
  if (!out) throw err || new Error('cf');
  const a = out.audio || out;
  if (typeof a === 'string') return b64ToBytes(a);
  if (a instanceof ArrayBuffer) return new Uint8Array(a);
  if (a && a.getReader) return new Uint8Array(await new Response(a).arrayBuffer());
  throw new Error('cf empty');
}
async function tts(request, env) {
  if (request.method === 'GET') return json({ google: !!env.GOOGLE_TTS_KEY, cf: !!env.AI, voices: env.GOOGLE_TTS_KEY ? ['f', 'm'] : ['f'] });
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  const text = clean(b.text, 120);
  if (!text) return json({ error: 'short' }, 400);
  const lim = await overLimit(env, request, 'sht', b.dev, [+(env.SHORTS_TTS_CAP || 15000), 400, 200]);
  if (lim) return json({ error: lim }, 429);
  const rate = Math.min(1.4, Math.max(0.8, +b.rate || 1.12));
  let bytes = null, by = '';
  if (env.GOOGLE_TTS_KEY) { try { bytes = await ttsGoogle(env, text, b.voice, rate); by = 'google'; } catch (e) {} }
  if (!bytes && env.AI) { try { bytes = await ttsCloudflare(env, text); by = 'cf'; } catch (e) {} }
  if (!bytes) return json({ error: 'tts' }, 502);
  return new Response(bytes, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store', 'x-tts': by } });
}

export async function onRequest(ctx) {
  const { request, env, params } = ctx;
  const p = (params.path || [])[0] || '';
  try {
    if (p === 'info' && request.method === 'GET') return await info(request, env);
    if (p === 'img' && request.method === 'GET') return await img(request);
    if (p === 'script' && request.method === 'POST') return await script(request, env);
    if (p === 'tts' && (request.method === 'GET' || request.method === 'POST')) return await tts(request, env);
  } catch (e) {
    return json({ error: 'server' }, 500);
  }
  return json({ error: 'notfound' }, 404);
}
