const { chromium } = require('playwright'); const fs = require('fs');
const [tpl, len, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(2000);
  await pg.click(`#tpls [data-id="${tpl}"]`).catch(()=>{}); await pg.waitForTimeout(1500);
  await pg.click(`#lens button:has-text("${len}초")`); await pg.waitForTimeout(300);
  if (process.argv[5]) await pg.fill('#nar', process.argv[5].split('|').join('\n')); if (process.argv[6]) { await pg.fill('#revs', process.argv[6].split('|').join('\n')); await pg.waitForTimeout(200); }
  const sc = await pg.evaluate(() => __reel.scenes()); fs.mkdirSync(out, { recursive: true });
  let k = 0;
  for (const [ty, t0, d] of sc) {
    for (const t of (t0 ? [t0 + 0.19, t0 + d * 0.6] : [d * 0.6])) {
      const u = await pg.evaluate(t => { __reel.frame(t); return document.getElementById('cv').toDataURL('image/jpeg', 0.7); }, t);
      fs.writeFileSync(`${out}/${String(k++).padStart(2, '0')}-${ty}-${t.toFixed(1)}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    }
  }
  console.log(sc.length, 'scenes'); await b.close();
})();
