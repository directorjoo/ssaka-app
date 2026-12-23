// 💸 E2 작업 표 + AI 원가 표 (12-18, 명세서 W6 넓힘 · 실행 설계 E2)
//   모든 AI(Claude) 호출이 ai_log에 한 줄씩: 어디서·모델·토큰·원가(달러→원)·성공/실패·걸린 시간
//   서버 만들기 작업(플레이스 자동 읽기·매주 자동 올리기)은 jobs에 한 줄씩: 종류·성공/실패·이유
//   관리인 탭(admin/) 💸 칸에서 오늘 원가·14일 추이·실패 목록·[다시 하기]
// 지키는 것: 사장님·손님이 쓴 글은 성공한 호출엔 남기지 않음(숫자만). 실패한 호출만 '다시 하기'용으로 요청을 7일 보관(사진 든 큰 요청은 안 남김)
// 하루 원가 상한: 대표님이 관리인 탭에서 정하기 전까지는 0 = 제한 없음(기록만). 정하면 넘는 순간부터 그날은 AI가 쉬고 429 {error:{type:'daily_cap'}}
// 이 파일은 내보내기만 함 (주소 /api/aicost 는 비어 있음)

// 1백만 토큰당 달러 (Anthropic 공식 표 2026-11 기준). 캐시 읽기 = 입력의 0.1배, 캐시 쓰기 = 1.25배
const PRICE = {
  'claude-haiku-5-5': [0.10, 0.50], 'claude-sonnet-5-5': [2, 10], 'claude-sonnet-5': [2, 10], 'claude-sonnet-4-6': [3, 15],
  'claude-opus-5-5': [4, 20], 'claude-opus-5': [5, 25], 'claude-opus-4-8': [5, 25], 'claude-haiku-4-5': [1, 5],
  'claude-fable-5-2': [8, 40], 'claude-fable-5-1': [10, 50], 'claude-fable-5': [10, 50]
};
const FAMILY = [[/haiku/, [1, 5]], [/sonnet/, [3, 15]], [/opus/, [5, 25]], [/fable|mythos/, [10, 50]]]; // 표에 없는 모델은 비싼 쪽으로 어림
export function priceOf(model) {
  const m = String(model || '').toLowerCase().replace(/-\d{8}$/, '');
  if (PRICE[m]) return PRICE[m];
  for (const [re, p] of FAMILY) if (re.test(m)) return p;
  return [5, 25];
}
export function usdOf(model, u) {
  if (!u) return 0;
  const [pi, po] = priceOf(model);
  const tin = +u.input_tokens || 0, tout = +u.output_tokens || 0, tcr = +u.cache_read_input_tokens || 0, tcw = +u.cache_creation_input_tokens || 0;
  return (tin * pi + tcr * pi * 0.1 + tcw * pi * 1.25 + tout * po) / 1e6;
}

// 어디서 부른 AI인지 (관리인 탭에 보이는 이름)
export const PLACES = {
  blog: '📝 블로그 글', 'blog-rewrite': '📝 블로그 다시 쓰기', 'blog-tidy': '📝 블로그 다듬기', 'blog-spell': '📝 맞춤법',
  today: '📰 브리핑 요약', 'today-tr': '📰 외국 뉴스 번역', letter: '📰 뉴스 요약', menuread: '📖 메뉴판 읽기', voice: '🎙️ 말로 만들기',
  'blog-check': '📝 AI 키 점검', 'ai-studio': '🤖 AI 스튜디오', insure: '🛡️ 보험 정리', 'news-cap': '📸 카드뉴스 글', 'reel-script': '🎬 숏츠 대본', one: '🖼️ 사진 한 장 8가지', jaseo: '📖 자서전 원고', 'jaseo-rec': '📞 자서전 통화 정리'
};
export const KINDS = { place: '⚡ 플레이스 주소 읽기', auto: '📅 매주 자동 올리기', 'auto-kakao': '💬 카톡 보고', 'auto-ig': '📸 싸바 인스타', 'auto-fb': '📘 싸바 페이스북', 'sns-ig': '📣 인스타 올리기', 'sns-fb': '📣 페이스북 올리기', 'sns-th': '📣 스레드 올리기', 'sns-yt': '📣 유튜브 쇼츠 올리기', 'jaseo-stt': '📞 자서전 통화 받아쓰기' };

export function kday(t) { return new Date((t || Date.now()) + 9 * 3600e3).toISOString().slice(0, 10); }
const cut = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ').slice(0, n);

