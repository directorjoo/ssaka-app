/* 싸카 카드 뷰어
 *  ?d=<데이터>    — 만들기 화면(make/)에서 만든 카드. 카드 내용이 링크 안에 들어 있음 (서버 불필요)
 *  ?card=<이름>   — cards/<이름>.json 샘플 카드
 */
(function () {
  function skSoftBg(cx, im, X, Y, w, h) { // 11-29: 흐린 뒷사진 — 아이폰은 canvas filter(blur)가 안 먹어 또렷한 사진이 겹쳐 보였음 → 작게 줄였다 키워서 흐리게 (모든 폰 같게)
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, cb = Math.max(w / iw, h / ih) * 1.2;
    var mk = function (W, H) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(W)); c.height = Math.max(1, Math.round(H)); return c; };
    var a = mk(24, 24 * h / w), s = a.width / w, ac = a.getContext('2d'); ac.imageSmoothingEnabled = true;
    ac.drawImage(im, (a.width - iw * cb * s) / 2, (a.height - ih * cb * s) / 2, iw * cb * s, ih * cb * s);
    var b = mk(96, 96 * h / w), bc = b.getContext('2d'); bc.imageSmoothingEnabled = true; bc.imageSmoothingQuality = 'high'; bc.drawImage(a, 0, 0, b.width, b.height);
    cx.save(); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(b, X, Y, w, h); cx.fillStyle = 'rgba(0,0,0,.22)'; cx.fillRect(X, Y, w, h); cx.restore();
  }

  // ---------- 11-29 대표님 A안(576): 카드 안 [카톡으로 전달하기]도 말풍선 사진 아래쪽에 흰 큰 제목 ----------
  // 만들기에서 이미 제목 넣은 그림(card.ogb)은 그대로. 늦거나 실패하면 null → 예전처럼 사진만
  var bandCache = {};
  function bandTitle(cx, W, B, title, fs, rsvp) {
    title = String(title || '').replace(/\s+/g, ' ').trim(); if (!title) return;
    var pad = Math.round(fs * .6), maxW = W - pad * 2, lines = [], cur = '';
    var PH = Math.round(fs * .92), PG = Math.round(fs * .3), pw = rsvp && window.SsakaRsvpPillW ? SsakaRsvpPillW(cx, PH) : 0, fullW = maxW; // 604: 제목 옆 '🙋 참석'
    cx.save(); cx.font = '800 ' + fs + 'px -apple-system,"Apple SD Gothic Neo","Pretendard","Noto Sans KR",sans-serif';
    var wrapAll = function () { lines = []; cur = '';
    title.split(' ').forEach(function (w) {
      var t = cur ? cur + ' ' + w : w;
      if (cx.measureText(t).width <= maxW) { cur = t; return; }
      if (cur) lines.push(cur); cur = '';
      for (var i = 0; i < w.length; i++) { var x = cur + w[i]; if (cur && cx.measureText(x).width > maxW) { lines.push(cur); cur = w[i]; } else cur = x; }
    });
    if (cur) lines.push(cur);
    if (lines.length > 2) { var l2 = lines[1]; while (l2 && cx.measureText(l2 + '…').width > maxW) l2 = l2.slice(0, -1); lines = [lines[0], l2.trim() + '…']; }
    };
    wrapAll();
    if (pw && cx.measureText(lines[lines.length - 1]).width + PG + pw > fullW) { maxW = fullW - PG - pw; wrapAll(); }
    var lh = Math.round(fs * 1.2), bh = lh * lines.length + pad * 2.6, g = cx.createLinearGradient(0, B - bh, 0, B);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
    cx.fillStyle = g; cx.fillRect(0, B - bh, W, bh);
    cx.fillStyle = '#fff'; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.shadowColor = 'rgba(0,0,0,.55)'; cx.shadowBlur = Math.round(fs * .25);
    lines.forEach(function (ln, k) { cx.fillText(ln, pad, B - pad - (lines.length - 1 - k) * lh); });
    if (pw) { var lw = cx.measureText(lines[lines.length - 1]).width; cx.shadowBlur = 0; SsakaRsvpPill(cx, pad + lw + PG, B - pad - fs * .36, PH, false); }
    cx.restore();
  }
  function bandImage(card) {
    var src = /^https:/.test(card.og || '') ? card.og : /^https:/.test(card.image || '') ? card.image : '';
    if (!src || card.ogb || !card.title || !window.SsakaKakao || !window.HTMLCanvasElement) return Promise.resolve(null);
    var key = src + '|' + card.title + (card.roster ? '|r' : '');
    if (bandCache[key]) return Promise.resolve(bandCache[key]);
    var work = new Promise(function (ok, no) {
      var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { ok(im); }; im.onerror = no;
      im.src = src.indexOf(location.origin) === 0 ? src : '/api/pic?u=' + encodeURIComponent(src);
    }).then(function (im) {
      var S = 800, cv = document.createElement('canvas'); cv.width = S; cv.height = S;
      var cx = cv.getContext('2d'), iw = im.naturalWidth, ih = im.naturalHeight; cx.fillStyle = '#222'; cx.fillRect(0, 0, S, S);
      var ip = !card.og && Array.isArray(card.ip) ? card.ip : null, z = ip ? Math.min(4, Math.max(1, (+ip[0] || 100) / 100)) : 1;
      var px = ip && ip[1] != null ? +ip[1] / 100 : .5, py = ip && ip[2] != null ? +ip[2] / 100 : (card.og ? .5 : .4), full = ip && ip[3];
      if (full) skSoftBg(cx, im, 0, 0, S, S);
      var c = full ? Math.min(S / iw, S / ih) : Math.max(S / iw, S / ih), dw = iw * c, dh = ih * c, L = (S - dw) * px, T = (S - dh) * py, ox = S * px, oy = S * py;
      cx.drawImage(im, ox + (L - ox) * z, oy + (T - oy) * z, dw * z, dh * z);
      bandTitle(cx, S, S, card.title, 72, !!card.roster);
      return new Promise(function (ok) { cv.toBlob(ok, 'image/jpeg', 0.88); });
    }).then(function (blob) {
      if (!blob) return null;
      var f = new File([blob], 'sava-og.jpg', { type: 'image/jpeg' }), list = [f];
      try { var dt = new DataTransfer(); dt.items.add(f); list = dt.files; } catch (e) {}
      return window.SsakaKakao().then(function (Kakao) { return Kakao.Share.uploadImage({ file: list }); }).then(function (res) {
        var info = (res && (res.infos || res)) || {}, url = info.original && info.original.url;
        return url ? (bandCache[key] = { url: url.replace(/^http:/, 'https:'), w: 800, h: 800 }) : null;
      });
    }).catch(function () { return null; });
    return Promise.race([work, new Promise(function (ok) { setTimeout(function () { ok(null); }, 6000); })]);
  }
  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

  // 11-26 초대 카드: 본문을 다시 그려도 참석 명단(회비·사진첩) 자리는 그대로 옮겨 둠
  function keepSlot(from, to) {
    var ns = to && to.querySelector && to.querySelector('.sk-ro-slot');
    if (!from || !ns) return;
    while (from.firstChild) ns.appendChild(from.firstChild);
  }

  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') el.className = attrs[k];
      else if (k === 'text') el.textContent = attrs[k];
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), attrs[k]);
      else el.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) el.appendChild(c); });
    return el;
  }

  window.SsakaToast = function (m) { toast(m); };
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove('show'); }, 2000);
  }

  // 링크에 들어온 주소는 http/https 만 허용 (javascript: 등 차단)
  function safeUrl(u) {
    if (!u) return '';
    try {
      var x = new URL(String(u), location.href);
      return (x.protocol === 'https:' || x.protocol === 'http:') ? x.href : '';
    } catch (e) { return ''; }
  }

  function telHref(phone) { return 'tel:' + String(phone).replace(/[^\d+]/g, ''); }

  function smsHref(phone, body) {
    var num = String(phone).replace(/[^\d+]/g, '');
    return 'sms:' + num + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(body);
  }

  function copyText(text) {
    function legacy() { return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    }); }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(legacy);
    return legacy();
  }

  // 지도 검색어: "서울 강남구 신사동 609-1 지하1층 (압구정역 3번출구 50m)" → 괄호 설명은 빼고 검색
  function searchQuery(p) {
    var q = String(p.name || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    return q || String(p.name || '');
  }
  function hasCoords(p) { return isFinite(parseFloat(p.lat)) && isFinite(parseFloat(p.lng)); }
  function kakaoMapUrl(p) {
    if (!hasCoords(p)) return 'https://map.kakao.com/link/search/' + encodeURIComponent(searchQuery(p));
    return 'https://map.kakao.com/link/to/' + encodeURIComponent(p.name) + ',' + p.lat + ',' + p.lng;
  }
  function naverMapUrl(p) {
    // 앱이 있으면 앱, 없으면 사용자가 아래 웹 링크를 이용
    var app = '&appname=' + encodeURIComponent(location.hostname || 'ssaka');
    if (!hasCoords(p)) return 'nmap://search?query=' + encodeURIComponent(searchQuery(p)) + app;
    return 'nmap://route/public?dlat=' + p.lat + '&dlng=' + p.lng +
      '&dname=' + encodeURIComponent(p.name) + app;
  }
  function naverWebUrl(p) {
    return 'https://map.naver.com/p/search/' + encodeURIComponent(searchQuery(p));
  }

  function sendMyLocation(card) {
    var guardian = card.guardianPhone || (card.contact && card.contact.phone);
    if (!navigator.geolocation) { toast('이 브라우저는 위치를 지원하지 않아요'); return; }
    toast('위치를 확인하는 중…');
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude.toFixed(6), lng = pos.coords.longitude.toFixed(6);
      var link = 'https://map.naver.com/p/directions/-/' + lng + ',' + lat + ',' + encodeURIComponent('지금 여기') + '/-/transit'; // 11-29 대표님: 기본 지도는 네이버지도
      var msg = (card.locationMessage || '나 지금 여기야!') + '\n' + link;
      if (guardian) {
        location.href = smsHref(guardian, msg);
      } else {
        copyText(msg).then(function () { toast('내 위치 링크를 복사했어요. 카톡에 붙여넣기 하세요'); });
      }
    }, function () {
      toast('위치 권한이 없어요. 바로 전화를 걸어주세요');
    }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 });
  }

  function render(card) {
    var pristine = JSON.parse(JSON.stringify(card));
    var c = card.contact || {};
    card.image = safeUrl(card.image);
    card.video = safeUrl(card.video);
    card.gallery = (Array.isArray(card.gallery) ? card.gallery : []).map(safeUrl).filter(Boolean).slice(0, 10);
    if (c.url) c.url = safeUrl(c.url);
    if (c.address && c.address.street) card.body = (card.body || []).concat(['📍 ' + c.address.street]);
    document.title = card.title ? card.title + ' · 싸바' : '싸바';

    var D = window.SsakaDesigns;
    var design = D ? (D.forCard ? D.forCard(card) : (D.get(card.design) || D.fallback(card))) : null;

    function onSave() {
      // 만들기 화면의 미리보기 안에서는 휴대폰이 저장을 막음
      if (window.self !== window.top) { toast('미리보기에선 저장이 안 돼요. "새 창에서 열어보기"로 확인하세요'); return; }
      // 카톡 안에서는 저장이 막혀 있으므로 사파리·크롬으로 넘겨서 저장
      if (window.SsakaInApp && SsakaInApp.isKakao) {
        toast('저장하려고 사파리(크롬)로 열어요');
        setTimeout(function () { SsakaInApp.openExternal(SsakaInApp.withSaveFlag()); }, 300);
        return;
      }
      try {
        var how = SsakaVCard.download(c);
        toast(how === 'ios' ? '연락처 화면에서 "새로운 연락처 생성"을 누르세요' : '내려받은 연락처 파일을 열어 저장하세요');
      } catch (e) { toast('저장하지 못했어요: ' + e.message); }
    }

    var ctx = {
      preview: window.self !== window.top,
      tel: telHref,
      mapUrls: function (p) {
        return {
          kakao: kakaoMapUrl(p),
          // 폰은 네이버지도 앱, 노트북·맥북은 바로 네이버지도 웹
          naver: /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? naverMapUrl(p) : naverWebUrl(p),
          google: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.lat && p.lng ? p.lat + ',' + p.lng : (p.name || '')),
          onNaver: function () {
            if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) return;
            // 네이버지도 앱이 없으면 1.5초 뒤 웹으로
            var t = setTimeout(function () { location.href = naverWebUrl(p); }, 1500);
            window.addEventListener('pagehide', function () { clearTimeout(t); }, { once: true });
          }
        };
      },
      onSave: onSave,
      onCopy: function () {
        copyText(card.copy.value)
          .then(function () { var acct = /\d{2,}[-\s]?\d{2,}[-\s]?\d{2,}/.test(card.copy.value) && !/^https?:/.test(card.copy.value); toast(acct ? '💰 계좌를 복사했어요! 은행 앱에서 붙여넣기 하세요' : '복사했어요: ' + card.copy.value); try { navigator.vibrate && navigator.vibrate(40); } catch (e) {} })
          .catch(function () { toast('복사하지 못했어요'); });
      },
      onLocation: function () { sendMyLocation(card); },
      onShare: function () {
        // 12-01 🐛 고침: 사진 없는 카드는 기본 '싸카' 그림이 나가던 것 → 제목 그림을 그 자리에서 만들어 보냄, 우리 사이트 사진(/img/…)은 https 주소로
        //   그래도 안 되면 '모임 공지'·'우리 영업장' 그림 — 카드 전달에선 '싸카' 그림 안 씀
        var ownImg = /^\/(img|pics)\//.test(card.image || '') ? 'https://sava.kr' + card.image : String(card.image || '').indexOf(location.origin + '/img/') === 0 || String(card.image || '').indexOf(location.origin + '/pics/') === 0 ? 'https://sava.kr' + card.image.slice(location.origin.length) : '';
        var hasPic = /^https:/.test(card.og || '') || /^https:/.test(card.image || '') || !!ownImg;
        Promise.all([shortHere(), bandImage(card), hasPic || !window.SsakaTitleImg ? null : SsakaTitleImg({ title: card.title, subtitle: card.subtitle || '', rsvp: !!card.roster })]).then(function (r) {
          var u = r[0], im = r[1], tt = r[2], tpl = window.SsakaTplImg ? SsakaTplImg(card) : '';
          var o = { title: card.title, description: card.subtitle || '', url: u };
          if (card.roster) o.buttonTitle = card.roster.j ? '✍️ 가입 신청하기' : '🙋 참석하기'; // 604: 누르면 카드가 열림
          if (im) { o.imageUrl = im.url; o.imageWidth = im.w; o.imageHeight = im.h; }
          else if (/^https:/.test(card.og || '')) { o.imageUrl = card.og; if (card.ogb) { o.imageWidth = 800; o.imageHeight = 800; } } // 11-29: 맞춘 모양 그대로(og)
          else if (/^https:/.test(card.image || '')) o.imageUrl = card.image;
          else if (ownImg) o.imageUrl = ownImg;
          else if (tt) { o.imageUrl = tt; o.imageWidth = 800; o.imageHeight = 800; }
          else if (tpl) { o.imageUrl = tpl; o.imageWidth = 800; o.imageHeight = 800; }
          if (window.SsakaShare) window.SsakaShare(o);
        });
      },
      onBand: function () {
        shortHere().then(function (u) {
          var body = (card.title || '') + (card.subtitle ? '\n' + card.subtitle : '') + '\n' + u;
          location.href = 'https://band.us/plugin/share?body=' + encodeURIComponent(body) + '&route=' + encodeURIComponent(u);
        });
      },
      onLink: function () {
        shortHere().then(function (u) { copyText(u).then(function () { toast('링크를 복사했어요. 원하는 곳에 붙여 넣으세요'); }).catch(function () { toast('복사하지 못했어요'); }); });
      },
      onSms: function () {
        shortHere().then(function (u) {
          if (window.SsakaSms) window.SsakaSms({ title: card.title, description: card.subtitle || '', url: u });
        });
      },
      onReserve: function () {
        if (window.self !== window.top) { toast('미리보기에선 예약 창만 보여드려요'); }
        SsakaReserve.open(card, root, { toast: toast, copy: copyText, sms: smsHref });
      },
      onRsvp: function () { openRsvp(card, root); },
      makeHref: new URL('../make/', location.href).href
    };

    var root = SsakaRender.build(card, design, ctx);
    // 산악회·동문회 공지: 참석 명단 (신청·번호 자동·카톡용 복사)
    if (card.roster && card.roster.j && window.SsakaRsvpLabel) SsakaRsvpLabel('✍️ 가입'); // 12-09 가입 신청 카드: 말풍선 그림 탭 '✍️ 가입'
    if (card.roster && window.SsakaRoster) { try { SsakaRoster.mount(card, root, toast); } catch (e) {} }
    // 모임 회비 (11-23): 계좌·카카오페이 + 입금 체크(모임 연 분만 봄, 미납 알림 없음)
    if (card.dues && window.SsakaDues) { try { SsakaDues.mount(card, root, toast); } catch (e) {} }
    // 모임 사진첩 (11-23): 모임 뒤 단톡방 사람들이 사진을 한 곳에
    if (card.album && window.SsakaAlbum) { try { SsakaAlbum.mount(card, root, toast); } catch (e) {} }
    // 11-27 대표님: 수정하기에서 칸마다 ✕ 빼기 (만들기 화면 미리보기 안에서만)
    try {
      var PEx = window.self !== window.top && window.parent.SavaPreviewEdit;
      if (PEx) {
        var XS = [['.sk-album', 'album', '사진첩'], ['.sk-dues', 'dues', '회비'], ['.sk-roster', 'roster', '참석 명단'], ['.sk-greet', 'greet', '인사말'], ['.sk-info', 'info', card.shopq ? '영업시간·전화·주소' : '일시·장소'], ['.sk-menu', 'menu', '메뉴·가격'], ['.sk-gal', 'gal', '사진들'], ['.sk-sched', 'sched', '일정'], ['.sk-more-info', 'more', '자세한 안내'], ['.sk-links', 'links', '바로가기 링크'], ['.sk-cap', 'cap', '사진 설명'], ['.sk-video', 'video', '영상'], ['.sk-copybox', 'copy', '복사 칸']];
        var addX = function () {
          XS.forEach(function (x) {
            Array.prototype.forEach.call(root.querySelectorAll(x[0]), function (n) {
              // 12-01 대표님: ✕ 빼기 탭은 없앰 — 안 적은 칸은 카드에서 저절로 빠짐 (고칠 수 있는 곳 점선 표시만 남김)
              n.classList.add('sk-xable');
            });
          });
        };
        addX();
        var xT = null; new MutationObserver(function () { clearTimeout(xT); xT = setTimeout(addX, 60); }).observe(root, { childList: true, subtree: true });
      }
    } catch (e) {}
    // ---------- 손님 반응 숫자: 열람·버튼 '횟수'만 보냄 (만든 사람 본인 화면은 빼고) ----------
    var statKey = (function () { var q = new URLSearchParams(location.search); return q.get('s') ? { s: q.get('s') } : (q.get('d') || window.__ssakaD) ? { d: q.get('d') || window.__ssakaD } : null; })();
    function isMine() {
      try { var dq = new URLSearchParams(location.search).get('d') || window.__ssakaD; return !!(dq && window.SsakaStore && SsakaStore.mine().some(function (x) { try { return new URL(x.url).searchParams.get('d') === dq || x.url.indexOf(dq) >= 0; } catch (e) { return false; } })); } catch (e) { return false; }
    }
    function hit(ev) {
      if (!statKey || window.self !== window.top || isMine()) return;
      var body = JSON.stringify(Object.assign({ ev: ev }, statKey)), u = new URL('../api/stats', location.href).href;
      try { if (navigator.sendBeacon && navigator.sendBeacon(u, new Blob([body], { type: 'application/json' }))) return; } catch (e) {}
      try { fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: body, keepalive: true }); } catch (e) {}
    }
    hit('view');
    // 이상한 카드 신고 (만든 사람 화면엔 안 보임)
    if (statKey && window.self === window.top && !isMine()) {
      var rp = document.createElement('button'); rp.type = 'button'; rp.className = 'sk-report'; rp.textContent = '🚩 이상한 카드 신고';
      rp.addEventListener('click', function () {
        var why = prompt('어떤 문제인가요? (예: 도박·대출 광고, 사기, 욕설)');
        if (why === null) return;
        fetch(new URL('../api/report', location.href).href, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({ why: why }, statKey)) })
          .then(function () { toast('신고했어요. 확인할게요 🙏'); rp.disabled = true; }).catch(function () { toast('잠시 뒤 다시 눌러 주세요'); });
      });
      setTimeout(function () { (root.querySelector('.sk-make') || root).insertAdjacentElement('afterend', rp); }, 0);
    }
    root.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.sk-act, .sk-mapbtn, .sk-share, .sk-sms, .sk-band, .sk-link, .sk-lk, .sk-sos-call, .sk-call');
      if (!t) return;
      var c = t.className || '', ev = '';
      if (/sk-mapbtn/.test(c)) ev = /네이버/.test(t.textContent) ? 'navermap' : /구글/.test(t.textContent) ? 'googlemap' : 'kakaomap';
      else if (/sk-band|sk-link\b/.test(c) && !/sk-lk/.test(c)) ev = 'share';
      else if (/sk-lk/.test(c)) ev = 'outlink';
      else if (/sk-share/.test(c)) ev = 'share';
      else if (/sk-sms/.test(c)) ev = 'sms';
      else if (/sk-sos-call|sk-call/.test(c)) ev = 'call';
      else { var m = c.match(/sk-(map|reserve|rsvp|save|copy)\b/); if (m) ev = m[1]; }
      if (ev) hit(ev);
    }, true);
    // 받은 카드함에 기록 (만들기 화면 미리보기는 제외)
    if (window.SsakaStore && window.self === window.top && /[?&][ds]=/.test(location.search)) SsakaStore.saveInbox(card, location.href);
    // 만들기 화면 미리보기: 글자를 눌러 바로 고치기
    try {
      var PE = window.self !== window.top && window.parent.SavaPreviewEdit;
      if (PE) {
        root.classList.add('sk-pe');
        // 11-29 템플릿: 예시 글을 고치기 시작하면 흐림을 바로 풂
        root.addEventListener('input', function (e) { var x = e.target && e.target.closest && e.target.closest('.sk-ex'); if (x) x.classList.remove('sk-ex'); }, true);
        // 만들기 화면의 [✏️ 수정하기] 를 누르면 고칠 수 있는 곳을 점선으로 보여 줌 (다시 그려도 유지)
        var el2 = function (t, c) { var x = document.createElement(t); x.className = c; return x; };
        window.SavaPreviewMode = function (on) { root.classList.toggle('sk-pe-on', !!on); };
        try { if (window.parent.SavaEditOn && window.parent.SavaEditOn()) root.classList.add('sk-pe-on'); } catch (e) {}
        // 11-27 대표님: 수정하기는 미리보기에서 바로 — 고르는 줄 위에 글씨 −/＋ 가 뜸 (그 줄만 커지고 작아짐)
        //   글씨 자리: 0 제목 · 1 일시(부제목) · 2 그 밖에 알릴 말 · 3 인사말 · 5 장소 · 6 회비 · 7 계좌 · 8 준비물 · 9 특별당부
        var FIX = card.shopq ? { '영업시간': 1, '전화': 4, '주소': 5 } : { '일시': 1, '날짜': 1, '시간': 1, '장소': 5, '회비': 6, '계좌': 7, '준비물': 8, '특별당부': 9 };
        var fsBar = function (anchor, ix, nodes) {
          if (ix == null) return null;
          var bar = h('div', { class: 'sk-fsbar' });
          bar.appendChild(h('b', { text: '글씨' }));
          [['−', -1], ['＋', 1]].forEach(function (x) {
            var bt = h('button', { type: 'button', text: x[0] });
            bt.addEventListener('mousedown', function (m) { m.preventDefault(); });
            bt.addEventListener('click', function (m) {
              m.preventDefault(); m.stopPropagation();
              nodes.forEach(function (n) { var px = parseFloat(getComputedStyle(n).fontSize); if (px) n.style.fontSize = Math.max(10, Math.min(64, px * (x[1] > 0 ? 1.12 : 0.89))).toFixed(1) + 'px'; });
              PE('fs', ix, String(x[1]), '');
            });
            bar.appendChild(bt);
          });
          anchor.insertAdjacentElement('beforebegin', bar);
          return bar;
        };
        // 11-29 23:10 대표님(캡처): 칸을 누르면 그 자리 작은 칸 대신 카드 위에 큰 입력창 — 글씨 크게, 왼쪽부터 차례로 써짐
        //   예시 글이면 빈 칸에 예시를 흐리게 보여 줌 (그냥 쓰면 바로 내 글). 글씨 −/＋ 는 창 안에
        // 12-01 대표님: 어느 칸을 눌러도 글쓰기 창은 늘 같은 자리(화면 맨 위, 머리 띠 바로 아래)에 — 아래로 내려가 찾아 헤매지 않게
        //   만들기 화면을 미리보기 폰 맨 위가 보이게 먼저 올리고, 창은 미리보기 안 맨 위에 붙임
        var placeBig = function (wrap) {
          try {
            var fe = window.frameElement, P = window.parent; if (!fe || !P) return;
            var pd = P.document, hb = 0, W = P.innerWidth || 360;
            var headBottom = function () {
              var b = 0;
              [W * .25, W * .5, W * .75].forEach(function (x) {
                (pd.elementsFromPoint ? pd.elementsFromPoint(x, 4) : []).forEach(function (el) {
                  for (var e = el; e && e !== pd.body && e !== pd.documentElement; e = e.parentElement) {
                    if (e === fe) return;
                    var ps = P.getComputedStyle(e).position;
                    if (ps === 'fixed' || ps === 'sticky') { var r = e.getBoundingClientRect(); if (r.top <= 4 && r.bottom < (P.innerHeight || 700) * .4) b = Math.max(b, r.bottom); return; }
                  }
                });
              });
              return b;
            };
            hb = headBottom();
            // 617 12-03 ②: 틀이 카드 길이만큼이면(만들기 pv-tall) 화면을 움직이지 않고 지금 보이는 자리에 창을 띄움 (--pvt·--pvh는 만들기가 넣어 줌)
            if (document.documentElement.classList.contains('pv-tall-in')) {
              if (P.pvVis) P.pvVis();
              var vt = Math.max(fe.getBoundingClientRect().top, 0);
              wrap.style.paddingTop = (10 + Math.max(0, hb + 8 - vt)) + 'px';
              return;
            }
            var top = fe.getBoundingClientRect().top;
            if (Math.abs(top - (hb + 8)) > 2) P.scrollBy(0, top - (hb + 8));
            var t2 = fe.getBoundingClientRect().top, pad = Math.max(0, (headBottom() + 8) - t2);
            wrap.style.paddingTop = (10 + pad) + 'px';
          } catch (x) {}
        };
        var bigEdit = function (o) {
          var ob = document.querySelector('.sk-big'); if (ob) ob.remove();
          var wrap = el2('div', 'sk-big'), box = el2('div', 'sk-big-box');
          var hd = el2('div', 'sk-big-h'); hd.appendChild(h('b', { text: '✏️ ' + o.label }));
          if (o.fs) {
            var fsw = el2('span', 'sk-big-fs'); fsw.appendChild(h('small', { text: '카드 글씨' }));
            [['−', -1], ['＋', 1]].forEach(function (x) {
              var fb2 = h('button', { type: 'button', text: x[0] });
              fb2.addEventListener('mousedown', function (m) { m.preventDefault(); });
              fb2.addEventListener('click', function (m) { m.preventDefault(); m.stopPropagation(); o.fs(x[1]); });
              fsw.appendChild(fb2);
            });
            hd.appendChild(fsw);
          }
          var ta = document.createElement('textarea'); ta.className = 'sk-big-ta'; ta.rows = o.multi ? 4 : 2;
          ta.setAttribute('autocomplete', 'off'); ta.setAttribute('dir', 'ltr');
          if (o.ex) { ta.value = ''; ta.placeholder = '예시) ' + o.value; } else ta.value = o.value;
          var tip = el2('div', 'sk-big-tip'); tip.textContent = o.ex ? '예시 글이에요. 그대로 쓰시면 내 글로 바뀌어요.' : (o.multi ? '줄을 바꾸려면 엔터 · 다 쓰면 아래 ✓' : '다 쓰면 아래 ✓ (비우면 그 줄을 빼요)');
          var bts = el2('div', 'sk-big-bts');
          var no = h('button', { type: 'button', class: 'sk-big-no', text: '취소' }), ok = h('button', { type: 'button', class: 'sk-big-ok', text: '✓ 됐어요' });
          bts.appendChild(no); bts.appendChild(ok);
          box.appendChild(hd); box.appendChild(ta); box.appendChild(tip); box.appendChild(bts); wrap.appendChild(box);
          var fit = function () { ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight + 4, o.multi ? 140 : 96) + 'px'; };
          var shut = function () { wrap.remove(); };
          var finish = function () { var val = ta.value; shut(); if (o.ex && !val.trim()) return; o.done(val); };
          ta.addEventListener('input', fit);
          ta.addEventListener('keydown', function (k) { if (k.key === 'Enter' && !o.multi && !k.isComposing) { k.preventDefault(); finish(); } });
          ok.addEventListener('mousedown', function (m) { m.preventDefault(); });
          ok.addEventListener('click', function (m) { m.preventDefault(); finish(); });
          no.addEventListener('click', function (m) { m.preventDefault(); shut(); });
          wrap.addEventListener('click', function (m) { if (m.target === wrap) shut(); });
          document.body.appendChild(wrap); placeBig(wrap); fit();
          try { ta.focus({ preventScroll: true }); } catch (x) { ta.focus(); }
          try { var L = ta.value.length; ta.setSelectionRange(L, L); } catch (x) {}
        };
        // 11-29 23:37 대표님: 모임 공지 일시·장소·회비는 큰 창 하나에 세 칸 — 어느 줄을 눌러도 같은 창, 왼쪽부터 써짐
        var bigEditMany = function (fields, tapped) {
          var ob = document.querySelector('.sk-big'); if (ob) ob.remove();
          var wrap = el2('div', 'sk-big'), box = el2('div', 'sk-big-box');
          var hd = el2('div', 'sk-big-h'); hd.appendChild(h('b', { text: '✏️ 일시 · 장소 · 회비' })); box.appendChild(hd);
          var tas = [], first = null;
          fields.forEach(function (f) {
            var lb = el2('div', 'sk-big-lb'); lb.textContent = f.k; box.appendChild(lb);
            var ta = document.createElement('textarea'); ta.className = 'sk-big-ta sk-big-one'; ta.rows = 1;
            ta.setAttribute('autocomplete', 'off'); ta.setAttribute('dir', 'ltr');
            if (f.ex || !f.v) { ta.value = ''; ta.placeholder = f.v ? '예시) ' + f.v : (f.k === '일시' ? '예) 12월 3일(목) 오후 6시 30분' : f.k === '장소' ? '예) 압구정 순천만' : '예) 5만원'); } else ta.value = f.v;
            ta.addEventListener('keydown', function (k) {
              if (k.key !== 'Enter' || k.isComposing) return; k.preventDefault();
              var nx = tas[tas.indexOf(ta) + 1]; if (nx) nx.focus(); else finish();
            });
            box.appendChild(ta); tas.push(ta);
            if (f.k === tapped) first = ta;
          });
          var tip = el2('div', 'sk-big-tip'); tip.textContent = '흐린 글은 예시예요 · 엔터 = 다음 칸 · 비우면 그 줄을 빼요'; box.appendChild(tip);
          var bts = el2('div', 'sk-big-bts');
          var no = h('button', { type: 'button', class: 'sk-big-no', text: '취소' }), ok = h('button', { type: 'button', class: 'sk-big-ok', text: '✓ 됐어요' });
          bts.appendChild(no); bts.appendChild(ok); box.appendChild(bts); wrap.appendChild(box);
          var shut = function () { wrap.remove(); };
          var finish = function () {
            var out = {};
            fields.forEach(function (f, i) {
              var val = tas[i].value.replace(/\s+/g, ' ').trim();
              if ((f.ex || !f.v) && !val) return; // 예시·빈 칸을 그대로 두면 손대지 않음
              out[f.k] = val;
              if (f.row && val) { var vv = f.row.querySelector('.sk-info-v'); if (vv) vv.textContent = val; f.row.classList.remove('sk-ex'); }
            });
            shut();
            if (Object.keys(out).length) PE('infoMany', -1, 'all', JSON.stringify(out));
          };
          ok.addEventListener('mousedown', function (m) { m.preventDefault(); });
          ok.addEventListener('click', function (m) { m.preventDefault(); finish(); });
          no.addEventListener('click', function (m) { m.preventDefault(); shut(); });
          wrap.addEventListener('click', function (m) { if (m.target === wrap) shut(); });
          document.body.appendChild(wrap); placeBig(wrap);
          var go = first || tas[0];
          try { go.focus({ preventScroll: true }); } catch (x) { go.focus(); }
          try { var L = go.value.length; go.setSelectionRange(L, L); } catch (x) {}
        };
        var fsNodes = function (nodes, ix) { return ix == null ? null : function (d) { nodes.forEach(function (n) { var px = parseFloat(getComputedStyle(n).fontSize); if (px) n.style.fontSize = Math.max(10, Math.min(64, px * (d > 0 ? 1.12 : 0.89))).toFixed(1) + 'px'; }); PE('fs', ix, String(d), ''); }; };
        // 사진: 누르면 만들기 화면의 사진 바꾸기·키우기 창
        root.addEventListener('click', function (e) {
          var ph = e.target.closest('.sk-photo');
          if (!ph || e.target.closest('.sk-hidex')) return;
          e.preventDefault(); e.stopPropagation(); PE('pe', -1, 'photo', '');
        }, true);
        // 11-29 영업장: 메뉴·가격은 메뉴 칸만 그 자리에서 고침 ('메뉴 이름 가격' 한 줄에 하나)
        root.addEventListener('click', function (e) {
          var mb0 = card.shopq && e.target.closest('.sk-menu');
          if (!mb0 || e.target.closest('.sk-hidex')) return;
          e.preventDefault(); e.stopPropagation();
          // 12-01: 메뉴도 다른 칸과 같은 큰 글쓰기 창 (그 자리 작은 칸은 아래로 밀려 찾기 힘들었음)
          var msz = Array.prototype.slice.call(mb0.querySelectorAll('.sk-menu-r > span'));
          bigEdit({ label: '메뉴·가격 (한 줄에 하나)', multi: true, value: (pristine.menus || []).map(function (m) { return m.n + (m.p ? ' ' + m.p : ''); }).join('\n'), fs: fsNodes(msz, 6), done: function (val) { PE('menu', -1, 'all', val); } });
        }, true);
        root.addEventListener('click', function (e) {
          if (e.target.closest('.sk-info-cp, .sk-info-maplink, .sk-info-adr')) return; // 11-30: 주소 줄은 장소 찾기로 들어간 것이라 그 자리 고치기 없음 // 11-29: 줄 안의 [📍 길찾기]·[📋 복사]는 고치기 대신 그 단추대로 (네이버지도 열기)
          var t = e.target.closest('.sk-kick, .sk-title, .sk-sub, .sk-list li > span:last-child, .sk-list li, .sk-info-r');
          if (!t || t.isContentEditable) return;
          // 모임 공지: 일시·장소·회비·계좌·준비물·특별당부 줄은 그 칸 하나만 그 자리에서 고침 (내용 칸 전체가 열리지 않게)
          var own = t.closest('.sk-info-r[data-own]');
          if (own) {
            e.preventDefault(); e.stopPropagation();
            var vv = own.querySelector('.sk-info-v'); if (!vv || vv.isContentEditable) return;
            var k = own.dataset.k, sz = Array.prototype.slice.call(own.querySelectorAll('.sk-info-t > b, .sk-info-v, .sk-info-t > small'));
            var isEx = own.classList.contains('sk-ex');
            if (card.meet && !card.shopq && /^(일시|날짜|시간|장소|회비)$/.test(k)) {
              var tk = /^(날짜|시간)$/.test(k) ? '일시' : k;
              bigEditMany(['일시', '장소', '회비'].map(function (kk) {
                var r = root.querySelector('.sk-info-r[data-own][data-k="' + kk + '"]'), v0 = r && r.querySelector('.sk-info-v');
                return { k: kk, row: r, v: v0 ? v0.textContent.replace(/\s+/g, ' ').trim() : '', ex: !!(r && r.classList.contains('sk-ex')) };
              }), tk);
              return;
            }
            bigEdit({ label: k, value: vv.textContent.replace(/\s+/g, ' ').trim(), ex: isEx, fs: fsNodes(sz, FIX[k]), done: function (val) {
              var tx = val.replace(/\s+/g, ' ').trim();
              if (tx) { vv.textContent = tx; own.classList.remove('sk-ex'); }
              PE('info', -1, k, tx);
            } });
            return;
          }
          // 모임 공지 인사말: 인사말 칸만 고침
          var gl0 = (card.meet || card.shopq) && t.closest('.sk-greet');
          if (gl0) {
            e.preventDefault(); e.stopPropagation();
            // 12-01: 인사말도 큰 글쓰기 창 — 늘 같은 자리
            var gsz = Array.prototype.slice.call(gl0.querySelectorAll('li'));
            bigEdit({ label: '인사말', multi: true, value: (pristine.greet || []).join('\n'), ex: gl0.classList.contains('sk-ex'), fs: fsNodes(gsz, 3), done: function (val) {
              var gls = val.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
              pristine.greet = gls;
              gl0.innerHTML = ''; gls.forEach(function (l) { var li2 = document.createElement('li'); li2.className = 'sk-p'; li2.textContent = l; gl0.appendChild(li2); });
              gl0.classList.remove('sk-ex');
              PE('greet', -1, 'all', gls.join('\n'));
            } });
            return;
          }
          var li = t.closest('.sk-list li, .sk-info-r'), key, idx = -1, part = 'all';
          if (li) {
            // 내용은 한 칸에서 여러 줄을 한꺼번에 고침 (줄 추가·삭제·이어서 고치기)
            e.preventDefault(); e.stopPropagation();
            // 12-01: 내용 칸도 큰 글쓰기 창 — 늘 같은 자리
            var ul = li.closest('.sk-body') || li.parentNode, slot = ul.querySelector('.sk-ro-slot');
            bigEdit({ label: '내용 (한 줄에 하나)', multi: true, value: (pristine.body || []).join('\n'), done: function (val) {
              var lines = val.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
              pristine.body = lines;
              var tmp = SsakaRender.build(Object.assign({}, card, { body: lines }), design, ctx);
              var nl = tmp.querySelector('.sk-body') || tmp.querySelector('.sk-list:not(.sk-greet)') || el2('ul', 'sk-list');
              keepSlot(slot, nl); ul.replaceWith(nl);
              PE('bodyAll', -1, 'all', lines.join('\n'));
            } });
            return;
          }
          if (li) {
            key = 'body'; idx = Array.prototype.indexOf.call(li.parentNode.children, li);
            if (t === li && li.querySelector('span:last-child')) t = li.querySelector('span:last-child');
            if (t !== li) part = 'val';
          } else key = t.classList.contains('sk-title') ? 'title' : t.classList.contains('sk-kick') ? 'kick' : 'subtitle';
          e.preventDefault(); e.stopPropagation();
          var multi = key === 'title' || key === 'subtitle'; // 제목·부제목은 엔터 = 줄바꿈
          var LB = key === 'kick' ? '맨 위 한마디' : key === 'title' ? (card.shopq ? '가게 이름' : card.meet ? '모임 이름' : '제목') : (card.meet ? '일시' : '부제목');
          var cur = multi ? (t.innerText || '').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim() : t.textContent.replace(/\s+/g, ' ').trim();
          bigEdit({ label: LB, value: cur, multi: multi, ex: t.classList.contains('sk-ex'), fs: key === 'title' ? fsNodes([t], 0) : key === 'subtitle' ? fsNodes([t], 1) : null, done: function (val) {
            var txt = multi ? val.replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim() : val.replace(/\s+/g, ' ').trim();
            t.innerText = txt; if (txt) t.classList.remove('sk-ex');
            PE(key, idx, part, txt);
          } });
        }, true);
      }
    } catch (e) {}
    // 내가 만든 카드라면: 수정하기 · 복사해서 새로 만들기
    try {
      var dq = new URLSearchParams(location.search).get('d') || window.__ssakaD;
      var here = location.href.split('#')[0];
      var mine = dq && window.SsakaStore && window.self === window.top && SsakaStore.mine().some(function (x) {
        try { return x.url.split('#')[0] === here || new URL(x.url).searchParams.get('d') === dq; } catch (e) { return false; }
      });
      var ownerBar = function () {
        if (document.querySelector('.sk-owner')) return;
        // 참석 명단: 카드 주인 화면에서만 이름·전화번호가 보이게 잠금
        if (card.roster && window.SsakaRoster && SsakaRoster.own) { try { SsakaRoster.own(); } catch (e) {} }
        var bar = document.createElement('div'); bar.className = 'sk-owner';
        var st = document.createElement('div'); st.className = 'sk-stats'; st.textContent = '📊 손님 반응 불러오는 중…';
        fetch(new URL('../api/stats', location.href).href + '?d=' + encodeURIComponent(dq)).then(function (r) { return r.json(); }).then(function (j) {
          var w = j.week || {}, t = j.total || {};
          var mp = (w.map || 0) + (w.kakaomap || 0) + (w.navermap || 0) + (w.googlemap || 0);
          st.innerHTML = '';
          var h = document.createElement('b'); h.textContent = '📊 이번 주 손님 반응'; st.appendChild(h);
          [['👀 열어 봄', w.view || 0], ['📍 길찾기', mp], ['📞 전화', w.call || 0], ['📅 예약', (w.reserve || 0) + (w.rsvp || 0)], ['💬 다시 보냄', (w.share || 0) + (w.sms || 0)]].forEach(function (x) {
            var c = document.createElement('span'); c.innerHTML = '<i></i><em></em>'; c.firstChild.textContent = x[0]; c.lastChild.textContent = x[1]; st.appendChild(c);
          });
          var tot = document.createElement('small'); tot.textContent = '처음부터 지금까지 열어 본 횟수 ' + (t.view || 0) + '번 · 같은 사람은 하루 한 번만 세요'; st.appendChild(tot);
        }).catch(function () { st.textContent = '📊 손님 반응은 잠시 뒤에 볼 수 있어요'; });
        var mk = new URL('../make/', location.href).href;
        var e0 = document.createElement('a'); e0.href = '#'; e0.textContent = '✏️ 수정하기';
        // 11-27 대표님: 모임 카드(모임 공지·예전 송년회·산악회·동문회·행사)는 질문 순서(제목·인사말·일시·장소·회비·계좌·참석·명단)대로 적는 화면에서 고침
        var indOf = String(card.design || '').split('-')[0], meetLike = !!card.meet || ['meet', 'club', 'alumni', 'party', 'event'].indexOf(indOf) >= 0;
        if (meetLike) e0.href = mk + '?edit=' + encodeURIComponent(dq) + (new URLSearchParams(location.search).get('s') ? '&s=' + encodeURIComponent(new URLSearchParams(location.search).get('s')) : '');
        else e0.addEventListener('click', function (ev) { ev.preventDefault(); startEdit(pristine, card, design, ctx, root, bar, st); });
        var e1 = document.createElement('a'); e1.href = mk + '?edit=' + encodeURIComponent(dq) + (new URLSearchParams(location.search).get('s') ? '&s=' + encodeURIComponent(new URLSearchParams(location.search).get('s')) : ''); e1.textContent = '📝 입력칸';
        var e2 = document.createElement('a'); e2.href = mk + '?copy=' + encodeURIComponent(dq); e2.textContent = '📄 복사';
        bar.appendChild(e0); bar.appendChild(e2);
        // 11-29 B4: 영업장 카드 — '오늘의 소식' 칸만 바로 고쳐 다시 보내기
        if (card.shopq) { var e3 = document.createElement('a'); e3.href = e1.href + '&f=news'; e3.textContent = '📣 소식만 바꾸기'; bar.insertBefore(e3, e2); }
        document.body.appendChild(bar);
        // 손님 반응은 화면에 떠 있지 않고 카드 바로 아래에 놓음 → 예약·전화 단추를 가리지 않음
        if (app && app.parentNode) app.insertAdjacentElement('afterend', st); else bar.parentNode.insertBefore(st, bar);
      };
      var sidQ = new URLSearchParams(location.search).get('s');
      if (mine) {
        ownerBar();
        // 이 폰에서 만든 카드: 로그인돼 있으면 계정에 묶어 둠 (다른 폰에서도 고칠 수 있게)
        if (sidQ) fetch(new URL('../api/card/' + encodeURIComponent(sidQ), location.href).href + '?own=1', { cache: 'no-store', headers: { 'x-sava-k': SsakaStore.ownerKey() } }).catch(function () {});
      } else if (sidQ && dq && window.self === window.top) {
        // 다른 폰: 같은 아이디로 로그인했거나 이 폰의 열쇠가 맞으면 내 카드
        fetch(new URL('../api/card/' + encodeURIComponent(sidQ), location.href).href + '?own=1', { cache: 'no-store', headers: { 'x-sava-k': window.SsakaStore ? SsakaStore.ownerKey() : '' } })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (!j || !j.mine) return;
            try { SsakaStore.saveMine(pristine, new URL('?d=' + dq, location.href).href); } catch (e) {}
            var rp = document.querySelector('.sk-report'); if (rp) rp.remove();
            ownerBar();
          }).catch(function () {});
      }
    } catch (e) {}
    app.innerHTML = '';
    app.className = 'sk-host';
    app.appendChild(root);

    // 소리: 열자마자 먼저 재생해 보고, 브라우저가 막으면 "싸카 도착" 화면을 띄워 첫 탭에 재생
    // 11-26 대표님: 소리는 맨 위 오른쪽 스피커 하나로 — 영상이 있으면 영상 소리 켜기/끄기, 없으면 카드 소리 다시 듣기
    var topOk = window.self === window.top && !new URL(location.href).searchParams.get('save');
    var clipV = root.querySelector('video.sk-clip');
    if (topOk && (clipV || (card.sound && window.SsakaSound))) {
      var SPK_ON = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
      var SPK_OFF = '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
      var replay = document.createElement('button');
      replay.type = 'button';
      replay.className = 'sk-replay';
      var curV = function () { return document.querySelector('video.sk-clip') || clipV; }; // 고치기로 영상이 새로 그려져도 따라감
      var paint = function () {
        var cv = curV();
        var on = cv ? !cv.muted : true;
        replay.innerHTML = on ? SPK_ON : SPK_OFF;
        replay.classList.toggle('off', !on);
        replay.setAttribute('aria-label', cv ? (on ? '소리 끄기' : '소리 켜기') : '소리 다시 듣기');
        replay.setAttribute('aria-pressed', on ? 'true' : 'false');
      };
      replay.addEventListener('click', function (e) {
        e.stopPropagation();
        var cv = curV();
        if (cv) {
          cv.muted = !cv.muted;
          if (!cv.muted) cv.removeAttribute('muted'); // 속성 남아 있으면 일부 폰이 다시 음소거
          var pr = cv.play(); if (pr && pr.catch) pr.catch(function () {});
        } else SsakaSound.play(card.sound);
        paint();
        replay.classList.remove('tap'); void replay.offsetWidth; replay.classList.add('tap');
      });
      if (clipV) clipV.addEventListener('volumechange', paint);
      paint();
      document.body.appendChild(replay); // 카드 안쪽이 아니라 화면에 붙여야 위에 고정돼 눌림
    }
    if (card.sound && window.SsakaSound && topOk) {
      SsakaSound.tryAutoplay(card.sound).then(function (played) {
        if (played) return;
        var intro = document.createElement('div');
        intro.className = 'sk-intro';
        intro.setAttribute('role', 'button');
        intro.tabIndex = 0;
        intro.setAttribute('aria-label', '탭해서 카드 열기');
        intro.innerHTML = '<div class="sk-intro-in"><div class="sk-ring"><div class="sk-envelope"></div></div><div class="sk-intro-b">띠링! 싸바 도착</div><div class="sk-intro-t"></div><div class="sk-intro-s">아무 데나 탭하세요</div></div>';
        intro.querySelector('.sk-intro-t').textContent = (card.contact && card.contact.name ? card.contact.name + '님의 ' : '') + '카드가 도착했어요';
        var opened = false;
        var openCard = function () {
          if (opened) return; opened = true;
          SsakaSound.play(card.sound);
          intro.classList.add('gone');
          setTimeout(function () { intro.remove(); }, 400);
        };
        intro.addEventListener('click', openCard);
        intro.addEventListener('touchstart', openCard, { passive: true });
        intro.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(); } });
        root.appendChild(intro);
        setTimeout(function () { intro.focus(); }, 50);
      });
    }
    if (design) {
      document.documentElement.style.background = design.colors.bg;
      document.body.style.background = design.colors.bg;
      var meta = document.querySelector('meta[name="theme-color"]');
      if (!meta) { meta = document.createElement('meta'); meta.name = 'theme-color'; document.head.appendChild(meta); }
      meta.content = design.colors.bg;
    }

    // 카톡에서 넘어온 경우(save=1): 바로 저장 이어서 진행
    if (window.SsakaInApp && SsakaInApp.takeSaveFlag()) {
      if (root.querySelector('[data-save]')) {
        toast('연락처 저장을 이어서 할게요');
        setTimeout(onSave, 700);
      }
    }
  }

  // ---------- 내 카드: 완성된 카드 화면에서 바로 고치기 ----------
  function startEdit(orig, card, design, ctx, root, bar, st) {
    if (root.classList.contains('sk-editing')) return;
    root.classList.add('sk-editing');
    bar.style.display = 'none'; if (st) st.style.display = 'none';
    var addr = (card.body || []).length > (orig.body || []).length ? card.body.slice((orig.body || []).length) : [];
    var lines = (orig.body || []).slice();
    var tip = h('div', { class: 'sk-edtip', text: '✏️ 글자는 눌러서, 나머지는 카드 아래에서 고치세요' });
    var foot = h('div', { class: 'sk-edbar' });
    var bNo = h('button', { type: 'button', class: 'no', text: '취소' });
    var bUn = h('button', { type: 'button', class: 'no un', text: '↩ 되돌리기' });
    var bOk = h('button', { type: 'button', class: 'ok', text: '✅ 수정 완료' });
    foot.appendChild(bNo); foot.appendChild(bUn); foot.appendChild(bOk);
    // 되돌리기: 고칠 때마다 그 전 모습을 기억해 두고 한 단계씩 돌아감
    var HIST = [];
    function txt(sel) { var e = root.querySelector(sel); return e ? e.textContent : null; }
    function snapE() { return JSON.stringify({ k: txt('.sk-kick'), t: txt('.sk-title'), s: txt('.sk-sub'), b: lines, w: W }); }
    function push() { var x = snapE(); if (HIST[HIST.length - 1] !== x) HIST.push(x); bUn.disabled = HIST.length < 2; }
    function redrawList() {
      var tmp = SsakaRender.build(Object.assign({}, card, { body: lines.concat(addr) }), design, ctx);
      var nl = tmp.querySelector('.sk-body') || tmp.querySelector('.sk-list:not(.sk-greet)') || h('ul', { class: 'sk-list' }), ol = root.querySelector('.sk-body') || root.querySelector('.sk-list:not(.sk-greet)');
      if (ol) { keepSlot(ol.querySelector('.sk-ro-slot'), nl); ol.replaceWith(nl); }
    }
    // ---------- 사진·전화·주소도 이 화면에서 한 번에 (입력칸으로 갈 필요 없음) ----------
    var oc = orig.contact || {};
    var W = { image: orig.image || '', ip: orig.ip || null, gallery: (orig.gallery || []).filter(Boolean).slice(0, 10),
      phone: oc.phone || '', street: oc.address && oc.address.street || '',
      design: orig.design || (design && design.id) || '', pal: orig.pal || null,
      clip: orig.clip || '', video: orig.video || '', links: Object.assign({}, orig.links || {}) };
    var DS = window.SsakaDesigns;
    function curDesign() { return DS ? DS.forCard(Object.assign({}, card, { design: W.design, pal: W.pal })) : design; }
    var IND = (design && design.industry) || (DS && DS.fallback(card) || {}).industry || '';
    var pan = h('section', { class: 'sk-edpan' });
    function upPic(file) {
      return new Promise(function (ok) {
        var im = new Image(), u = URL.createObjectURL(file);
        im.onload = function () {
          var r = Math.min(1, 1080 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
          cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r);
          cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); URL.revokeObjectURL(u);
          cv.toBlob(function (b) { ok(b ? new File([b], 'sava.jpg', { type: 'image/jpeg' }) : file); }, 'image/jpeg', 0.85);
        };
        im.onerror = function () { URL.revokeObjectURL(u); ok(file); };
        im.src = u;
      }).then(function (f) {
        var list = [f]; try { var dt = new DataTransfer(); dt.items.add(f); list = dt.files; } catch (e) {}
        if (!window.SsakaKakao) throw new Error('kakao');
        return SsakaKakao().then(function (K) { return K.Share.uploadImage({ file: list }); });
      }).then(function (res) {
        var info = (res && (res.infos || res)) || {}, url = info.original && info.original.url;
        if (!url) throw new Error('no url');
        return url.replace(/^http:/, 'https:');
      });
    }
    function pick(multi, cb) {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (multi) inp.multiple = true;
      inp.addEventListener('change', function () { var fs = [].slice.call(inp.files || []).filter(function (f) { return /^image\//.test(f.type); }); if (fs.length) cb(fs); });
      inp.click();
    }
    function mainPhoto() {
      pick(false, function (fs) {
        toast('📷 사진 올리는 중…');
        upPic(fs[0]).then(function (u) { W.image = u; W.ip = null; applyW(); push(); toast('대표 사진을 바꿨어요 ✓'); })
          .catch(function () { toast('사진을 올리지 못했어요. 다시 골라 주세요'); });
      });
    }
    function morePhotos() {
      var room = 10 - W.gallery.length; if (room <= 0) { toast('사진은 10장까지예요'); return; }
      pick(true, function (fs) {
        fs = fs.slice(0, room); toast('📷 사진 ' + fs.length + '장 올리는 중…');
        fs.reduce(function (pr, f) { return pr.then(function () { return upPic(f).then(function (u) { W.gallery.push(u); }).catch(function () {}); }); }, Promise.resolve())
          .then(function () { applyW(); push(); toast('사진을 올렸어요 ✓'); });
      });
    }
    function addClip() {
      var inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'video/mp4,video/quicktime,video/webm,video/*';
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0]; if (!f) return;
        if (f.size > 30 * 1024 * 1024) { toast('영상이 너무 커요 (30MB까지). 15초 안으로 잘라 주세요'); return; }
        var type = f.type || (/\.mov$/i.test(f.name) ? 'video/quicktime' : /\.webm$/i.test(f.name) ? 'video/webm' : 'video/mp4');
        var probe = document.createElement('video'); probe.preload = 'metadata'; probe.muted = true;
        var ou = URL.createObjectURL(f);
        probe.onloadedmetadata = function () { URL.revokeObjectURL(ou); if (probe.duration > 20.5) { toast(Math.round(probe.duration) + '초 영상이에요. 15초 안으로 잘라서 올려 주세요'); return; } send(); };
        probe.onerror = function () { URL.revokeObjectURL(ou); send(); };
        probe.src = ou;
        function send() {
          var stEl = pan.querySelector('.sk-edclipst'); var say = function (m) { if (stEl) stEl.textContent = m; };
          say('⏫ 영상 올리는 중… 0%');
          var x = new XMLHttpRequest(); x.open('POST', '/api/video'); x.setRequestHeader('content-type', type);
          x.upload.onprogress = function (e) { if (e.lengthComputable) say('⏫ 영상 올리는 중… ' + Math.round(e.loaded / e.total * 100) + '%'); };
          x.onload = function () {
            var j = {}; try { j = JSON.parse(x.responseText); } catch (e) {}
            if (x.status === 200 && j.url) { W.clip = j.url; applyW(); push(); toast('영상이 들어갔어요 🎬'); }
            else say('❌ ' + (j.error || '영상을 못 올렸어요. 잠시 뒤 다시 해 주세요'));
          };
          x.onerror = function () { say('❌ 인터넷이 끊겼어요. 다시 해 주세요'); };
          x.send(f);
        }
      });
      inp.click();
    }
    function applyW() {
      // 디자인 (색·글꼴·모양) — 카드 전체에 바로 입힘
      var cd = curDesign();
      if (cd && DS) {
        DS.apply(root, cd);
        document.documentElement.style.background = cd.colors.bg; document.body.style.background = cd.colors.bg;
      }
      // 대표 사진·내 영상·사진 여러 장·영상 링크·가게 링크: 새로 그려서 바꿔 끼움
      var tmp = SsakaRender.build(Object.assign({}, card, { image: W.image, ip: W.ip, gallery: W.gallery, clip: W.clip, video: W.video, links: W.links }), cd || design, ctx);
      var swap = function (sel, place) {
        var n = tmp.querySelector(sel), o = root.querySelector(sel);
        if (o && n) o.replaceWith(n); else if (o) o.remove(); else if (n) place(n);
      };
      swap('.sk-photo', function (n) { var hero = root.querySelector('.sk-hero'); if (hero) hero.insertBefore(n, hero.firstChild); });
      swap('.sk-gal', function (n) { var hero = root.querySelector('.sk-hero'); if (hero) hero.insertAdjacentElement('afterend', n); });
      swap('.sk-video', function (n) { var m = root.querySelector('.sk-main'); if (m) m.insertAdjacentElement('afterend', n); });
      swap('.sk-links', function (n) { var sh = root.querySelector('.sk-share'); if (sh) sh.insertAdjacentElement('beforebegin', n); else { var w = root.querySelector('.sk-wrap'); if (w) w.appendChild(n); } });
      // 주소 줄
      addr = W.street ? ['📍 ' + W.street] : [];
      if (!root.querySelector('.sk-edta')) redrawList();
      drawPan();
    }
    // SNS 올릴 곳 (js/export.js SNS_SIZES 와 같은 크기)
    var SNS_USE = [
      { id: 'p45', w: 1080, h: 1350, name: '인스타 피드', size: '세로 4:5', also: '카톡 채널 소식 · 스레드 · 페이스북' },
      { id: 'story', w: 1080, h: 1920, name: '인스타 스토리·릴스', size: '세로 9:16', also: '유튜브 쇼츠 · 틱톡 · 카톡 프로필 배경' },
      { id: 'sq', w: 1080, h: 1080, name: '네이버 플레이스·블로그', size: '정사각 1:1', also: '당근 소식 · 인스타 정사각' },
      { id: 'k43', w: 1200, h: 900, name: '카톡 채널 메시지', size: '가로 4:3', also: '밴드' },
      { id: 'yt', w: 1280, h: 720, name: '유튜브 썸네일', size: '가로 16:9', also: '블로그 본문 사진' },
      { id: 'link', w: 1200, h: 630, name: '페이스북·X 링크', size: '가로 링크형', also: '링크 공유 미리보기' }
    ];
    function needExport() {
      if (window.SsakaExport) return Promise.resolve(window.SsakaExport);
      return new Promise(function (ok, no) {
        var sc = document.createElement('script'); sc.src = '/js/export.js?v=83';
        sc.onload = function () { window.SsakaExport ? ok(window.SsakaExport) : no(); }; sc.onerror = no;
        document.head.appendChild(sc);
      });
    }
    // 카톡에 올린 사진은 같은 주소로 받아 와야 저장되는 사진으로 그려짐
    function viaPic(u) { u = String(u || ''); return /^https?:\/\//.test(u) && u.indexOf(location.origin) !== 0 ? '/api/pic?u=' + encodeURIComponent(u) : u; }
    function nowCard() {
      var tt = txt('.sk-title'), ss = txt('.sk-sub');
      return Object.assign({}, card, { title: tt != null ? tt : card.title, subtitle: ss != null ? ss : card.subtitle, body: lines.concat(addr),
        image: viaPic(W.image), ip: W.ip, gallery: W.gallery.map(viaPic),
        contact: Object.assign({}, card.contact || {}, { phone: W.phone }) });
    }
    function snsMake(x) {
      var sh = h('div', { class: 'sk-snssheet' }), bx = h('div', { class: 'box' });
      bx.appendChild(h('b', { class: 'tt', text: x.name + ' · ' + x.size }));
      var st = h('p', { class: 'st', text: '사진 만드는 중…' }); bx.appendChild(st);
      var row = h('div', { class: 'bt' });
      var sv = h('button', { type: 'button', class: 'ok', text: '📥 사진 저장하기' }); sv.disabled = true;
      row.appendChild(sv); row.appendChild(h('button', { type: 'button', text: '닫기', onclick: function () { sh.remove(); } }));
      bx.appendChild(row); sh.appendChild(bx);
      sh.addEventListener('click', function (e) { if (e.target === sh) sh.remove(); });
      document.body.appendChild(sh);
      needExport().then(function (X) {
        return X.sns(nowCard(), curDesign() || design, { industry: IND, sizes: [x.id], menu: card.reserve && card.reserve.menu || [] });
      }).then(function (list) {
        var f = list && list[0]; if (!f) throw new Error('none');
        var u = URL.createObjectURL(f.blob), im = h('img', { alt: x.name }); im.src = u;
        st.replaceWith(im);
        bx.insertBefore(h('p', { class: 'st', text: '★ ' + x.name + ' · ' + x.also }), row);
        sv.disabled = false;
        sv.onclick = function () {
          var fl = new File([f.blob], f.name, { type: 'image/jpeg' });
          if (navigator.canShare && navigator.canShare({ files: [fl] })) { navigator.share({ files: [fl] }).catch(function () {}); return; }
          var a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
        };
      }).catch(function () { st.textContent = '사진을 만들지 못했어요. 닫고 다시 눌러 주세요'; });
    }
    function drawPan() {
      pan.innerHTML = '';
      pan.appendChild(h('h3', { text: '📷 사진·디자인·영상·링크·전화·주소 고치기' }));
      // 대표 사진
      var r1 = h('div', { class: 'sk-edrow' });
      var th = h('div', { class: 'sk-edmain' }); if (W.image) { var ti = h('img', { alt: '' }); ti.src = W.image; th.appendChild(ti); } else th.textContent = '사진 없음';
      r1.appendChild(th);
      var bx = h('div', { class: 'sk-edbtns' });
      bx.appendChild(h('button', { type: 'button', text: W.image ? '대표 사진 바꾸기' : '대표 사진 넣기', onclick: mainPhoto }));
      if (W.image) bx.appendChild(h('button', { type: 'button', class: 'del', text: '대표 사진 빼기', onclick: function () { W.image = ''; W.ip = null; applyW(); push(); } }));
      r1.appendChild(bx); pan.appendChild(r1);
      // 사진 여러 장
      pan.appendChild(h('p', { class: 'sk-edlab', text: '사진 더 보여 주기 (' + W.gallery.length + '/10) · ✕ 누르면 빠져요' }));
      var gl = h('div', { class: 'sk-edgal' });
      W.gallery.forEach(function (u, i) {
        var it = h('div', { class: 'sk-edgi' }); var gi = h('img', { alt: '' }); gi.src = u; it.appendChild(gi);
        it.appendChild(h('button', { type: 'button', 'aria-label': '사진 빼기', text: '✕', onclick: function () { W.gallery.splice(i, 1); applyW(); push(); } }));
        gl.appendChild(it);
      });
      if (W.gallery.length < 10) gl.appendChild(h('button', { type: 'button', class: 'sk-edadd', text: '＋\n사진', onclick: morePhotos }));
      pan.appendChild(gl);
      // 전화·주소
      var f1 = h('label', { class: 'sk-edfld' }, [h('span', { text: '📞 전화번호' })]);
      var ip1 = h('input', { type: 'tel', inputmode: 'tel', maxlength: '20', placeholder: '010-0000-0000' }); ip1.value = W.phone;
      ip1.addEventListener('change', function () { W.phone = ip1.value.trim(); push(); });
      f1.appendChild(ip1); pan.appendChild(f1);
      var f2 = h('label', { class: 'sk-edfld' }, [h('span', { text: '📍 주소' })]);
      var ip2 = h('input', { type: 'text', maxlength: '80', placeholder: '예: 서울 강남구 신사동 609-1 지하1층' }); ip2.value = W.street;
      ip2.addEventListener('change', function () { W.street = ip2.value.trim(); applyW(); push(); });
      f2.appendChild(ip2); pan.appendChild(f2);
      // 🎯 어디에 쓸까요? — 디자인 이름 대신 쓰임새·올릴 곳·크기로 고름 (모양·색은 눈으로 보고)
      pan.appendChild(h('h4', { class: 'sk-edsec', text: '🎯 어디에 쓸까요?' }));
      pan.appendChild(h('p', { class: 'sk-edhint', text: '쓸 곳을 고르세요. 모양과 색은 눈으로 보고 누르면 돼요' }));
      // ① 카톡으로 보내는 긴 카드 (지금 이 카드)
      var u1 = h('div', { class: 'sk-eduse on' });
      u1.appendChild(h('b', { text: '💬 카톡으로 보내는 카드 (지금 이 카드)' }));
      u1.appendChild(h('p', { text: '세로로 길게 내려 읽어요. 글이 길어도, 사진 10장도 다 들어가요' }));
      var tg = h('div', { class: 'sk-edtags' });
      ['뉴스·소식', '모임 일정·장소', '인사말', '청첩장', '부고', '상품 홍보 (사진 10장)', '가게 안내·메뉴'].forEach(function (t) { tg.appendChild(h('span', { text: t })); });
      u1.appendChild(tg);
      var dl = DS && IND ? DS.list(IND) : [];
      if (dl.length) {
        var cur = curDesign() || {};
        u1.appendChild(h('p', { class: 'sk-edlab', text: '모양 고르기 — 누르면 카드에 바로 입혀져요' }));
        var dg = h('div', { class: 'sk-edlook' });
        dl.forEach(function (d) {
          var on = cur.id === d.id || (cur.style && cur.style === d.style && cur.industry === d.industry);
          var c = d.colors || {}, b = h('button', { type: 'button', class: on ? 'on' : '', 'aria-label': '모양 ' + (d.no || ''), onclick: function () { W.design = d.id; W.pal = null; applyW(); push(); } });
          b.style.background = c.bg; b.style.borderColor = c.accent;
          var mk = h('i', { class: 'mk' });
          var band = h('i', { class: 'bd' }); band.style.background = c.accent; mk.appendChild(band);
          var ph = h('i', { class: 'ph' }); ph.style.background = c.paper || c.accent; ph.style.borderColor = c.accent; mk.appendChild(ph);
          [1, 0.75, 0.55].forEach(function (wd) { var ln = h('i', { class: 'ln' }); ln.style.background = c.ink; ln.style.width = (wd * 100) + '%'; mk.appendChild(ln); });
          b.appendChild(mk); dg.appendChild(b);
        });
        u1.appendChild(dg);
        var cs = cur.id && DS.colorsOf ? DS.colorsOf(cur.id) : [];
        if (cs.length > 1) {
          u1.appendChild(h('p', { class: 'sk-edlab', text: '색 고르기' }));
          var cg = h('div', { class: 'sk-edcolor' });
          cs.forEach(function (d) {
            var b = h('button', { type: 'button', class: cur.id === d.id ? 'on' : '', 'aria-label': '색 ' + (d.c || ''), onclick: function () { W.design = d.id; W.pal = null; applyW(); push(); } });
            b.style.background = 'linear-gradient(135deg,' + d.colors.bg + ' 50%,' + d.colors.accent + ' 50%)';
            cg.appendChild(b);
          });
          u1.appendChild(cg);
        }
      }
      pan.appendChild(u1);
      // ② SNS에 올릴 사진 — 올릴 곳마다 크기가 다름
      var u2 = h('div', { class: 'sk-eduse' });
      u2.appendChild(h('b', { text: '📸 SNS에 올릴 사진 만들기' }));
      u2.appendChild(h('p', { text: '이 카드 내용 그대로, 올릴 곳에 맞는 크기로 사진을 만들어요' }));
      var sg = h('div', { class: 'sk-edsns' });
      SNS_USE.forEach(function (x) {
        var b = h('button', { type: 'button', onclick: function () { snsMake(x); } });
        var shp = h('i', { class: 'shp' }); shp.style.aspectRatio = x.w + ' / ' + x.h; if (x.w > x.h) { shp.style.width = '52px'; } else { shp.style.height = '48px'; shp.style.width = 'auto'; } var sb = h('i', { class: 'shb' }); sb.appendChild(shp); b.appendChild(sb);
        var tx = h('span', { class: 'tx' });
        tx.appendChild(h('b', { text: x.name })); tx.appendChild(h('em', { text: x.size })); tx.appendChild(h('small', { text: x.also }));
        b.appendChild(tx); sg.appendChild(b);
      });
      u2.appendChild(sg);
      pan.appendChild(u2);
      // 🎬 영상: 내 영상(대표 사진 자리에서 반복) + 영상 링크(유튜브·인스타)
      pan.appendChild(h('h4', { class: 'sk-edsec', text: '🎬 영상' }));
      var vb = h('div', { class: 'sk-edbtns' });
      vb.appendChild(h('button', { type: 'button', text: W.clip ? '📹 내 영상 바꾸기' : '📹 내 영상 넣기 (15초·30MB까지)', onclick: addClip }));
      if (W.clip) vb.appendChild(h('button', { type: 'button', class: 'del', text: '영상 빼기', onclick: function () { W.clip = ''; applyW(); push(); } }));
      pan.appendChild(vb);
      pan.appendChild(h('p', { class: 'sk-edhint sk-edclipst', text: W.clip ? '✅ 영상이 들어가 있어요 (대표 사진 자리에서 소리 없이 반복)' : '대표 사진 자리에서 소리 없이 반복돼요' }));
      var f3 = h('label', { class: 'sk-edfld' }, [h('span', { text: '▶️ 영상 링크 (유튜브·인스타)' })]);
      var ip3 = h('input', { type: 'url', inputmode: 'url', maxlength: '300', placeholder: 'https://youtu.be/…' }); ip3.value = W.video;
      ip3.addEventListener('change', function () {
        var u = ip3.value.trim(); if (u && !/^https:\/\/\S+$/.test(u)) { toast('https:// 로 시작하는 주소를 넣어 주세요'); ip3.value = W.video; return; }
        W.video = u; applyW(); push();
      });
      f3.appendChild(ip3); pan.appendChild(f3);
      // 🔗 링크: 당근·네이버·카톡 채널·인스타
      pan.appendChild(h('h4', { class: 'sk-edsec', text: '🔗 링크' }));
      [['dg', '🥕 당근 비즈프로필', 'https://www.daangn.com/…'], ['nv', '🟢 네이버 플레이스', 'https://naver.me/…'], ['nb', '📅 네이버 예약', 'https://naver.me/…'], ['kc', '💬 카카오톡 채널', 'https://pf.kakao.com/…'], ['ig', '📷 인스타그램', 'https://instagram.com/…']].forEach(function (x) {
        var f = h('label', { class: 'sk-edfld' }, [h('span', { text: x[1] })]);
        var ip = h('input', { type: 'url', inputmode: 'url', maxlength: '300', placeholder: x[2] }); ip.value = W.links[x[0]] || '';
        ip.addEventListener('change', function () {
          var u = ip.value.trim();
          if (u && !/^https:\/\/\S+$/.test(u)) { toast('https:// 로 시작하는 주소를 넣어 주세요'); ip.value = W.links[x[0]] || ''; return; }
          if (u) W.links[x[0]] = u.slice(0, 300); else delete W.links[x[0]];
          applyW(); push();
        });
        f.appendChild(ip); pan.appendChild(f);
      });
      pan.appendChild(h('p', { class: 'sk-edlab', text: '다 고치셨으면 맨 아래 ✅ 수정 완료를 누르세요' }));
    }
    drawPan();
    root.insertAdjacentElement('afterend', pan);
    // 카드의 대표 사진을 눌러도 바로 바꾸기
    function photoTap(ev) { var ph = ev.target.closest && ev.target.closest('.sk-photo'); if (!ph || !root.contains(ph) || ev.target.closest('.sk-clip-snd')) return; ev.preventDefault(); ev.stopPropagation(); mainPhoto(); }
    root.addEventListener('click', photoTap, true);
    bUn.addEventListener('click', function () {
      if (HIST.length < 2) return;
      HIST.pop(); var d = JSON.parse(HIST[HIST.length - 1]);
      [['.sk-kick', d.k], ['.sk-title', d.t], ['.sk-sub', d.s]].forEach(function (x) { var e = root.querySelector(x[0]); if (e && x[1] != null) e.textContent = x[1]; });
      lines = d.b; if (d.w) { W = d.w; applyW(); } redrawList(); bUn.disabled = HIST.length < 2;
      toast('↩ 한 단계 되돌렸어요');
    });
    document.body.appendChild(tip); document.body.appendChild(foot);
    var tipT = setTimeout(function () { tip.style.opacity = '0'; }, 3500);
    // 제목·한 줄 소개·맨 위 한마디
    ['.sk-kick', '.sk-title', '.sk-sub'].forEach(function (sel) {
      var e = root.querySelector(sel); if (!e) return;
      e.contentEditable = 'true'; e.classList.add('sk-edf');
      e.addEventListener('keydown', function (k) { if (k.key === 'Enter') { k.preventDefault(); e.blur(); } });
      e.addEventListener('blur', push);
    });
    // 내용: 누르면 줄 단위로 고치는 칸으로 바뀜
    function list() { return root.querySelector('.sk-body') || root.querySelector('.sk-list:not(.sk-greet)'); }
    function openBody(ev) {
      var ul = list(); if (!ul || ev && !ul.contains(ev.target)) return;
      if (ev && ev.target.closest && ev.target.closest('.sk-ro-slot, .sk-actions')) return; // 참석·길찾기 단추는 그대로 눌리게
      var slotKeep = ul.querySelector('.sk-ro-slot');
      if (ev) { ev.preventDefault(); ev.stopPropagation(); }
      var ta = document.createElement('textarea'); ta.className = 'sk-edta'; ta.value = lines.join('\n');
      ul.replaceWith(ta);
      var fit = function () { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 4) + 'px'; };
      ta.addEventListener('input', fit); fit(); ta.focus();
      tip.textContent = '한 줄 = 한 항목 · ■로 시작하면 묶음 제목'; clearTimeout(tipT); tip.style.opacity = '1';
      ta.addEventListener('blur', function () {
        lines = ta.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
        var tmp = SsakaRender.build(Object.assign({}, card, { body: lines.concat(addr) }), design, ctx);
        var nl = tmp.querySelector('.sk-body') || tmp.querySelector('.sk-list:not(.sk-greet)') || h('ul', { class: 'sk-list' });
        keepSlot(slotKeep, nl); ta.replaceWith(nl);
        tip.style.opacity = '0';
        push();
      }, { once: true });
    }
    root.addEventListener('click', openBody, true);
    push();
    if (!list() && !lines.length) {
      // 내용이 비어 있던 카드: 제목 아래에 빈 칸을 하나 만들어 둠
      var sub = root.querySelector('.sk-sub') || root.querySelector('.sk-title');
      if (sub) { var ph = h('ul', { class: 'sk-list' }); ph.appendChild(h('li', { class: 'sk-p', text: '여기를 눌러 내용을 쓰세요' })); (sub.parentNode.parentNode || sub.parentNode).appendChild(ph); }
    }
    function done() {
      root.removeEventListener('click', openBody, true); root.removeEventListener('click', photoTap, true);
      tip.remove(); foot.remove(); pan.remove();
    }
    bNo.addEventListener('click', function () { done(); location.reload(); });
    bOk.addEventListener('click', function () {
      var ta = root.querySelector('.sk-edta'); if (ta) ta.blur();
      var nc = JSON.parse(JSON.stringify(orig));
      var g = function (sel) { var e = root.querySelector(sel); return e ? e.textContent.replace(/\s+/g, ' ').trim() : null; };
      var t = g('.sk-title'), su = g('.sk-sub'), kk = g('.sk-kick');
      if (t !== null && t) nc.title = t.slice(0, 40);
      if (su !== null) nc.subtitle = su.slice(0, 60);
      if (kk !== null) nc.kick = kk.slice(0, 20);
      nc.body = lines;
      if (W.image) nc.image = W.image; else delete nc.image;
      if (W.ip && W.image) nc.ip = W.ip; else delete nc.ip;
      if (W.gallery.length) nc.gallery = W.gallery.slice(0, 10); else delete nc.gallery;
      nc.contact = nc.contact || {};
      nc.contact.phone = W.phone;
      if (W.design) nc.design = W.design;
      if (W.pal) nc.pal = W.pal; else delete nc.pal;
      if (W.clip) nc.clip = W.clip; else delete nc.clip;
      if (W.video) nc.video = W.video; else delete nc.video;
      if (Object.keys(W.links).length) nc.links = W.links; else delete nc.links;
      if (W.street) { var oa = nc.contact.address || {}; nc.contact.address = oa.street === W.street ? oa : { street: W.street }; } else delete nc.contact.address;
      bOk.disabled = true; bOk.textContent = '저장하는 중…';
      var d = SsakaCodec.encode(nc), api = new URL('../api/card', location.href).href;
      var k = window.SsakaStore ? SsakaStore.ownerKey() : '', sid = new URLSearchParams(location.search).get('s');
      var post = function (o) { return fetch(api, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(o) }).then(function (r) { return r.json(); }); };
      // 1) 짧은 링크이고 내가 주인이면: 같은 링크 내용을 바꿈 (이미 보낸 링크도 바뀜)
      // 2) 아니면: 새 링크를 만듦
      (sid ? post({ op: 'update', id: sid, k: k, d: d }).catch(function () { return {}; }) : Promise.resolve({}))
        .then(function (j) { return j && j.updated ? j : post({ d: d, k: k }); })
        .then(function (j) {
          if (!j || !j.id) throw new Error(j && j.error || 'x');
          var same = !!j.updated;
          try { if (window.SsakaStore) SsakaStore.saveMine(nc, new URL('?d=' + d, location.href).href); } catch (e) {}
          done();
          if (window.SavaCherry) SavaCherry.rain({ text: same ? '✅ 수정 완료!' : '✅ 저장 완료!' });
          toast(same ? '저장했어요! 이미 보낸 링크에도 바로 반영돼요' : '저장했어요! 새 링크로 바뀌었어요');
          var url = new URL('?s=' + j.id, location.href).href;
          setTimeout(function () { if (same) location.reload(); else location.replace(url); }, 2200);
        })
        .catch(function (e) { bOk.disabled = false; bOk.textContent = '✅ 수정 완료'; toast(String(e.message) === 'bad-content' ? '보낼 수 없는 내용이 있어요' : '저장하지 못했어요. 다시 눌러 주세요'); });
    });
  }
  // 모임 참석 답장: 보낸 사람에게 정리된 문자를 보냄 (서버 없음)
  function openRsvp(card, root) {
    var c = card.contact || {};
    var sheet = document.createElement('div');
    sheet.className = 'sk-sheet';
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', '참석·불참 답장');
    var box = document.createElement('div'); box.className = 'sk-sheet-box';
    var head = document.createElement('div'); head.className = 'sk-sheet-head';
    var t = document.createElement('strong'); t.textContent = '참석·불참 답장'; head.appendChild(t);
    var x = document.createElement('button'); x.type = 'button'; x.className = 'sk-x'; x.textContent = '닫기'; head.appendChild(x);
    box.appendChild(head);
    var lab = document.createElement('label'); lab.className = 'sk-f';
    var ls = document.createElement('span'); ls.className = 'sk-f-l'; ls.textContent = '내 이름'; lab.appendChild(ls);
    var nm = document.createElement('input'); nm.type = 'text'; nm.maxLength = 20; nm.autocomplete = 'name'; nm.placeholder = '홍길동';
    try { nm.value = localStorage.getItem('ssaka-my-name') || ''; } catch (e) {}
    lab.appendChild(nm); box.appendChild(lab);
    // 한 줄 메모 (안 써도 그대로 보내짐)
    var lab2 = document.createElement('label'); lab2.className = 'sk-f';
    var ls2 = document.createElement('span'); ls2.className = 'sk-f-l'; ls2.textContent = '한마디 (안 써도 돼요)'; lab2.appendChild(ls2);
    var memo = document.createElement('input'); memo.type = 'text'; memo.maxLength = 40; memo.placeholder = '예: 30분 늦어요 / 집안 행사가 있어요';
    lab2.appendChild(memo); box.appendChild(lab2);
    var row = document.createElement('div'); row.className = 'sk-rsvp';
    [['yes', '🙋 참석할게요'], ['maybe', '🤔 아직 몰라요'], ['no', '📣 이번엔 응원만 할게요!'], ['no', '💌 마음만 보낼게요, 다음엔 꼭!'], ['no', '🙏 아쉽지만 다음에 꼭 갈게요!']].forEach(function (o, i) {
      if (i === 2) { var nl = document.createElement('p'); nl.className = 'sk-rsvp-nl'; nl.textContent = '못 갈 때는 하나 골라 주세요'; row.appendChild(nl); }
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sk-rsvp-b sk-rsvp-' + o[0]; b.textContent = o[1];
      b.addEventListener('click', function () {
        var who = nm.value.trim();
        if (!who) { toast('이름을 적어주세요'); nm.focus(); return; }
        try { localStorage.setItem('ssaka-my-name', who); } catch (e) {}
        var note = memo.value.trim();
        var msg = '[' + (card.title || '모임') + ']' + (card.subtitle ? '\n' + card.subtitle : '') + '\n' + who + ' — ' + o[1].replace(/^\S+\s/, '') + (note ? '\n💬 ' + note : '') + '\n싸바!';
        // 참석이고 카드에 참석 명단이 있으면 명단에 바로 올리기 (번호 자동)
        if (o[0] === 'yes' && card.roster) { shut(); var jb = root.querySelector('.sk-ro-join'); if (jb) { jb.scrollIntoView({ block: 'center' }); jb.click(); return; } }
        // 못 가요·아직 몰라요도 참석 명단·통계에 자동 기록 (11-23). 공개 명단이면 단톡방 공지에 바로 보이니
        // 총무 개인 문자로 넘기지 않고 끝 — 🔒 비공개 명단일 때만 아래 '어디로 보낼까요?'로 이어짐
        if (o[0] !== 'yes' && card.roster && window.SsakaRoster && SsakaRoster.answer && window.self === window.top) {
          var rec = SsakaRoster.answer(o[0] === 'no' ? 'n' : 'm', who, note || o[1].replace(/^\S+\s/, ''));
          if (SsakaRoster.pub && SsakaRoster.pub() > 0) {
            rec.then(function () { shut(); toast((o[0] === 'no' ? '불참' : '아직 몰라요') + '로 알렸어요 — 단톡방 싸바 공지에 바로 반영됐어요'); var rb = root.querySelector('.sk-roster'); if (rb) rb.scrollIntoView({ block: 'center' }); })
              .catch(function () { toast('잠시 뒤 다시 눌러 주세요'); });
            return;
          }
          rec.catch(function () {});
        }
        // 어디로 보낼지 고르기: 카톡(기본) 또는 문자
        box.innerHTML = '';
        var h2 = document.createElement('div'); h2.className = 'sk-sheet-head';
        var tt = document.createElement('strong'); tt.textContent = '어디로 보낼까요?'; h2.appendChild(tt);
        var xx = document.createElement('button'); xx.type = 'button'; xx.className = 'sk-x'; xx.textContent = '닫기'; xx.addEventListener('click', shut); h2.appendChild(xx);
        box.appendChild(h2);
        var pv = document.createElement('p'); pv.className = 'sk-fine'; pv.style.whiteSpace = 'pre-line'; pv.style.fontSize = '15px'; pv.textContent = msg; box.appendChild(pv);
        var kb = document.createElement('button'); kb.type = 'button'; kb.className = 'sk-rsvp-b sk-rsvp-yes'; kb.textContent = '💬 카톡으로 보내기 (모임방·총무 고르기)';
        var sb = document.createElement('button'); sb.type = 'button'; sb.className = 'sk-rsvp-b'; sb.textContent = '✉️ 문자로 보내기' + (c.name ? ' (' + c.name + '님께)' : '');
        var r2 = document.createElement('div'); r2.className = 'sk-rsvp'; r2.appendChild(kb); if (c.phone) r2.appendChild(sb); box.appendChild(r2);
        kb.addEventListener('click', function () {
          shut();
          if (window.self !== window.top) { toast('미리보기에선 보내지지 않아요'); return; }
          var url = location.href, txt = msg.slice(0, 190);
          var fallback = function () {
            if (navigator.share) navigator.share({ text: msg + '\n' + url }).catch(function () {});
            else if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { toast('답장을 복사했어요. 카톡방에 붙여넣으세요'); });
          };
          if (window.SsakaKakao) window.SsakaKakao().then(function (K) {
            K.Share.sendDefault({ objectType: 'text', text: txt, link: { mobileWebUrl: url, webUrl: url }, buttonTitle: '카드 보기' });
          }).catch(fallback); else fallback();
        });
        sb.addEventListener('click', function () {
          shut();
          if (window.self !== window.top) { toast('미리보기에선 문자가 열리지 않아요'); return; }
          location.href = smsHref(c.phone, msg);
        });
      });
      row.appendChild(b);
    });
    box.appendChild(row);
    var fine = document.createElement('p'); fine.className = 'sk-fine';
    fine.textContent = card.roster && window.SsakaRoster && SsakaRoster.pub && SsakaRoster.pub() > 0 ? '고르면 단톡방 싸바 공지의 참석 명단에 바로 반영돼요 (총무님께 따로 안 보내도 돼요).' : '고른 뒤 카톡(모임방이나 ' + (c.name ? c.name + '님' : '총무') + ')이나 문자로 보낼 수 있어요.' + (card.roster ? ' 참석·불참은 명단에도 자동으로 기록돼요.' : '');
    box.appendChild(fine);
    function shut() { sheet.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') shut(); }
    x.addEventListener('click', shut);
    sheet.addEventListener('click', function (e) { if (e.target === sheet) shut(); });
    document.addEventListener('keydown', esc);
    sheet.appendChild(box); root.appendChild(sheet);
    setTimeout(function () { nm.focus(); }, 50);
  }

  // 긴 링크(?d=)로 열린 카드는 보낼 때 짧은 링크로 바꿔서 보냄 (카톡이 긴 링크를 거절함)
  var shortP = null;
  function shortHere() {
    var d = new URLSearchParams(location.search).get('d');
    if (!d) return Promise.resolve(location.href);
    if (!shortP) shortP = fetch(new URL('../api/card', location.href).href, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ d: d }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { return j && j.id ? new URL('?s=' + j.id, location.href).href : location.href; })
      .catch(function () { return location.href; });
    return shortP;
  }
  function fail(msg) {
    app.innerHTML = '';
    app.appendChild(h('p', { class: 'error', text: msg }));
  }

  function load() {
    var params = new URLSearchParams(location.search);
    var data = params.get('d');
    var sid = params.get('s');
    if (!data && sid) {
      fetch(new URL('../api/card/' + encodeURIComponent(sid), location.href).href, { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) {
          var card = j && j.d && window.SsakaCodec && SsakaCodec.decode(j.d);
          window.__ssakaD = j && j.d;
          if (card) render(card); else fail('카드를 찾을 수 없어요');
        })
        .catch(function () { fail('카드를 불러오지 못했어요. 잠시 뒤 다시 열어주세요'); });
      return;
    }
    if (data) {
      var card = window.SsakaCodec && SsakaCodec.decode(data);
      if (!card) { fail('카드 링크가 잘렸거나 잘못됐어요'); return; }
      try { render(card); } catch (e) { (window.__savaErr || []).push(String(e && e.stack || e)); if (!app.children.length || app.querySelector('.loading')) fail('카드를 그리다 멈췄어요 🍒 ' + (e && e.message || e)); else throw e; }
      return;
    }
    var base = window.SSAKA_CARDS || 'cards/';
    var name = (params.get('card') || 'actor').replace(/[^a-z0-9_-]/gi, '');
    fetch(base + name + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(render)
      .catch(function () { fail('카드를 찾을 수 없어요 (' + name + ')'); });
  }

  load();
})();
