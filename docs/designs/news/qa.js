const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(3000);
  const q = () => pg.evaluate(() => { const b = document.getElementById('qa'); return b.hidden ? '(숨김)' : b.innerText; });
  console.log('기본 예시:', await q());
  await pg.fill('#title', '압구정 순천만 한정식 본점 특별 코스 요리 전문'); await pg.waitForTimeout(1500);
  console.log('긴 이름:', await q());
  await pg.screenshot({ path: '/tmp/bk/qa.png', fullPage: false, clip: { x: 0, y: 0, width: 390, height: 844 } });
  for (const tpl of ['shop','menu','meet','academy']) { await pg.click(`#tpls [data-id="${tpl}"]`); await pg.waitForTimeout(1800); console.log(tpl, '→', (await q()).replace(/\n/g,' / ')); }
  console.log('errors', errs); await b.close();
})();