let READY = false;
export async function costTables(db) {
  if (READY || !db) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS ai_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, day TEXT NOT NULL, place TEXT NOT NULL, model TEXT, tin INTEGER, tout INTEGER, tcr INTEGER, tcw INTEGER, usd REAL NOT NULL DEFAULT 0, ok INTEGER NOT NULL, status INTEGER, err TEXT, ms INTEGER, req TEXT, retry_of INTEGER, fixed INTEGER)'),
    db.prepare('CREATE INDEX IF NOT EXISTS ai_log_day ON ai_log (day)'),
    db.prepare('CREATE TABLE IF NOT EXISTS jobs (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, day TEXT NOT NULL, kind TEXT NOT NULL, ok INTEGER NOT NULL, err TEXT, ms INTEGER, ref TEXT, note TEXT, retry_of INTEGER, fixed INTEGER)'),
    db.prepare('CREATE INDEX IF NOT EXISTS jobs_day ON jobs (day)'),
    db.prepare('CREATE TABLE IF NOT EXISTS site_kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, at INTEGER NOT NULL)')
  ]);
  READY = true;
}

// 설정: site_kv k='aicost' {cap: 하루 상한 원(0=없음), rate: 1달러 환율}
let CFG = null, CFGT = 0;
export async function costCfg(db, fresh) {
  if (!fresh && CFG && Date.now() - CFGT < 60e3) return CFG;
  let v = {};
  try { await costTables(db); const r = await db.prepare('SELECT v FROM site_kv WHERE k = ?').bind('aicost').first(); if (r) v = JSON.parse(r.v) || {}; } catch (e) { v = {}; }
  CFG = { cap: Math.max(0, +v.cap || 0), rate: +v.rate > 0 ? +v.rate : 1450 }; CFGT = Date.now();
  return CFG;
}
export async function setCostCfg(db, o) {
  const cur = await costCfg(db, true);
  const v = { cap: o.cap != null ? Math.max(0, Math.min(10000000, Math.round(+o.cap || 0))) : cur.cap, rate: o.rate != null && +o.rate >= 500 && +o.rate <= 5000 ? Math.round(+o.rate) : cur.rate };
  await db.prepare('INSERT INTO site_kv (k, v, at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, at = excluded.at').bind('aicost', JSON.stringify(v), Date.now()).run();
  CFG = null; return v;
}
let USED = { day: '', usd: 0, t: 0 };
async function todayUsd(db) {
  const d = kday();
  if (USED.day === d && Date.now() - USED.t < 20e3) return USED.usd;
  const r = await db.prepare('SELECT COALESCE(SUM(usd),0) AS u FROM ai_log WHERE day = ?').bind(d).first();
  USED = { day: d, usd: r ? +r.u || 0 : 0, t: Date.now() };
  return USED.usd;
}

