// 싸바 숏츠 — 15초 나레이션 대본 (2026-12-05 대표님 ㅇㅋ)
// 상호·한 줄 소개·사진마다 나올 글·주소를 받아 15초 안팎으로 읽을 나레이션 대본(4~5줄)을 써 줍니다.
// 비밀키는 Cloudflare 환경변수(BLOG_AI_KEY 또는 ANTHROPIC_API_KEY)에만. 내용은 저장하지 않습니다.
// 남용 막기: 기기당 하루 30번, IP당 하루 60번, 전체 하루 REEL_SCRIPT_CAP(기본 1000)번.
import { aiFetch } from '../aicost.js'; // 💸 E2 AI 원가 기록
const MODEL_DEFAULT = 'claude-haiku-5-5';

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
    if (r && r.n >= lim) return k === 'rsall' ? 'busy' : 'limit';
  }
  for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}

// 12-16: 길이 15·30·60초에 맞춰 줄 수·글자 수를 바꿈
const LEN = { 15: '4~5줄. 한 줄은 한 호흡(12~22자). 전체 합쳐 70~90자.', 30: '7~9줄. 한 줄은 한 호흡(12~22자). 전체 합쳐 140~170자.', 60: '13~16줄. 한 줄은 한 호흡(12~22자). 전체 합쳐 270~320자. 메뉴·특징을 하나씩 차례로 소개한다.' };
const RULES = (sec) => `너는 '싸바' 앱의 숏츠(세로 짧은 영상) 나레이션 작가다. 받은 정보로 ${sec}초 안팎에 읽을 나레이션 대본을 쓴다.
- ${LEN[sec]}
- 첫 줄은 귀를 잡는 한마디, 가운데는 받은 정보(대표 메뉴·특징), 마지막 줄은 오라는 말이나 상호로 맺는다.
- 받은 정보에 없는 가격·메뉴·수상·역사·숫자는 지어내지 않는다.
- 손님 후기처럼 쓰지 않는다("먹어 보니 맛있어요" 같은 가짜 손님 말 금지). 영업장이 직접 건네는 말투(존댓말, 따뜻하고 또렷하게).
- 별표·따옴표·이모티콘·해시태그 금지. 소리 내어 읽기 좋게 숫자는 읽기 쉬운 꼴로.
- 따로 "hook": 영상 첫 1초 화면에 크게 띄울 한 줄(8~16자). 손님 눈길을 잡는 질문이나 짧은 말. 받은 정보 안에서만.
답은 JSON 하나만, 코드블록 없이: {"hook":"첫 화면 한 줄","lines":["첫 줄","둘째 줄","..."]}`;

export async function onRequestPost({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: 'nokey' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  const title = clean(b.title, 30), sub = clean(b.subtitle, 60), addr = clean(b.addr, 60);
  const sec = [15, 30, 60].includes(+b.sec) ? +b.sec : 15;
  const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 24).map(x => clean(x, 40)).filter(Boolean);
  const tone = clean(b.tone, 10);
  if (!title && !sub && !lines.length) return json({ error: 'short' }, 400);
  if (env.DB) {
    const ip = request.headers.get('cf-connecting-ip') || '';
    const e = await overLimit(env.DB, [['rsall', +(env.REEL_SCRIPT_CAP || 1000)], ['rsip:' + await sha(ip), 60], ['rsdev:' + clean(b.dev, 40), 30]]);
    if (e) return json({ error: e }, 429);
  }
  const info = ['상호·제목: ' + (title || '(없음)'), '한 줄 소개: ' + (sub || '(없음)'), '사진마다 나올 글(메뉴·특징): ' + (lines.join(' / ') || '(없음)'), '주소: ' + (addr || '(없음)'),
    '영상 종류: ' + ({ shop: '가게 소개', menu: '메뉴·상품·할인 알림', meet: '모임 공지(참석을 부르는 말)', academy: '학원 원생 모집' }[clean(b.kind, 10)] || '가게 소개'),
    '분위기: ' + ({ calm: '차분하고 따뜻하게', bright: '밝고 경쾌하게' }[tone] || '밝고 따뜻하게')].join('\n');
  const r = await aiFetch(env, 'reel-script', 'https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'authorization': 'Bearer ' + key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.REEL_MODEL || env.VOICE_MODEL || MODEL_DEFAULT, max_tokens: sec === 60 ? 1200 : 700, system: RULES(sec), messages: [{ role: 'user', content: info }] })
  });
  if (!r.ok) return json({ error: 'ai', status: r.status }, 502);
  const j = await r.json();
  const txt = ((j.content || []).map(c => c.text || '').join('')).trim();
  let o; try { o = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { return json({ error: 'parse' }, 502); }
  const out = (Array.isArray(o.lines) ? o.lines : []).map(x => clean(String(x).replace(/[*"“”#]/g, ''), 40)).filter(Boolean).slice(0, sec === 60 ? 18 : sec === 30 ? 10 : 6);
  if (!out.length) return json({ error: 'empty' }, 502);
  const hook = clean(String(o.hook || '').replace(/[*"“”#]/g, ''), 24); // 640: 첫 1초 한 줄
  return json({ lines: out, hook });
}
