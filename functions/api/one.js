// 🖼️ E3 사진 한 장 → 홍보물 8가지 (12-18, 실행 설계 E3 = 명세서 W13 넓힘)
// 사장님 사진(작게 줄인 1장) + 한마디 + 가게 정보로 '글 뼈대' JSON 하나를 만듦 → 폰이 기존 만들기 기능 5개에 나눠 그림
//   제목·머리말·세 가지 자랑·숏츠 자막 5줄·채널별 글(인스타·페이스북·틱톡·유튜브·카톡)·해시태그 10·블로그 1편
// AI는 한 번만 부름(블로그까지 한 번에). 받은 정보에 없는 가격·숫자·할인은 지움. 사진·글은 저장하지 않음(원가 숫자만 ai_log).
// 키: BLOG_AI_KEY 또는 ANTHROPIC_API_KEY (없으면 nokey → 폰이 만든 뼈대를 그대로 씀)
// AI는 두 번 동시에(글 뼈대 · 블로그, part=blog). 남용 막기(두 번 합쳐): 기기당 하루 20번, IP당 하루 40번, 전체 하루 ONE_CAP(기본 500)번.
import { aiFetch } from './aicost.js'; // 💸 E2 AI 원가 기록
const MODEL_DEFAULT = 'claude-haiku-5-5';
function json(o, status) { return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }); }
function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u0009\u000b-\u001f<>]/g, ' ').trim().slice(0, n); }
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join(''); }
function kstDay() { return new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
async function overLimit(db, keys) {
  const day = kstDay();
  await db.prepare('CREATE TABLE IF NOT EXISTS blog_use (k TEXT, day TEXT, n INTEGER, PRIMARY KEY (k, day))').run();
  for (const [k, lim] of keys) { const r = await db.prepare('SELECT n FROM blog_use WHERE k = ? AND day = ?').bind(k, day).first(); if (r && r.n >= lim) return k === 'oneall' ? 'busy' : 'limit'; }
  for (const [k] of keys) await db.prepare('INSERT INTO blog_use (k, day, n) VALUES (?, ?, 1) ON CONFLICT(k, day) DO UPDATE SET n = n + 1').bind(k, day).run();
  return '';
}
const IND = { food: '음식점', beauty: '미용·네일', shop: '가게·쇼핑몰', academy: '학원·교습소' };
const RULES = `너는 '싸바' 앱에서 동네 가게·학원의 홍보물 글을 한 번에 쓰는 마케터다. 사장님이 사진 한 장과 한마디를 주면, 그것으로 여러 SNS에 올릴 글 뼈대를 만든다.
지키는 것:
- [사실]과 사진에 보이는 것만 쓴다. 없는 가격·할인·기간·수상·순위·손님 수·역사·숫자는 절대 지어내지 않는다. 가격은 받은 그대로.
- 사진은 '무엇이 보이는지'만 말한다(예: 뚝배기에 담긴 굴국밥). 맛·재료 원산지처럼 사진으로 알 수 없는 것은 단정하지 않는다.
- 손님 후기인 척하지 않는다. 가게가 직접 건네는 다정한 존댓말. '1위·최고·보장·무조건' 금지. 별표(*)·마크다운 금지.
- 사장님을 '사장님'이라 부르지 않는다(가게 목소리로 쓴다).
만들 것:
- title: 표지 제목. 2줄 이하, 줄마다 12자 안팎, 줄바꿈 \\n. 한마디의 핵심(새 메뉴·소식)이 바로 보이게.
- kick: 제목 위 머리말 14자 안팎(예: 겨울 한정 · 새 메뉴).
- item: 한마디에 메뉴·상품 이름이 있으면 {"n":"이름","p":"가격(받은 그대로, 없으면 빈칸)"}, 없으면 null.
- points: 이 소식의 자랑 3가지, 각 16자 안팎.
- scenes: 15초 숏츠 자막 5줄, 줄마다 14자 안팎. 첫 줄은 눈길 잡기, 마지막 줄은 방문·저장 부르기.
- ig: 인스타 게시물 본문 3~6줄(첫 줄 이모티콘 1개까지), 주소·시간·전화가 있으면 📍🕐📞 줄을 붙임.
- fb: 페이스북 글 3~5줄, 조금 더 설명하듯.
- tt: 틱톡 글 1~2줄, 짧고 경쾌하게.
- yt: {"title":"유튜브 쇼츠 제목 40자 이내, 끝에 #Shorts","desc":"설명 2~3줄"}
- kakao: 카톡으로 단골에게 보내는 메시지 3~4줄. 인사로 시작, 마지막에 '아래 카드에서 길찾기·전화가 돼요'처럼 한 줄.
- tags: 해시태그 정확히 10개. 동네·업종·메뉴·상호, 띄어쓰기 없이, 받은 낱말로.
답은 JSON 하나만, 코드블록 없이:
{"title":"","kick":"","item":null,"points":["","",""],"scenes":["","","","",""],"ig":"","fb":"","tt":"","yt":{"title":"","desc":""},"kakao":"","tags":["#"]}`;
// 블로그는 따로 한 번 더 (한 번에 다 쓰면 20초를 넘겨 끊김 → 두 번을 동시에 불러 빨리)
const RULES_BLOG = RULES.split('만들 것:')[0] + `만들 것:
- blog: 네이버 블로그 1편. {"title":"동네+업종+핵심 35자 안팎","blocks":[{"t":"img","n":1,"hint":"찍으면 좋은 장면 12자"},{"t":"p","text":"..."},{"t":"h","text":"소제목"}],"tags":["#..."]}
  · 신메뉴·새 소식형: 첫 문단에 검색어(동네+업종 또는 메뉴)를 넣고 무엇을 알리는지 한 줄 → 소식 소개 → 자랑 3가지(소제목 3개) → 이용 안내(시간·주소·전화는 [사실]에 있을 때만) → 방문 부르기.
  · 본문 문단 7~10개, 한 문단 2~3문장, 사진 자리 3개(첫 자리는 받은 사진), '안녕하세요'로 시작하지 않음. 태그 10개.
답은 JSON 하나만, 코드블록 없이:
{"blog":{"title":"","blocks":[],"tags":[]}}`;

export async function onRequestPost({ request, env }) {
  const key = env.BLOG_AI_KEY || env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: 'nokey' }, 503);
  let b; try { b = await request.json(); } catch (e) { return json({ error: 'bad' }, 400); }
  const say = clean(b.say, 200), name = clean(b.name, 30);
  if (!say && !b.img) return json({ error: 'short' }, 400);
  const isBlog = b.part === 'blog';
  if (env.DB) {
    const ip = request.headers.get('cf-connecting-ip') || '';
    const e = await overLimit(env.DB, [['oneall', +(env.ONE_CAP || 500)], ['oneip:' + await sha(ip), 40], ['onedev:' + clean(b.dev, 40), 20]]);
    if (e) return json({ error: e }, 429);
  }
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 6).map(x => [clean(x && x[0], 24), clean(x && x[1], 20)]).filter(x => x[0]);
  const F = (k, v) => v ? k + ': ' + v : '';
  const facts = [F('한마디', say), F('상호', name), F('업종', IND[clean(b.ind, 10)] || clean(b.ind, 20)), F('동네', clean(b.region, 12)),
    items.length ? '원래 있는 메뉴·가격: ' + items.map(x => x[0] + (x[1] ? ' ' + x[1] : '')).join(' / ') : '',
    F('주소', clean(b.addr, 60)), F('영업시간', clean(b.hours, 50)), F('전화', clean(b.phone, 20)), F('링크', clean(b.link, 40))].filter(Boolean).join('\n');
  const content = [];
  const im = typeof b.img === 'string' ? /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(b.img) : null;
  if (im && im[2].length < 400000) content.push({ type: 'image', source: { type: 'base64', media_type: 'image/' + im[1], data: im[2] } });
  content.push({ type: 'text', text: '[사실]\n' + facts + (im ? '\n\n(위 사진이 사장님이 올린 사진이다)' : '') });
  const r = await aiFetch(env, 'one', 'https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: Object.assign({ 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' }, env.ANTHROPIC_WORKSPACE_ID ? { 'anthropic-workspace-id': env.ANTHROPIC_WORKSPACE_ID } : {}),
    body: JSON.stringify({ model: env.ONE_MODEL || MODEL_DEFAULT, max_tokens: isBlog ? 3000 : 2400, system: isBlog ? RULES_BLOG : RULES, messages: [{ role: 'user', content }] })
  });
  if (!r.ok) { const e = await r.json().catch(() => ({})); return json({ error: r.status === 429 ? 'busy' : 'ai', status: r.status, why: String((e.error && e.error.type) || '').slice(0, 40) }, 502); } // 676: 왜 안 됐는지(overloaded_error 등) 폰이 보고 다시 부름
  const j = await r.json();
  const txt = ((j.content || []).map(c => c.text || '').join('')).trim();
  const raw = txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1);
  let o; try { o = JSON.parse(raw); } catch (e) { try { o = JSON.parse(fixStr(raw)); } catch (e2) { return json({ error: 'parse', why: String(j.stop_reason || '').slice(0, 20) }, 502); } }
  const t = tidy(o, facts);
  return json(isBlog ? { blog: t.blog, ai: 1 } : Object.assign(t, { blog: null }));
}

