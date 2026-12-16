/* 📸 홈페이지 내용 → SNS 크기별 그림 15장 (651)
   크기 5 (카톡 2:1 · 정사각 1:1 · 인스타 피드 4:5 · 카톡 채널 3:4 · 스토리·릴스 9:16) × 모양 3 (간판형 · 띠 제목형 · 메뉴 카드형)
   마케팅 시연(gen.js, 캔바 '제주 흑돼지'·'한식당 맛집 5'·'음식 리뷰' 참고)을 폰 안 캔버스로 옮김 — 서버·외부 디자인 서비스 안 씀
   SavaSNS.data(D, slug) → 그림 자료 · SavaSNS.draw(s, size, style) → Promise<canvas> · SavaSNS.SIZES · SavaSNS.STYLES */
(function () {
  'use strict';
  var SIZES = [
    { k: 'kakao', w: 800, h: 400, n: '카톡 미리보기 2:1' },
    { k: 'square', w: 1080, h: 1080, n: '정사각 1:1' },
    { k: 'feed', w: 1080, h: 1350, n: '인스타 피드 4:5' },
    { k: 'channel', w: 1080, h: 1440, n: '카톡 채널 3:4' },
    { k: 'story', w: 1080, h: 1920, n: '스토리·릴스 9:16' }
  ];
  var STYLES = [{ k: 'sign', n: '간판형' }, { k: 'band', n: '띠 제목형' }, { k: 'menu', n: '메뉴 카드형' }];
  // 밝고 선명한 색 (대표님 기준) · 먹는 곳은 체리 밝은색
  var ACC = { food: ['#C8283A', '#FFD400'], beauty: ['#E8458B', '#FFE14D'], academy: ['#1440B8', '#FFD400'], shop: ['#111111', '#FFD400'] };
  var HAN = '"Black Han Sans","SavaSign","Apple SD Gothic Neo","Noto Sans KR",sans-serif';
  var SANS = '"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif';

  var fontP = null;
  function fonts() {
    if (fontP) return fontP;
    if (!document.getElementById('sava-bhs')) { var l = document.createElement('link'); l.id = 'sava-bhs'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Black+Han+Sans&display=swap'; document.head.appendChild(l); }
    fontP = new Promise(function (ok) {
      var t = setTimeout(ok, 4000);
      setTimeout(function () {
        if (!document.fonts || !document.fonts.load) { clearTimeout(t); ok(); return; }
        document.fonts.load('80px "Black Han Sans"', '가나다라마바사아자차카타파하 0123').then(function () { clearTimeout(t); ok(); }, function () { clearTimeout(t); ok(); });
      }, 60);
    });
    return fontP;
  }
  function img(u) {
    return new Promise(function (ok) {
      if (!u) { ok(null); return; }
      var i = new Image(); if (!/^data:|^\//.test(u)) i.crossOrigin = 'anonymous';
      i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = u;
    });
  }
  var clean = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };

  // 홈페이지 자료 D → 그림 자료
  function data(D, slug) {
    var ind = D.ind || 'food', a = ACC[ind] || ACC.food;
    var ph = (D.photos || []).filter(function (p) { return p && p.u; }).map(function (p) { return p.u; });
    var it = (D.items || []).filter(function (r) { return r && r[5]; });
    var hero = (D.photos[1] && D.photos[1].u) || (it[0] && it[0][5]) || ph[0] || '';
    var hero2 = (D.photos[0] && D.photos[0].u) || (it[1] && it[1][5]) || ph[1] || hero;
    var menu = it.filter(function (r) { return r[3]; }).map(function (r) { return [r[1], r[3], r[5]]; });
    var src = ind === 'beauty' ? D.svc : ind === 'shop' ? D.goods : ind === 'academy' ? D.subj : D.sig;
    (src || []).forEach(function (r) {
      var n = r[ind === 'academy' ? 0 : ind === 'food' ? 0 : 1], p = r[ind === 'academy' ? 2 : ind === 'food' ? 2 : 3];
      if (n && !menu.some(function (m) { return m[0] === n; })) menu.push([n, p || '', '']);
    });
    // SNS 제목은 짧고 크게: 긴 줄은 '부터/까지·,' 자리에서 나눔, 두 줄까지
    var TL = String(D.title || D.name || '').replace(/\r/g, '').split('\n').map(function (l) { return l.replace(/[,，]\s*$/, '').trim(); }).filter(Boolean);
    if (TL[0] && TL[0].length > 11) { var mm = /^(.+?(?:부터|에서|,))\s+(.+)$/.exec(TL[0]); if (mm) TL = [mm[1].replace(/,$/, ''), mm[2]]; }
    var title = TL.slice(0, 2).join('\n');
    var addr = clean((D.addr || '') + ' ' + (D.addr2 || ''));
    var hours = clean(String(D.hours || '').split('(')[0]);
    return {
      ind: ind, slug: slug || '', name: clean(D.name), kick: clean(D.kick || D.ann || '').slice(0, 24) || clean(D.name),
      title: title || clean(D.name), sub: clean(String(D.sub || '').split('\n')[0]).slice(0, 28),
      hero: hero, hero2: hero2, menu: menu.slice(0, 3),
      rows: [['영업', hours], ['주소', addr], ['전화', clean(D.phone)]].filter(function (r) { return r[1]; }),
      info: [hours, clean(D.phone)].filter(Boolean).join(' · '),
      accent: a[0], accent2: a[1],
      menuKick: { academy: '모집 중인 강좌', beauty: '시술 · 가격', shop: '추천 상품' }[ind] || '대표 메뉴'
    };
  }

  // ---- 그리기 도구 ----
  function cover(x, im, X, Y, W, H, blur) {
    if (!im) { var g = x.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(0, '#2A2A2A'); g.addColorStop(1, '#555'); x.fillStyle = g; x.fillRect(X, Y, W, H); return; }
    var r = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r;
    x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    if (blur) x.filter = 'blur(' + blur + 'px) brightness(.55)';
    x.drawImage(im, X + (W - w) / 2, Y + (H - h) / 2, w, h); x.restore();
  }
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function font(x, w, px, fam) { x.font = w + ' ' + Math.round(px) + 'px ' + fam; }
  // 한 줄에 다 들어가게 글씨 줄이기
  function fit(x, t, maxW, px, w, fam, min) { min = min || 12; font(x, w, px, fam); while (px > min && x.measureText(t).width > maxW) { px -= 2; font(x, w, px, fam); } return px; }
  function cut(x, t, maxW) { if (x.measureText(t).width <= maxW) return t; while (t.length > 1 && x.measureText(t + '…').width > maxW) t = t.slice(0, -1); return t + '…'; }
  function pill(x, t, cx, Y, px, bg, fg, align) {
    x.save(); font(x, 900, px, SANS); var w = x.measureText(t).width + px * 1.6, h = px * 1.7, X = align === 'left' ? cx : cx - w / 2;
    x.fillStyle = bg; rr(x, X, Y, w, h, h / 2); x.fill(); x.fillStyle = fg; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText(t, X + px * 0.8, Y + h / 2 + px * 0.04); x.restore(); return h;
  }
  function footCard(x, s, X, Y, W, tall, wide) {
    var p = wide ? 14 : 28, nb = wide ? 22 : tall ? 54 : 42, ib = wide ? 16 : tall ? 34 : 28, sb = wide ? 15 : tall ? 30 : 25;
    var H = p * 2 + nb * 1.2 + ib * 1.4 + sb * 1.4;
    x.save(); x.shadowColor = 'rgba(0,0,0,.25)'; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = 'rgba(255,255,255,.97)'; rr(x, X, Y - H, W, H, wide ? 16 : 28); x.fill(); x.restore();
    x.textAlign = 'left'; x.textBaseline = 'top';
    var ty = Y - H + p;
    fit(x, s.name, W - p * 2, nb, 900, SANS); x.fillStyle = '#111'; x.fillText(cut(x, s.name, W - p * 2), X + p, ty); ty += nb * 1.2;
    font(x, 700, ib, SANS); x.fillStyle = '#333'; x.fillText(cut(x, s.info, W - p * 2), X + p, ty); ty += ib * 1.4;
    var sv = "🔍 네이버 지도 '" + s.name + "'" + (s.slug ? ' · sava.kr/' + s.slug : '');
    fit(x, sv, W - p * 2, sb, 900, SANS, 11); x.fillStyle = s.accent; x.fillText(cut(x, sv, W - p * 2), X + p, ty);
  }
  function lines(t) { return String(t || '').split('\n').filter(Boolean).slice(0, 2); }

  // ---- 세 가지 모양 ----
  function sign(x, s, W, H, im) {
    var wide = W / H > 1.5, tall = H / W > 1.6, u = W / 1080, safeT = tall ? 230 : 0, safeB = tall ? 300 : 0;
    var L = lines(s.title);
    if (wide) {
      cover(x, im.hero, 0, 0, W / 2, H);
      x.fillStyle = '#fff'; x.fillRect(W / 2, 0, W / 2, H);
      var X = W / 2 + 34, mw = W / 2 - 68, y = 52;
      y += pill(x, s.kick, X, y, 18, s.accent, '#fff', 'left') + 16;
      var tp = L.reduce(function (m, l) { return Math.min(m, fit(x, l, mw, 54, 400, HAN)); }, 54);
      font(x, 400, tp, HAN); x.textBaseline = 'top';
      L.forEach(function (l, i) { x.fillStyle = i === 1 ? s.accent : '#111'; x.fillText(l, X, y); y += tp * 1.1; });
      y += 6; font(x, 700, 19, SANS); x.fillStyle = '#333'; x.fillText(cut(x, s.sub, mw), X, y); y += 34;
      font(x, 700, 16, SANS); x.fillStyle = '#555'; x.fillText(cut(x, s.info, mw), X, y); y += 26;
      var sv = "🔍 네이버 지도 '" + s.name + "'"; fit(x, sv, mw, 16, 900, SANS); x.fillStyle = s.accent; x.fillText(cut(x, sv, mw), X, y);
      return;
    }
    var band = Math.round(H * (tall ? 0.42 : H <= 1080 ? 0.46 : 0.40));
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, band);
    cover(x, im.hero, 0, band, W, H - band);
    var tp2 = L.reduce(function (m, l) { return Math.min(m, fit(x, l, W - 130, (tall ? 132 : H > 1200 ? 124 : 112) * u, 400, HAN)); }, 200);
    var ph = 36 * u * 1.7, sp = (H <= 1080 ? 30 : 36) * u;
    var block = ph + 22 * u + L.length * tp2 * 1.04 + 14 * u + sp * 1.3;
    var y2 = safeT + (band - safeT - block) / 2;
    y2 += pill(x, s.kick, W / 2, y2, 36 * u, s.accent, '#fff') + 22 * u;
    font(x, 400, tp2, HAN); x.textAlign = 'center'; x.textBaseline = 'top';
    L.forEach(function (l, i) { x.fillStyle = i === 1 ? s.accent : '#111'; x.fillText(l, W / 2, y2); y2 += tp2 * 1.04; });
    y2 += 14 * u; fit(x, s.sub, W - 120, sp, 700, SANS); x.fillStyle = '#333'; x.fillText(s.sub, W / 2, y2);
    footCard(x, s, 44, H - safeB - 40, W - 88, tall, false);
  }
  function bandS(x, s, W, H, im) {
    var wide = W / H > 1.5, tall = H / W > 1.6, u = W / 1080, safeT = tall ? 230 : 0, safeB = tall ? 300 : 0;
    cover(x, im.hero2 || im.hero, 0, 0, W, H);
    var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.4, 'rgba(0,0,0,0)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    var L = lines(s.title), X0 = wide ? 30 : 56 * u, Y0 = wide ? 40 : safeT + 70 * u;
    var f1 = wide ? 30 : 44 * u, f2 = L.reduce(function (m, l) { return Math.min(m, fit(x, l, W * 0.78, wide ? 58 : (tall ? 118 : 106) * u, 400, HAN)); }, 200);
    var p1 = wide ? 8 : 14 * u, p2 = wide ? 10 : 18 * u, sh = wide ? 6 : 12 * u;
    x.save(); x.translate(X0, Y0); x.rotate(-3 * Math.PI / 180); x.textAlign = 'left'; x.textBaseline = 'top';
    font(x, 900, f1, SANS); var w1 = x.measureText(s.kick).width + p1 * 2;
    x.fillStyle = '#111'; x.fillRect(0, 0, w1, f1 + p1 * 2); x.fillStyle = s.accent2; x.fillText(s.kick, p1, p1 + f1 * 0.05);
    var y = f1 + p1 * 2 + (wide ? 6 : 10 * u);
    font(x, 400, f2, HAN); var w2 = Math.max.apply(null, L.map(function (l) { return x.measureText(l).width; })) + p2 * 2, h2 = L.length * f2 * 1.08 + p2 * 2;
    x.fillStyle = '#111'; x.fillRect(sh, y + sh, w2, h2); x.fillStyle = s.accent; x.fillRect(0, y, w2, h2);
    x.fillStyle = '#fff'; L.forEach(function (l, i) { x.fillText(l, p2, y + p2 + i * f2 * 1.08); });
    x.restore();
    footCard(x, s, wide ? 24 : 44, H - (wide ? 20 : safeB + 40), W - (wide ? 48 : 88), tall, wide);
  }
  function menuS(x, s, W, H, im) {
    var wide = W / H > 1.5, tall = H / W > 1.6, safeT = tall ? 230 : 0, safeB = tall ? 300 : 0, u = W / 1080;
    cover(x, im.hero, -40, -40, W + 80, H + 80, wide ? 10 : 18);
    var m = s.menu.slice(0, wide || H <= 1080 ? 2 : 3);
    var X = wide ? 24 : 50, Y = wide ? 24 : safeT + 60 * u, CW = W - X * 2, CH = H - Y - (wide ? 24 : safeB + 60 * u);
    x.fillStyle = '#fff'; rr(x, X, Y, CW, CH, wide ? 18 : 36); x.fill();
    var big = tall ? 1.4 : H > 1300 ? 1.1 : 1.0, P = wide ? 20 : 48, ix = X + P, iw = CW - P * 2, y = Y + (wide ? 18 : 44 * big);
    x.textAlign = 'left'; x.textBaseline = 'top';
    y += pill(x, s.menuKick, ix, y, wide ? 16 : 32 * big, s.accent, '#fff', 'left') + (wide ? 6 : 14);
    var np = fit(x, s.name, iw, wide ? 40 : 96 * big, 400, HAN); x.fillStyle = '#111'; x.fillText(s.name, ix, y); y += np * 1.08 + (wide ? 6 : 16);
    // 아래(영업 정보) 높이 먼저
    var rf = wide ? 14 : 28 * big, sf = wide ? 13 : 26 * big, infoH = (wide ? 8 : 24) + 3 + (wide ? 6 : 18) + s.rows.length * rf * 1.55 + (wide ? 4 : 12) + sf * 1.3;
    var bottom = Y + CH - (wide ? 16 : 40 * big) - infoH;
    var mh = bottom - y, n = m.length || 1;
    if (wide) {
      var cw = (iw - 12 * (n - 1)) / n, th = Math.min(90, mh - 4);
      m.forEach(function (r, i) {
        var mx = ix + i * (cw + 12), tw = r[2] && im.menu[i] ? th : 0;
        if (tw) { x.save(); rr(x, mx, y, th, th, 12); x.clip(); cover(x, im.menu[i], mx, y, th, th); x.restore(); }
        var tx = mx + (tw ? th + 10 : 0), mw = cw - (tw ? th + 10 : 0);
        fit(x, r[0], mw, 20, 900, SANS, 11); x.fillStyle = '#111'; x.fillText(cut(x, r[0], mw), tx, y + th / 2 - 24);
        font(x, 900, 20, SANS); x.fillStyle = s.accent; x.fillText(cut(x, r[1], mw), tx, y + th / 2 + 2);
      });
    } else {
      var rowH = mh / n, th2 = Math.min(210 * big, rowH - 18 * big);
      m.forEach(function (r, i) {
        var my = y + i * rowH + (rowH - th2) / 2, tw = r[2] && im.menu[i];
        if (tw) { x.save(); rr(x, ix, my, th2, th2, 24); x.clip(); cover(x, im.menu[i], ix, my, th2, th2); x.restore(); }
        var tx = ix + (tw ? th2 + 26 : 0), mw = iw - (tw ? th2 + 26 : 0), nf = fit(x, r[0], mw, 46 * big, 900, SANS, 20);
        x.fillStyle = '#111'; x.fillText(cut(x, r[0], mw), tx, my + th2 / 2 - nf * 1.1);
        font(x, 900, 44 * big, SANS); x.fillStyle = s.accent; x.fillText(cut(x, r[1], mw), tx, my + th2 / 2 + 6);
      });
    }
    y = bottom + (wide ? 8 : 24);
    x.fillStyle = '#111'; x.fillRect(ix, y, iw, 3); y += 3 + (wide ? 6 : 18);
    s.rows.forEach(function (r) {
      font(x, 900, rf, SANS); x.fillStyle = s.accent; x.fillText(r[0], ix, y); var kw = x.measureText(r[0]).width + 12;
      font(x, 700, rf, SANS); x.fillStyle = '#222'; x.fillText(cut(x, r[1], iw - kw), ix + kw, y); y += rf * 1.55;
    });
    y += wide ? 4 : 12;
    var sv = "🔍 네이버 지도 '" + s.name + "'" + (s.slug ? ' · sava.kr/' + s.slug : '');
    fit(x, sv, iw, sf, 900, SANS, 11); x.fillStyle = '#111'; x.fillText(cut(x, sv, iw), ix, y);
  }

  var IMGS = {};
  function imgsOf(s) {
    var k = s.hero + '|' + s.hero2 + '|' + s.menu.map(function (m) { return m[2]; }).join('|');
    if (!IMGS[k]) IMGS[k] = Promise.all([img(s.hero), img(s.hero2)].concat(s.menu.map(function (m) { return img(m[2]); }))).then(function (a) { return { hero: a[0], hero2: a[1], menu: a.slice(2) }; });
    return IMGS[k];
  }
  function draw(s, size, style) {
    return Promise.all([fonts(), imgsOf(s)]).then(function (r) {
      var im = r[1], c = document.createElement('canvas'); c.width = size.w; c.height = size.h;
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size.w, size.h);
      (style === 'sign' ? sign : style === 'band' ? bandS : menuS)(x, s, size.w, size.h, im);
      return c;
    });
  }
  window.SavaSNS = { SIZES: SIZES, STYLES: STYLES, data: data, draw: draw };
})();
