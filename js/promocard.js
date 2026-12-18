/* 12-18 싸바 인스타 홍보카드 — '노트' 모양 (벤치마킹: 인스타 @next_step_yong 카드뉴스)
   따온 점: 4:5 · 연한 바탕 위 흰 노트 한 장(굵은 검은 테 + 아래·오른쪽 그림자) · 위 양쪽 스프링 고리 2쌍
            · 가운데 굵은 2~3줄 제목, 핵심 낱말 하나만 빨강 · 가운데 그림 한 장 · 아래 한 줄 펀치 + 가는 줄 + @계정
   싸바식: 바탕 황금체리 연한 색 #FFE58A(사장님 색) · 그림자·강조 체리(#97090E·#C8283A) · 아래 sava.kr
   SavaPromo.draw(slide, imgs) → canvas 1080×1350
   slide: { type:'cover'|'point'|'cta', title:['줄', '{강조} 낱말'], sub, img, bubble, punch, n, body:[줄], emoji, btn }
   제목 줄 안의 {낱말} = 체리 밝은 빨강 */
(function (G) {
  'use strict';
  var W = 1080, H = 1350, FONT = '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  var C = { bg: '#FFE58A', page: '#FFFFFF', line: '#1A1A1A', shadow: '#97090E', key: '#C8283A', ink: '#1A1A1A', sub: '#4A3104', gray: '#8A7F72', ring: '#2A2A2A' };
  var PX = 46, PY = 70, PW = W - PX * 2 - 18, PH = H - PY - 70 - 18; // 노트 한 장
  function font(g, s, w) { g.font = (w || 900) + ' ' + Math.round(s) + 'px ' + FONT; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // '{강조}'가 든 한 줄을 조각으로
  function parts(l) { var out = [], re = /\{([^}]*)\}/g, m, i = 0; while ((m = re.exec(l))) { if (m.index > i) out.push([l.slice(i, m.index), 0]); out.push([m[1], 1]); i = re.lastIndex; } if (i < l.length) out.push([l.slice(i), 0]); return out; }
  function plain(l) { return l.replace(/[{}]/g, ''); }
  // 여러 줄 제목: 가장 긴 줄이 maxW에 들어가게 크기를 맞추고 가운데 정렬
  function title(g, lines, cy, size, maxW, color) {
    var sz = size; font(g, sz); var wid = function () { return Math.max.apply(null, lines.map(function (l) { return g.measureText(plain(l)).width; })); };
    while (wid() > maxW && sz > 40) { sz -= 3; font(g, sz); }
    var lh = sz * 1.3, y0 = cy;
    lines.forEach(function (l, i) {
      var P = parts(l), tw = g.measureText(plain(l)).width, x = W / 2 - tw / 2, y = y0 + i * lh + sz * 0.9;
      g.textAlign = 'left';
      P.forEach(function (p) { g.fillStyle = p[1] ? C.key : (color || C.ink); g.fillText(p[0], x, y); x += g.measureText(p[0]).width; });
    });
    return lines.length * lh;
  }
  function wrapText(g, t, maxW) { var out = [], line = ''; t.split('').forEach(function (ch) { var x = line + ch; if (g.measureText(x).width > maxW && line) { var sp = line.lastIndexOf(' '); if (sp > 0 && ch !== ' ') { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { out.push(line); line = ch === ' ' ? '' : ch; } } else line = x; }); if (line) out.push(line); return out; }
  function page(g) {
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    rr(g, PX + 18, PY + 18, PW, PH, 44); g.fillStyle = C.shadow; g.fill(); // 그림자
    rr(g, PX, PY, PW, PH, 44); g.fillStyle = C.page; g.fill(); g.lineWidth = 7; g.strokeStyle = C.line; g.stroke();
    // 스프링 고리 (양쪽 2쌍)
    [[150, 186], [PX + PW - 186, PX + PW - 150]].forEach(function (pr) { pr.forEach(function (x) {
      g.lineWidth = 9; g.strokeStyle = C.ring; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, PY + 44); g.lineTo(x, PY - 22); g.arc(x + 12, PY - 22, 12, Math.PI, 0); g.lineTo(x + 24, PY + 10); g.stroke();
      g.beginPath(); g.arc(x + 12, PY + 52, 9, 0, 7); g.fillStyle = C.ring; g.fill();
    }); });
  }
  function foot(g, punch) {
    var y = PY + PH - 120;
    if (punch) { var ps = 44; font(g, ps, 900); while (g.measureText(punch).width > PW - 120 && ps > 28) { ps -= 2; font(g, ps, 900); } g.fillStyle = C.ink; g.textAlign = 'center'; g.fillText(punch, W / 2 - 9, y - 26); }
    g.fillStyle = C.line; g.fillRect(PX + 70, y, PW - 140, 3);
    font(g, 32, 800); g.fillStyle = C.gray; g.textAlign = 'center'; g.fillText('@savacorea · sava.kr', W / 2 - 9, y + 56);
  }
  function phone(g, img, cx, y, h) { // 폰 화면 그림 (검은 테두리)
    var r = img.width / img.height, w = h * r, x = cx - w / 2;
    rr(g, x - 16, y - 16, w + 32, h + 32, 46); g.fillStyle = '#111'; g.fill();
    g.save(); rr(g, x, y, w, h, 32); g.clip(); g.drawImage(img, x, y, w, h); g.restore();
  }
  function picture(g, img, cx, y, w, h) { // 사진·카드 그림 (둥근 모서리 + 검은 테)
    var k = Math.max(w / img.width, h / img.height), dw = img.width * k, dh = img.height * k;
    g.save(); rr(g, cx - w / 2, y, w, h, 28); g.clip(); g.drawImage(img, cx - dw / 2, y + (h - dh) / 2, dw, dh); g.restore();
    rr(g, cx - w / 2, y, w, h, 28); g.lineWidth = 5; g.strokeStyle = C.line; g.stroke();
  }
  function bubble(g, text, cx, cy, rw, rh) { // 터지는 말풍선
    var n = 22; g.beginPath();
    for (var i = 0; i <= n * 2; i++) { var a = i / (n * 2) * Math.PI * 2, k = i % 2 ? 1 : 0.84; var x = cx + Math.cos(a) * rw * k, y = cy + Math.sin(a) * rh * k; if (!i) g.moveTo(x, y); else g.lineTo(x, y); }
    g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 5; g.strokeStyle = C.line; g.stroke();
    font(g, 44, 900); g.fillStyle = C.ink; g.textAlign = 'center'; var L = wrapText(g, text, rw * 1.3);
    L.slice(0, 3).forEach(function (l, i) { g.fillText(l, cx, cy - (L.length - 1) * 28 + i * 56 + 15); });
  }
  function media(g, s, img, top, bottom) {
    var h = bottom - top; if (!img) return;
    if (s.imgKind === 'phone') phone(g, img, s.bubble ? W / 2 - 170 : W / 2 - 9, top + 16, h - 32);
    else picture(g, img, W / 2 - 9, top, Math.min(PW - 140, h * (img.width / img.height) * 1.15), h);
    if (s.bubble) bubble(g, s.bubble, W / 2 + 230, top + h * 0.42, 220, 150);
  }
  function draw(s, imgs) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d'), img = s.img != null ? imgs[s.img] : null;
    page(g);
    if (s.type === 'cover') {
      var y = PY + 110; if (s.sub) { font(g, 40, 800); g.fillStyle = C.sub; g.textAlign = 'center'; g.fillText(s.sub, W / 2 - 9, y + 30); g.fillRect(W / 2 - 9 - g.measureText(s.sub).width / 2, y + 44, g.measureText(s.sub).width, 4); y += 80; }
      y += title(g, s.title, y, 92, PW - 120) + 30;
      if (img) media(g, s, img, y, PY + PH - 235); else if (s.bubble) bubble(g, s.bubble, W / 2 - 9, (y + PY + PH - 190) / 2, 330, 190);
      foot(g, s.punch);
    } else if (s.type === 'point') {
      var y2 = PY + 110;
      g.beginPath(); g.arc(W / 2 - 9, y2 + 44, 46, 0, 7); g.fillStyle = C.shadow; g.fill(); font(g, 54, 900); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(String(s.n), W / 2 - 9, y2 + 63);
      y2 += 120; y2 += title(g, s.title, y2, 74, PW - 120) + 20;
      if (s.body) { font(g, 42, 700); g.fillStyle = C.sub; g.textAlign = 'center'; s.body.forEach(function (l, i) { g.fillText(l, W / 2 - 9, y2 + 40 + i * 60); }); y2 += s.body.length * 60 + 30; }
      if (img) media(g, s, img, y2, PY + PH - 235);
      else if (s.emoji) { font(g, 300, 400); g.textAlign = 'center'; g.fillText(s.emoji, W / 2 - 9, (y2 + PY + PH - 235) / 2 + 105); }
      foot(g, s.punch);
    } else { // cta
      var y3 = PY + 200; y3 += title(g, s.title, y3, 96, PW - 120) + 50;
      if (s.body) { font(g, 44, 700); g.fillStyle = C.sub; g.textAlign = 'center'; s.body.forEach(function (l, i) { g.fillText(l, W / 2 - 9, y3 + 44 + i * 64); }); y3 += s.body.length * 64 + 60; }
      var bt = s.btn || 'sava.kr 에서 무료로 시작'; font(g, 54, 900); var bw = g.measureText(bt).width + 120;
      rr(g, W / 2 - 9 - bw / 2 + 10, y3 + 10, bw, 120, 60); g.fillStyle = C.line; g.fill();
      rr(g, W / 2 - 9 - bw / 2, y3, bw, 120, 60); g.fillStyle = C.shadow; g.fill(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(bt, W / 2 - 9, y3 + 80);
      if (img) media(g, s, img, y3 + 170, PY + PH - 190);
      else if (s.emoji) { font(g, 170, 400); g.textAlign = 'center'; g.fillText(s.emoji, W / 2 - 9, (y3 + 150 + PY + PH - 235) / 2 + 70); }
      foot(g, s.punch || '프로필 링크를 눌러 주세요 👆');
    }
    return c;
  }
  G.SavaPromo = { draw: draw, colors: C, W: W, H: H };
})(typeof window !== 'undefined' ? window : globalThis);