// AI가 글 안에 줄바꿈을 그대로 넣어 JSON이 깨질 때: 따옴표 안의 줄바꿈·탭만 \\n 으로 바꿈
export function fixStr(t) {
  let out = '', inS = false, esc = false;
  for (const ch of t) {
    if (inS) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inS = false; else if (ch === '\n') { out += '\\n'; continue; } else if (ch === '\r') continue; else if (ch === '\t') { out += ' '; continue; } }
    else if (ch === '"') inS = true;
    out += ch;
  }
  return out;
}
// 지어낸 가격 막기 + 길이·모양 맞추기 (폰은 이 모양만 믿고 그림)
export function tidy(o, facts) {
  o = o && typeof o === 'object' ? o : {};
  const norm = t => t.replace(/[\s,]/g, '');
  const okP = new Set((String(facts).match(/\d[\d,]*\s*원/g) || []).map(norm));
  const fake = l => (String(l).match(/\d[\d,]*\s*원/g) || []).some(p => !okP.has(norm(p)));
  const lines = (s, n, w) => String(s || '').split('\n').map(l => clean(l, w || 120)).filter(l => !fake(l)).join('\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, n);
  const arr = (a, n, w) => (Array.isArray(a) ? a : []).map(x => clean(x, w)).filter(x => x && !fake(x)).slice(0, n);
  const tags = a => (Array.isArray(a) ? a : []).map(t => '#' + String(t).replace(/^#+/, '').replace(/[^0-9A-Za-z가-힣_]/g, '')).filter(t => t.length > 1 && t.length <= 16).filter((t, i, x) => x.indexOf(t) === i).slice(0, 10);
  const it = o.item && typeof o.item === 'object' && clean(o.item.n, 20) ? { n: clean(o.item.n, 20), p: fake(o.item.p) ? '' : clean(o.item.p, 16) } : null;
  const bl = o.blog && typeof o.blog === 'object' ? o.blog : {};
  const blocks = (Array.isArray(bl.blocks) ? bl.blocks : []).slice(0, 30).map(x => {
    if (!x || typeof x !== 'object') return null;
    if (x.t === 'img') return { t: 'img', n: Math.max(1, Math.min(5, x.n | 0 || 1)), hint: clean(x.hint, 20) };
    if (x.t === 'h' || x.t === 'p') { const t = lines(x.text, 600, 600); return t ? { t: x.t, text: t } : null; }
    return null;
  }).filter(Boolean);
  return {
    title: lines(o.title, 40, 20), kick: clean(o.kick, 20), item: it,
    points: arr(o.points, 3, 24), scenes: arr(o.scenes, 6, 22),
    ig: lines(o.ig, 600), fb: lines(o.fb, 700), tt: lines(o.tt, 200), kakao: lines(o.kakao, 400),
    yt: { title: clean(o.yt && o.yt.title, 60), desc: lines(o.yt && o.yt.desc, 300) },
    tags: tags(o.tags),
    blog: blocks.length ? { title: clean(bl.title, 60), blocks, tags: tags(bl.tags) } : null,
    ai: 1
  };
}
