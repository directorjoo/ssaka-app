// 싸바 숏츠 — 성우 목소리 (네이버 클로바 보이스, 2026-12-05 대표님 ㅇㅋ)
// 나레이션 대본을 성우 목소리(mp3)로 바꿔 돌려줍니다. 화면에서 음악과 섞어 영상 파일에 넣습니다.
// 키: Cloudflare 환경변수 CLOVA_ID · CLOVA_SECRET (네이버 클라우드 → CLOVA Voice 이용 신청 → Application 인증 정보)
//   키가 없으면 GET /api/reel/tts?check=1 이 { key:false } — 화면은 '준비 중'으로 보여 줌.
// 돈이 드는 기능이라 남용 막기: 기기당 하루 20번, IP당 하루 40번, 전체 하루 CLOVA_DAILY_CAP(기본 300)번. 글은 700자까지(60초 숏츠).
const VOICES = { nara: 1, nminsang: 1, nyejin: 1, njinho: 1 }; // 여 차분 · 남 차분 · 여 밝게 · 남 밝게

function json(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
}
function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n); }
async function sha(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}
function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, keys) {
  const day = kstDay();
  await db.prepare('CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  for (const [k, lim] of keys) {
    const r = await db.prepare('SELECT n FROM blog_use WHERE k = ? AND day = ?').bind(k, day).first();
    if (r && r.n >= lim) return k === 'ttsall' ? 'busy' : 'limit';
  }
  for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}

export async function onRequestGet({ env }) {
  return json({ key: !!(env.CLOVA_ID && env.CLOVA_SECRET) });
}

export async function onRequestPost({ request, env }) {
  if (!(env.CLOVA_ID && env.CLOVA_SECRET)) return json({ error: 'nokey' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  const text = clean(b.text, 700), speaker = VOICES[b.voice] ? b.voice : 'nara';
  if (text.length < 2) return json({ error: 'short' }, 400);
  if (env.DB) {
    const ip = request.headers.get('cf-connecting-ip') || '';
    const e = await overLimit(env.DB, [['ttsall', +(env.CLOVA_DAILY_CAP || 300)], ['ttsip:' + await sha(ip), 40], ['ttsdev:' + clean(b.dev, 40), 20]]);
    if (e) return json({ error: e }, 429);
  }
  const form = new URLSearchParams({ speaker, text, format: 'mp3', speed: '0', volume: '0', pitch: '0' });
  const r = await fetch(env.CLOVA_URL || 'https://naveropenapi.apigw.ntruss.com/tts-premium/v1/tts', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', 'X-NCP-APIGW-API-KEY-ID': env.CLOVA_ID, 'X-NCP-APIGW-API-KEY': env.CLOVA_SECRET },
    body: form.toString()
  });
  if (!r.ok) { let d = ''; try { d = (await r.text()).slice(0, 200); } catch (e) {} return json({ error: 'tts', status: r.status, detail: d }, 502); }
  return new Response(r.body, { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' } });
}
