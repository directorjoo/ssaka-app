/* 📊 E6 홈페이지 방문·단추 숫자 (12-23) — sava.kr/<가게> 손님 화면에서만. '횟수'만 보내고 이름·전화·쿠키는 안 씀
   사장님 폰(고치기 열쇠가 있는 폰)·대표님 폰·미리 보기 화면은 세지 않음. 성적표 = /score/ · 서버 = /api/score/hit */
(function () {
  'use strict';
  var id = window.HP_ID; if (!id || window.self !== window.top || navigator.webdriver) return;
  try { if (localStorage.getItem('sava-hp-key-' + id) || localStorage.getItem('sava-full') === '1') return; } catch (e) {}
  function from() { // 어디서 왔나: 앞 화면 주소 → 앱 안 브라우저 이름 순
    var h = ''; try { h = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    var ua = navigator.userAgent, T = [[/(^|\.)(place|map)\.naver\.com$|^naver\.me$/, 'place'], [/(^|\.)band\.us$/, 'band'], [/(^|\.)naver\.com$/, 'naver'], [/(^|\.)google\./, 'google'], [/(^|\.)daum\.net$/, 'daum'], [/(^|\.)kakao\.com$/, 'kakao'], [/(^|\.)instagram\.com$/, 'insta'], [/(^|\.)(facebook\.com|fb\.com)$/, 'fb'], [/(^|\.)threads\.(net|com)$/, 'threads'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube'], [/(^|\.)tiktok\.com$/, 'tiktok'], [/(^|\.)(daangn\.com|karrotmarket\.com)$/, 'daangn'], [/(^|\.)sava\.kr$/, 'sava']];
    for (var i = 0; i < T.length; i++) if (h && T[i][0].test(h)) return T[i][1];
    var A = [[/KAKAOTALK/i, 'kakao'], [/Instagram/i, 'insta'], [/Barcelona/i, 'threads'], [/FBAN|FBAV/i, 'fb'], [/BAND\//i, 'band'], [/NAVER\(/i, 'naver'], [/DaumApps/i, 'daum'], [/karrot|daangn/i, 'daangn']];
    for (var j = 0; j < A.length; j++) if (A[j][0].test(ua)) return A[j][1];
    return h ? 'etc' : 'direct';
  }
  var done = {};
  function hit(ev, f) {
    if (done[ev]) return; done[ev] = 1;
    var b = JSON.stringify({ id: id, ev: ev, f: f });
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/score/hit', new Blob([b], { type: 'application/json' }))) return; } catch (e) {}
    try { fetch('/api/score/hit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: b, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var u = a.href;
    if (/^tel:/.test(u)) hit('call'); else if (/^sms:/.test(u)) hit('sms');
    else if (/^https?:\/\/([^/]*\.)?(map\.naver\.com|map\.kakao\.com|maps\.google\.[a-z.]+|maps\.app\.goo\.gl)\//.test(u) || /^(nmap|kakaomap):/.test(u) || /place\.naver\.com\/[^?#]*\/location/.test(u)) hit('map'); // 플레이스 '오시는 길'도 길찾기
    else if (/^https?:\/\/([^/]*\.)?(place\.naver\.com|naver\.me|booking\.naver\.com)\//.test(u)) hit('place');
    else if (/^https?:/.test(u) && a.hostname !== location.hostname) hit('link');
  }, true);
  // 미리 불러오기만 한 화면은 빼고, 실제로 보일 때 한 번
  function see() { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', see); hit('view', from()); } }
  if (document.visibilityState === 'visible') setTimeout(see, 800); else document.addEventListener('visibilitychange', see);
})();
