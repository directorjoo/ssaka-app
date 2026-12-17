const { chromium } = require('playwright'); const fs=require('fs');
const S = JSON.parse(fs.readFileSync('/mnt/project-files/marketing/drafts/shops5/shops.json','utf8'));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.goto('http://localhost:8788/news/?dbg=1'); await pg.waitForFunction(() => window.__newsOk, null, { timeout: 20000 });
  const rep = [];
  for (const [id, v] of Object.entries(S)) {
    const files = [...new Set(Object.values(v.ph))].map(f => '/zz/' + f);
    for (const d of ['cherry','gold','paper']) {
      const r = await pg.evaluate(async ([dd, id, files, d]) => {
        const o = SavaReelFrom.hp(dd, id);
        const keep = (o.images||[]).filter(u => u && u.startsWith('/'));
        o.images = files.concat(keep); (o.items||[]).forEach((it,i) => { if (it.i && !it.i.startsWith('/')) it.i = files[i+1] || ''; });
        await window.__news.set(o, d);
        const sl = __news.slides();
        return { n: sl.length, types: sl.map(s=>s.type).join(','), qa: document.getElementById('qa').innerText.replace(/\n+/g,' / '), u: sl.map(s => s.c.toDataURL('image/jpeg', .55)) };
      }, [v.d, id, files, d]);
      r.u.forEach((x,i)=>fs.writeFileSync(`/tmp/bk/f_${id}_${d}_${i}.jpg`, Buffer.from(x.split(',')[1],'base64')));
      console.log(id, d, r.n, r.types, '|', r.qa || '-');
    }
  }
  console.log('errors', errs); await b.close();
})();
