// 싸바 대표 관리자 탭 — 싸바 전체 경영·디자인 관리용 (대표만)
// 들어오는 방법: 대표 카카오 계정으로 로그인(SAVA_ADMIN_UID) 또는 관리 비밀번호(ADMIN_KEY, 헤더 x-admin-key)
// GET  /api/admin                         → 한눈에 숫자·추이·인기 카드·신고·차단·수정 요청 목록
// POST /api/admin {op:'block'|'unblock', cid}
// POST /api/admin {op:'req', text, where}  → Claude에게 맡길 수정 요청 적어 두기
// POST /api/admin {op:'reqdone'|'reqopen'|'reqdel', id}
// POST /api/admin {op:'storyok'|'storyno'|'storynew'|'storydel', id}  → 싸바스토리 원고 올리기·내리기·지우기
// POST /api/admin {op:'promodone'|'promonew'|'promodel', id}  → 📣 싸바 홍보 신청 연락함·되돌리기·지우기
// POST /api/admin {op:'seoset', naver, google}  → 🔎 검색 등록: 네이버·구글 소유 확인 값 (657)
// POST /api/admin {op:'hpview'(which draft|live|prev)|'hppub'|'hpundo'|'hpdel'|'hpget'(657 대표 고치기), hid}  → 🏠 홈페이지 보관함 (12-16). 보관은 PUT /api/hp/<주소>?draft=1
// 📣 E4 싸바 공식 인스타·페이스북 올리기는 /api/sns (functions/api/sns)
// POST /api/admin {op:'costset', cap, rate} · {op:'retry', src:'ai'|'job', id} · {op:'fixed', src, id}  → 💸 작업 기록·AI 원가 (E2, 12-18)
// 개인정보: 회원 숫자만 셈. 이름·전화번호·카카오 번호는 이 화면에 내보내지 않음.

import { currentUser } from './auth/[[path]].js';
import { storyTable } from './story.js';
import { promoTable } from './promo.js';
import { draftTable, cleanD, BAD } from './hp/[[id]].js';
import { hpPage } from '../[slug].js';
import { listPublic } from '../sitemap.xml.js';
import { verifyVals, verifyReset } from '../_middleware.js';
import { seoOf } from './hp/[[id]].js';
import { costSummary, setCostCfg, aiRetry, markFixed } from './aicost.js';
import { readPlace } from './placeauto.js';
import { resend } from './auto/[[path]].js';
import { snsRetry } from './sns/[[path]].js'; // 📣 E4

// 12-16 홈페이지 보관함 — 고친 칸 이름 (대표님이 무엇이 바뀌는지 한눈에)
const HPK = { name: '가게 이름', en: '영어 이름', phone: '전화', addr: '주소', addr2: '상세 주소', way: '오시는 길', hours: '영업시간', ann: '맨 위 알림 띠', kick: '머리 작은 글', title: '큰 제목', sub: '소개 글',
  lead: '한 줄 소개', park: '이용 안내·주차', story: '우리 이야기', faq: '자주 묻는 질문', menu: '메뉴판·가격표', sig: '대표 메뉴', items: '사진 메뉴·과정', album: '사진첩', photos: '대표 사진', mpic: '메뉴판 사진',
  staff: '디자이너·직원', teach: '강사진', boss: '원장 소개', subj: '과목', svc: '시술', rv: '손님 후기', news: '소식', video: '영상', goods: '상품', bn: '기획전 배너', amen: '편의 시설', links: 'SNS 링크', np: '네이버 플레이스',
  pay: '예약·결제 링크', skin: '디자인', ind: '업종', mt: '메뉴판 모양', times: '나오는 시간', off: '쉬는 날', promo: '혜택 띠', askSub: '문의 안내 글', hide: '뺀 챕터', q: '손님이 찾는 말', area: '검색 동네', cat: '검색 업종', albNo: '사진첩에서 뺀 사진' };
