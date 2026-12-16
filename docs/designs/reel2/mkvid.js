// 숏츠 견본 영상: 시계를 한 칸씩 넘기며 캔버스 JPEG + 음악(OfflineAudio) → ffmpeg mp4
const { chromium } = require('playwright'); const fs = require('fs'); const { spawn } = require('child_process');
const [tpl, len, out, nar, revs, music] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://localhost:8788/reel/?dbg=1'); await pg.waitForTimeout(2000);
  await pg.click(`#tpls [data-id="${tpl}"]`).catch(()=>{}); await pg.waitForTimeout(1500);
  await pg.click(`#lens button:has-text("${len}초")`); await pg.waitForTimeout(300);
  if (nar) await pg.fill('#nar', nar.split('|').join('\n'));
  if (revs) await pg.fill('#revs', revs.split('|').join('\n'));
  if (music) await pg.evaluate(m => { localStorage.setItem('x', m); }, music);
  await pg.waitForTimeout(400);
  const T = await pg.evaluate(() => __reel.total()); console.log('total', T, await pg.evaluate(() => __reel.scenes().map(x => x[0]).join(',')));
  const wav = Buffer.from(await pg.evaluate(() => __reel.offline()), 'base64'); fs.writeFileSync('/tmp/hl/a.raw', wav);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', '/tmp/hl/a.raw',
    '-vf', 'scale=720:1280', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out]);
  const N = Math.round(T * 30);
  for (let i = 0; i < N; i++) {
    const u = await pg.evaluate(t => { __reel.frame(t); return document.getElementById('cv').toDataURL('image/jpeg', 0.82); }, i / 30);
    if (!ff.stdin.write(Buffer.from(u.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('done', out);
})();
