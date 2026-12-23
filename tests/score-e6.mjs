// 📊 E6 서버 점검 — 우리 가게 성적표 (가짜 카카오 서버 + node:sqlite): node --no-warnings tests/score-e6.mjs
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
const R = new URL('../functions/api/', import.meta.url).pathname;
const sq = new DatabaseSync(':memory:');
const DB = { async batch(L) { for (const x of L) await x.run(); }, prepare(sql) { const st = { args: [], bind(...a) { st.args = a.map(x => x === undefined ? null : typeof x === 'boolean' ? +x : x); return st; },
  async first() { return sq.prepare(sql).get(...st.args) || null; }, async all() { return { results: sq.prepare(sql).all(...st.args) }; }, async run() { const r = sq.prepare(sql).run(...st.args); return { meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } }; } }; return st; } };
let NOW = Date.parse('2026-12-23T12:00:00+09:00'); Date.now = () => NOW;
const at = s => { NOW = Date.parse(s + '+09:00'); };
const sent = []; let kakaoBad = false;
globalThis.fetch = async (url, init = {}) => {
  url = String(url); const J = (o, s) => new Response(JSON.stringify(o), { status: s || 200 });
  if (url.includes('kauth.kakao.com/oauth/token')) return J({ access_token: 'AT2', expires_in: 21599, refresh_token: 'RT2', refresh_token_expires_in: 5184000 });
  if (url.includes('kapi.kakao.com/v2/api/talk/memo')) { if (kakaoBad) return J({ code: -1 }, 500); sent.push(JSON.parse(new URLSearchParams(String(init.body)).get('template_object'))); return J({ result_code: 0 }); }
  return J({ error: 'unmocked ' + url }, 500);
};
const env = { DB, ADMIN_KEY: 'k'.repeat(20), AUTO_CRON_KEY: 'cronkey' };
const score = await import(R + 'score/[[path]].js'), auto = await import(R + 'auto/[[path]].js');
const sha = s => createHash('sha256').update(s).digest('hex'), KEY = 'A'.repeat(24), UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari/604.1';
sq.exec('CREATE TABLE hp (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, made INTEGER, at INTEGER)');
sq.prepare('INSERT INTO hp VALUES (?, ?, ?, 1, 1)').run('gage', sha(KEY), JSON.stringify({ name: '싸바식당', ind: 'food' }));
sq.exec('CREATE TABLE users (id INTEGER PRIMARY KEY, nick TEXT, alias TEXT, phone TEXT, marketing INTEGER, agreed_at INTEGER); CREATE TABLE sessions (th TEXT PRIMARY KEY, uid INTEGER, expires INTEGER)');
sq.prepare('INSERT INTO users (id, nick) VALUES (7, ?)').run('사장'); sq.prepare('INSERT INTO sessions VALUES (?, 7, ?)').run(sha('S'.repeat(40)), NOW * 2);
async function call(m, path, body, h) {
  const req = new Request('https://sava.kr/api/score/' + path, { method: m, headers: Object.assign({ 'user-agent': UA, 'cf-connecting-ip': '1.1.1.1' }, h || {}), body: body ? JSON.stringify(body) : undefined });
  const r = await score.onRequest({ request: req, env, params: { path: path.split('?')[0].split('/') } }); return [r.status, await r.json()];
}
const ok = (c, m) => { console.log((c ? '✅ ' : '❌ ') + m); if (!c) process.exitCode = 1; };
const ME = { cookie: 'sava_sid=' + 'S'.repeat(40) }, X = { 'x-key': KEY }, CR = { 'x-cron-key': 'cronkey' };
const hit = (ev, ip, f, h, id) => call('POST', 'hit', { id: id || 'gage', ev, f }, Object.assign({ 'cf-connecting-ip': ip }, h || {}));

