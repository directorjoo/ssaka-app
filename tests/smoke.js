// 싸바 한 바퀴 자동 점검 (올리기 전에 돌리기)
// 1) 로컬 서버:  npx wrangler@3 pages dev . --d1 DB --r2 VIDEO --port 8788 --persist-to /tmp/wrstate
// 2) 점검:        node tests/smoke.js            (다른 주소: BASE=https://미리보기주소 node tests/smoke.js)
// 모든 화면을 360·390·430 폭으로 열어 ① 화면을 멈추게 하는 오류 ② 가로 넘침 ③ 없는 파일(404) ④ 깨진 안쪽 링크를 찾는다.
// 바깥 사이트(카카오·지도·날씨 등)는 막고 본다. 문제가 하나라도 있으면 끝 코드 1.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = (process.env.BASE || 'http://localhost:8788').replace(/\/$/, '');
const ROOT = path.join(__dirname, '..');
const pages = ['/', '/?story=1'].concat(fs.readdirSync(ROOT).filter(d => !d.startsWith('.') && d !== 'docs' && d !== 'tests' && fs.existsSync(path.join(ROOT, d, 'index.html'))).map(d => '/' + d + '/'));
const WIDTHS = [360, 390, 430];
(async () => {
  const b = await chromium.launch(); const bad = []; const links = new Set();
  for (const w of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: 800 }, geolocation: { latitude: 37.527, longitude: 127.028 }, permissions: ['geolocation'] });
    await ctx.route(u => !u.href.startsWith(BASE), r => r.abort());
    for (const p of pages) {
      const pg = await ctx.newPage(); const errs = new Set();
      pg.on('pageerror', e => errs.add('오류 ' + e.message.slice(0, 160)));
      pg.on('response', r => { if (r.url().startsWith(BASE) && r.status() === 404 && !r.url().includes('/api/')) errs.add('없는 파일 ' + r.url().slice(BASE.length)); });
      try { await pg.goto(BASE + p, { waitUntil: 'load', timeout: 20000 }); await pg.waitForTimeout(1200); } catch (e) { errs.add('열리지 않음'); }
      const r = await pg.evaluate(() => ({ ov: document.documentElement.scrollWidth - innerWidth, hr: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')) })).catch(() => ({ ov: 0, hr: [] }));
      if (r.ov > 2) errs.add('가로 넘침 ' + r.ov + 'px');
      if (w === 390) r.hr.forEach(h => { if (h && !/^(https?:|tel:|sms:|mailto:|#|javascript:|kakao|intent:|data:|blob:)/.test(h)) { try { links.add(new URL(h, BASE + p).pathname); } catch (e) {} } });
      if (errs.size) bad.push(w + 'px ' + p + '\n   ' + [...errs].join('\n   '));
      await pg.close();
    }
    await ctx.close();
  }
  for (const l of links) { const res = await fetch(BASE + l, { redirect: 'manual' }); if (res.status >= 400) bad.push('깨진 링크 ' + res.status + ' ' + l); }
  await b.close();
  console.log('화면 ' + pages.length + '개 × 폭 ' + WIDTHS.length + '가지, 안쪽 링크 ' + links.size + '개 확인');
  if (bad.length) { console.log('❌ 문제 ' + bad.length + '개\n' + bad.join('\n')); process.exit(1); }
  console.log('✅ 문제 없음');
})();
