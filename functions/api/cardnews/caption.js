// 12-17 N3: 싸바 인스타 카드뉴스 — 인스타 글(3~6줄) + 해시태그 10개
// 받은 내용(이름·메뉴·가격·주소·시간·소식)만 씀. 없는 가격이 나오면 그 줄은 지움. 내용은 저장하지 않음.
// 키: BLOG_AI_KEY 또는 ANTHROPIC_API_KEY (없으면 nokey → 폰이 만든 글을 그대로 씀)
// 남용 막기: 기기당 하루 20번, IP당 하루 40번, 전체 하루 NEWS_CAP_CAP(기본 800)번.
import { aiFetch } from '../aicost.js'; // 💸 E2 AI 원가 기록
const MODEL_DEFAULT = 'claude-haiku-5-5';
function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); }
function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, n); }
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, keys) {
  const day = kstDay();
  await db.prepare('CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  for (const [k, lim] of keys) { const r = await db.prepare('SELECT n FROM blog_use WHERE k = ? AND day = ?').bind(k, day).first(); if (r && r.n >= lim) return k === 'ncall' ? 'busy' : 'limit'; }
  for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}
const RULES = `너는 '싸바' 앱에서 동네 가게·학원·모임의 인스타그램 게시물 글을 쓰는 작가다. 카드뉴스(사진 여러 장)와 함께 올릴 글을 쓴다.
- 본문 3~6줄. 첫 줄은 눈길을 잡는 한마디(이모티콘 1개까지). 가운데는 받은 메뉴·가격·특징·일정. 끝은 저장·방문·예약을 부르는 한 줄.
- 받은 정보에 없는 가격·메뉴·수상·역사·숫자·할인은 절대 지어내지 않는다. 가격은 받은 그대로 쓴다.
- 손님 후기처럼 쓰지 않는다. 가게(또는 모임 총무)가 직접 건네는 존댓말.
- 주소·영업시간·전화가 있으면 본문 아래에 📍🕐📞 줄로 붙인다.
- 해시태그 정확히 10개: 동네·업종·메뉴·상호 중심, 띄어쓰기 없이, 받은 정보 안의 낱말로. 맨 끝 줄에 한 줄로.
답은 JSON 하나만, 코드블록 없이: {"body":"본문(줄바꿈 \\n)","tags":["#태그",...]}`;
export async function onRequestPost({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: 'nokey' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  const kind = { shop: '가게 소개', menu: '메뉴·할인 알림', meet: '모임 공지', academy: '학원 원생 모집' }[clean(b.tpl, 10)] || '가게 소개';
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 8).map(x => [clean(x && x[0], 24), clean(x && x[1], 20)]).filter(x => x[0]);
  const info = (Array.isArray(b.info) ? b.info : []).slice(0, 4).map(x => (Array.isArray(x) ? x : [x]).map(y => clean(y, 30)).filter(Boolean).join(' ')).filter(Boolean);
  const lines = (Array.isArray(b.lines) ? b.lines : []).slice(0, 4).map(x => clean(x, 40)).filter(Boolean);
  const title = clean(b.title, 30);
  if (!title) return json({ error: 'short' }, 400);
  if (env.DB) {
    const ip = request.headers.get('cf-connecting-ip') || '';
    const e = await overLimit(env.DB, [['ncall', +(env.NEWS_CAP_CAP || 800)], ['ncip:' + await sha(ip), 40], ['ncdev:' + clean(b.dev, 40), 20]]);
    if (e) return json({ error: e }, 429);
  }
  const F = (k, v) => v ? k + ': ' + v : '';
  const msg = [F('종류', kind), F('이름', title), F('표지 글', clean(String(b.hook || '').replace(/\n/g, ' '), 40)), F('동네', clean(b.region, 12)),
    items.length ? '메뉴·가격: ' + items.map(x => x[0] + (x[1] ? ' ' + x[1] : '')).join(' / ') : '', info.length ? '소식·혜택·과정: ' + info.join(' / ') : '', lines.length ? '특징: ' + lines.join(' / ') : '',
    F('일시', clean(b.when, 30)), F('장소', clean(b.place, 30)), F('회비', clean(b.fee, 20)), F('주소', clean(b.addr, 60)), F('영업시간', clean(b.hours, 50)), F('전화', clean(b.phone, 20)), F('링크', clean(b.link, 40))].filter(Boolean).join('\n');
  const r = await aiFetch(env, 'news-cap', 'https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.NEWS_MODEL || env.REEL_MODEL || MODEL_DEFAULT, max_tokens: 800, system: RULES, messages: [{ role: 'user', content: msg }] })
  });
  if (!r.ok) return json({ error: 'ai', status: r.status }, 502);
  const j = await r.json();
  const txt = ((j.content || []).map(c => c.text || '').join('')).trim();
  let o; try { o = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1)); } catch (e) { return json({ error: 'parse' }, 502); }
  // 지어낸 가격 막기: 받은 내용에 없는 'n원'이 들어간 줄은 지움
  const norm = t => t.replace(/[\s,]/g, '');
  const okP = new Set((msg.match(/\d[\d,]*\s*원/g) || []).map(norm));
  let body = String(o.body || '').split('\n').map(l => clean(l, 120)).filter(l => !(l.match(/\d[\d,]*\s*원/g) || []).some(p => !okP.has(norm(p)))).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const tags = (Array.isArray(o.tags) ? o.tags : []).map(t => '#' + String(t).replace(/^#+/, '').replace(/[^0-9A-Za-z가-힣_]/g, '')).filter(t => t.length > 1 && t.length <= 16).filter((t, i, a) => a.indexOf(t) === i).slice(0, 10);
  if (!body) return json({ error: 'empty' }, 502);
  return json({ text: body + (tags.length ? '\n\n' + tags.join(' ') : ''), body, tags });
}