async function logAi(db, o) {
  try {
    await costTables(db);
    const r = await db.prepare('INSERT INTO ai_log (at, day, place, model, tin, tout, tcr, tcw, usd, ok, status, err, ms, req, retry_of) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(o.at, kday(o.at), cut(o.place, 30), cut(o.model, 60), o.tin || 0, o.tout || 0, o.tcr || 0, o.tcw || 0, o.usd || 0, o.ok ? 1 : 0, o.status || 0, o.err ? cut(o.err, 120) : null, o.ms || 0, o.req || null, o.retry_of || null).run();
    if (USED.day === kday(o.at)) USED.usd += o.usd || 0;
    return r && r.meta ? r.meta.last_row_id : 0;
  } catch (e) { return 0; }
}

// fetch('https://api.anthropic.com/v1/messages', init) 대신 씀 — 같은 Response를 그대로 돌려주므로 부르는 쪽 코드는 그대로
export async function aiFetch(env, place, url, init, retryOf, ms) {
  const db = env && env.DB, t0 = Date.now();
  let body = null; try { body = JSON.parse(init && init.body || 'null'); } catch (e) {}
  const model = body && body.model || '';
  const keep = () => { const s = String(init && init.body || ''); return s.length <= 60000 ? s : null; }; // 실패했을 때만 다시 하기용
  if (db) {
    try {
      const c = await costCfg(db);
      if (c.cap > 0 && (await todayUsd(db)) * c.rate >= c.cap) {
        await logAi(db, { at: t0, place, model, ok: 0, status: 429, err: 'daily_cap', ms: 0, req: keep(), retry_of: retryOf });
        return new Response(JSON.stringify({ type: 'error', error: { type: 'daily_cap', message: '오늘 AI 원가 상한에 닿았어요' } }), { status: 429, headers: { 'content-type': 'application/json' } });
      }
    } catch (e) {}
  }
  let r;
  try {
    if (ms) { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms); try { r = await fetch(url, Object.assign({}, init, { signal: ac.signal })); } finally { clearTimeout(tm); } }
    else r = await fetch(url, init);
  }
  catch (e) { if (db) await logAi(db, { at: t0, place, model, ok: 0, status: 0, err: 'net:' + (e && e.message || ''), ms: Date.now() - t0, req: keep(), retry_of: retryOf }); throw e; }
  if (!db) return r;
  let j = null; try { j = await r.clone().json(); } catch (e) {}
  const u = j && j.usage, ok = r.ok && j && j.type !== 'error';
  const stop = j && j.stop_reason;
  const err = ok ? (stop === 'refusal' ? 'refusal' : stop === 'max_tokens' ? 'max_tokens' : null) : ((j && j.error && j.error.type) || ('http ' + r.status));
  await logAi(db, { at: t0, place, model: (j && j.model) || model, tin: u && u.input_tokens, tout: u && u.output_tokens, tcr: u && u.cache_read_input_tokens, tcw: u && u.cache_creation_input_tokens,
    usd: usdOf((j && j.model) || model, u), ok: ok && stop !== 'refusal', status: r.status, err, ms: Date.now() - t0, req: ok && stop !== 'refusal' ? null : keep(), retry_of: retryOf });
  return r;
}