// 세기
let s, j;
at('2026-11-05T10:00:00'); await hit('view', '1', 'naver'); at('2026-11-28T10:00:00'); await hit('view', '1', 'naver'); await hit('view', '2', 'kakao');
at('2026-12-02T10:00:00'); [s, j] = await hit('view', '1', 'naver'); ok(j.ok && !j.dup, '방문 셈');
[s, j] = await hit('view', '1', 'naver'); ok(j.dup === 1, '같은 손님 같은 날은 한 번만');
[s, j] = await hit('view', '3', 'kakao', { 'user-agent': 'Yeti/1.1 (Naver Corp.)' }); ok(j.bot === 1, '검색 로봇은 안 셈');
[s] = await hit('view', '3', 'x', null, 'nope'); ok(s === 404, '없는 가게는 안 셈');
[s] = await hit('hack', '3'); ok(s === 400, '모르는 단추 이름은 거절');
[s] = await hit('view', '9', 'x', { origin: 'https://evil.example' }); ok(s === 403, '다른 사이트에서 보낸 것은 거절');
await hit('view', '4', '<script>'); await hit('call', '1'); await hit('map', '1'); await hit('place', '4');
at('2026-12-23T00:30:00'); await hit('view', '1', 'insta'); // 한국 시간 새벽 = 23일
ok(sq.prepare("SELECT n FROM hpstat WHERE day = '2026-12-23' AND ev = 'view'").get().n === 1, '날짜는 한국 시간으로');
at('2026-12-23T12:00:00');
sq.exec('CREATE TABLE IF NOT EXISTS hpask (id TEXT, at INTEGER, done INTEGER)'); sq.prepare('INSERT INTO hpask VALUES (?, ?, 0)').run('gage', NOW - 1000); sq.prepare('INSERT INTO hpask VALUES (?, ?, 1)').run('gage', Date.parse('2026-11-30T23:59:00+09:00'));

// 성적
[s] = await call('GET', 'site/gage'); ok(s === 403, '열쇠 없으면 못 봄');
[s] = await call('GET', 'site/gage', null, { 'x-key': 'B'.repeat(24) }); ok(s === 403, '틀린 열쇠도 못 봄');
[s, j] = await call('GET', 'site/gage?m=2026-12', null, X); const o = j.s;
ok(o.t.view === 3 && o.t.call === 1 && o.t.map === 1 && o.t.place === 1, '12월 방문 3·전화 1·길찾기 1·플레이스 1');
ok(o.from.naver === 1 && o.from.etc === 1 && o.from.insta === 1, '온 곳: 네이버·인스타·모르는 곳은 기타');
ok(o.days.length === 31 && o.days[1] === 2 && o.days[22] === 1, '날마다 칸'); ok(o.ask === 1 && o.wait === 1 && o.askW === '문의·예약', '문의는 그달 것만');
ok(o.prev === null, '지난달 1일부터 센 게 아니면 견주지 않음');
sq.prepare("INSERT INTO hpstat VALUES ('gage', '2026-11-01', 'view', 5)").run();
[s, j] = await call('GET', 'site/gage?m=2026-12', null, X); ok(j.s.prev && j.s.prev.view === 6, '지난달은 같은 날(23일)까지만 견줌');
[s, j] = await call('GET', 'site/gage?m=2026-11', null, X); ok(j.s.t.view === 8 && !j.s.cur && j.s.days.length === 30 && j.s.ask === 1, '지난달 성적');
[s, j] = await call('GET', 'site/gage?m=2030-01', null, X); ok(j.s.m === '2026-12', '앞날은 이번 달로');
[s, j] = await call('GET', 'site/gage', null, { 'x-admin-key': env.ADMIN_KEY }); ok(s === 200, '관리인은 봄');
[s] = await call('GET', 'all'); ok(s === 403, '전체 목록은 관리인만');
[s, j] = await call('GET', 'all', null, { 'x-admin-key': env.ADMIN_KEY }); ok(s === 200 && Array.isArray(j.list), '관리인 전체 목록');

// 카드
for (const r of [['card01', '2026-12-03', 'view', 10], ['card01', '2026-12-03', 'navermap', 2], ['card01', '2026-12-04', 'call', 3], ['card01', '2026-11-04', 'view', 4], ['card02', '2026-12-04', 'view', 20]]) sq.prepare('INSERT INTO card_stats VALUES (?, ?, ?, ?)').run(...r);
[s, j] = await call('POST', 'cards', { ids: ['card01', 'card02', "x' OR 1"], m: '2026-12' }); ok(j.cards.view === 30 && j.cards.map === 2 && j.cards.call === 3 && j.cards.n === 2 && j.cards.list[0].id === 'card02', '카드 합계');

