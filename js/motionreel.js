/* 12-18 싸바 자동 릴스 엔진 (말 한마디 모션그래픽 · 영상 자동 편집 · 매일 아침 릴스가 같이 씀)
   벤치마킹: 캡컷 '텍스트 애니메이션' 릴스 템플릿(낱말이 하나씩 톡톡 · 색 띠가 밀려 들어옴 · 큰 숫자 확대 · 타자 치듯),
            브루·캡컷 '자동 컷 편집'(흔들리고 어두운 곳은 빼고 또렷한 2~3초만 박자에 맞춰 이어 붙임)
   SavaMotion.make(spec) → { scenes, total, frame(cx, t), prep(t) → Promise(영상 맞추기) , media }
   spec: { mode:'say'|'clip'|'daily', lines:[], hook, title, sub, brand, font, bpm, media:[{ kind:'img'|'video', el, a, b, cap }] }
   SavaMotion.analyze(video, onp) → Promise<[{ a, b, score }]>  (영상 살펴서 좋은 구간 고르기)
   SavaMotion.BRANDS · FONTS */
(function (G) {
  'use strict';
  var W = 1080, H = 1920;
  var SANS = '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
  var SERIF = '"AppleMyungjo", "Noto Serif KR", "Nanum Myeongjo", serif';
  // 대표님 기준: 밝고 선명한 색, 체리·황금 브랜드 두 색 먼저
  var BRANDS = [
    { id: 'cherry', n: '🍒 체리', bg: '#97090E', bg2: '#70060E', ink: '#FFFFFF', acc: '#FFE58A', accInk: '#1A1A1A', shape: '#C8283A' },
    { id: 'gold', n: '✨ 황금', bg: '#F7CF4E', bg2: '#EDB52E', ink: '#1A1A1A', acc: '#97090E', accInk: '#FFFFFF', shape: '#FFE58A' },
    { id: 'black', n: '🖤 블랙', bg: '#151515', bg2: '#000000', ink: '#FFFFFF', acc: '#F7CF4E', accInk: '#1A1A1A', shape: '#333333' },
    { id: 'sky', n: '💙 하늘', bg: '#1E88E5', bg2: '#1565C0', ink: '#FFFFFF', acc: '#FFE14D', accInk: '#1A1A1A', shape: '#42A5F5' },
    { id: 'pink', n: '💗 분홍', bg: '#F0407A', bg2: '#C2185B', ink: '#FFFFFF', acc: '#FFF176', accInk: '#1A1A1A', shape: '#FF80AB' },
    { id: 'green', n: '💚 초록', bg: '#0FA968', bg2: '#0B7D4D', ink: '#FFFFFF', acc: '#FFE14D', accInk: '#1A1A1A', shape: '#34C98A' }
  ];
  var FONTS = [{ id: 'bold', n: '굵게', f: SANS, w: 900 }, { id: 'serif', n: '명조', f: SERIF, w: 900 }, { id: 'round', n: '부드럽게', f: SANS, w: 700 }];
  function brandOf(id) { return BRANDS.filter(function (b) { return b.id === id; })[0] || BRANDS[0]; }
  function fontOf(id) { return FONTS.filter(function (b) { return b.id === id; })[0] || FONTS[0]; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function back(x) { x = cl(x); var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function ease(x) { x = cl(x); return 1 - Math.pow(1 - x, 3); }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function wrap(g, text, maxW) {
    var out = [], line = '';
    String(text).split('').forEach(function (ch) {
      var t = line + ch;
      if (g.measureText(t).width > maxW && line) { var sp = line.lastIndexOf(' '); if (sp > 0 && ch !== ' ') { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { out.push(line); line = ch === ' ' ? '' : ch; } }
      else line = t;
    });
    if (line) out.push(line); return out;
  }
  var NUM = /(\d[\d,.]*\s*(%|원|만원|천원|시|분|일|명|개|년|월|주|가지|곡|초)|D-\d+|\d[\d,.]*)/;

  function make(spec) {
    var B = brandOf(spec.brand), F = fontOf(spec.font), bpm = spec.bpm || 104, beat = 60 / bpm;
    function bt(n) { return Math.max(1, Math.round(n)) * beat; }
    var scenes = [], media = (spec.media || []).filter(function (m) { return m && m.el; });
    var lines = (spec.lines || []).map(function (l) { return String(l || '').trim(); }).filter(Boolean);
    function kin(l, i, extra) { var m = l.match(NUM), st = m && m[0].length >= 2 ? 'big' : ['pop', 'slide', 'type'][i % 3]; return Object.assign({ type: 'kin', st: st, l: l, num: m ? m[0] : '', alt: i % 2 }, extra || {}); }
    function kdur(l) { return bt(Math.min(6, 2 + l.length / 7)); }
    if (spec.mode === 'clip') {
      if (spec.hook) scenes.push(Object.assign(kin(spec.hook, 0), { dur: bt(3), st: 'pop' }));
      media.forEach(function (m, i) { scenes.push({ type: 'media', m: m, cap: m.cap || lines[i] || '', dur: Math.max(beat * 2, (m.kind === 'video' ? m.b - m.a : beat * 4)), z: i % 2 }); });
    } else if (spec.mode === 'daily') {
      var mi = 0;
      if (spec.hook) scenes.push(Object.assign(kin(spec.hook, 0), { dur: bt(4), st: 'pop' }));
      lines.forEach(function (l, i) { if (media[mi]) scenes.push({ type: 'media', m: media[mi++], cap: l, dur: bt(5), z: i % 2 }); else scenes.push(Object.assign(kin(l, i + 1), { dur: kdur(l) })); });
      while (media[mi] && scenes.length < 7) scenes.push({ type: 'media', m: media[mi++], cap: '', dur: bt(3), z: mi % 2 });
    } else { // say: 말 한마디 → 모션그래픽
      if (spec.hook) scenes.push(Object.assign(kin(spec.hook, 0), { dur: kdur(spec.hook), st: 'pop' }));
      lines.forEach(function (l, i) { scenes.push(Object.assign(kin(l, i + 1), { dur: kdur(l) })); if (media[i]) scenes.push({ type: 'media', m: media[i], cap: '', dur: bt(3), z: i % 2 }); });
    }
    scenes.push({ type: 'end', dur: bt(5) });
    var t = 0; scenes.forEach(function (s, i) { s.t0 = t; s.i = i; t += s.dur; }); var total = t;
    function at(tt) { for (var i = scenes.length - 1; i >= 0; i--) if (tt >= scenes[i].t0) return scenes[i]; return scenes[0]; }

    // ---------- 그리기 ----------
    var g;
    function font(sz, w) { g.font = (w || F.w) + ' ' + Math.round(sz) + 'px ' + F.f; }
    function bgFill(s, lt) {
      var c = s.alt ? B.bg2 : B.bg; g.fillStyle = c; g.fillRect(0, 0, W, H);
      // 떠다니는 동그라미 + 사선 띠 (모션그래픽 바탕)
      var T = s.t0 + lt; g.save(); g.globalAlpha = 0.55; g.fillStyle = B.shape;
      for (var k = 0; k < 4; k++) { var r = 160 + k * 70, x = (W * (0.15 + k * 0.27) + Math.sin(T * 0.7 + k) * 90) % (W + 200), y = H * (0.18 + (k % 2) * 0.6) + Math.cos(T * 0.6 + k * 2) * 120; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.globalAlpha = 0.18; g.fillStyle = B.ink; g.translate(W / 2, H / 2); g.rotate(-0.5);
      var off = (T * 120) % 180; for (var j = -12; j < 12; j++) g.fillRect(j * 180 + off, -H, 40, H * 2);
      g.restore();
    }
    function reveal(s, lt) { // 장면 시작: 동그라미가 커지며 새 바탕
      if (lt >= 0.32 || !s.i) return;
      var p = ease(lt / 0.32), prev = scenes[s.i - 1];
      g.save(); g.fillStyle = prev && prev.alt ? B.bg2 : B.bg; g.globalCompositeOperation = 'destination-over'; g.restore();
      g.save(); g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H * 0.45, Math.hypot(W, H) * p, 0, 7, true); g.fillStyle = B.acc; g.fill('evenodd'); g.restore();
    }
    function kinDraw(s, lt) {
      bgFill(s, lt);
      var l = s.l, maxW = W - 150, cy = H * 0.42;
      if (s.st === 'big' && s.num) {
        var rest = l.replace(s.num, '').replace(/\s{2,}/g, ' ').trim(), k = back((lt - 0.15) / 0.5);
        font(Math.min(380, 2200 / Math.max(2, s.num.length))); var sz = parseInt(g.font.split(' ')[1]);
        while (g.measureText(s.num).width > maxW && sz > 120) { sz -= 10; font(sz); }
        g.save(); g.translate(W / 2, cy); g.scale(k, k); g.textAlign = 'center'; g.fillStyle = B.acc; g.fillText(s.num, 0, sz * 0.35); g.restore();
        if (rest) { font(96); var L = wrap(g, rest, maxW); var a = ease((lt - 0.55) / 0.35); g.globalAlpha = a; g.fillStyle = B.ink; g.textAlign = 'center'; L.slice(0, 3).forEach(function (x, i) { g.fillText(x, W / 2, cy + sz * 0.55 + 120 + i * 120 + (1 - a) * 40); }); g.globalAlpha = 1; }
      } else if (s.st === 'slide') {
        font(112); var L2 = wrap(g, l, maxW - 60).slice(0, 4), lh = 168, y0 = cy - (L2.length - 1) * lh / 2;
        L2.forEach(function (x, i) {
          var p = ease((lt - 0.2 - i * 0.18) / 0.35), w = g.measureText(x).width + 70, xx = W / 2 - w / 2 - (1 - p) * (W + w);
          rr(g, xx, y0 + i * lh - 100, w, 140, 20); g.fillStyle = i % 2 ? B.ink : B.acc; g.fill();
          g.fillStyle = i % 2 ? (B.bg) : B.accInk; g.textAlign = 'left'; g.fillText(x, xx + 35, y0 + i * lh + 6);
        });
      } else if (s.st === 'type') {
        font(108); var L3 = wrap(g, l, maxW).slice(0, 5), n = Math.floor(cl((lt - 0.2) / Math.max(0.6, s.dur * 0.55)) * l.length), used = 0, lh3 = 150, y3 = cy - (L3.length - 1) * lh3 / 2;
        g.textAlign = 'left'; g.fillStyle = B.ink;
        L3.forEach(function (x, i) { var show = x.slice(0, Math.max(0, n - used)); used += x.length; g.fillText(show, 75, y3 + i * lh3); if (show.length < x.length && show.length >= 0 && Math.floor(lt * 3) % 2 === 0 && n - used + x.length >= 0 && n - used + x.length <= x.length) { var cw = g.measureText(show).width; g.fillStyle = B.acc; g.fillRect(80 + cw, y3 + i * lh3 - 90, 12, 110); g.fillStyle = B.ink; } });
      } else { // pop: 낱말이 하나씩 톡톡
        font(124); var words = l.split(/\s+/), rows = [], row = '';
        words.forEach(function (w) { var t = row ? row + ' ' + w : w; if (g.measureText(t).width > maxW && row) { rows.push(row); row = w; } else row = t; }); if (row) rows.push(row);
        rows = rows.slice(0, 5); var lh4 = 170, y4 = cy - (rows.length - 1) * lh4 / 2, wi = 0, step = Math.min(0.28, (s.dur * 0.6) / Math.max(1, words.length));
        rows.forEach(function (r, ri) {
          var ws = r.split(' '), tw = g.measureText(r).width, x = W / 2 - tw / 2;
          ws.forEach(function (w) {
            var p = back((lt - 0.15 - wi * step) / 0.3), ww = g.measureText(w).width, key = NUM.test(w) || (ri === rows.length - 1 && ws.length === 1);
            if (p > 0) { g.save(); g.translate(x + ww / 2, y4 + ri * lh4 - 40); g.scale(p, p); g.textAlign = 'center';
              if (key) { rr(g, -ww / 2 - 18, -92, ww + 36, 138, 18); g.fillStyle = B.acc; g.fill(); g.fillStyle = B.accInk; } else g.fillStyle = B.ink;
              g.fillText(w, 0, 40); g.restore(); }
            x += ww + g.measureText(' ').width; wi++;
          });
        });
      }
      tag();
    }
    function cover(el, z, lt, dur) {
      var sw = el.videoWidth || el.naturalWidth || el.width, sh = el.videoHeight || el.naturalHeight || el.height; if (!sw || !sh) return;
      var zoom = 1.04 + 0.08 * (z ? lt / dur : 1 - lt / dur), k = Math.max(W / sw, H / sh) * zoom, dw = sw * k, dh = sh * k;
      g.drawImage(el, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    function mediaDraw(s, lt) {
      g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
      try { if (s.m.kind !== 'video' || s.m.el.readyState >= 2) cover(s.m.el, s.z, lt, s.dur); } catch (e) {}
      var gr = g.createLinearGradient(0, H * 0.45, 0, H * 0.8); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = gr; g.fillRect(0, H * 0.45, W, H * 0.4);
      if (s.cap) { // 자막: 색 띠 위 굵은 글씨, 아래 1/5은 인스타 글씨 자리라 비움
        font(84); var L = wrap(g, s.cap, W - 200).slice(0, 3), lh = 118, y = H * 0.74 - (L.length - 1) * lh;
        L.forEach(function (x, i) { var p = ease((lt - 0.12 - i * 0.12) / 0.3), w = g.measureText(x).width + 56; g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 30);
          rr(g, W / 2 - w / 2, y + i * lh - 80, w, 110, 18); g.fillStyle = i ? B.ink : B.acc; g.fill(); g.fillStyle = i ? B.bg : B.accInk; g.textAlign = 'center'; g.fillText(x, W / 2, y + i * lh); g.restore(); });
      }
      tag();
    }
    function endDraw(s, lt) {
      bgFill(s, lt); var a = back((lt - 0.1) / 0.45);
      font(120); var L = wrap(g, spec.title || '싸바', W - 160).slice(0, 2);
      g.save(); g.translate(W / 2, H * 0.36); g.scale(a, a); g.textAlign = 'center'; g.fillStyle = B.ink; L.forEach(function (x, i) { g.fillText(x, 0, i * 150); }); g.restore();
      var b = ease((lt - 0.5) / 0.4); g.globalAlpha = b;
      if (spec.sub) { font(64, 800); var w = g.measureText(spec.sub).width + 80; rr(g, W / 2 - w / 2, H * 0.36 + L.length * 150 + 30, w, 110, 55); g.fillStyle = B.acc; g.fill(); g.fillStyle = B.accInk; g.textAlign = 'center'; g.fillText(spec.sub, W / 2, H * 0.36 + L.length * 150 + 107); }
      if (spec.cta) { font(58, 800); g.fillStyle = B.ink; g.textAlign = 'center'; g.fillText(spec.cta, W / 2, H * 0.36 + L.length * 150 + 250); }
      font(40, 800); g.fillStyle = B.ink; g.globalAlpha = b * 0.8; g.fillText('🍒 sava.kr 로 만들었어요', W / 2, H * 0.76); g.globalAlpha = 1;
    }
    function tag() { if (!spec.title) return; font(40, 800); var w = g.measureText(spec.title).width + 50; rr(g, 50, 120, w, 70, 35); g.fillStyle = 'rgba(0,0,0,.35)'; g.fill(); g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(spec.title, 75, 168); }
    function bar(t) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(60, 60, W - 120, 8); g.fillStyle = '#fff'; g.fillRect(60, 60, (W - 120) * cl(t / total), 8); }
    function frame(cx, tt) {
      g = cx; tt = Math.max(0, Math.min(total - 0.001, tt)); var s = at(tt), lt = tt - s.t0;
      g.save(); g.textBaseline = 'alphabetic';
      if (s.type === 'kin') kinDraw(s, lt); else if (s.type === 'media') mediaDraw(s, lt); else endDraw(s, lt);
      reveal(s, lt); bar(tt); g.restore();
    }
    // 굽기 전에 영상 시각 맞추기 (한 장씩 그릴 때)
    function prep(tt) {
      var s = at(tt); if (s.type !== 'media' || s.m.kind !== 'video') return null;
      var v = s.m.el, to = Math.min((s.m.b || v.duration) - 0.02, s.m.a + (tt - s.t0));
      if (Math.abs(v.currentTime - to) < 0.01 && v.readyState >= 2) return null;
      return new Promise(function (ok) { var done = false, f = function () { if (!done) { done = true; v.removeEventListener('seeked', f); ok(); } }; v.addEventListener('seeked', f); setTimeout(f, 1200); try { v.pause(); v.currentTime = Math.max(0, to); } catch (e) { f(); } });
    }
    // 미리보기 때: 영상 장면에 들어가면 그 구간부터 재생
    function live(tt) {
      var s = at(tt);
      media.forEach(function (m) { if (m.kind === 'video' && (s.type !== 'media' || s.m !== m) && !m.el.paused) try { m.el.pause(); } catch (e) {} });
      if (s.type === 'media' && s.m.kind === 'video') { var v = s.m.el, want = s.m.a + (tt - s.t0); if (v.paused || Math.abs(v.currentTime - want) > 0.35) { try { v.currentTime = want; v.muted = true; v.play(); } catch (e) {} } }
    }
    return { scenes: scenes, total: total, frame: frame, prep: prep, live: live, brand: B };
  }

  // ---------- 영상 살펴보기: 또렷하고(선명), 적당히 움직이고, 너무 어둡거나 흔들리지 않는 구간 ----------
  function analyze(v, onp) {
    return new Promise(function (ok) {
      var c = document.createElement('canvas'), w = 64, h = 36; c.width = w; c.height = h; var g = c.getContext('2d', { willReadFrequently: true });
      var dur = v.duration || 0, step = dur > 60 ? dur / 120 : 0.5, t = 0.05, prev = null, S = [];
      if (!dur || !isFinite(dur)) return ok([]);
      function one() {
        if (t >= dur - 0.05) return finish();
        var f = function () {
          v.removeEventListener('seeked', f);
          try {
            g.drawImage(v, 0, 0, w, h); var d = g.getImageData(0, 0, w, h).data, lum = new Float32Array(w * h), sum = 0;
            for (var i = 0; i < w * h; i++) { lum[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; sum += lum[i]; }
            var mean = sum / (w * h), lap = 0; for (var y = 1; y < h - 1; y++) for (var x = 1; x < w - 1; x++) { var k = y * w + x, L = 4 * lum[k] - lum[k - 1] - lum[k + 1] - lum[k - w] - lum[k + w]; lap += L * L; }
            var mot = 0; if (prev) { for (var j = 0; j < w * h; j++) mot += Math.abs(lum[j] - prev[j]); mot /= w * h; }
            S.push({ t: t, mean: mean, sharp: lap / ((w - 2) * (h - 2)), mot: mot }); prev = lum;
          } catch (e) {}
          if (onp) onp(t / dur); t += step; one();
        };
        v.addEventListener('seeked', f); try { v.currentTime = t; } catch (e) { finish(); }
      }
      function finish() {
        if (!S.length) return ok([]);
        var maxS = Math.max.apply(null, S.map(function (x) { return x.sharp; })) || 1;
        S.forEach(function (x) { var dark = x.mean < 40 ? (40 - x.mean) / 40 : 0, shake = x.mot > 38 ? (x.mot - 38) / 30 : 0, still = x.mot < 1.5 ? 0.15 : 0;
          x.score = x.sharp / maxS + Math.min(x.mot, 20) / 40 - dark * 1.2 - shake * 1.2 - still; });
        ok(S);
      }
      one();
    });
  }
  // 살펴본 점수로 구간 고르기: 길이 seg초, 겹치지 않게, 점수 높은 순 → 찍은 순서대로
  function pick(S, dur, seg, n) {
    if (!S.length) return [{ a: 0, b: Math.min(dur, seg), score: 0 }];
    var C = [];
    for (var a = 0; a + seg <= dur + 0.01; a += 0.5) { var inn = S.filter(function (x) { return x.t >= a && x.t < a + seg; }); if (!inn.length) continue; C.push({ a: a, b: Math.min(dur, a + seg), score: inn.reduce(function (s, x) { return s + x.score; }, 0) / inn.length }); }
    if (!C.length) return [{ a: 0, b: Math.min(dur, seg), score: 0 }];
    C.sort(function (x, y) { return y.score - x.score; }); var out = [];
    C.forEach(function (c) { if (out.length < n && !out.some(function (o) { return c.a < o.b + 0.3 && c.b > o.a - 0.3; })) out.push(c); });
    return out.sort(function (x, y) { return x.a - y.a; });
  }
  G.SavaMotion = { make: make, analyze: analyze, pick: pick, BRANDS: BRANDS, FONTS: FONTS, W: W, H: H };
})(typeof window !== 'undefined' ? window : globalThis);
