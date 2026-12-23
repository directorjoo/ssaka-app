// 📖 싸바 AI 자서전 — 인터뷰 답으로 한 장(章)씩 원고를 씁니다 (jaseo/)
// POST /api/jaseo-write {who:{call,name,born,home,job,style}, idx, ch:{name, paras:[{h, qa:[{q,a}]}]}, dev}
//   → {paras:[{h, text}]}  (단락 제목은 그대로, 글은 주인공 1인칭)
// 무료 맛보기: 앞의 두 장(프롤로그·1장)만. 나머지 장은 신청(유료) 뒤 관리자가 같은 링크를 열어 이어서 씀 (관리자 로그인·ADMIN_KEY)
// 비밀키는 Cloudflare 환경변수 ANTHROPIC_API_KEY(또는 BLOG_AI_KEY)에만. 답 내용은 저장하지 않음(원가 숫자만 ai_log)
import { aiFetch } from './aicost.js';
import { isAdmin } from './admin.js';
const MODEL_DEFAULT = 'claude-sonnet-5-5';
const FREE = 2;

function json(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); }
function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f<>]/g, ' ').replace(/\r/g, '').trim().slice(0, n); }
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
function kday() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, keys) {
  await db.prepare('CREATE TABLE IF NOT EXISTS jaseo_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  const day = kday();
  if (Math.random() < 0.05) await db.prepare('DELETE FROM jaseo_use WHERE day < ?').bind(day).run();
  for (const [k, lim] of keys) {
    const r = await db.prepare('SELECT n FROM jaseo_use WHERE k = ? AND day = ?').bind(k, day).first();
    if (r && r.n >= lim) return k === 'all' ? 'busy' : 'limit';
  }
  for (const [k] of keys) await db.prepare('INSERT INTO jaseo_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}
async function refund(db, keys) { if (!db || !keys) return; const day = kday(); for (const [k] of keys) await db.prepare('UPDATE jaseo_use SET n = n - 1 WHERE k = ? AND day = ? AND n > 0').bind(k, day).run(); }

const RULES = `너는 어르신의 구술을 받아 자서전 원고를 쓰는 대필 작가다.
[인터뷰]에 적힌 답만 사실로 쓴다. 답에 없는 사람 이름, 지명, 날짜, 숫자, 사건, 대사는 절대 지어내지 않는다. 답이 짧으면 글도 짧게 쓴다.
주인공 1인칭('나는', '내가')으로, 주인공이 손주에게 조곤조곤 들려주듯 쓴다. 답에 쓰인 말투·사투리·표현은 될 수 있으면 살린다.
질문 문장은 글에 넣지 않는다. 답을 이야기 순서대로 이어 한 단락의 글로 만든다. 한 문단 2~4문장, 쉬운 말.
정치·역사 사건은 주인공이 그때 보고 겪은 일만 쓰고, 의견이나 평가를 보태지 않는다.
과장, 미화, 교훈 늘어놓기 금지. 별표(*)와 마크다운 기호 금지.
답이 하나도 없는 단락은 빼고 돌려준다. 단락 제목(h)은 받은 그대로 쓴다.
답은 JSON 하나만, 코드블록 없이: {"paras":[{"h":"받은 단락 제목","text":"문단은 줄바꿈 두 번으로 나눔"}]}`;

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return json({ error: 'bad' }, 405);
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: 'no-key' }, 503);
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
  let b; try { const t = await request.text(); if (t.length > 80000) return json({ error: 'big' }, 413); b = JSON.parse(t); } catch (e) { return json({ error: 'bad' }, 400); }
  const idx = Math.max(0, b.idx | 0);
  const db = env.DB;
  if (idx >= FREE) {
    const ad = db ? await isAdmin(request, env, db) : { ok: false };
    if (!ad.ok) return json({ error: 'locked' }, 402);
  }
  const w = b.who || {}, ch = b.ch || {};
  const paras = (Array.isArray(ch.paras) ? ch.paras : []).slice(0, 12).map(p => ({
    h: clean(p.h, 40),
    qa: (Array.isArray(p.qa) ? p.qa : []).slice(0, 30).map(x => ({ q: clean(x.q, 200), a: clean(x.a, 3000) })).filter(x => x.a)
  })).filter(p => p.h && p.qa.length);
  if (!paras.length) return json({ error: 'empty' }, 400);
  let lim = null;
  if (db) {
    const ip = request.headers.get('cf-connecting-ip') || 'x';
    lim = [['all', +(env.JASEO_DAILY_CAP || 500)], ['ip:' + await sha(ip), 40], ['dev:' + clean(b.dev, 40), 30]];
    const e = await overLimit(db, lim);
    if (e) return json({ error: e }, 429);
  }
  const who = ['호칭: ' + clean(w.call, 20), w.name ? '이름: ' + clean(w.name, 20) : '', w.born ? '출생: ' + (clean(w.born, 4)) + '년' : '', w.home ? '고향: ' + clean(w.home, 30) : '', w.job ? '하신 일: ' + clean(w.job, 30) : ''].filter(Boolean).join('\n');
  const body = '[주인공]\n' + who + '\n\n[장 이름] ' + clean(ch.name, 40) + '\n\n[인터뷰]\n' + paras.map(p => '## ' + p.h + '\n' + p.qa.map(x => '물음: ' + x.q + '\n답: ' + x.a).join('\n')).join('\n\n');
  const r = await aiFetch(env, 'jaseo', 'https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'authorization': 'Bearer ' + key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.JASEO_MODEL || env.BLOG_MODEL || MODEL_DEFAULT, max_tokens: 6000, system: RULES, messages: [{ role: 'user', content: body }] })
  }, null, 90000).catch(() => null);
  if (!r || !r.ok) { await refund(db, lim); return json({ error: 'ai', status: r ? r.status : 0 }, 502); }
  const out = await r.json();
  const raw = (out.content || []).filter(x => x.type === 'text').map(x => x.text).join('').trim();
  let o; try { o = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch (e) { await refund(db, lim); return json({ error: 'parse' }, 502); }
  const res = (Array.isArray(o.paras) ? o.paras : []).map(p => ({ h: clean(p.h, 40), text: String(p.text == null ? '' : p.text).replace(/\*/g, '').replace(/[<>]/g, '').trim().slice(0, 8000) })).filter(p => p.h && p.text);
  if (!res.length) { await refund(db, lim); return json({ error: 'parse' }, 502); }
  return json({ paras: res });
}
