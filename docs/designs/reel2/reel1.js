const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(2500);
  for (const tpl of ['shop', 'menu', 'meet', 'academy']) {
    await pg.click(`#tpls [data-id="${tpl}"]`).catch(()=>{}); await pg.waitForTimeout(1500);
    for (const len of ['15초', '30초', '60초']) {
      await pg.click(`#lens button:has-text("${len}")`); await pg.waitForTimeout(200);
      const r = await pg.evaluate(() => ({ t: __reel.total(), n: __reel.photos(), sc: __reel.scenes().map(x => x[0]).join(','), len: document.getElementById('len').textContent }));
      console.log(tpl, len, r.t.toFixed(1), 'photos', r.n, r.sc);
    }
  }
  console.log('errors', errs);
  await b.close();
})();
