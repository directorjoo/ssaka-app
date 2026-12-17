/* 12-17 N1: 싸바 인스타 카드뉴스 — 싸바카드·홈페이지·플레이스 내용으로 4:5(1080×1350) 카드 최대 6장
   벤치마킹: 캔바 카드뉴스 '심플한 정보 전달'(표지 → 강조 → 사진+글 → 두 장 비교 → 체크리스트), 표지의 굵은 세 줄·핵심 낱말 네모 강조·▶ 넘겨 보기
   디자인 3가지: 🍒 체리(#97090E) · ✨ 황금(#F7CF4E) · 📄 흰 종이(#FBF6EA)
   글씨는 받은 내용(이름·메뉴·가격·주소·시간·전화·소식)만 씀 — 지어내지 않음. 길면 글씨를 줄이고, 그래도 넘치면 warn에 남김
   SavaNews.build(o, designId) → Promise<{ slides:[{ c: canvas, type }], warn:[문장] }>
   SavaNews.files(slides, base) → Promise<[File]>   SavaNews.designs   SavaNews.contrast(a, b) */
(function (G) {
  'use strict';
  var W = 1080, H = 1350, M = 70;
  var FONT = '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  var SERIF = '"AppleMyungjo", "Noto Serif KR", "Nanum Myeongjo", serif';
  var NAVER = '#03C75A', NAVER_BT = '#009E47'; // 단추는 흰 글씨가 잘 보이게 조금 진한 초록
  var DESIGNS = [
    { id: 'cherry', n: '🍒 체리', bg: '#97090E', bg2: '#70060E', ink: '#FFFFFF', sub: '#FFE58A', box: '#F7CF4E', boxInk: '#1A1A1A', card: '#FFFFFF', cardInk: '#1A1A1A', cardSub: '#70060E', acc: '#C8283A', dot: 'rgba(255,255,255,.28)' },
    { id: 'gold', n: '✨ 황금', bg: '#F7CF4E', bg2: '#EDB52E', ink: '#1A1A1A', sub: '#4A3104', box: '#97090E', boxInk: '#FFFFFF', card: '#FFFFFF', cardInk: '#1A1A1A', cardSub: '#70060E', acc: '#97090E', dot: 'rgba(74,49,4,.22)' },
    { id: 'paper', n: '📄 흰 종이', bg: '#FBF6EA', bg2: '#F1E8D2', ink: '#1A1A1A', sub: '#70060E', box: '#97090E', boxInk: '#FFFFFF', card: '#FFFFFF', cardInk: '#1A1A1A', cardSub: '#70060E', acc: '#97090E', dot: 'rgba(26,26,26,.16)', cardLine: '#E3D3B5' }
  ];
  function design(id) { return DESIGNS.filter(function (d) { return d.id === id; })[0] || DESIGNS[0]; }

  // ---------- 글자 대비 (WCAG) ----------
  function lum(hex) { var h = hex.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { var v = parseInt(h.substr(i, 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  // ---------- 그리기 도구 ----------
  function s(v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 80); }
  function newCv() { var c = document.createElement('canvas'); c.width = W; c.height = H; return c; }
  function font(g, size, wt, fam) { g.font = (wt || 900) + ' ' + Math.round(size) + 'px ' + (fam || FONT); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function wrap(g, text, maxW) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      var line = '';
      para.split('').forEach(function (ch) {
        var t = line + ch;
        if (g.measureText(t).width > maxW && line) {
          var sp = line.lastIndexOf(' ');
          if (sp > 0 && ch !== ' ') { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { out.push(line); line = ch === ' ' ? '' : ch; }
        } else line = t;
      });
      if (line) out.push(line);
    });
    return out;
  }
  // 글 상자: 큰 글씨부터 줄여 가며 maxLines 안에 넣음. 그래도 넘치면 마지막 줄 … + warn
  function block(ctx, text, x, y, maxW, size, min, maxLines, color, align, wt, fam, lh) {
    var g = ctx.g; text = String(text || '').trim(); if (!text) return 0;
    var sz = size, L;
    for (;;) { font(g, sz, wt, fam); L = wrap(g, text, maxW); if (L.length <= maxLines || sz <= min) break; sz = Math.max(min, sz - 4); }
    if (L.length > maxLines) {
      L = L.slice(0, maxLines); var last = L[maxLines - 1];
      while (last && g.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      L[maxLines - 1] = last + '…'; ctx.warn.push('“' + text.slice(0, 16) + (text.length > 16 ? '…' : '') + '” 글이 길어서 뒷부분이 잘렸어요');
    }
    g.fillStyle = color; g.textAlign = align || 'left'; g.textBaseline = 'alphabetic';
    var step = sz * (lh || 1.28);
    L.forEach(function (l, i) { g.fillText(l, x, y + sz * 0.92 + i * step); });
    return L.length ? sz * 0.92 + (L.length - 1) * step + sz * 0.3 : 0;
  }
  // 한 줄: 넘치면 줄임 (min 아래로는 … )
  function line1(ctx, text, x, y, maxW, size, min, color, align, wt, fam) { return block(ctx, text, x, y, maxW, size, min, 1, color, align, wt, fam); }
  function photo(g, img, x, y, w, h, r) {
    g.save(); rr(g, x, y, w, h, r == null ? 34 : r); g.clip();
    if (img) { var iw = img.width, ih = img.height, k = Math.max(w / iw, h / ih), dw = iw * k, dh = ih * k; g.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
    else { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x, y, w, h); }
    g.restore();
  }
  function bg(ctx) {
    var g = ctx.g, d = ctx.d; g.fillStyle = d.bg; g.fillRect(0, 0, W, H);
    g.fillStyle = d.dot; for (var yy = 40; yy < H; yy += 44) for (var xx = 40 + ((yy / 44) % 2) * 22; xx < W; xx += 44) { g.beginPath(); g.arc(xx, yy, 2.2, 0, 7); g.fill(); } // 캔바식 잔점 바탕
  }
  // 위: 작은 꼬리표 + 쪽 번호 / 아래: 주소(sava.kr) + ▶
  function chrome(ctx, i, n, tag) {
    var g = ctx.g, d = ctx.d, o = ctx.o;
    font(g, 30, 900); var tw = g.measureText(tag).width + 44;
    rr(g, M, 52, tw, 54, 27); g.fillStyle = d.box; g.fill(); g.fillStyle = d.boxInk; g.textAlign = 'left'; g.fillText(tag, M + 22, 90);
    font(g, 30, 800); g.fillStyle = d.ink; g.textAlign = 'right'; g.globalAlpha = 0.75; g.fillText((i + 1) + ' / ' + n, W - M, 90); g.globalAlpha = 1;
    var foot = o.link || o.title || 'sava.kr'; font(g, 30, 800); g.textAlign = 'left'; g.fillStyle = d.ink; g.globalAlpha = 0.8; g.fillText(s(foot, 30), M, H - 58); g.globalAlpha = 1;
    if (i < n - 1) { g.beginPath(); g.arc(W - M - 30, H - 68, 30, 0, 7); g.fillStyle = d.ink; g.fill(); g.fillStyle = d.bg; g.beginPath(); g.moveTo(W - M - 38, H - 84); g.lineTo(W - M - 16, H - 68); g.lineTo(W - M - 38, H - 52); g.closePath(); g.fill(); }
  }
  function head(ctx, t, y) { return block(ctx, t, M, y || 150, W - M * 2, 66, 48, 1, ctx.d.ink, 'left', 900); }
  function boxed(ctx, text, cx, y, size, maxW, align) { // 핵심 낱말 네모 강조 (캔바 표지) — 길면 두 줄, 줄마다 네모
    var g = ctx.g, d = ctx.d, sz = size, inner = maxW - 48, L;
    text = String(text || '').trim(); if (!text) return 0;
    for (;;) { font(g, sz); L = g.measureText(text).width <= inner ? [text] : wrap(g, text, inner); if (L.length <= 2 || sz <= 52) break; sz -= 4; }
    if (L.length > 2) { var t = L[1]; while (t && g.measureText(t + '…').width > inner) t = t.slice(0, -1); L = [L[0], t + '…']; ctx.warn.push('“' + text.slice(0, 16) + '…” 강조 글이 길어서 잘렸어요'); }
    var lh = sz * 1.36, gap = 10;
    L.forEach(function (l, i) {
      var w = g.measureText(l).width + 48, x = align === 'center' ? cx - w / 2 : cx, yy = y + i * (lh + gap);
      rr(g, x, yy, w, lh, 18); g.fillStyle = d.box; g.fill(); g.fillStyle = d.boxInk; g.textAlign = 'left'; g.fillText(l, x + 24, yy + sz * 1.06);
    });
    return L.length * lh + (L.length - 1) * gap;
  }

  // ---------- 장면(장) 그리기 ----------
  function drawCover(ctx, sl) {
    var g = ctx.g, d = ctx.d, o = ctx.o, L = sl.lines;
    if (sl.img) {
      var z = { g: document.createElement('canvas').getContext('2d'), d: d, o: o, warn: [] }; // 글 높이를 먼저 재서 사진 높이를 맞춤
      var th = block(z, L[0], 0, 0, W - M * 2, 60, 44, 1, '#000', 'left', 900) + 14 + boxed(z, L[1], 0, 0, 92, W - M * 2, 'left') + 18 + block(z, L[2], 0, 0, W - M * 2 - 90, 70, 46, 2, '#000', 'left', 900);
      var phH = Math.max(420, Math.min(660, H - 150 - 140 - 50 - th));
      photo(g, sl.img, M, 140, W - M * 2, phH, 40);
      var y = 140 + phH + 50; y += block(ctx, L[0], M, y, W - M * 2, 60, 44, 1, d.sub, 'left', 900) + 14;
      y += boxed(ctx, L[1], M, y, 92, W - M * 2, 'left') + 18;
      block(ctx, L[2], M, y, W - M * 2 - 90, 70, 46, 2, d.ink, 'left', 900);
    } else { // 사진 없으면 캔바 표지처럼 가운데 세 줄
      var y2 = 360; y2 += block(ctx, L[0], W / 2, y2, W - M * 2, 84, 52, 2, d.ink, 'center', 900) + 24;
      y2 += boxed(ctx, L[1], W / 2, y2, 112, W - M * 2, 'center') + 28;
      block(ctx, L[2], W / 2, y2, W - M * 2, 84, 52, 2, d.ink, 'center', 900);
    }
  }
  function drawItem(ctx, sl) {
    var g = ctx.g, d = ctx.d, it = sl.it;
    head(ctx, sl.head);
    if (sl.img) {
      photo(g, sl.img, M, 250, W - M * 2, 720, 40);
      var y = 1010; block(ctx, it.n, M, y, W - M * 2 - 20, 80, 50, 1, d.ink, 'left', 900);
      if (it.p) { font(g, 64, 900); var pw = g.measureText(it.p).width + 48; rr(g, W - M - pw, 1120, pw, 90, 20); g.fillStyle = d.box; g.fill(); g.fillStyle = d.boxInk; g.textAlign = 'right'; g.fillText(it.p, W - M - 24, 1187); }
      if (it.o) { font(g, 40, 700); g.fillStyle = d.ink; g.globalAlpha = .6; g.textAlign = 'right'; var ow = g.measureText(it.o).width; var px = W - M - (it.p ? (function () { font(g, 64, 900); var w2 = g.measureText(it.p).width + 48; font(g, 40, 700); return w2; })() : 0) - 24; g.fillText(it.o, px, 1180); g.fillRect(px - ow, 1166, ow, 4); g.globalAlpha = 1; }
    } else {
      font(g, 300, 900, SERIF); g.fillStyle = d.box; g.textAlign = 'left'; g.globalAlpha = .9; g.fillText('“', M - 10, 520); g.globalAlpha = 1;
      var y2 = 560; y2 += block(ctx, it.n, M, y2, W - M * 2, 110, 60, 3, d.ink, 'left', 900) + 40;
      if (it.p) boxed(ctx, it.p, M, y2, 80, W - M * 2, 'left');
    }
  }
  function drawTwo(ctx, sl) {
    var g = ctx.g, d = ctx.d, A = sl.its, cw = (W - M * 2 - 30) / 2;
    head(ctx, sl.head);
    A.slice(0, 2).forEach(function (it, k) {
      var x = M + k * (cw + 30);
      photo(g, it.img, x, 250, cw, 540, 32);
      if (!it.img) { font(g, 120); g.textAlign = 'center'; g.fillStyle = d.ink; g.globalAlpha = .35; g.fillText('🍽', x + cw / 2, 560); g.globalAlpha = 1; }
      var nh = block(ctx, it.n, x, 812, cw, 54, 36, sl.rest && sl.rest.length ? 1 : 2, d.ink, 'left', 900);
      if (it.p) line1(ctx, it.p, x, 812 + nh + 6, cw, 50, 34, d.sub, 'left', 900);
    });
    var rest = sl.rest || [];
    if (rest.length) { // 나머지 메뉴: 점선 가격표 (메뉴판)
      var y = 1050, rh = Math.min(60, 180 / rest.length);
      rr(g, M, y - 20, W - M * 2, rh * rest.length + 40, 26); g.fillStyle = d.card; g.fill();
      rest.forEach(function (it, i) {
        var yy = y + rh * (i + 0.72); font(g, Math.min(42, rh * 0.66), 800); g.fillStyle = d.cardInk; g.textAlign = 'left';
        var nm = it.n; while (nm && g.measureText(nm).width > 560) nm = nm.slice(0, -1); if (nm !== it.n) nm += '…';
        g.fillText(nm, M + 30, yy); var nw = g.measureText(nm).width;
        g.textAlign = 'right'; g.fillStyle = d.cardSub; g.fillText(it.p || '', W - M - 30, yy); var pw = it.p ? g.measureText(it.p).width : 0;
        g.fillStyle = 'rgba(0,0,0,.25)'; for (var xx = M + 50 + nw; xx < W - M - 50 - pw; xx += 14) g.fillRect(xx, yy - 6, 5, 5);
      });
    }
  }
  function drawList(ctx, sl) { // 체크리스트 (캔바 '리스트로 깔끔한 구성')
    var g = ctx.g, d = ctx.d, R = sl.rows.slice(0, 4), y = 280, gap = 26;
    head(ctx, sl.head);
    var hh = (H - 190 - y - gap * (R.length - 1)) / Math.max(R.length, 3); hh = Math.min(hh, 250);
    R.forEach(function (r, i) {
      var yy = y + i * (hh + gap);
      rr(g, M, yy, W - M * 2, hh, 30); g.fillStyle = d.card; g.fill(); if (d.cardLine) { g.strokeStyle = d.cardLine; g.lineWidth = 3; g.stroke(); }
      g.beginPath(); g.arc(M + 70, yy + hh / 2, 34, 0, 7); g.fillStyle = d.acc; g.fill();
      g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(M + 54, yy + hh / 2 + 2); g.lineTo(M + 66, yy + hh / 2 + 14); g.lineTo(M + 88, yy + hh / 2 - 12); g.stroke();
      var tx = M + 136, tw = W - M * 2 - 166;
      if (r[1]) {
        var h1 = block(ctx, r[0], tx, yy + hh / 2 - 74, tw, 58, 40, 1, d.cardInk, 'left', 900);
        block(ctx, r[1], tx, yy + hh / 2 - 74 + h1 + 10, tw, 44, 32, 2, d.cardSub, 'left', 800);
      } else { font(g, 58, 900); var nL = wrap(g, r[0], tw).length > 1 ? 2 : 1; block(ctx, r[0], tx, yy + hh / 2 - (nL === 2 ? 70 : 38), tw, 58, 40, 2, d.cardInk, 'left', 900, null, 1.2); }
    });
  }
  function drawPhotos(ctx, sl) {
    var g = ctx.g, P = sl.imgs, cw = (W - M * 2 - 24) / 2;
    head(ctx, sl.head);
    if (P.length >= 3) { photo(g, P[0], M, 250, W - M * 2, 560, 34); photo(g, P[1], M, 834, cw, 370, 30); photo(g, P[2], M + cw + 24, 834, cw, 370, 30); }
    else if (P.length === 2) { photo(g, P[0], M, 250, cw, 950, 34); photo(g, P[1], M + cw + 24, 250, cw, 950, 34); }
    else photo(g, P[0], M, 250, W - M * 2, 950, 34);
  }
  function drawInfo(ctx, sl) {
    var g = ctx.g, d = ctx.d, o = ctx.o, y = 300, CH = 600;
    head(ctx, sl.head);
    // 네이버지도 초록 핀
    g.save(); g.translate(W / 2, y + 60); g.fillStyle = NAVER; g.beginPath(); g.arc(0, 0, 70, Math.PI, 0); g.quadraticCurveTo(70, 60, 0, 140); g.quadraticCurveTo(-70, 60, -70, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill(); g.restore();
    y += 240;
    var tw = W - M * 2 - 80, pad = 56;
    // 먼저 높이를 재고(QA 없이) 카드를 그린 뒤 글씨
    var meas = { g: g, d: d, o: o, warn: [] }, hgt = pad, z = document.createElement('canvas').getContext('2d'); meas.g = z;
    if (o.addr) hgt += block(meas, o.addr, 0, 0, tw, 66, 44, 2, '#000', 'center', 900) + 40;
    if (o.hours) hgt += block(meas, '🕐 ' + o.hours, 0, 0, tw, 48, 34, 2, '#000', 'center', 800) + 28;
    if (o.phone) hgt += block(meas, '📞 ' + o.phone, 0, 0, tw, 54, 38, 1, '#000', 'center', 900) + 28;
    CH = Math.min(H - 170 - y, hgt + 100 + 44);
    rr(g, M, y, W - M * 2, CH, 34); g.fillStyle = d.card; g.fill(); if (d.cardLine) { g.strokeStyle = d.cardLine; g.lineWidth = 3; g.stroke(); }
    var yy = y + pad;
    if (o.addr) { yy += block(ctx, o.addr, W / 2, yy, tw, 66, 44, 2, d.cardInk, 'center', 900) + 40; }
    if (o.hours) { yy += block(ctx, '🕐 ' + o.hours, W / 2, yy, tw, 48, 34, 2, d.cardSub, 'center', 800) + 28; }
    if (o.phone) { yy += block(ctx, '📞 ' + o.phone, W / 2, yy, tw, 54, 38, 1, d.cardInk, 'center', 900) + 28; }
    var bt = '네이버지도에서 「' + s(o.title, 14) + '」'; font(g, 46, 900); var bw = Math.min(W - M * 2 - 60, g.measureText(bt).width + 90);
    rr(g, (W - bw) / 2, y + CH - 136, bw, 100, 50); g.fillStyle = NAVER_BT; g.fill();
    line1(ctx, bt, W / 2, y + CH - 122, bw - 60, 46, 30, '#FFFFFF', 'center', 900);
  }
  function drawEnd(ctx, sl) {
    var g = ctx.g, d = ctx.d, o = ctx.o, y = 380;
    y += block(ctx, sl.l1, W / 2, y, W - M * 2, 96, 60, 2, d.ink, 'center', 900) + 26;
    y += boxed(ctx, sl.l2, W / 2, y, 96, W - M * 2, 'center') + 70;
    y += block(ctx, o.title, W / 2, y, W - M * 2, 60, 40, 1, d.ink, 'center', 900) + 20;
    if (o.phone) y += block(ctx, '📞 ' + o.phone, W / 2, y, W - M * 2, 54, 38, 1, d.sub, 'center', 900) + 18;
    if (o.link) y += block(ctx, o.link, W / 2, y, W - M * 2, 50, 36, 1, d.sub, 'center', 900) + 18;
    font(g, 48, 900); g.fillStyle = d.ink; g.textAlign = 'center'; g.globalAlpha = .9; g.fillText('🔖 저장   📤 공유   ❤️ 좋아요', W / 2, H - 210); g.globalAlpha = 1;
  }
  var DRAW = { cover: drawCover, item: drawItem, two: drawTwo, list: drawList, photos: drawPhotos, info: drawInfo, end: drawEnd };

  // ---------- 무엇을 몇 장에 (최대 6장) ----------
  function plan(o, imgs) {
    var tp = o.tpl || 'shop', used = {}, pi = 0;
    function nextImg() { while (pi < imgs.length && (!imgs[pi] || used[pi])) pi++; if (pi < imgs.length) { used[pi] = 1; return imgs[pi++]; } return null; }
    function imgFor(it) { if (it && it.iIdx != null && imgs[it.iIdx] && !used[it.iIdx]) { used[it.iIdx] = 1; return imgs[it.iIdx]; } return null; }
    var items = (o.items || []).filter(function (x) { return x && x.n; }), out = [];
    var hk = String(o.hook || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    var region = o.region || '';
    var cover = { type: 'cover', tag: tp === 'meet' ? '모임 안내' : tp === 'academy' ? '학원 소식' : '오늘의 소식' };
    if (tp === 'meet') cover.lines = [o.when || o.subtitle || '', o.title || '모임', o.place ? '📍 ' + o.place : (o.subtitle || '')];
    else if (hk.length >= 2) cover.lines = [hk[0], hk[1], o.title || ''];
    else cover.lines = [region ? region + (tp === 'academy' ? ' 학원' : '') : (o.subtitle || ''), hk[0] || (items[0] && items[0].n) || o.subtitle || o.title || '', o.title || ''];
    if (cover.lines[1] === cover.lines[2]) cover.lines[2] = o.subtitle && o.subtitle !== cover.lines[0] ? o.subtitle : '';
    cover.img = nextImg(); out.push(cover);
    if (tp === 'meet') {
      var rows = [['일시', o.when], ['장소', o.place], ['회비', o.fee]].filter(function (r) { return r[1]; });
      if (rows.length) out.push({ type: 'list', head: '모임 안내', tag: '모임 안내', rows: rows });
      var mp = [nextImg(), nextImg(), nextImg()].filter(Boolean); if (mp.length) out.push({ type: 'photos', head: '그때 그 얼굴들', tag: '추억 한 장', imgs: mp });
      if ((o.lines || []).length) out.push({ type: 'list', head: '이렇게 모여요', tag: '모임 안내', rows: o.lines.slice(0, 4).map(function (l) { return [l]; }) });
      out.push({ type: 'end', tag: '참석 부탁', l1: '카톡으로 받은 카드에서', l2: '[참석] 눌러 주세요' });
      return out.slice(0, 6);
    }
    if (tp === 'academy') {
      if ((o.info || []).length) out.push({ type: 'list', head: '이런 수업이 있어요', tag: '수업 안내', rows: o.info.slice(0, 4) });
    } else if (items.length) {
      var it0 = items[0]; out.push({ type: 'item', head: tp === 'menu' ? '이번 주 추천' : '대표 메뉴', tag: '대표 메뉴', it: it0, img: imgFor(it0) || nextImg() });
      if (items.length >= 2) { var two = items.slice(1, 3).map(function (it) { return { n: it.n, p: it.p, img: imgFor(it) || nextImg() }; }); out.push({ type: 'two', head: '이것도 인기예요', tag: '메뉴', its: two, rest: items.slice(3, 6) }); }
    }
    var news = (o.info && tp !== 'academy' && o.info.length) ? { head: tp === 'menu' ? '이번 주 혜택' : '이번 주 소식', rows: o.info.slice(0, 4) }
      : (o.lines || []).length ? { head: tp === 'academy' ? '이런 점이 달라요' : '이런 점이 좋아요', rows: o.lines.slice(0, 4).map(function (l) { return [l]; }) }
      : (o.revs || []).length ? { head: tp === 'academy' ? '수강 후기' : '손님 후기', rows: o.revs.slice(0, 3).map(function (r) { return ['“' + r[0] + '”', r[1] ? '— ' + r[1] : '']; }) } : null;
    if (news) out.push({ type: 'list', head: news.head, tag: '소식', rows: news.rows });
    var hasInfo = o.addr || o.hours || o.phone;
    var room = 6 - out.length - 1 - (hasInfo ? 1 : 0);
    while (room > 0) { var ph = [nextImg(), nextImg(), nextImg()].filter(Boolean); if (!ph.length) break; out.push({ type: 'photos', head: tp === 'academy' ? '수업 풍경' : '우리 가게 풍경', tag: '사진', imgs: ph }); room--; }
    if (hasInfo) out.push({ type: 'info', head: tp === 'academy' ? '상담·오시는 길' : '오시는 길', tag: '오시는 길' });
    out.push({ type: 'end', tag: '저장해 두세요', l1: tp === 'academy' ? '궁금한 건 편하게' : '저장해 두고', l2: tp === 'academy' ? '상담 받아 보세요' : '꼭 들러 주세요' });
    return out.slice(0, 6);
  }

  // ---------- 사진 불러오기 ----------
  function via(u) { return /^https?:\/\//.test(u) && !/^https:\/\/(www\.)?(sava|saba)\.kr\//.test(u) && u.indexOf(location.origin) !== 0 ? '/api/pic?u=' + encodeURIComponent(u) : u; }
  function load(u) { return new Promise(function (ok) { if (!u) return ok(null); var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i.naturalWidth ? i : null); }; i.onerror = function () { ok(null); }; i.src = via(u); }); }

  function build(o, designId) {
    o = o || {}; var d = design(designId);
    var srcs = (o.images || []).slice(0, 20), items = (o.items || []).slice(0, 12);
    items.forEach(function (it) { if (it && it.i) { var k = srcs.indexOf(it.i); if (k < 0) { srcs.push(it.i); k = srcs.length - 1; } it.iIdx = k; } });
    return Promise.all(srcs.map(load)).then(function (imgs) {
      var warn = [], fails = imgs.filter(function (x, i) { return !x && srcs[i]; }).length;
      if (fails) warn.push('사진 ' + fails + '장을 못 불러왔어요');
      var P = plan(Object.assign({}, o, { items: items }), imgs);
      var slides = P.map(function (sl, i) {
        var c = newCv(), ctx = { g: c.getContext('2d'), d: d, o: o, warn: warn };
        bg(ctx); DRAW[sl.type](ctx, sl); chrome(ctx, i, P.length, sl.tag || '싸바');
        return { c: c, type: sl.type };
      });
      if (P.length < 4) warn.push('내용이 적어서 ' + P.length + '장만 나왔어요 — 메뉴·사진·소식을 더 넣으면 6장까지 늘어나요');
      return { slides: slides, warn: warn.filter(function (w, i) { return warn.indexOf(w) === i; }) };
    });
  }
  function files(slides, base) {
    base = String(base || '싸바').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 16) || '싸바';
    return Promise.all(slides.map(function (sl, i) {
      return new Promise(function (ok) { sl.c.toBlob(function (b) { ok(new File([b], base + '-카드뉴스-' + (i + 1) + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.92); });
    }));
  }
  G.SavaNews = { build: build, files: files, designs: DESIGNS, contrast: contrast, plan: plan, W: W, H: H };
})(typeof window !== 'undefined' ? window : globalThis);