function hpEmpty(v) { return v == null || v === '' || (Array.isArray(v) ? v.every(hpEmpty) : typeof v === 'object' ? Object.keys(v).every(k => hpEmpty(v[k])) : false); }
function hpDiff(a, b) { // a = 지금 손님 화면, b = 고친 안
  if (!a) return ['새 홈페이지'];
  const out = [];
  for (const k of Object.keys(b || {})) { if (k === 'ex' || k === 'v') continue; if (hpEmpty(a[k]) && hpEmpty(b[k])) continue; if (JSON.stringify(a[k] == null ? '' : a[k]) !== JSON.stringify(b[k] == null ? '' : b[k])) { const n = HPK[k] || k; if (out.indexOf(n) < 0) out.push(n); } }
  return out;
}

function json(o, status) {
  return new Response(JSON.stringify(o), { status: status || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'private, no-store' } });
}
function same(a, b) { a = String(a || ''); b = String(b || ''); if (!a || a.length !== b.length) return false; let x = 0; for (let i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0; }
function kday(t) { return new Date((t || Date.now()) + 9 * 3600e3).toISOString().slice(0, 10); }
function kmid(t) { const d = new Date((t || Date.now()) + 9 * 3600e3); d.setUTCHours(0, 0, 0, 0); return d.getTime() - 9 * 3600e3; } // 한국 시각 오늘 0시
async function one(db, sql, ...a) { try { const r = await db.prepare(sql).bind(...a).first(); return r ? (r.n != null ? r.n : r) : 0; } catch (e) { return null; } }
async function all(db, sql, ...a) { try { return (await db.prepare(sql).bind(...a).all()).results || []; } catch (e) { return []; } }
function decodeTitle(d) {
  try { let b = String(d).replace(/-/g, '+').replace(/_/g, '/'); while (b.length % 4) b += '='; const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)))); return { title: String(o.title || '').slice(0, 50), design: String(o.design || '').slice(0, 40) }; } catch (e) { return { title: '', design: '' }; }
}
function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim().slice(0, n); }

