/* 싸카 — 카톡으로 보내기 (무료)
 *
 * 1순위: 카카오 JavaScript SDK 공유 (카톡 친구/단톡방 선택 화면이 바로 뜸)
 *        → KAKAO_JS_KEY 에 카카오디벨로퍼스 [플랫폼 키 > JavaScript 키] 를 넣으면 켜짐
 * 2순위: 휴대폰 기본 공유창 (navigator.share) — 키 없이도 동작, 목록에서 카카오톡 선택
 * 3순위: 링크 복사
 */
(function () {
  var KAKAO_JS_KEY = '3a133064daebee3be143bc4a1a940c47';
  var SDK_URL = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.4/kakao.min.js';
  // 싸바카드 설치하기 안내 화면 (홈 화면에 추가) — share.js 위치를 기준으로 app/ 주소를 만듦
  var SELF = (document.currentScript && document.currentScript.src) || '';
  var INSTALL_URL = SELF ? SELF.replace(/js\/share\.js.*$/, 'app/?install=1') : new URL('/app/?install=1', location.href).href;

  function meta(prop) {
    var el = document.querySelector('meta[property="' + prop + '"]');
    return el ? el.getAttribute('content') : '';
  }

  function cardInfo(extra) {
    var url = (extra && extra.url) || meta('og:url') || location.href;
    return {
      title: (extra && extra.title) || meta('og:title') || document.title,
      description: ((extra && extra.description) || meta('og:description') || '').replace(/\n/g, ' '),
      imageUrl: (extra && extra.imageUrl) || meta('og:image'),
      imageWidth: extra && extra.imageWidth, imageHeight: extra && extra.imageHeight,
      url: url
    };
  }

  function notify(msg) {
    if (window.SsakaToast) window.SsakaToast(msg); else alert(msg);
  }

  function copyLink(url) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(function () {
        notify('링크를 복사했어요. 카톡 대화방에 붙여넣기 하세요');
      }, function () { prompt('아래 링크를 복사하세요', url); });
    } else {
      prompt('아래 링크를 복사하세요', url);
    }
  }

  var sdkReady = null;
  function loadKakao() {
    if (!KAKAO_JS_KEY) return Promise.reject(new Error('no key'));
    if (sdkReady) return sdkReady;
    sdkReady = new Promise(function (resolve, reject) {
      if (window.Kakao) return resolve(window.Kakao);
      var s = document.createElement('script');
      s.src = SDK_URL;
      s.crossOrigin = 'anonymous';
      s.onload = function () { resolve(window.Kakao); };
      s.onerror = reject;
      document.head.appendChild(s);
    }).then(function (Kakao) {
      if (!Kakao.isInitialized()) Kakao.init(KAKAO_JS_KEY);
      return Kakao;
    });
    return sdkReady;
  }

  // 비상 스위치: 카카오가 싸바 앱을 막으면 /share-mode.json 의 "kakao" 를 false 로 바꿔 올림
  // → 모든 "카톡으로 보내기"가 카카오 공유 기능 대신 휴대폰 공유 창(카톡 선택)으로 감
  var kakaoOn = true;
  try { fetch('/share-mode.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j && j.kakao === false) kakaoOn = false; }).catch(function () {}); } catch (e) {}
  function nativeShare(c) {
    var text = c.title + (c.description ? '\n' + c.description : '');
    if (navigator.share) {
      navigator.share({ title: c.title, text: text, url: c.url })
        .catch(function (e) { if (e && e.name !== 'AbortError') copyLink(c.url); });
    } else {
      copyLink(c.url);
    }
  }
  function shareToKakao(extra) {
    var c = cardInfo(extra);
    if (!kakaoOn) { nativeShare(c); return; }
    // 카톡 말풍선은 가운데를 정사각형에 가깝게 잘라 보여줘서, 기본 공유 그림은 정사각형으로 바꿔 보냄
    if (/ssaka-share\.png/.test(c.imageUrl || '')) { c.imageUrl = c.imageUrl.replace(/ssaka-share\.png(\?[^#]*)?/, 'ssaka-square.png?v=1'); c.imageWidth = 800; c.imageHeight = 800; }
    if (/eodiya-(ask|here|reply2)\.png/.test(c.imageUrl || '')) { c.imageWidth = 1000; c.imageHeight = 600; }
    // 남산타워 사진은 납작한 2:1 — 말풍선이 작게 나옴
    if (/today-share\.jpg/.test(c.imageUrl || '')) { c.imageWidth = 800; c.imageHeight = 400; }
    loadKakao().then(function (Kakao) {
      var content = {
        title: c.title,
        description: c.description,
        imageUrl: c.imageUrl,
        link: { mobileWebUrl: c.url, webUrl: c.url }
      };
      if (c.imageWidth && c.imageHeight) { content.imageWidth = c.imageWidth; content.imageHeight = c.imageHeight; }
      if (!c.description) delete content.description;
      // 버튼 없이: 말풍선 전체를 누르면 열림 (카톡이 기본 버튼을 붙이면 buttonTitle 이 이름이 됨)
      if (extra && extra.noButtons) {
        Kakao.Share.sendDefault({ objectType: 'feed', content: content, buttonTitle: extra.buttonTitle || '열어 보기' });
        return;
      }
      Kakao.Share.sendDefault({
        objectType: 'feed',
        content: content,
        buttons: [
          { title: (extra && extra.buttonTitle) || '카드 열기', link: { mobileWebUrl: c.url, webUrl: c.url } }
        ].concat(window.SAVA_QUIET ? [] : [
          { title: (extra && extra.installTitle) || '싸바카드 설치하기', link: { mobileWebUrl: (extra && extra.installUrl) || INSTALL_URL, webUrl: (extra && extra.installUrl) || INSTALL_URL } }
        ])
      });
    }).catch(function () { nativeShare(c); });
  }

  // 미리 불러두면 버튼 누를 때 빠름
  window.SsakaKakaoKey = KAKAO_JS_KEY;
  if (KAKAO_JS_KEY) loadKakao().catch(function () {});

  // ---------- 문자로 보내기 ----------
  // 안드로이드 크롬: 전화번호부에서 여러 명 고르기 → 문자 앱
  // 아이폰: 문자 앱이 열리고, 받는 사람 칸의 (+)로 연락처에서 고르기
  var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function smsLink(numbers, body) {
    var to = (numbers || []).map(function (n) { return String(n).replace(/[^\d+]/g, ''); }).filter(Boolean).join(isIOS ? ',' : ';');
    return 'sms:' + (isIOS ? (to ? '/open?addresses=' + to + '&' : '&') : to + '?') + 'body=' + encodeURIComponent(body);
  }
  function shareBySms(extra) {
    var c = cardInfo(extra);
    var body = c.title + (c.description ? '\n' + c.description : '') + '\n' + c.url;
    var picker = navigator.contacts && navigator.contacts.select;
    if (picker && !isIOS) {
      navigator.contacts.select(['name', 'tel'], { multiple: true }).then(function (list) {
        var nums = [];
        (list || []).forEach(function (p) { if (p.tel && p.tel[0]) nums.push(p.tel[0]); });
        location.href = smsLink(nums, body);
      }).catch(function () { location.href = smsLink([], body); });
    } else {
      notify('문자 앱에서 받는 사람 (+)를 눌러 연락처에서 고르세요');
      setTimeout(function () { location.href = smsLink([], body); }, 600);
    }
  }

  // ---------- 604 (12-01 대표님 ㅇㅋ): 카톡 말풍선 그림에 제목 옆 '🙋 참석' 탭 모양 (그림이라 따로 눌리진 않음 — 어디를 눌러도 카드가 열림) ----------
  //   x = 왼쪽 끝, cy = 가운데 높이, h = 높이 · light: 밝은 바탕용(금빛) · 돌려주는 값 = 너비
  //   12-09: 가입 신청 카드는 '✍️ 가입' (SsakaRsvpLabel('✍️ 가입'))
  var PILL = '🙋 참석';
  window.SsakaRsvpLabel = function (t) { PILL = t || '🙋 참석'; };
  function rsvpPillW(cx, h) { cx.save(); cx.font = '800 ' + Math.round(h * .5) + 'px -apple-system,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif'; var w = cx.measureText(PILL).width + h * .9; cx.restore(); return Math.round(w); }
  function rsvpPill(cx, x, cy, h, gold) {
    var w = rsvpPillW(cx, h);
    cx.save(); cx.shadowColor = 'rgba(0,0,0,.28)'; cx.shadowBlur = Math.round(h * .25); cx.shadowOffsetY = Math.round(h * .06);
    cx.fillStyle = gold ? '#F2D7A6' : '#ffffff'; cx.beginPath(); if (cx.roundRect) cx.roundRect(x, cy - h / 2, w, h, h / 2); else cx.rect(x, cy - h / 2, w, h); cx.fill();
    cx.shadowColor = 'transparent'; cx.fillStyle = gold ? '#7B2D29' : '#B3132B'; cx.font = '800 ' + Math.round(h * .5) + 'px -apple-system,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif';
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(PILL, x + w / 2, cy + h * .03); cx.restore();
    return w;
  }
  window.SsakaRsvpPill = rsvpPill; window.SsakaRsvpPillW = rsvpPillW;
  // ---------- 12-01 사진 없는 카드의 카톡 말풍선 그림: 와인 장미 바탕 + 흰 큰 제목 + 일시 (만들기·카드 안 전달하기 같이 씀) ----------
  var titleImgCache = {}, titleImgWork = {};
  function titleImg(card) {
    var ttl = String(card.title || '').replace(/\s+/g, ' ').trim(); if (!ttl || !KAKAO_JS_KEY) return Promise.resolve(null);
    var key = ttl + '|' + (card.subtitle || '') + (card.rsvp ? '|r' + PILL : ''); if (titleImgCache[key]) return Promise.resolve(titleImgCache[key]);
    // 12-01: 미리 만들기 시작한 그림이 아직 올라가는 중이면 새로 만들지 않고 그걸 기다림
    var work = titleImgWork[key] || (titleImgWork[key] = new Promise(function (ok) {
      var cv = document.createElement('canvas'); cv.width = 800; cv.height = 800; var cx = cv.getContext('2d');
      var g = cx.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, '#7B2D29'); g.addColorStop(.3, '#903733'); g.addColorStop(.65, '#9D4845'); g.addColorStop(1, '#AF5C58');
      cx.fillStyle = g; cx.fillRect(0, 0, 800, 800);
      cx.strokeStyle = 'rgba(242,215,166,.6)'; cx.lineWidth = 3; cx.strokeRect(36, 36, 728, 728);
      var F = function (w, px) { return w + ' ' + px + 'px -apple-system,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif'; };
      var fs = 92, lines;
      var MW = 640, PH = 70, PG = 18;
      var wrap = function () { cx.font = F(900, fs); var out = [], cur = ''; ttl.split(' ').forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (cx.measureText(t).width <= MW) { cur = t; return; } if (cur) out.push(cur); cur = ''; for (var i = 0; i < w.length; i++) { var u = cur + w[i]; if (cur && cx.measureText(u).width > MW) { out.push(cur); cur = w[i]; } else cur = u; } }); if (cur) out.push(cur); return out; };
      lines = wrap();
      // 604: 참석 받는 모임 카드 — 마지막 줄 옆에 '🙋 참석' 자리가 없으면 줄 폭을 줄여 다시 나눔
      var pw = card.rsvp ? rsvpPillW(cx, PH) : 0, lastFit = function () { cx.font = F(900, fs); return cx.measureText(lines[lines.length - 1]).width + PG + pw <= 660; };
      if (pw && !lastFit()) { MW = 660 - PG - pw; lines = wrap(); } while (lines.length > 3 && fs > 56) { fs -= 8; lines = wrap(); } if (lines.length > 3) { lines = lines.slice(0, 3); lines[2] = lines[2].slice(0, -1) + '…'; }
      var lh = Math.round(fs * 1.22), sub = String(card.subtitle || '').replace(/\s+/g, ' ').trim(), top = 400 - (lh * lines.length + (sub ? 70 : 0)) / 2;
      cx.textAlign = 'center'; cx.textBaseline = 'top'; cx.fillStyle = '#F2D7A6'; cx.font = F(700, 28); cx.fillText('S A V E   T H E   D A T E', 400, top - 70);
      cx.fillStyle = '#fff'; cx.shadowColor = 'rgba(0,0,0,.35)'; cx.shadowBlur = 12; cx.font = F(900, fs);
      lines.forEach(function (l, i) {
        if (pw && i === lines.length - 1) { // 마지막 줄 + 참석 탭을 한 덩어리로 가운데
          var lw = cx.measureText(l).width, x0 = 400 - (lw + PG + pw) / 2; cx.textAlign = 'left'; cx.fillText(l, x0, top + i * lh); cx.textAlign = 'center';
          cx.shadowBlur = 0; rsvpPill(cx, x0 + lw + PG, top + i * lh + fs * .56, PH, true); cx.shadowBlur = 12; cx.font = F(900, fs); cx.fillStyle = '#fff';
        } else cx.fillText(l, 400, top + i * lh);
      });
      cx.shadowBlur = 0;
      if (sub) { cx.fillStyle = '#FBE3E1'; cx.font = F(700, 40); var y = top + lines.length * lh + 26; while (sub && cx.measureText(sub).width > 680) sub = sub.slice(0, -1); cx.fillText(sub, 400, y); }
      cx.fillStyle = 'rgba(242,215,166,.85)'; cx.font = F(700, 24); cx.fillText('🍒 싸바카드', 400, 718);
      cv.toBlob(ok, 'image/jpeg', 0.9);
    }).then(function (blob) {
      if (!blob) return null;
      var f = new File([blob], 'sava-title.jpg', { type: 'image/jpeg' }), list = [f];
      try { var dt = new DataTransfer(); dt.items.add(f); list = dt.files; } catch (e) {}
      return loadKakao().then(function (Kakao) { return Kakao.Share.uploadImage({ file: list }); }).then(function (res) {
        var info = (res && (res.infos || res)) || {}, url = info.original && info.original.url;
        return url ? (titleImgCache[key] = url.replace(/^http:/, 'https:')) : null;
      });
    }).catch(function () { return null; }).then(function (u) { delete titleImgWork[key]; return u; }));
    return Promise.race([work, new Promise(function (ok) { setTimeout(function () { ok(null); }, 8000); })]);
  }
  window.SsakaTitleImg = titleImg;
  // 마지막 안전판(카카오에 그림 올리기가 끝내 안 될 때): 기본 '싸카' 그림 대신 '모임 공지'·'우리 영업장' 그림 (예시 글이 없는 그림)
  window.SsakaTplImg = function (card) {
    card = card || {}; var d = String(card.design || '');
    var k = card.shopq || /^shop-|^(restaurant|cafe|beauty|shop|academy|tutor)-/.test(d) ? 'card-share-shop' : card.meet || /^(meet|club|alumni|party|event)-/.test(d) ? 'card-share-meet' : 'card-share';
    return 'https://sava.kr/img/' + k + '.jpg?v=1';
  };
  window.SsakaShare = shareToKakao;
  window.SsakaSms = shareBySms;
  window.SsakaKakao = loadKakao; // 사진 올리기 등 다른 카카오 기능에서 사용
})();