// 만들기 작업 한 줄 (AI가 아닌 서버 작업)
export async function jobLog(env, kind, o) {
  const db = env && env.DB; if (!db) return 0;
  o = o || {};
  try {
    await costTables(db);
    const at = Date.now();
    const r = await db.prepare('INSERT INTO jobs (at, day, kind, ok, err, ms, ref, note, retry_of) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(at, kday(at), cut(kind, 20), o.ok ? 1 : 0, o.err ? cut(o.err, 120) : null, o.ms || 0, o.ref ? cut(o.ref, 80) : null, o.note ? cut(o.note, 200) : null, o.retry_of || null).run();
    return r && r.meta ? r.meta.last_row_id : 0;
  } catch (e) { return 0; }
}

// 관리인 탭 한눈에
export async function costSummary(db) {
  await costTables(db);
  const cfg = await costCfg(db, true), now = Date.now(), td = kday(now), d14 = kday(now - 13 * 864e5), d30 = kday(now - 29 * 864e5);
  // 오래된 것 정리: 기록 180일, 실패 요청 본문 7일
  try { await db.batch([db.prepare('DELETE FROM ai_log WHERE at < ?').bind(now - 180 * 864e5), db.prepare('UPDATE ai_log SET req = NULL WHERE req IS NOT NULL AND at < ?').bind(now - 7 * 864e5), db.prepare('DELETE FROM jobs WHERE at < ?').bind(now - 180 * 864e5)]); } catch (e) {}
  const all = async (sql, ...a) => { try { return (await db.prepare(sql).bind(...a).all()).results || []; } catch (e) { return []; } };
  const won = usd => Math.round((+usd || 0) * cfg.rate);
  const today = (await all('SELECT COUNT(*) AS n, SUM(ok) AS okn, COALESCE(SUM(usd),0) AS usd, COALESCE(SUM(tin+tcr+tcw),0) AS tin, COALESCE(SUM(tout),0) AS tout FROM ai_log WHERE day = ?', td))[0] || {};
  const month = (await all('SELECT COALESCE(SUM(usd),0) AS usd, COUNT(*) AS n FROM ai_log WHERE day >= ?', td.slice(0, 8) + '01'))[0] || {};
  const days = await all('SELECT day, COUNT(*) AS n, SUM(ok) AS okn, COALESCE(SUM(usd),0) AS usd FROM ai_log WHERE day >= ? GROUP BY day', d14);
  const dm = {}; days.forEach(r => { dm[r.day] = r; });
  const trend = []; for (let i = 13; i >= 0; i--) { const d = kday(now - i * 864e5), r = dm[d] || {}; trend.push({ day: d, n: r.n || 0, fail: (r.n || 0) - (r.okn || 0), won: won(r.usd) }); }
  const byPlace = (await all('SELECT place, COUNT(*) AS n, SUM(ok) AS okn, COALESCE(SUM(usd),0) AS usd, COALESCE(AVG(ms),0) AS ms FROM ai_log WHERE day >= ? GROUP BY place ORDER BY usd DESC', d30))
    .map(r => ({ place: r.place, name: PLACES[r.place] || r.place, n: r.n, fail: r.n - (r.okn || 0), won: won(r.usd), each: r.n ? Math.round(won(r.usd) / r.n * 10) / 10 : 0, ms: Math.round(r.ms) }));
  const byModel = (await all('SELECT model, COUNT(*) AS n, COALESCE(SUM(usd),0) AS usd FROM ai_log WHERE day >= ? GROUP BY model ORDER BY usd DESC', d30)).map(r => ({ model: r.model || '?', n: r.n, won: won(r.usd) }));
  const jobsToday = (await all('SELECT kind, COUNT(*) AS n, SUM(ok) AS okn FROM jobs WHERE day >= ? GROUP BY kind', d30)).map(r => ({ kind: r.kind, name: KINDS[r.kind] || r.kind, n: r.n, fail: r.n - (r.okn || 0) }));
  const aiFail = (await all('SELECT id, at, place, model, status, err, ms, req IS NOT NULL AS can, retry_of FROM ai_log WHERE ok = 0 AND fixed IS NULL AND at >= ? ORDER BY at DESC LIMIT 40', now - 14 * 864e5))
    .map(r => ({ src: 'ai', id: r.id, at: r.at, name: PLACES[r.place] || r.place, model: r.model, err: r.err || ('http ' + r.status), can: !!r.can, again: !!r.retry_of }));
  const jobFail = (await all('SELECT id, at, kind, err, ref, retry_of FROM jobs WHERE ok = 0 AND fixed IS NULL AND at >= ? ORDER BY at DESC LIMIT 40', now - 14 * 864e5))
    .map(r => ({ src: 'job', id: r.id, at: r.at, name: KINDS[r.kind] || r.kind, err: r.err || '', can: !!r.ref && (r.kind === 'place' || /^(auto-kakao|auto-ig|auto-fb|sns-ig|sns-fb|sns-th|sns-yt)$/.test(r.kind)), again: !!r.retry_of }));
  const fails = aiFail.concat(jobFail).sort((a, b) => b.at - a.at).slice(0, 50);
  return { cfg, rate: cfg.rate, cap: cfg.cap, today: { n: today.n || 0, fail: (today.n || 0) - (today.okn || 0), won: won(today.usd), usd: Math.round((today.usd || 0) * 1e4) / 1e4, tin: today.tin || 0, tout: today.tout || 0 },
    month: { n: month.n || 0, won: won(month.usd) }, trend, byPlace, byModel, jobs: jobsToday, fails };
}

// 실패한 AI 호출 다시 보내기 (관리인 탭 [다시 하기]) — 결과 글 앞부분만 돌려줌
export async function aiRetry(env, id) {
  const db = env.DB; await costTables(db);
  const row = await db.prepare('SELECT id, place, req FROM ai_log WHERE id = ?').bind(id).first();
  if (!row) return { error: 'none' };
  if (!row.req) return { error: 'no-req' };
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY; if (!key) return { error: 'no-key' };
  const r = await aiFetch(env, row.place, 'https://api.anthropic.com/v1/messages', { method: 'POST',
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: row.req }, row.id).catch(() => null);
  if (!r) return { ok: 0, err: 'net' };
  let j = null; try { j = await r.json(); } catch (e) {}
  const ok = r.ok && j && j.type !== 'error' && j.stop_reason !== 'refusal';
  if (ok) await db.prepare('UPDATE ai_log SET fixed = ? WHERE id = ?').bind(Date.now(), row.id).run();
  const text = j && Array.isArray(j.content) ? j.content.filter(c => c.type === 'text').map(c => c.text).join('') : '';
  return { ok: ok ? 1 : 0, err: ok ? '' : ((j && j.error && j.error.type) || (j && j.stop_reason) || ('http ' + r.status)), text: cut(text, 300) };
}
export async function markFixed(db, src, id) {
  await costTables(db);
  await db.prepare('UPDATE ' + (src === 'job' ? 'jobs' : 'ai_log') + ' SET fixed = ? WHERE id = ?').bind(Date.now(), id).run();
}
