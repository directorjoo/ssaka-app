// 🟢 네이버 플레이스 주소 바로잡기 (649 대표님: 모든 영업장 카드·홈페이지에 네이버 플레이스 연결 탭)
//   GET /api/nplace?u=https://naver.me/xxxx  →  { ok, type, id, url: 'https://m.place.naver.com/<type>/<id>/home' }
//   naver.me 짧은 주소는 서버에서 따라가 진짜 플레이스 번호를 찾음. 가게 정보는 가져오지 않음(주소 모양만 봄).
function json(o, s) { return new Response(JSON.stringify(o), { status: s || 200, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600' } }); }

function parse(u) {
  u = String(u || '').trim();
  let m = /^https?:\/\/(?:m\.|pcmap\.)?place\.naver\.com\/([a-z]+)\/(\d{4,})/i.exec(u);
  if (m) return { type: m[1].toLowerCase(), id: m[2] };
  m = /^https?:\/\/(?:m\.)?map\.naver\.com\/.*?(?:place\/|[?&](?:place|pinId)=)(\d{4,})/i.exec(u);
  if (m) return { type: 'place', id: m[1] };
  return null;
}

export async function onRequestGet({ request }) {
  const u = (new URL(request.url).searchParams.get('u') || '').trim().slice(0, 400);
  if (!/^https:\/\//.test(u)) return json({ ok: 0, error: 'url' }, 400);
  let p = parse(u), final = u;
  if (!p && /^https:\/\/(naver\.me|me2\.do)\//i.test(u)) {
    // 짧은 주소: 몇 번 넘어가는지 하나씩 따라감 (네이버 주소만)
    try {
      for (let i = 0; i < 5 && !p; i++) {
        const r = await fetch(final, { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148' } });
        const loc = r.headers.get('location');
        if (!loc) break;
        final = new URL(loc, final).toString();
        if (!/^https:\/\/([a-z0-9-]+\.)*naver\.(com|me)\//i.test(final)) break;
        p = parse(final);
      }
    } catch (e) { /* 못 따라가면 받은 주소 그대로 */ }
  }
  if (!p) return json({ ok: 0, url: u });
  return json({ ok: 1, type: p.type, id: p.id, url: 'https://m.place.naver.com/' + p.type + '/' + p.id + '/home' });
}
