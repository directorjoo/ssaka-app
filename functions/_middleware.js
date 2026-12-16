// 11-26 대표님 폰 주소창이 www.sava.kr → 미리보기 빈칸(sava.kr 카드 화면을 다른 주소에서 못 띄움)·카톡 공유·저장 기록이 따로 놀던 문제
// www.sava.kr 로 들어오면 정식 주소 sava.kr 로 옮김. 화면(HTML)으로 들어올 땐 이 기기에 저장된 싸바 기록(만든 카드·명단 열쇠 등)을 들고 감
// 657 네이버 서치어드바이저·구글 서치 콘솔 '사이트 소유 확인' — 대표가 관리인 탭 🔎 검색 등록에 붙여 넣은 값으로
//   ① 첫 화면(/)에 <meta name="naver-site-verification"> 넣기  ② naver….html / google….html 확인 파일 내주기
// 값은 D1 site_kv (k='verify') — 다시 올리기(배포) 없이 바로 됨
let VC = null, VT = 0;
export async function verifyVals(db) {
  if (VC && Date.now() - VT < 60e3) return VC;
  let v = {};
  try { await db.prepare('CREATE TABLE IF NOT EXISTS site_kv (k TEXT PRIMARY KEY, v TEXT NOT NULL, at INTEGER NOT NULL)').run(); const r = await db.prepare('SELECT v FROM site_kv WHERE k = ?').bind('verify').first(); if (r) v = JSON.parse(r.v) || {}; } catch (e) { v = {}; }
  VC = v; VT = Date.now(); return v;
}
export function verifyReset() { VC = null; }
const vesc = s => String(s || '').replace(/[^0-9A-Za-z_-]/g, '');
async function verify(ctx, u) {
  const db = ctx.env && ctx.env.DB, p = u.pathname;
  if (!db || ctx.request.method !== 'GET') return null;
  const fm = p.match(/^\/(naver[0-9a-f]{16,64}|google[0-9a-f]{16,64})\.html$/);
  if (fm) {
    const v = await verifyVals(db), f = fm[1] + '.html';
    if (f === v.naverFile) return new Response('naver-site-verification: ' + f, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    if (f === v.googleFile) return new Response('google-site-verification: ' + f, { headers: { 'content-type': 'text/html; charset=utf-8' } });
    return null;
  }
  if (p !== '/' && p !== '/index.html') return null;
  const v = await verifyVals(db);
  if (!v.naver && !v.google) return null;
  const res = await ctx.next();
  if (!/text\/html/.test(res.headers.get('content-type') || '')) return res;
  const tags = (v.naver ? '<meta name="naver-site-verification" content="' + vesc(v.naver) + '">' : '') + (v.google ? '<meta name="google-site-verification" content="' + vesc(v.google) + '">' : '');
  return new HTMLRewriter().on('head', { element(e) { e.prepend(tags, { html: true }); } }).transform(res);
}

export async function onRequest(ctx) {
  const u = new URL(ctx.request.url);
  if (u.hostname !== 'www.sava.kr') { const r = await verify(ctx, u); return r || ctx.next(); }
  const to = 'https://sava.kr' + u.pathname + u.search;
  const acc = ctx.request.headers.get('accept') || '';
  if (ctx.request.method !== 'GET' || !acc.includes('text/html')) return Response.redirect(to, 301);
  const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>싸바</title>
<p style="font:17px sans-serif;padding:28px;color:#555">🍒 sava.kr 로 옮기는 중…</p>
<script>
(function () {
  var to = ${JSON.stringify(to)} + location.hash, o = {}, n = 0;
  try {
    if (!localStorage.getItem('sava-moved')) {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i), v = localStorage.getItem(k);
        if (/^(sava|ssaka|eodiya)/.test(k) && v && v.length < 30000 && n < 250000) { o[k] = v; n += v.length; }
      }
      localStorage.setItem('sava-moved', '1');
    }
  } catch (e) {}
  if (n) location.replace('https://sava.kr/mig#' + encodeURIComponent(JSON.stringify(o)) + '|' + encodeURIComponent(to));
  else location.replace(to);
})();
</script>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