// 카톡 보고 켜기
[s, j] = await call('GET', 'me'); ok(j.login === 0, '로그인 전');
[s] = await call('POST', 'on', { slug: 'gage', key: KEY }); ok(s === 401, '로그인해야 켜짐');
[s, j] = await call('POST', 'on', { slug: 'gage', key: KEY }, ME); ok(s === 409 && j.error === 'consent', '카톡 동의 전에는 안 켜짐');
await auto.keepKakao(DB, env, 7, { refresh_token: 'RT', refresh_token_expires_in: 5184000, access_token: 'AT', expires_in: 21599, scope: 'talk_message' });
[s] = await call('POST', 'on', { slug: 'gage', key: 'B'.repeat(24) }, ME); ok(s === 403, '남의 가게는 못 켬');
[s, j] = await call('POST', 'on', { slug: 'gage', key: KEY, cards: ['card01'] }, ME); ok(j.ok === 1, '켜짐');
[s, j] = await call('GET', 'me', null, ME); ok(j.on === 1 && j.kakao === 1 && j.slug === 'gage', '상태');
[s, j] = await call('POST', 'test', {}, ME); ok(j.ok && sent.length === 1 && /12월 싸바식당 성적표/.test(JSON.stringify(sent[0])) && !sq.prepare('SELECT 1 FROM scorerep').get(), '한 번 받아 보기 (보고 기록엔 안 남음)');

// 매달
[s] = await call('POST', 'cron/month', {}); ok(s === 401, '열쇠 없이 부르면 거절');
[s, j] = await call('POST', 'cron/month', {}, CR); ok(j.skip === 'day' && sent.length === 1, '23일에는 안 보냄');
at('2027-01-01T10:00:00'); kakaoBad = true; [s, j] = await call('POST', 'cron/month', {}, CR); ok(j.bad === 1 && j.m === '2026-12', '1월 1일 → 작년 12월 것, 카톡이 안 되면 실패로');
[s, j] = await call('POST', 'cron/month', {}, CR); ok(!j.bad && !j.sent, '같은 날 또 부르면 안 보냄');
kakaoBad = false; at('2027-01-02T10:00:00'); [s, j] = await call('POST', 'cron/month', {}, CR); ok(j.sent === 1 && sent.length === 2, '다음 날 다시 보냄');
at('2027-01-03T10:00:00'); [s, j] = await call('POST', 'cron/month', {}, CR); ok(!j.sent && sent.length === 2, '한 달에 한 번만');
const T = JSON.stringify(sent[1]); ok(/13번 봤어요/.test(T) && /전화 4/.test(T) && /길찾기 3/.test(T), '카톡 글: 홈페이지 3 + 카드 10 = 13번'); console.log('   ' + T.slice(0, 420));
const rid = /score\/\?r=([0-9A-Za-z]{16})/.exec(T)[1]; [s, j] = await call('GET', 'rep/' + rid); ok(j.rep.t.view === 3 && j.rep.cards.view === 10 && !('list' in j.rep.cards) && !('wait' in j.rep), '링크로 그달 성적 그대로');
[s] = await call('GET', 'rep/' + 'z'.repeat(16)); ok(s === 404, '모르는 번호는 없음');
at('2027-02-10T10:00:00'); const r0 = sq.prepare('SELECT rexp FROM ktok').get().rexp; await call('POST', 'cron/month', {}, CR); ok(sq.prepare('SELECT rexp FROM ktok').get().rexp > r0, '카톡 열쇠 한 달 안 남으면 늘려 둠');
[s, j] = await call('POST', 'off', {}, ME); ok(!sq.prepare('SELECT 1 FROM scoreset').get() && !sq.prepare('SELECT 1 FROM scorerep').get(), '그만 받기 = 등록·지난 성적표 지움');
await call('POST', 'on', { slug: 'gage', key: KEY }, ME); await auto.forget(DB, 7); ok(!sq.prepare('SELECT 1 FROM scoreset').get() && !sq.prepare('SELECT 1 FROM ktok').get(), '탈퇴·카톡 끊기 = 같이 지움');
