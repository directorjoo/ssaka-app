// 📅 매주 자동 올리기 — GitHub Actions(.github/workflows/auto-weekly.yml)가 돌림
// 1) GitHub 신분증(OIDC, aud=sava-auto) 받기 → 2) /api/auto/cron/jobs 로 이번 주 올릴 가게 → 3) 가게마다 /auto/render.html 을 크롬으로 열어 그림 3장·글
// 4) /api/auto/cron/up 으로 보내면 서버가 싸바 공식 인스타에 올리고 사장님 카톡으로 보고
// 직접 시험: BASE=http://localhost:8788 CRON_KEY=… node .github/auto-weekly.mjs
import { chromium } from 'playwright';
const BASE = (process.env.BASE || 'https://sava.kr').replace(/\/$/, '');

async function auth() {
  if (process.env.CRON_KEY) return { 'x-cron-key': process.env.CRON_KEY };
  const u = process.env.ACTIONS_ID_TOKEN_REQUEST_URL, t = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  if (!u || !t) throw new Error('GitHub 신분증을 받을 수 없어요 (permissions: id-token: write 확인)');
  const r = await (await fetch(u + '&audience=sava-auto', { headers: { authorization: 'Bearer ' + t } })).json();
  return { authorization: 'Bearer ' + r.value };
}

const h = await auth();
// 📊 E6 매달 1일 성적표 카톡 (서버가 1~7일에만 보내고, 이미 보낸 달은 건너뜀). 여기서 문제가 나도 매주 올리기는 그대로 이어감
try {
  for (let i = 0; i < 8; i++) {
    const r = await fetch(BASE + '/api/score/cron/month', { method: 'POST', headers: { ...h, 'content-type': 'application/json' }, body: '{}' }), j = await r.json();
    console.log('📊 성적표 ' + r.status + ' ' + JSON.stringify(j)); if (!j.more) break;
  }
} catch (e) { console.log('📊 성적표 못 보냄 ' + e.message); }
const jr = await fetch(BASE + '/api/auto/cron/jobs', { headers: h });
if (!jr.ok) { console.log('❌ 일 목록을 못 받음', jr.status, await jr.text()); process.exit(1); }
const { wk, jobs } = await jr.json();
console.log('이번 주 ' + wk + ' · 올릴 가게 ' + jobs.length + '곳');
if (!jobs.length) process.exit(0);

const b = await chromium.launch();
let ok = 0, bad = 0;
for (const j of jobs) {
  const pg = await b.newPage({ viewport: { width: 400, height: 400 } });
  try {
    await pg.goto(BASE + '/auto/render.html?slug=' + encodeURIComponent(j.slug) + '&n=' + j.n, { waitUntil: 'load', timeout: 30000 });
    await pg.waitForFunction(() => window.__AUTO, null, { timeout: 40000 });
    const a = await pg.evaluate(() => window.__AUTO);
    if (a.err) throw new Error(a.err);
    const r = await (await fetch(BASE + '/api/auto/cron/up', { method: 'POST', headers: { ...h, 'content-type': 'application/json' }, body: JSON.stringify({ uid: j.uid, wk, ...a }) })).json();
    console.log((r.ok ? '✅ ' : '❌ ') + j.slug + ' ' + JSON.stringify({ skip: r.skip, ig: r.ig && r.ig.feed && (r.ig.feed.ok ? 'ok' : r.ig.feed.err), kakao: r.kakao && (r.kakao.ok ? 'ok' : r.kakao.err), err: r.error }));
    r.ok ? ok++ : bad++;
  } catch (e) { console.log('❌ ' + j.slug + ' ' + e.message); bad++; }
  await pg.close();
}
await b.close();
console.log('끝: 올림 ' + ok + ' · 못 함 ' + bad);
