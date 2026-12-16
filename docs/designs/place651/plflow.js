// 651 헤드리스: 플레이스 주소 → 홈페이지 초안 → 완성 → SNS 15장 (네이버는 이 컨테이너에서 서버 경로가 막혀 응답을 대신 넣음: 서버 해석 pick()을 실제 html로 돌린 결과)
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const BASE = 'http://localhost:8788', OUT = '/tmp/hl/out/'; fs.mkdirSync(OUT, { recursive: true });
const SHOPS = [['20862582', 'https://m.place.naver.com/restaurant/20862582/home', 'yeongam-t'], ['1450549875', 'https://naver.me/bonbeTEST', 'bonbe-t'], ['11888959', 'https://map.naver.com/p/entry/place/11888959', 'suncheon-t'], ['2068995872', '공유 글 조광 논현 https://m.place.naver.com/restaurant/2068995872/home?entry=pll', 'jogwang-t']];
const only = process.argv[2];
(async () => {
  const br = await chromium.launch();
  for (const [id, url, slug] of SHOPS) {
    if (only && only !== id) continue;
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.route('**/api/placeauto?u=*', r => r.fulfill({ contentType: 'application/json', body: fs.readFileSync('/tmp/hl/pl/' + id + '.json') }));
    await pg.route('**/api/placeauto?img=*', r => { const u = new URL(r.request().url()).searchParams.get('img'); try { const b = execFileSync('curl', ['-s', '-m', '20', '-H', 'Referer: https://m.place.naver.com/', u], { maxBuffer: 3e7 }); r.fulfill({ contentType: 'image/jpeg', body: b }); } catch (e) { r.fulfill({ status: 502, body: 'x' }); } });
    await pg.goto(BASE + '/hp/'); await pg.evaluate(() => localStorage.clear()); await pg.reload();
    await pg.screenshot({ path: OUT + id + '-0start.jpg' });
    await pg.fill('#plU', url); await pg.click('#plGo');
    await pg.waitForSelector('#plNext', { timeout: 15000 });
    await pg.screenshot({ path: OUT + id + '-1loaded.jpg' });
    const ind = await pg.$eval('#plInd .on', b => b.dataset.pi);
    await pg.click('#plNext'); await pg.waitForSelector('#s-skin:not([hidden]) .skin');
    await pg.screenshot({ path: OUT + id + '-2skin.jpg' });
    await pg.click('#skins .skin.on');
    await pg.waitForSelector('#s-ed:not([hidden])', { timeout: 90000 }); await pg.waitForTimeout(800);
    await pg.screenshot({ path: OUT + id + '-3ed.jpg', fullPage: true });
    const info = await pg.evaluate(() => { const D = JSON.parse(localStorage.getItem('sava-hp-draft-v1') || '{}'); return { ind: D.ind, skin: D.skin, name: D.name, title: D.title, hours: D.hours, off: D.off, addr: D.addr, addr2: D.addr2, way: D.way, photos: (D.photos || []).filter(p => p.u).length, items: (D.items || []).length, itemPh: (D.items || []).filter(r => r[5]).length, album: (D.album || []).length, mpic: (D.mpic || []).length, menu: (D.menu || []).length, ex: D.ex, np: D.np, faq: (D.faq || []).length, amen: D.amen }; });
    console.log(id, ind, JSON.stringify(info));
    // 완성
    await pg.click('#bDone'); await pg.waitForTimeout(300);
    if (await pg.$('#goOn')) await pg.click('#goOn');
    await pg.waitForSelector('#sl'); await pg.fill('#sl', slug + Date.now().toString(36).slice(-4)); await pg.waitForSelector('#chk.y', { timeout: 10000 });
    await pg.click('#tok'); await pg.waitForSelector('#s-done:not([hidden])', { timeout: 120000 });
    const pub = await pg.$eval('#dOpen', a => a.href);
    await pg.click('#dSns'); await pg.waitForFunction(() => document.querySelectorAll('#sng img').length === 15, null, { timeout: 90000 });
    await pg.screenshot({ path: OUT + id + '-4sns.jpg' });
    await pg.click('#sng [data-sn="menu|feed"]'); await pg.waitForTimeout(300); await pg.screenshot({ path: OUT + id + '-5big.jpg' });
    // 15장 원본 크기로 저장
    const imgs = await pg.evaluate(async () => { const D = JSON.parse(JSON.stringify(window.__D || {})); return null; });
    const all = await pg.evaluate(async () => { const out = {}; const s = SavaSNS.data(window.__lastD, ''); return out; }).catch(() => null);
    // 공개 화면
    const p2 = await ctx.newPage(); p2.on('pageerror', e => errs.push('pub ' + e));
    await p2.goto(pub); await p2.waitForTimeout(1500); await p2.screenshot({ path: OUT + id + '-6pub.jpg', fullPage: true });
    const pubInfo = await p2.evaluate(() => ({ imgs: [...document.images].filter(i => i.complete && i.naturalWidth).length, bad: [...document.images].filter(i => i.complete && !i.naturalWidth && i.src).map(i => i.src).slice(0, 3), tabs: document.querySelectorAll('[data-pg]').length }));
    console.log(id, 'pub', pub, JSON.stringify(pubInfo), 'errs', JSON.stringify(errs.slice(0, 5)));
    await ctx.close();
  }
  await br.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
