const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message)); pg.on('console', m => { if (m.type() === 'error' || m.type()==='warning') errs.push(m.text()); });
  if (process.argv[3]==='opus') await pg.addInitScript(()=>{ const ic=AudioEncoder.isConfigSupported.bind(AudioEncoder); AudioEncoder.isConfigSupported=c=>ic(Object.assign({},c,{codec:'opus'})).then(r=>({supported:r.supported,config:c})); const cf=AudioEncoder.prototype.configure; AudioEncoder.prototype.configure=function(c){return cf.call(this,Object.assign({},c,{codec:'opus'}));}; });
  await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(2500);
  console.log(await pg.evaluate(async () => { const c = await SavaBake.probe(1080,1920,30); return JSON.stringify(c) + ' | ' + document.getElementById('recHow').textContent; }));
  const len = process.argv[2] || '15초';
  if (process.argv[3]==='opus') await pg.evaluate(()=>{ const ic=AudioEncoder.isConfigSupported.bind(AudioEncoder); AudioEncoder.isConfigSupported=c=>ic(Object.assign({},c,{codec:'opus'})).then(r=>({supported:r.supported,config:c})); const cf=AudioEncoder.prototype.configure; AudioEncoder.prototype.configure=function(c){return cf.call(this,Object.assign({},c,{codec:'opus'}));}; const M=Mp4Muxer.Muxer; window.Mp4Muxer=Object.assign({},Mp4Muxer,{Muxer:function(o){ if(o.audio) o.audio.codec='opus'; return new M(o); }}); }); if (process.argv[3]==='off') { await pg.click('#mextra > :nth-child(3)'); await pg.waitForTimeout(300);}
  await pg.click(`#lens button:has-text("${len}")`); await pg.waitForTimeout(300);
  const t0 = Date.now();
  await pg.click('#rec');
  let last='';
  for (let i=0;i<400;i++){ await pg.waitForTimeout(500); const st = await pg.evaluate(()=>({b:document.getElementById('badge').textContent, d:!document.getElementById('done').hidden, ok:window.__bakeOk, er:window.__bakeErr})); if (st.b!==last && i%4==0){console.log(((Date.now()-t0)/1000).toFixed(1), st.b); last=st.b;} if (st.d) { console.log('done', st, ((Date.now()-t0)/1000).toFixed(1)+'s'); break; } }
  const b64 = await pg.evaluate(async () => { const r = await fetch(document.getElementById('dl').href); const a = new Uint8Array(await r.arrayBuffer()); let s=''; for (let j=0;j<a.length;j+=32768) s+=String.fromCharCode.apply(null,a.subarray(j,j+32768)); return [btoa(s), document.getElementById('dl').download]; });
  fs.writeFileSync('/tmp/bk/out.mp4', Buffer.from(b64[0],'base64')); console.log('file', b64[1], fs.statSync('/tmp/bk/out.mp4').size);
  console.log('errors', errs);
  await b.close();
})();
