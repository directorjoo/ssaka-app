/* 싸바 메뉴판 모양 — 영업장 카드·인쇄 전단 같이 씀 (12-14 대표님 ㅇㅋ)
   홈페이지 메뉴판 5가지(js/hp.js mtBody · css/hpf.css .mt-*)와 같은 모양을 카드 한 장 안에 맞춤.
   html(k, menus, info) → 받는 카드용 글 / draw(k, menus, info) → 인쇄용 A4 그림(캔버스)
   menus = [{ n: 이름, p: 가격(숫자), i: 사진 주소(사진 메뉴판만) }], info = { name, hours, phone } */
(function (global) {
  var MT = [['', '📄 기본 점선'], ['photo', '📷 사진 메뉴판'], ['classic', '☕ 명조 클래식'], ['bakery', '🥐 그림 카드'], ['salon', '✂️ 흑백 가격표'], ['member', '💎 회원권 안내']];
  var KEYS = { photo: 1, classic: 1, bakery: 1, salon: 1, member: 1 };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function won(p) { return +p > 0 ? (+p).toLocaleString() + '원' : ''; }
  function wonS(p) { return +p > 0 ? '₩' + (+p).toLocaleString() : ''; }
  function memo(n) {
    var E = [[/크루아상|크로와상/, '🥐'], [/식빵|빵/, '🍞'], [/바게트/, '🥖'], [/케이크|케익/, '🍰'], [/쿠키/, '🍪'], [/스콘|휘낭시에|마들렌/, '🧁'], [/라떼|커피|아메리카노|드립/, '☕'], [/티|차$/, '🍵'], [/에이드|주스/, '🥤'],
      [/컷|커트|펌|염색|클리닉|드라이/, '✂️'], [/네일|젤/, '💅'], [/피부|관리|마사지/, '🧖'], [/회원|PT|필라테스|요가|이용권/, '💎'], [/고기|삼겹|갈비|구이/, '🥩'], [/탕|찌개|국/, '🍲'], [/회|굴|생선|해물/, '🐟'], [/면|국수/, '🍜'], [/밥|백반|정식/, '🍚']];
    for (var i = 0; i < E.length; i++) if (E[i][0].test(n)) return E[i][1];
    return '🍽️';
  }
  function ok(k) { return !!KEYS[k]; }
  function clean(menus) { return (Array.isArray(menus) ? menus : []).filter(function (m) { return m && String(m.n || '').trim(); }).slice(0, 20); }
  function safeImg(u) { u = String(u || ''); return /^https:\/\/[^\s"'()<>]+$/.test(u) ? u : ''; }

  function html(k, menus, info) {
    var m = clean(menus); info = info || {};
    if (!ok(k) || !m.length) return '';
    var nm = esc(info.name || '');
    function row(r) { return '<p><span class="n">' + esc(r.n) + '</span><span class="v">' + won(r.p) + '</span></p>'; }
    if (k === 'photo') {
      var first = m.slice(0, 6), rest = m.slice(6);
      return '<div class="mt mt-photo"><small>' + esc(info.en || 'MENU') + '</small><h3>' + nm + '</h3><div class="pg">' + first.map(function (r) {
        var u = safeImg(r.i);
        return '<div><div class="fp' + (u ? '' : ' none') + '"' + (u ? ' style="background-image:url(\'' + u + '\')"' : '') + '>' + (u ? '' : '<em>' + memo(r.n) + '</em>') + '</div><b>' + esc(r.n) + '</b><span>' + wonS(r.p) + '</span></div>';
      }).join('') + '</div>' + (rest.length ? '<div class="tl">' + rest.map(row).join('') + '</div>' : '') + '</div>';
    }
    if (k === 'classic' || k === 'salon') return '<div class="mt mt-' + k + '">' + (k === 'classic' ? '<small>' + nm + '</small><h3>' + esc(info.en || 'MENU') + '</h3>' : '<h3>SERVICES</h3>') +
      '<div class="gr"><div class="mgl">' + (k === 'classic' ? 'Menu' : 'Price') + '</div><div class="gi">' + m.map(row).join('') + '</div></div>' +
      '<div class="ft">' + (k === 'classic' ? nm : '<b>' + nm + '</b><span>' + esc(info.hours || '') + '</span>') + '</div></div>';
    if (k === 'bakery') return '<div class="mt mt-bakery"><h3>menu</h3><div class="bs">' + nm + '</div><div class="bg">' + m.map(function (r) {
      return '<div><i>' + memo(r.n) + '</i><b>' + esc(r.n) + '</b><span>' + wonS(r.p) + '</span></div>';
    }).join('') + '</div></div>';
    return '<div class="mt mt-member"><small>Membership</small><h3>' + (nm || '이용 안내') + '</h3><div class="mc">' + m.map(function (r) {
      return '<div><b>' + esc(r.n) + '</b><span>' + wonS(r.p) + '</span></div>';
    }).join('') + '</div><div class="ft">' + nm + (info.phone ? ' · 예약 ' + esc(info.phone) : '') + '</div></div>';
  }

  // ---------- 인쇄용 A4 한 장 (2480×3508, 300dpi) — 600 폭 기준으로 그리고 크게 늘림 ----------
  var SANS = '-apple-system, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", sans-serif';
  var SERIF = '"Noto Serif KR", "Nanum Myeongjo", "AppleMyungjo", serif';
  function loadImg(u) {
    return new Promise(function (res) {
      u = safeImg(u); if (!u) return res(null);
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function () { res(img); }; img.onerror = function () { res(null); };
      img.src = location && u.indexOf(location.origin) === 0 ? u : '/api/pic?u=' + encodeURIComponent(u);
    });
  }
  function fit(ctx, t, max) { t = String(t || ''); if (ctx.measureText(t).width <= max) return t; while (t.length > 1 && ctx.measureText(t + '…').width > max) t = t.slice(0, -1); return t + '…'; }
  function draw(k, menus, info) {
    var m = clean(menus); info = info || {};
    if (!ok(k) || !m.length || typeof document === 'undefined') return Promise.resolve(null);
    var pics = k === 'photo' ? Promise.all(m.slice(0, 6).map(function (r) { return loadImg(r.i); })) : Promise.resolve([]);
    return pics.then(function (imgs) {
      var W = 2480, H = 3508, U = W / 600, h = H / U, c = document.createElement('canvas'); c.width = W; c.height = H;
      var x = c.getContext('2d'); x.scale(U, U); x.textBaseline = 'alphabetic';
      var nm = String(info.name || ''), P = { photo: '#F3ECDF', classic: '#F1E8DA', bakery: '#FFF8EE', salon: '#F5F4F1', member: '#D9CCBC' }[k];
      x.fillStyle = P; x.fillRect(0, 0, 600, h);
      function T(t, px, y, font, col, al) { x.font = font; x.fillStyle = col; x.textAlign = al || 'left'; x.fillText(t, px, y); }
      function line(y, col, x0, x1) { x.fillStyle = col; x.fillRect(x0 == null ? 50 : x0, y, (x1 == null ? 550 : x1) - (x0 == null ? 50 : x0), 1); }
      // 줄 수에 맞춰 글씨 크기 (넘치지 않게)
      var n = m.length, y;
      if (k === 'photo') {
        T(info.en || 'MENU', 300, 70, '600 16px ' + SANS, '#8A6A4A', 'center');
        x.font = '700 44px ' + SERIF; T(fit(x, nm, 520), 300, 124, '700 44px ' + SERIF, '#2B211B', 'center');
        var cw = 160, gap = 20, x0 = 50, top = 160, ch = 120;
        m.slice(0, 6).forEach(function (r, i) {
          var cx = x0 + (i % 3) * (cw + gap), cy = top + Math.floor(i / 3) * (ch + 74), im = imgs[i];
          if (im) { var s = Math.max(cw / im.width, ch / im.height), w = im.width * s, hh = im.height * s; x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip(); x.drawImage(im, cx + (cw - w) / 2, cy + (ch - hh) / 2, w, hh); x.restore(); }
          else { var g = x.createLinearGradient(cx, cy, cx + cw, cy + ch); g.addColorStop(0, '#D9C3A5'); g.addColorStop(1, '#7B5B43'); x.fillStyle = g; x.fillRect(cx, cy, cw, ch); T(memo(r.n), cx + cw / 2, cy + ch / 2 + 16, '44px ' + SANS, '#fff', 'center'); }
          x.font = '700 17px ' + SANS; T(fit(x, r.n, cw), cx, cy + ch + 26, '700 17px ' + SANS, '#2B211B');
          T(wonS(r.p), cx, cy + ch + 50, '800 16px ' + SANS, '#2B211B');
        });
        y = top + Math.ceil(Math.min(6, n) / 3) * (ch + 74) + 20;
        var rest = m.slice(6);
        if (rest.length) {
          line(y, '#B8996F'); y += 14;
          var rh = Math.min(34, (h - 60 - y) / Math.ceil(rest.length / 2));
          rest.forEach(function (r, i) {
            var col = i % 2, ry = y + Math.floor(i / 2) * rh + rh * .7, lx = 50 + col * 260;
            x.font = '500 17px ' + SANS; T(fit(x, r.n, 170), lx, ry, '500 17px ' + SANS, '#2B211B');
            T(won(r.p), lx + 240, ry, '700 17px ' + SANS, '#2B211B', 'right');
          });
        }
      } else if (k === 'classic' || k === 'salon') {
        var cl = k === 'classic', ink = cl ? '#2B211B' : '#1A1A1A', acc = cl ? '#8A6A4A' : '#1A1A1A';
        if (cl) { T(nm, 300, 80, '600 18px ' + SERIF, acc, 'center'); T(info.en || 'MENU', 300, 160, '400 64px ' + SERIF, acc, 'center'); y = 210; }
        else { x.save(); x.scale(.82, 1); T('SERVICES', 50 / .82, 130, '400 84px ' + SANS, ink); x.restore(); y = 170; }
        line(y, cl ? '#B8996F' : '#1A1A1A'); y += 20;
        T(cl ? (info.en || 'MENU') : 'PRICE', 50, y + 22, '500 17px ' + (cl ? SERIF : SANS), cl ? '#7A5A3A' : ink);
        var rh2 = Math.min(64, (h - 130 - y) / n), fs = Math.min(25, rh2 * .42);
        m.forEach(function (r, i) {
          var ry = y + i * rh2 + rh2 * .6;
          x.font = '500 ' + fs + 'px ' + SANS; T(fit(x, r.n, 250), 230, ry, '500 ' + fs + 'px ' + SANS, ink);
          T(won(r.p), 550, ry, '600 ' + fs + 'px ' + SANS, ink, 'right');
        });
        if (cl) T(nm.toUpperCase(), 300, h - 50, '500 14px ' + SERIF, '#B8996F', 'center');
        else { T(nm, 50, h - 50, '700 15px ' + SANS, ink); T(String(info.hours || ''), 550, h - 50, '500 14px ' + SANS, ink, 'right'); }
      } else if (k === 'bakery') {
        x.strokeStyle = '#F2D9B4'; x.lineWidth = 2; x.strokeRect(20, 20, 560, h - 40);
        T('menu', 300, 130, '900 96px Georgia, serif', '#E08A2E', 'center');
        T(nm, 300, 172, '800 20px ' + SANS, '#C9772A', 'center');
        var rows = Math.ceil(n / 2), bh = Math.min(170, (h - 230) / rows), es = Math.min(70, bh * .45);
        m.forEach(function (r, i) {
          var cx = 165 + (i % 2) * 270, cy = 220 + Math.floor(i / 2) * bh;
          T(memo(r.n), cx, cy + es, es + 'px ' + SANS, '#000', 'center');
          x.font = '700 20px ' + SANS; T(fit(x, r.n, 240), cx, cy + es + 32, '700 20px ' + SANS, '#D9772A', 'center');
          T(wonS(r.p), cx, cy + es + 58, '800 18px ' + SANS, '#E08A2E', 'center');
        });
      } else {
        x.fillStyle = '#9A7356'; var pw = 150; x.beginPath(); x.roundRect ? x.roundRect(300 - pw / 2, 46, pw, 30, 15) : x.rect(300 - pw / 2, 46, pw, 30); x.fill();
        T('Membership', 300, 67, 'italic 500 15px ' + SANS, '#fff', 'center');
        x.font = '900 42px ' + SANS; T(fit(x, nm || '이용 안내', 520), 300, 130, '900 42px ' + SANS, '#1A1A1A', 'center');
        var bh2 = Math.min(84, (h - 270) / n), g2 = Math.min(12, bh2 * .14), fs2 = Math.min(24, bh2 * .32);
        m.forEach(function (r, i) {
          var by = 170 + i * bh2; x.fillStyle = '#fff'; x.fillRect(40, by, 520, bh2 - g2);
          x.font = '700 ' + fs2 + 'px ' + SANS; T(fit(x, r.n, 300), 64, by + (bh2 - g2) / 2 + fs2 * .36, '700 ' + fs2 + 'px ' + SANS, '#1A1A1A');
          T(wonS(r.p), 536, by + (bh2 - g2) / 2 + fs2 * .5, '900 ' + (fs2 * 1.3) + 'px ' + SANS, '#8A6040', 'right');
        });
        x.fillStyle = '#9A7356'; x.fillRect(0, h - 70, 600, 70);
        T(nm + (info.phone ? ' · 예약 ' + info.phone : ''), 300, h - 28, '600 18px ' + SANS, '#fff', 'center');
      }
      return new Promise(function (res) { c.toBlob(function (b) { res(b ? { blob: b, w: W, h: H } : null); }, 'image/jpeg', .92); });
    });
  }
  global.SavaMenuBoard = { MT: MT, ok: ok, html: html, draw: draw };
})(typeof window !== 'undefined' ? window : globalThis);
