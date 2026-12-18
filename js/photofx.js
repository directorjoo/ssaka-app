/* 667 사진 느낌 바꾸기 — 원본 · 자동 보정 · 여러 느낌 (홈페이지·싸바카드 공통)
   12-18 대표님: "사진도 원본 사진과 보정을 하는 탭, 여러 느낌의 사진 변환". 폰 안에서 바로 바꿈(돈·서버 안 듦).
   SavaFX.open(src, opt) → Promise<{ dataUrl, blob, k } | null>  (src: 주소 · data: · Blob/File) */
(function () {
  var P = [ // k, 이름, 바꾸는 값 (b 밝기 · c 대비 · s 채도 · w 따뜻함 · g 흑백 · sp 세피아 · f 바랜 검정 · v 가장자리 어둡게 · a 자동 수준 · t 분홍빛)
    ['o', '원본', {}],
    ['auto', '✨ 자동 보정', { a: 1, s: 1.1 }],
    ['tasty', '🍖 맛있게', { a: 1, b: 1.04, c: 1.08, s: 1.28, w: 14 }],
    ['bright', '☀️ 밝고 화사', { a: 1, b: 1.13, c: 0.97, s: 1.1, f: 10 }],
    ['vivid', '💎 선명하게', { a: 1, c: 1.2, s: 1.22 }],
    ['cool', '❄️ 시원하게', { a: 1, b: 1.05, s: 1.05, w: -16 }],
    ['soft', '🌸 부드럽게', { b: 1.07, c: 0.88, s: 0.95, t: 10, f: 16 }],
    ['film', '🎞️ 필름', { c: 0.95, s: 0.85, w: 8, f: 26, v: 0.28 }],
    ['mood', '🌃 분위기', { b: 0.93, c: 1.16, s: 1.05, w: 6, v: 0.5 }],
    ['vintage', '📜 빈티지', { sp: 0.55, c: 0.95, f: 22, v: 0.35 }],
    ['bw', '🖤 흑백', { g: 1, c: 1.12 }]
  ];
  function css() {
    if (document.getElementById('fx-css')) return;
    var s = document.createElement('style'); s.id = 'fx-css';
    s.textContent = '.fxw{position:fixed;inset:0;z-index:10050;background:#111;color:#fff;display:flex;flex-direction:column;font-family:-apple-system,"Apple SD Gothic Neo",sans-serif}' +
      '.fxw .fxh{display:flex;align-items:center;gap:8px;padding:12px 14px}.fxw .fxh b{flex:1;font-size:17px}.fxw .fxh button{border:0;border-radius:12px;padding:10px 14px;font-size:15px;font-weight:800;background:#333;color:#fff}' +
      '.fxw .fxv{flex:1;min-height:0;display:grid;place-items:center;padding:0 10px}.fxw .fxv canvas{max-width:100%;max-height:100%;border-radius:10px}' +
      '.fxw .fxtip{margin:10px 14px 0;padding:10px 12px;border-radius:12px;background:#FFF3C4;color:#4A3104;font-size:14.5px;font-weight:700;line-height:1.45}' +
      '.fxw .fxs{display:flex;gap:10px;overflow-x:auto;padding:12px 14px 6px;scrollbar-width:none}.fxw .fxs::-webkit-scrollbar{display:none}' +
      '.fxw .fxs button{flex:none;width:86px;border:0;background:none;color:#ddd;font-size:12.5px;font-weight:800;padding:0}.fxw .fxs canvas{display:block;width:86px;height:86px;object-fit:cover;border-radius:12px;border:3px solid transparent;margin-bottom:5px}' +
      '.fxw .fxs button.on{color:#FFE58A}.fxw .fxs button.on canvas{border-color:#F7CF4E}' +
      '.fxw .fxr{display:flex;align-items:center;gap:10px;padding:6px 16px 4px;font-size:14px;font-weight:700}.fxw .fxr input{flex:1;accent-color:#F7CF4E}' +
      '.fxw .fxb{display:flex;gap:10px;padding:10px 14px calc(14px + env(safe-area-inset-bottom))}.fxw .fxb button{flex:1;height:54px;border:0;border-radius:14px;font-size:17px;font-weight:900}' +
      '.fxw .fxb .no{background:#333;color:#fff}.fxw .fxb .ok{background:linear-gradient(180deg,#C8283A,#97090E);color:#fff}';
    document.head.appendChild(s);
  }
  function load(src) {
    return new Promise(function (ok, no) {
      var url = src, own = false;
      if (src && typeof src !== 'string') { url = URL.createObjectURL(src); own = true; }
      var im = new Image(); if (!/^(data|blob):/.test(url) && !/^\//.test(url) && url.indexOf(location.origin) !== 0) im.crossOrigin = 'anonymous';
      im.onload = function () { ok(im); if (own) setTimeout(function () { URL.revokeObjectURL(url); }, 2000); };
      im.onerror = function () { no(new Error('load')); };
      im.src = url;
    });
  }
  function draw(im, max) {
    var w = im.naturalWidth, h = im.naturalHeight, r = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * r)); c.height = Math.max(1, Math.round(h * r)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
  }
  function levels(px) { // 자동 수준: 채널마다 아래 0.5%·위 99.5%를 늘려 씀
    var H = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)], n = px.length / 4, i, k, L = [];
    for (i = 0; i < px.length; i += 16) { H[0][px[i]]++; H[1][px[i + 1]]++; H[2][px[i + 2]]++; }
    var tot = Math.ceil(n / 4);
    for (k = 0; k < 3; k++) { var lo = 0, hi = 255, s = 0; for (i = 0; i < 256; i++) { s += H[k][i]; if (s > tot * 0.005) { lo = i; break; } } s = 0; for (i = 255; i >= 0; i--) { s += H[k][i]; if (s > tot * 0.005) { hi = i; break; } }
      if (hi - lo < 40) { lo = 0; hi = 255; } lo = Math.min(lo, 40); hi = Math.max(hi, 205); L.push([lo, 255 / (hi - lo)]); }
    return L;
  }
  function apply(src, k, amt) { // src 캔버스 → 새 캔버스
    var o = (P.filter(function (p) { return p[0] === k; })[0] || P[0])[2], c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
    var x = c.getContext('2d'); x.drawImage(src, 0, 0); if (k === 'o' || !amt) return c;
    var d = x.getImageData(0, 0, c.width, c.height), px = d.data, L = o.a ? levels(px) : null, W = c.width, Hh = c.height, cx = W / 2, cy = Hh / 2, md = Math.sqrt(cx * cx + cy * cy);
    var b = o.b || 1, ct = o.c || 1, sa = o.s == null ? 1 : o.s, w = o.w || 0, f = o.f || 0, v = o.v || 0, t = o.t || 0;
    for (var i = 0, p = 0; i < px.length; i += 4, p++) {
      var r0 = px[i], g0 = px[i + 1], b0 = px[i + 2], r = r0, g = g0, bb = b0;
      if (L) { r = (r - L[0][0]) * L[0][1]; g = (g - L[1][0]) * L[1][1]; bb = (bb - L[2][0]) * L[2][1]; }
      r *= b; g *= b; bb *= b;
      r = (r - 128) * ct + 128; g = (g - 128) * ct + 128; bb = (bb - 128) * ct + 128;
      var y = 0.299 * r + 0.587 * g + 0.114 * bb;
      if (o.g) { r = g = bb = y; }
      else { r = y + (r - y) * sa; g = y + (g - y) * sa; bb = y + (bb - y) * sa; }
      if (o.sp) { var sr = y * 1.07 + 18, sg = y * 0.95 + 8, sb = y * 0.76; r += (sr - r) * o.sp; g += (sg - g) * o.sp; bb += (sb - bb) * o.sp; }
      if (w) { r += w; bb -= w; g += w * 0.25; }
      if (t) { r += t; bb += t * 0.4; g -= t * 0.2; }
      if (f) { r = f + r * (1 - f / 255); g = f + g * (1 - f / 255); bb = f + bb * (1 - f / 255); }
      if (v) { var xx = p % W - cx, yy = (p / W | 0) - cy, dd = Math.sqrt(xx * xx + yy * yy) / md, m = 1 - v * Math.max(0, dd - 0.45) * 1.6; r *= m; g *= m; bb *= m; }
      px[i] = r0 + (r - r0) * amt; px[i + 1] = g0 + (g - g0) * amt; px[i + 2] = b0 + (bb - b0) * amt; // Uint8Clamped라 0~255로 저절로
    }
    x.putImageData(d, 0, 0); return c;
  }
  function open(src, opt) {
    opt = opt || {}; css();
    return load(src).then(function (im) {
      var big = draw(im, opt.max || 1280), prev = draw(im, 900), mini = draw(im, 180);
      try { prev.getContext('2d').getImageData(0, 0, 1, 1); } catch (e) { throw new Error('taint'); }
      return new Promise(function (done) {
        var cur = opt.start || 'auto', amt = 1, w = document.createElement('div'); w.className = 'fxw';
        w.innerHTML = '<div class="fxh"><b>🎨 ' + (opt.title || '사진 느낌 바꾸기') + '</b><button data-c>닫기</button></div>' +
          '<div class="fxtip">원본은 그대로 남아요. 느낌을 눌러 보고 마음에 들면 [이 느낌으로]를 누르세요.</div>' +
          '<div class="fxv"></div><div class="fxr"><span>세기</span><input type="range" min="0" max="100" value="100"><span class="pc">100%</span></div><div class="fxs"></div>' +
          '<div class="fxb"><button class="no" data-o>원본 그대로</button><button class="ok" data-ok>✓ 이 느낌으로</button></div>';
        document.body.appendChild(w);
        var view = w.querySelector('.fxv'), strip = w.querySelector('.fxs'), rg = w.querySelector('.fxr input'), pc = w.querySelector('.pc');
        P.forEach(function (p) { var bt = document.createElement('button'); bt.type = 'button'; bt.dataset.k = p[0]; bt.appendChild(apply(mini, p[0], 1)); bt.appendChild(document.createTextNode(p[1])); strip.appendChild(bt); });
        function show() { view.innerHTML = ''; view.appendChild(apply(prev, cur, amt)); strip.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.k === cur); }); w.querySelector('.fxr').style.visibility = cur === 'o' ? 'hidden' : ''; }
        function end(r) { w.remove(); done(r); }
        strip.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; cur = b.dataset.k; show(); };
        rg.oninput = function () { amt = this.value / 100; pc.textContent = this.value + '%'; show(); };
        w.querySelector('[data-c]').onclick = function () { end(null); };
        w.querySelector('[data-o]').onclick = function () { end({ k: 'o', orig: true }); };
        w.querySelector('[data-ok]').onclick = function () {
          if (cur === 'o') { end({ k: 'o', orig: true }); return; }
          var out = apply(big, cur, amt), du = out.toDataURL('image/jpeg', opt.q || 0.85);
          if (out.toBlob) out.toBlob(function (bl) { end({ k: cur, dataUrl: du, blob: bl }); }, 'image/jpeg', opt.q || 0.85); else end({ k: cur, dataUrl: du });
        };
        show();
      });
    });
  }
  window.SavaFX = { open: open, apply: apply, PRESETS: P };
})();