export async function isAdmin(request, env, db) {
  const key = request.headers.get('x-admin-key');
  if (key && env.ADMIN_KEY && same(key, env.ADMIN_KEY)) return { ok: true, by: 'key' };
  if (!env.SAVA_ADMIN_UID) return { ok: false, setup: !env.ADMIN_KEY };
  try {
    const me = await currentUser(request, db);
    if (me && String(env.SAVA_ADMIN_UID || '').replace(/["'\s]/g, '').split(',').map(x => x.trim()).filter(Boolean).includes(String(me.id))) return { ok: true, by: 'login', nick: me.alias || me.nick || '' };
    return { ok: false, login: !!me };
  } catch (e) { return { ok: false }; }
}

export async function onRequest({ request, env }) {
  const db = env.DB;
  if (!db) return json({ error: 'no-db' }, 503);
  const ad = await isAdmin(request, env, db);
  if (!ad.ok) return json({ error: ad.setup ? 'setup' : 'forbidden', login: !!ad.login }, 403);
  // 가벼운 확인용(다른 화면에서 '관리자만 보이는 칸'을 열지 말지): GET /api/admin?me=1 → {ok:true}
  if (request.method === 'GET' && new URL(request.url).searchParams.get('me') === '1') return json({ ok: true, by: ad.by });
  await db.prepare('CREATE TABLE IF NOT EXISTS admin_reqs (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT NOT NULL, place TEXT, st TEXT NOT NULL DEFAULT \'open\', at INTEGER NOT NULL, done_at INTEGER)').run();

  if (request.method === 'POST') {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
    let b = {}; try { const t = await request.text(); if (t.length > 12000) return json({ error: 'big' }, 413); b = JSON.parse(t); } catch (e) { return json({ error: 'bad' }, 400); }
    const cid = String(b.cid || '').replace(/[^0-9A-Za-z]/g, '').slice(0, 16);
    if (b.op === 'block' && cid) {
      await db.prepare('CREATE TABLE IF NOT EXISTS blocked (cid TEXT PRIMARY KEY, why TEXT, at INTEGER)').run();
      await db.prepare('INSERT OR REPLACE INTO blocked (cid, why, at) VALUES (?, ?, ?)').bind(cid, 'admin', Date.now()).run();
      return json({ ok: 1 });
    }
    if (b.op === 'unblock' && cid) {
      try { await db.prepare('DELETE FROM blocked WHERE cid = ?').bind(cid).run(); } catch (e) {}
      try { await db.prepare('DELETE FROM reports WHERE cid = ?').bind(cid).run(); } catch (e) {}
      return json({ ok: 1 });
    }
    if (b.op === 'dismiss' && cid) { // 신고만 지우고 카드는 그대로
      try { await db.prepare('DELETE FROM reports WHERE cid = ?').bind(cid).run(); } catch (e) {}
      return json({ ok: 1 });
    }
    // ---- 🏠 홈페이지 보관함 ----
    const hid = String(b.hid || '').toLowerCase();
    if (/^hp(view|pub|undo|del|get)$/.test(b.op || '')) {
      if (!/^[a-z0-9-]{3,30}$/.test(hid)) return json({ error: 'bad' }, 400);
      await draftTable(db);
      await db.prepare('CREATE TABLE IF NOT EXISTS hp (id TEXT PRIMARY KEY, hk TEXT NOT NULL, d TEXT NOT NULL, at INTEGER NOT NULL, made INTEGER NOT NULL)').run();
      const dr = await db.prepare('SELECT d, st, prev FROM hp_draft WHERE id = ?').bind(hid).first();
      const live = await db.prepare('SELECT d FROM hp WHERE id = ?').bind(hid).first();
      if (b.op === 'hpview') { // 미리 보기 화면 (손님 화면과 같은 틀)
        const src = b.which === 'live' ? (live && live.d) : b.which === 'prev' ? (dr && dr.prev) : (dr && dr.d);
        if (!src) return json({ error: 'none' }, 404);
        return json({ ok: 1, html: hpPage(hid, JSON.parse(src), { preview: 1 }) });
      }
      if (b.op === 'hpget') { // 657 대표님 직접 고치기: 공개 전 고친 안이 있으면 그것, 없으면 지금 손님 화면
        const src = dr && dr.st === 'wait' ? dr.d : live ? live.d : dr && dr.d;
        if (!src) return json({ error: 'none' }, 404);
        return json({ ok: 1, d: JSON.parse(src), from: dr && dr.st === 'wait' ? 'draft' : 'live' });
      }
      if (b.op === 'hpdel') { await db.prepare('DELETE FROM hp_draft WHERE id = ?').bind(hid).run(); return json({ ok: 1 }); }
      if (!dr) return json({ error: 'none' }, 404);
      const now = Date.now();
      if (b.op === 'hppub') { // 보관한 안 → 손님 화면. 공개 전 화면은 prev에 남겨 되돌리기
        const d = cleanD(JSON.parse(dr.d));
        if (BAD.some(r => r.test(JSON.stringify(d)))) return json({ error: 'bad-words' }, 400);
        if (live) await db.prepare('UPDATE hp SET d = ?, at = ? WHERE id = ?').bind(JSON.stringify(d), now, hid).run();
        else { // 아직 없는 주소: 대표가 연 새 홈페이지 (주인 열쇠는 나중에 사장님께)
          const k = [...crypto.getRandomValues(new Uint8Array(18))].map(x => (x % 36).toString(36)).join('');
          const hk = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))].map(x => x.toString(16).padStart(2, '0')).join('');
          await db.prepare('INSERT INTO hp (id, hk, d, at, made) VALUES (?, ?, ?, ?, ?)').bind(hid, hk, JSON.stringify(d), now, now).run();
          await db.prepare('UPDATE hp_draft SET st = \'pub\', pub_at = ?, prev = NULL WHERE id = ?').bind(now, hid).run();
          return json({ ok: 1, key: k });
        }
        await db.prepare('UPDATE hp_draft SET st = \'pub\', pub_at = ?, prev = ? WHERE id = ?').bind(now, live.d, hid).run();
        return json({ ok: 1 });
      }
      if (b.op === 'hpundo') { // 공개한 것 취소 → 공개 전 손님 화면으로 (고친 안은 보관함에 그대로)
        if (dr.st !== 'pub' || !dr.prev || !live) return json({ error: 'none' }, 404);
        await db.prepare('UPDATE hp SET d = ?, at = ? WHERE id = ?').bind(dr.prev, now, hid).run();
        await db.prepare('UPDATE hp_draft SET st = \'wait\', pub_at = NULL, prev = NULL WHERE id = ?').bind(hid).run();
        return json({ ok: 1 });
      }
    }
    if (b.op === 'seoset') { // 657 붙여 넣은 것이 메타 태그 통째·값만·확인 파일 이름 어느 것이든 알아서 읽음
      const pick = (t, who) => { t = String(t || '').trim().slice(0, 400); const o = {};
        const f = t.match(new RegExp('(' + who + '[0-9a-f]{16,64})\\.html')); if (f) { o.file = f[1] + '.html'; return o; }
        const m = t.match(/content\s*=\s*["']([^"']+)["']/); const c = (m ? m[1] : t).replace(/[^0-9A-Za-z_-]/g, '').slice(0, 100); if (c) o.meta = c; return o; };
      const n = pick(b.naver, 'naver'), g = pick(b.google, 'google');
      const v = { naver: n.meta || '', naverFile: n.file || '', google: g.meta || '', googleFile: g.file || '' };
      await verifyVals(db);
      await db.prepare('INSERT INTO site_kv (k, v, at) VALUES (\'verify\', ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, at = excluded.at').bind(JSON.stringify(v), Date.now()).run();
      verifyReset();
      return json({ ok: 1, v });
    }
    // 💸 E2 작업 기록·AI 원가
    if (b.op === 'costset') return json({ ok: 1, cfg: await setCostCfg(db, { cap: b.cap, rate: b.rate }) });
    const cid2 = parseInt(b.id, 10);
    if (b.op === 'fixed' && cid2 > 0) { await markFixed(db, b.src, cid2); return json({ ok: 1 }); }
    if (b.op === 'retry' && cid2 > 0) {
      if (b.src === 'ai') return json(await aiRetry(env, cid2));
      const j = await db.prepare('SELECT id, kind, ref FROM jobs WHERE id = ?').bind(cid2).first().catch(() => null);
      if (!j || !j.ref) return json({ error: 'none' }, 404);
      let r = { error: 'bad' };
      if (j.kind === 'place') { const [type, pid] = j.ref.split('/'); const out = await readPlace({ type, id: pid }); r = out.ok ? { ok: 1, text: (out.name || '') + ' 읽기 됨' } : { ok: 0, err: out.error + (out.status ? ' ' + out.status : '') }; }
      if (j.kind === 'auto-kakao' || j.kind === 'auto-ig' || j.kind === 'auto-fb') r = await resend(db, env, j.ref, j.kind === 'auto-ig' ? 'ig' : j.kind === 'auto-fb' ? 'fb' : 'kakao');
      if (/^sns-(ig|fb|th|yt)$/.test(j.kind)) r = await snsRetry(db, env, j.ref, j.kind);
      await db.prepare('INSERT INTO jobs (at, day, kind, ok, err, ref, note, retry_of) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(Date.now(), kday(Date.now()), j.kind, r.ok ? 1 : 0, r.ok ? null : String(r.err || r.error || '').slice(0, 120), j.ref, '다시 하기', j.id).run();
      if (r.ok) await markFixed(db, 'job', j.id);
      return json(r);
    }
    if (b.op === 'req') {
      const text = clean(b.text, 3000); if (text.length < 2) return json({ error: 'short' }, 400);
      const r = await db.prepare('INSERT INTO admin_reqs (text, place, at) VALUES (?, ?, ?)').bind(text, clean(b.where, 60), Date.now()).run();
      return json({ ok: 1, id: r.meta && r.meta.last_row_id });
    }
    const id = parseInt(b.id, 10);
    if (id > 0 && b.op === 'reqdone') { await db.prepare('UPDATE admin_reqs SET st = \'done\', done_at = ? WHERE id = ?').bind(Date.now(), id).run(); return json({ ok: 1 }); }
    if (id > 0 && b.op === 'reqopen') { await db.prepare('UPDATE admin_reqs SET st = \'open\', done_at = NULL WHERE id = ?').bind(id).run(); return json({ ok: 1 }); }
    if (id > 0 && /^story(ok|no|new|del)$/.test(b.op)) {
      await storyTable(db);
      if (b.op === 'storydel') await db.prepare('DELETE FROM stories WHERE id = ?').bind(id).run();
      else { const st = b.op.slice(5); await db.prepare('UPDATE stories SET st = ?, ok_at = CASE WHEN ? = \'ok\' THEN ? ELSE ok_at END WHERE id = ?').bind(st, st, Date.now(), id).run(); }
      return json({ ok: 1 });
    }
    if (id > 0 && /^promo(done|new|del)$/.test(b.op)) {
      await promoTable(db);
      if (b.op === 'promodel') await db.prepare('DELETE FROM promo_req WHERE id = ?').bind(id).run();
      else await db.prepare('UPDATE promo_req SET st = ?, done_at = ? WHERE id = ?').bind(b.op === 'promodone' ? 'done' : 'new', b.op === 'promodone' ? Date.now() : null, id).run();
      return json({ ok: 1 });
    }
    if (id > 0 && b.op === 'reqdel') { await db.prepare('DELETE FROM admin_reqs WHERE id = ?').bind(id).run(); return json({ ok: 1 }); }
    return json({ error: 'bad' }, 400);
  }

  // ---- 한눈에 보기 ----
  const now = Date.now(), today0 = kmid(now), week0 = today0 - 6 * 864e5, d14 = today0 - 13 * 864e5;
  const users = {
    total: await one(db, 'SELECT COUNT(*) AS n FROM users'),
    agreed: await one(db, 'SELECT COUNT(*) AS n FROM users WHERE agreed_at IS NOT NULL'),
    today: await one(db, 'SELECT COUNT(*) AS n FROM users WHERE created >= ?', today0),
    week: await one(db, 'SELECT COUNT(*) AS n FROM users WHERE created >= ?', week0),
    active: await one(db, 'SELECT COUNT(*) AS n FROM users WHERE last >= ?', week0),
    marketing: await one(db, 'SELECT COUNT(*) AS n FROM users WHERE marketing = 1')
  };
  const cards = {
    total: await one(db, 'SELECT COUNT(*) AS n FROM cards'),
    today: await one(db, 'SELECT COUNT(*) AS n FROM cards WHERE created >= ?', today0),
    week: await one(db, 'SELECT COUNT(*) AS n FROM cards WHERE created >= ?', week0),
    members: await one(db, 'SELECT COUNT(*) AS n FROM card_owner WHERE uid IS NOT NULL')
  };
  const wk = kday(week0), td = kday(now);
  const views = {
    today: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev = \'view\' AND day = ?', td),
    week: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev = \'view\' AND day >= ?', wk),
    acts: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev IN (\'call\',\'map\',\'kakaomap\',\'navermap\',\'googlemap\',\'reserve\',\'rsvp\',\'save\') AND day >= ?', wk),
    shares: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE ev IN (\'share\',\'sms\') AND day >= ?', wk)
  };
  const other = {
    posts: await one(db, 'SELECT COUNT(*) AS n FROM blog_posts'),
    ideasNew: await one(db, 'SELECT COUNT(*) AS n FROM ideas WHERE st = \'new\''),
    rosters: await one(db, 'SELECT COUNT(*) AS n FROM roster_meta'),
    rosterPeople: await one(db, 'SELECT COUNT(*) AS n FROM roster'),
    kimchiWeek: await one(db, 'SELECT COUNT(*) AS n FROM kimchi_orders WHERE created >= ?', week0),
    // 11-22: 언니김치 페이지(sava.kr/kimchi/)는 만든 카드가 아니라 따로 셈 — cid 'kimchi'
    kimchiViewToday: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = \'kimchi\' AND ev = \'view\' AND day = ?', td),
    kimchiViewWeek: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = \'kimchi\' AND ev = \'view\' AND day >= ?', wk),
    kimchiShareWeek: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = \'kimchi\' AND ev IN (\'share\',\'copy\') AND day >= ?', wk),
    kimchiOrderTapWeek: await one(db, 'SELECT COALESCE(SUM(n),0) AS n FROM card_stats WHERE cid = \'kimchi\' AND ev = \'order\' AND day >= ?', wk)
  };
  // 14일 추이: 새 회원 · 새 카드 · 카드 열람
  const trend = [];
  const uRows = await all(db, 'SELECT created FROM users WHERE created >= ?', d14);
  const cRows = await all(db, 'SELECT created FROM cards WHERE created >= ?', d14);
  const vRows = await all(db, 'SELECT day, SUM(n) AS n FROM card_stats WHERE ev = \'view\' AND day >= ? GROUP BY day', kday(d14));
  const vm = {}; vRows.forEach(r => { vm[r.day] = r.n; });
  for (let i = 0; i < 14; i++) {
    const s = d14 + i * 864e5, e = s + 864e5, day = kday(s);
    trend.push({ day, users: uRows.filter(r => r.created >= s && r.created < e).length, cards: cRows.filter(r => r.created >= s && r.created < e).length, views: vm[day] || 0 });
  }
  // 이번 주 많이 열린 카드
  const topRows = await all(db, 'SELECT s.cid, SUM(s.n) AS n, c.d FROM card_stats s LEFT JOIN cards c ON c.id = s.cid WHERE s.ev = \'view\' AND s.day >= ? GROUP BY s.cid ORDER BY n DESC LIMIT 10', wk);
  const PAGES = { kimchi: { title: '🥬 언니김치 특판 페이지', design: 'sava.kr/kimchi', href: '/kimchi/' } };
  const top = topRows.map(r => PAGES[r.cid] ? Object.assign({ cid: r.cid, n: r.n }, PAGES[r.cid]) : Object.assign({ cid: r.cid, n: r.n, gone: !r.d }, r.d ? decodeTitle(r.d) : { title: '', design: '' }));
  // 신고 · 차단
  const repRows = await all(db, 'SELECT r.cid, COUNT(*) AS n, MAX(r.at) AS at, GROUP_CONCAT(DISTINCT r.why) AS why, c.d, b.why AS bwhy FROM reports r LEFT JOIN cards c ON c.id = r.cid LEFT JOIN blocked b ON b.cid = r.cid GROUP BY r.cid ORDER BY at DESC LIMIT 50');
  const reports = repRows.map(r => Object.assign({ cid: r.cid, n: r.n, at: r.at, why: String(r.why || '').slice(0, 80), blocked: !!r.bwhy }, r.d ? decodeTitle(r.d) : { title: '' }));
  const blRows = await all(db, 'SELECT b.cid, b.why, b.at, c.d FROM blocked b LEFT JOIN cards c ON c.id = b.cid ORDER BY b.at DESC LIMIT 50');
  const blocked = blRows.map(r => Object.assign({ cid: r.cid, why: r.why, at: r.at }, r.d ? decodeTitle(r.d) : { title: '' }));
  try { await storyTable(db); } catch (e) {}
  const stories = await all(db, 'SELECT id, kind, title, by, text, line, contact, st, at FROM stories ORDER BY (st = \'new\') DESC, at DESC LIMIT 60');
  try { await promoTable(db); await db.prepare('DELETE FROM promo_req WHERE st = \'done\' AND done_at < ?').bind(now - 90 * 864e5).run(); } catch (e) {}
  const promos = await all(db, 'SELECT id, plan, shop, ind, area, name, tel, msg, st, at FROM promo_req ORDER BY (st = \'new\') DESC, at DESC LIMIT 100');
  const reqs = await all(db, 'SELECT id, text, place, st, at, done_at FROM admin_reqs ORDER BY (st = \'open\') DESC, at DESC LIMIT 100');
  // 🏠 홈페이지 보관함
  try { await draftTable(db); } catch (e) {}
  const hpRows = await all(db, 'SELECT h.id, h.d, h.note, h.st, h.at, h.pub_at, h.prev IS NOT NULL AS undo, l.d AS ld, l.at AS lat FROM hp_draft h LEFT JOIN hp l ON l.id = h.id ORDER BY (h.st = \'wait\') DESC, h.at DESC LIMIT 60');
  const hpd = hpRows.map(r => { let d = {}, ld = null; try { d = JSON.parse(r.d); } catch (e) {} try { ld = r.ld ? JSON.parse(r.ld) : null; } catch (e) {}
    return { id: r.id, name: d.name || r.id, ind: d.ind || '', note: r.note || '', st: r.st, at: r.at, pub_at: r.pub_at, undo: !!r.undo, live: !!ld, lat: r.lat, diff: r.st === 'wait' ? hpDiff(ld, d) : [] }; });

  // 🔎 검색 등록 (657): 사이트맵에 들어가는 가게 홈페이지 + 검색 제목
  const seo = { v: await verifyVals(db), shops: (await listPublic(db)).map(s => { const o = seoOf(s.d, s.id); return { id: s.id, name: s.d.name || s.id, title: o.title, desc: o.desc, at: s.at }; }) };
  let cost = null; try { cost = await costSummary(db); } catch (e) { cost = { error: String(e && e.message || e).slice(0, 80) }; }
  return json({ ok: 1, by: ad.by, nick: ad.nick || '', at: now, users, cards, views, other, trend, top, reports, blocked, reqs, stories, promos, hpd, seo, cost,
    // 설정 점검: 값은 절대 내보내지 않고 '넣었는지'만
    setup: [
      ['관리자 계정 (SAVA_ADMIN_UID)', !!env.SAVA_ADMIN_UID], ['관리 비밀번호 (ADMIN_KEY)', !!env.ADMIN_KEY],
      ['AI 글쓰기 키 (ANTHROPIC_API_KEY)', !!(env.ANTHROPIC_API_KEY || env.BLOG_AI_KEY)], ['전화번호 암호 키 (PHONE_KEY)', !!env.PHONE_KEY],
      ['기업마당 (BIZINFO_API_KEY)', !!env.BIZINFO_API_KEY], ['한국관광공사 (TOUR_API_KEY)', !!env.TOUR_API_KEY],
      ['공공데이터 (DATA_API_KEY)', !!env.DATA_API_KEY], ['유튜브 (YOUTUBE_API_KEY)', !!env.YOUTUBE_API_KEY], ['식자재 시세 KAMIS (KAMIS_KEY·KAMIS_ID)', !!(env.KAMIS_KEY && env.KAMIS_ID)], ['영화 흥행 KOBIS (KOBIS_KEY)', !!env.KOBIS_KEY], ['홍보 신청 이메일 알림 (RESEND_API_KEY)', !!env.RESEND_API_KEY], ['네이버 뉴스 검색 (NAVER_ID·NAVER_SECRET)', !!(env.NAVER_ID && env.NAVER_SECRET)],
      ['영상 저장소 (R2 VIDEO)', !!env.VIDEO], ['카카오 탈퇴 연결끊기 (KAKAO_ADMIN_KEY)', !!env.KAKAO_ADMIN_KEY], ['싸바 공식 인스타 (IG_USER_ID·IG_TOKEN — 📣 칸에 붙여 넣어도 됨)', !!(env.IG_USER_ID && env.IG_TOKEN)], ['싸바 페이스북 페이지 (FB_PAGE_ID·FB_PAGE_TOKEN — 📣 칸에 붙여 넣어도 됨)', !!(env.FB_PAGE_ID && env.FB_PAGE_TOKEN)]
    ] });
}
