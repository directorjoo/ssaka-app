// 플레이스 주소 → 숏츠: /api/reel/place 는 미리 만든 답(실제 플레이스 페이지를 place.js로 읽은 것), 사진은 curl로 받아 줌
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const [name, len, out, nar] = process.argv.slice(2); const { spawn } = require('child_process');
(async () => {
  const j = fs.readFileSync('/tmp/work/pl-' + name + '.json', 'utf8');
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  await pg.route('**/api/reel/place**', r => r.fulfill({ status: 200, contentType: 'application/json', body: j }));
  await pg.route('**/api/pic?u=**', r => { const u = new URL(r.request().url()).searchParams.get('u'); const f = '/tmp/work/img-' + Buffer.from(u).toString('base64url').slice(-40) + '.jpg';
    if (!fs.existsSync(f)) execFileSync('curl', ['-s', '-o', f, u]); r.fulfill({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync(f) }); });
  await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(1500);
  await pg.click('#nvp summary'); await pg.fill('#nvU', 'https://naver.me/test');
  await pg.click('#nvGo'); console.log('no consent:', await pg.textContent('#nvSt'));
  await pg.check('#nvOk'); await pg.click('#nvGo'); await pg.waitForURL('**/reel/'); await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(6000);
  if (len) { await pg.click(`#lens button:has-text("${len}초")`); await pg.waitForTimeout(300); }
  const r = await pg.evaluate(() => ({ t: __reel.total(), n: __reel.photos(), sc: __reel.scenes().map(x => x[0]).join(','), title: document.getElementById('title').value, hours: document.getElementById('hours').value, src: !document.getElementById('srcNote').hidden, items: document.getElementById('items').value.split('\n').length }));
  if (nar) { await pg.fill('#nar', nar.split('|').join('\n')); await pg.waitForTimeout(300); }
  console.log(JSON.stringify(r)); await pg.screenshot({ path: out + '-ui.jpg', fullPage: false, type: 'jpeg', quality: 70 });
  console.log('errors', errs);
  if (out.endsWith('.mp4')) {
    const T = await pg.evaluate(() => __reel.total());
    fs.writeFileSync('/tmp/hl/a.raw', Buffer.from(await pg.evaluate(() => __reel.offline()), 'base64'));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '/tmp/hl/a.raw', '-vf', 'scale=720:1280', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out]);
    for (let i = 0; i < Math.round(T * 30); i++) { const u = await pg.evaluate(t => { __reel.frame(t); return document.getElementById('cv').toDataURL('image/jpeg', 0.82); }, i / 30); if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', out);
  }
  await b.close();
})();
