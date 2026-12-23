// 📞 싸바 AI 자서전 — 통화 녹음 올리기 (jaseo/)
// 자녀가 부모님께 전화해 질문을 읽어 드리고(녹음 사실을 알린 뒤) 녹음한 파일을 올리면:
//  ① POST /api/jaseo-rec?op=stt  (몸통 = 16kHz 모노 WAV 한 토막, 60초 안팎. 휴대폰이 잘라서 보냄)
//     → Cloudflare Workers AI 받아쓰기(@cf/openai/whisper-large-v3-turbo, 한국어) → {text}
//  ② POST /api/jaseo-rec?op=sort {who, call, transcript, qs:[{id,t}], dev}
//     → Claude가 받아쓴 글을 질문별 답으로 나눔(부모님 말씀만, 지어내지 않음) → {answers:{id:text}}
// 지키는 것: 녹음 파일과 받아쓴 글은 서버에 남기지 않음 (원가 숫자만 ai_log·jobs)
// 필요: Pages 바인딩 Workers AI 이름 "AI" (블로그 사진에서 이미 씀) · ANTHROPIC_API_KEY(또는 BLOG_AI_KEY)
import { aiFetch, jobLog } from './aicost.js';
const MODEL_DEFAULT = 'claude-sonnet-5-5';
const STT = '@cf/openai/whisper-large-v3-turbo';

function json(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); }
function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').replace(/\r/g, '').trim().slice(0, n); }
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
function kday() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, keys) {
  await db.prepare('CREATE TABLE IF NOT EXISTS jaseo_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  const day = kday();
  for (const [k, lim] of keys) {
    const r = await db.prepare('SELECT n FROM jaseo_use WHERE k = ? AND day = ?').bind(k, day).first();
    if (r && r.n >= lim) return k.endsWith(':all') ? 'busy' : 'limit';
  }
  for (const [k] of keys) await db.prepare('INSERT INTO jaseo_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}
function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }

const SORT_RULES = `너는 자서전 인터뷰 받아쓰기를 정리하는 사람이다.
[받아쓴 글]은 자녀가 부모님께 전화로 질문을 읽어 드리고 부모님이 답한 통화를 기계가 받아 적은 것이다. 누가 말했는지 표시는 없고, 받아쓰기 틀린 글자가 있을 수 있다.
[질문 목록]의 질문마다, 받아쓴 글에서 그 질문에 대한 부모님의 대답 부분을 찾아 옮긴다.
- 부모님이 실제로 한 말만 옮긴다. 없는 내용을 보태거나 지어내지 않는다. 대답이 없는 질문은 빼고 돌려준다.
- 질문하는 자녀의 말("어머니, ~하셨어요?" 같은 물음, 맞장구)은 옮기지 않는다.
- 말투와 사투리는 살리고, 받아쓰기로 깨진 글자와 "음, 어" 같은 군말만 자연스럽게 고친다.
- 한 대답이 여러 질문에 걸치면 가장 맞는 질문 하나에만 넣는다.
- 목록에 없는 이야기인데 꼭 남길 만하면 "_" 키에 모아 둔다.
답은 JSON 하나만, 코드블록 없이: {"answers":{"질문id":"대답", "_":"기타 이야기"}}`;

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: 'bad' }, 405);
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
  const op = new URL(request.url).searchParams.get('op');
  const db = env.DB, ip = request.headers.get('cf-connecting-ip') || 'x';

  if (op === 'stt') {
    if (!env.AI) return json({ error: 'no-ai' }, 503);
    const buf = new Uint8Array(await request.arrayBuffer());
    if (buf.length < 1000) return json({ error: 'empty' }, 400);
    if (buf.length > 4.5e6) return json({ error: 'big' }, 413);
    if (String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) !== 'RIFF') return json({ error: 'wav' }, 400);
    if (db) {
      const dv = clean(request.headers.get('x-dev'), 40);
      const e = await overLimit(db, [['rec:all', +(env.JASEO_STT_CAP || 6000)], ['rec:ip:' + await sha(ip), 400], ['rec:dev:' + dv, 300]]); // 토막 = 약 1분 → 하루 기기당 5시간
      if (e) return json({ error: e }, 429);
    }
    const t0 = Date.now();
    let out;
    try { out = await env.AI.run(STT, { audio: b64(buf), language: 'ko' }); }
    catch (e) { await jobLog(env, 'jaseo-stt', { ok: 0, err: String(e && e.message || e), ms: Date.now() - t0 }); return json({ error: 'stt' }, 502); }
    if (Math.random() < 0.1) await jobLog(env, 'jaseo-stt', { ok: 1, ms: Date.now() - t0, note: Math.round(buf.length / 32000) + '초 토막' });
    return json({ text: clean(out && out.text, 20000) });
  }

  if (op === 'sort') {
    const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
    if (!key) return json({ error: 'no-key' }, 503);
    let b; try { const t = await request.text(); if (t.length > 200000) return json({ error: 'big' }, 413); b = JSON.parse(t); } catch (e) { return json({ error: 'bad' }, 400); }
    const tr = clean(b.transcript, 120000);
    const qs = (Array.isArray(b.qs) ? b.qs : []).slice(0, 80).map(x => ({ id: clean(x.id, 40), t: clean(x.t, 200) })).filter(x => x.id && x.t);
    if (tr.length < 20 || !qs.length) return json({ error: 'empty' }, 400);
    if (db) {
      const e = await overLimit(db, [['sort:all', +(env.JASEO_DAILY_CAP || 500)], ['sort:ip:' + await sha(ip), 30], ['sort:dev:' + clean(b.dev, 40), 20]]);
      if (e) return json({ error: e }, 429);
    }
    const w = b.who || {};
    const body = '[주인공] ' + clean(w.call, 20) + (w.born ? ' · ' + clean(w.born, 4) + '년생' : '') + (w.home ? ' · 고향 ' + clean(w.home, 30) : '') +
      '\n\n[질문 목록]\n' + qs.map(x => x.id + ' | ' + x.t).join('\n') + '\n\n[받아쓴 글]\n' + tr;
    const r = await aiFetch(env, 'jaseo-rec', 'https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'authorization': 'Bearer ' + key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
      body: JSON.stringify({ model: env.JASEO_MODEL || env.BLOG_MODEL || MODEL_DEFAULT, max_tokens: 16000, system: SORT_RULES, messages: [{ role: 'user', content: body }] })
    }, null, 120000).catch(() => null);
    if (!r || !r.ok) return json({ error: 'ai', status: r ? r.status : 0 }, 502);
    const o = await r.json();
    const raw = (o.content || []).filter(x => x.type === 'text').map(x => x.text).join('').trim();
    let p; try { p = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch (e) { return json({ error: 'parse' }, 502); }
    const ok = {}, ids = new Set(qs.map(x => x.id).concat('_'));
    Object.keys(p.answers || {}).forEach(k => { const v = clean(p.answers[k], 3000); if (ids.has(k) && v) ok[k] = v; });
    return json({ answers: ok });
  }
  return json({ error: 'bad' }, 400);
}
