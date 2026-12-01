
  // =====================================================================
  // 609 (12-01 대표님): SNS 사진용 템플릿(tx) — 카드 템플릿과 같은 모양 10가지를 사진 크기마다 캔버스로
  //   D.lay 모양 · D.tx 색 · D.ornImg 장식 그림 · D.hd 머리말 · D.dm 날짜 큰 글씨
  // =====================================================================
  function txBody(ctx, D, x, y, w, yEnd, C, al) {
    var u = w / 900;
    if (D.say) y = tBlock(ctx, D.say, { x: x, y: y, w: w, size: 36 * u, min: 26 * u, fam: FONT, weight: 500, color: C.sub, align: al, lines: 2 }) + 26 * u;
    var rows = [];
    if (D.sub) rows.push(['', D.sub]);
    if (D.phone) rows.push(['전화', D.phone]);
    if (D.addr) rows.push(['주소', D.addr]);
    var listEnd = yEnd - rows.length * 62 * u - 10 * u;
    if (D.items && D.items.length && listEnd - y > 60 * u) {
      y = iList(ctx, D.items, { x: x, y: y, w: w, h: listEnd - y, fs: 38 * u, min: 26 * u, color: C.ink, pcolor: C.acc, gap: 1.75, align: al, fam: D.fam }) + 18 * u;
    }
    rows.forEach(function (r) {
      if (y + 50 * u > yEnd) return;
      ctx.textBaseline = 'top';
      if (al === 'center') { tBlock(ctx, (r[0] ? r[0] + '  ' : '') + r[1], { x: x, y: y, w: w, size: 32 * u, min: 24 * u, fam: FONT, weight: 600, color: C.ink, align: 'center', lines: 1 }); }
      else {
        if (r[0]) { ctx.font = '800 ' + Math.round(26 * u) + 'px ' + FONT; ctx.fillStyle = C.acc; ctx.fillText(r[0], x, y + 4 * u); }
        tBlock(ctx, r[1], { x: x + (r[0] ? 110 * u : 0), y: y, w: w - (r[0] ? 110 * u : 0), size: 32 * u, min: 24 * u, fam: FONT, weight: 600, color: C.ink, lines: 1 });
        ctx.fillStyle = C.line; ctx.fillRect(x, y + 50 * u, w, Math.max(1, 1.5 * u));
      }
      y += 62 * u;
    });
    return y;
  }
  function txOrn(ctx, D, x, y, w, h, alpha, rot) {
    if (!D.ornImg) return;
    ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
    if (rot) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); ctx.drawImage(D.ornImg, -w / 2, -h / 2, w, h); }
    else ctx.drawImage(D.ornImg, x, y, w, h);
    ctx.restore();
  }
  function txEyebrow(ctx, t, x, y, w, color, u, al) {
    if (!t) return y;
    ctx.save(); ctx.font = '800 ' + Math.round(24 * u) + 'px ' + FONT; ctx.fillStyle = color; ctx.textBaseline = 'top';
    var s = String(t).split('').join(String.fromCharCode(8202)); // 글자 사이 살짝 띄움
    ctx.textAlign = al || 'center'; ctx.fillText(s, al === 'left' ? x : x + w / 2, y); ctx.restore();
    return y + 46 * u;
  }
  LAYS.tx = function (ctx, W, H, D, P) {
    var T = D.tx || {}, u = Math.min(W, H) / 1080, m = 80 * u, lay = D.lay || 'banner', al = 'center';
    var C = { bg: T.bg || P.bg, ink: T.ink || P.onBg, acc: T.acc || P.accent, sub: T.sub || P.subBg, paper: T.paper || '#fff', on: T.on || '#fff' };
    C.line = 'rgba(127,127,127,.28)';
    var img = D.main, big = 96 * u, fam = D.fam, y, x = m, w = W - m * 2;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
    var title = function (yy, o) { o = o || {}; return tBlock(ctx, D.title, { x: o.x != null ? o.x : x, y: yy, w: o.w || w, size: o.size || big, min: 50 * u, fam: fam, weight: o.weight || 800, color: o.color || C.ink, align: o.align || al, lines: o.lines || 3 }) + 26 * u; };
    if (lay === 'banner') {
      var ph = img ? H * 0.5 : 0;
      if (img) { cover(ctx, img, 0, 0, W, ph, D.ip); }
      y = ph + 56 * u; y = txEyebrow(ctx, D.hd, x, y, w, C.acc, u); y = title(y, { size: 84 * u });
      ctx.fillStyle = C.acc; ctx.fillRect(W / 2 - 60 * u, y - 10 * u, 120 * u, 3 * u); ctx.fillRect(W / 2 - 60 * u, y - 2 * u, 120 * u, 3 * u); y += 30 * u;
      txBody(ctx, D, x, y, w, H - m, C, al);
    } else if (lay === 'poster') {
      var bh = H * 0.56; ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, bh); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, bh, W, H - bh);
      txOrn(ctx, D, W - m - 300 * u, bh - 330 * u, 300 * u, 300 * u);
      if (img) cover(ctx, img, W - m - 360 * u, bh - 420 * u, 360 * u, 360 * u, D.ip);
      y = txEyebrow(ctx, D.hd, x, m, w, C.acc, u, 'left'); title(y + 10 * u, { size: 108 * u, align: 'left', w: w * (img ? 0.55 : 0.92), color: C.ink });
      txBody(ctx, D, x, bh + 56 * u, w, H - m, { ink: '#1a1a1a', sub: '#555555', acc: C.bg, line: 'rgba(0,0,0,.12)' }, 'left');
    } else if (lay === 'paper') {
      ctx.fillStyle = 'rgba(0,0,0,.06)'; for (var gy = 0; gy < H; gy += 14 * u) for (var gx = 0; gx < W; gx += 14 * u) ctx.fillRect(gx, gy, 2 * u, 2 * u);
      y = m;
      if (img) { var pw = W * 0.6, phh = pw * 0.82, px = (W - pw) / 2; ctx.save(); ctx.translate(W / 2, y + phh / 2); ctx.rotate(-0.03); ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = 24 * u; ctx.fillRect(-pw / 2 - 18 * u, -phh / 2 - 18 * u, pw + 36 * u, phh + 80 * u); ctx.restore();
        ctx.save(); ctx.translate(W / 2, y + phh / 2); ctx.rotate(-0.03); ctx.filter = 'grayscale(1)'; cover(ctx, img, -pw / 2, -phh / 2, pw, phh, D.ip); ctx.restore(); y += phh + 100 * u; }
      else y += 60 * u;
      ctx.save(); ctx.fillStyle = C.acc; ctx.globalAlpha = .4; ctx.translate(W / 2, m - 10 * u); ctx.rotate(-0.05); ctx.fillRect(-90 * u, -20 * u, 180 * u, 40 * u); ctx.restore();
      y = txEyebrow(ctx, D.hd, x, y, w, C.acc, u); y = title(y, { size: 100 * u });
      txOrn(ctx, D, W - m - 120 * u, H - m - 220 * u, 120 * u, 120 * u, .85);
      txBody(ctx, D, x, y, w, H - m, C, al);
    } else if (lay === 'arch') {
      var aw = W * 0.56, ah = aw * 1.15, ax = (W - aw) / 2; y = m;
      ctx.save(); ctx.beginPath(); ctx.moveTo(ax, y + aw / 2); ctx.arc(ax + aw / 2, y + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, y + ah); ctx.lineTo(ax, y + ah); ctx.closePath(); ctx.clip();
      if (img) cover(ctx, img, ax, y, aw, ah, D.ip); else { ctx.fillStyle = mixC(C.acc, '#ffffff', 0.84); ctx.fillRect(ax, y, aw, ah); txOrn(ctx, D, ax + aw * 0.15, y + ah * 0.2, aw * 0.7, aw * 0.7); }
      ctx.restore(); y += ah + 50 * u;
      y = txEyebrow(ctx, D.hd, x, y, w, C.acc, u); y = title(y, { size: 84 * u });
      txBody(ctx, D, x, y, w, H - m, C, al);
    } else if (lay === 'ticket') {
      var tx0 = m * 0.8, tw = W - tx0 * 2, ty = m, th = H * 0.62; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = 30 * u; ctx.fillStyle = C.paper; round(ctx, tx0, ty, tw, th, 30 * u); ctx.fill(); ctx.restore();
      var ix = tx0 + 56 * u, iw = tw - 112 * u; y = ty + 50 * u;
      ctx.font = '800 ' + Math.round(24 * u) + 'px ' + FONT; ctx.fillStyle = C.acc; ctx.textBaseline = 'top'; ctx.fillText(String(D.hd || ''), ix, y); ctx.textAlign = 'right'; ctx.fillText('No. 0019', ix + iw, y); ctx.textAlign = 'left'; y += 56 * u;
      if (img) { cover(ctx, img, ix, y, iw, th * 0.32, D.ip); y += th * 0.32 + 30 * u; }
      y = tBlock(ctx, D.title, { x: ix, y: y, w: iw, size: 80 * u, min: 46 * u, fam: fam, weight: 800, color: '#1a1a1a', lines: 2 }) + 24 * u;
      txBody(ctx, Object.assign({}, D, { items: [], say: '' }), ix, y, iw, ty + th - 130 * u, { ink: '#1a1a1a', sub: '#555', acc: C.acc, line: 'rgba(0,0,0,.1)' }, 'left');
      var py = ty + th - 100 * u; ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 3 * u; ctx.setLineDash([12 * u, 10 * u]); ctx.beginPath(); ctx.moveTo(tx0 + 20 * u, py); ctx.lineTo(tx0 + tw - 20 * u, py); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.bg; ctx.beginPath(); ctx.arc(tx0, py, 22 * u, 0, 7); ctx.arc(tx0 + tw, py, 22 * u, 0, 7); ctx.fill();
      ctx.fillStyle = C.acc; ctx.font = '800 ' + Math.round(24 * u) + 'px ' + FONT; ctx.fillText('ADMIT ONE', ix, py + 34 * u);
      ctx.fillStyle = '#222'; for (var b = 0; b < 26; b++) ctx.fillRect(ix + iw - 220 * u + b * 8.5 * u, py + 30 * u, (b % 3 ? 2 : 4) * u, 36 * u);
      txBody(ctx, Object.assign({}, D, { sub: '', phone: '', addr: '' }), x, ty + th + 50 * u, w, H - m, C, al);
    } else if (lay === 'notice') {
      var hb = 130 * u; ctx.fillStyle = C.acc; ctx.fillRect(0, 0, W, hb); txOrn(ctx, D, m * 0.7, hb / 2 - 34 * u, 68 * u, 68 * u);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + Math.round(42 * u) + 'px ' + FONT; ctx.textBaseline = 'middle'; ctx.fillText(String(D.hd || '안내'), m * 0.7 + 90 * u, hb / 2);
      y = hb + 60 * u; if (img) { cover(ctx, img, x, y, w, H * 0.28, D.ip); y += H * 0.28 + 40 * u; }
      y = title(y, { size: 88 * u, align: 'left' });
      var n0 = 0; D = Object.assign({}, D); var its = (D.items || []).slice(); its.more = D.items && D.items.more; its.unit = D.items && D.items.unit;
      var bul = function (c2, bx, by, fs, i) { c2.fillStyle = C.acc; c2.beginPath(); c2.arc(bx + fs * 0.42, by + fs * 0.5, fs * 0.42, 0, 7); c2.fill(); c2.fillStyle = '#fff'; c2.font = '800 ' + Math.round(fs * 0.55) + 'px ' + FONT; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(String(i + 1), bx + fs * 0.42, by + fs * 0.53); c2.textAlign = 'left'; c2.textBaseline = 'top'; };
      if (D.say) y = tBlock(ctx, D.say, { x: x, y: y, w: w, size: 36 * u, min: 26 * u, fam: FONT, weight: 500, color: C.sub, lines: 2 }) + 30 * u;
      if (its.length) y = iList(ctx, its, { x: x, y: y, w: w, h: H - m - y - 200 * u, fs: 40 * u, min: 26 * u, color: C.ink, pcolor: C.acc, gap: 1.8, bullet: bul, sep: 'rgba(0,0,0,.08)', fam: fam }) + 20 * u;
      txBody(ctx, Object.assign({}, D, { items: [], say: '' }), x, y, w, H - m, C, 'left');
    } else if (lay === 'dark') {
      txOrn(ctx, D, 0, 0, W, H * 0.2, .55); y = H * 0.17;
      if (img) { cover(ctx, img, x + w * 0.12, y, w * 0.76, w * 0.6, D.ip); y += w * 0.6 + 40 * u; }
      y = txEyebrow(ctx, D.hd, x, y, w, C.acc, u); y = title(y, { size: 92 * u });
      ctx.fillStyle = C.acc; ctx.fillRect(W / 2 - 60 * u, y - 10 * u, 120 * u, 3 * u); ctx.fillRect(W / 2 - 60 * u, y - 2 * u, 120 * u, 3 * u); y += 34 * u;
      txBody(ctx, D, x, y, w, H - m, C, al);
    } else if (lay === 'date') {
      y = m + 10 * u; y = txEyebrow(ctx, D.hd, x, y, w, C.acc, u);
      var dm = D.dm || [], mo = dm[0] || '', dd = dm[1] || '';
      var mt = /(\d{1,2})\s*월\s*(\d{1,2})\s*일/.exec(String(D.sub || '') + ' ' + String(D.title || '') + ' ' + String(D.say || ''));
      if (mt) { mo = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][+mt[1] - 1] || mo; dd = ('0' + mt[2]).slice(-2); }
      txOrn(ctx, D, W / 2 - 260 * u, y - 40 * u, 520 * u, 520 * u, .22);
      if (mo) { ctx.font = '800 ' + Math.round(40 * u) + 'px ' + FONT; ctx.fillStyle = C.acc; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(mo.split('').join(' '), W / 2, y); y += 60 * u; }
      if (dd) { ctx.font = '800 ' + Math.round(250 * u) + 'px ' + fam; ctx.fillStyle = C.acc; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(dd, W / 2, y); y += 260 * u; }
      if (dm[2] && !mt) { ctx.font = '700 ' + Math.round(30 * u) + 'px ' + FONT; ctx.fillStyle = C.ink; ctx.fillText(dm[2], W / 2, y); y += 56 * u; }
      ctx.textAlign = 'left'; y = title(y + 10 * u, { size: 76 * u });
      if (img && H > W * 1.3) { cover(ctx, img, x + w * 0.15, y, w * 0.7, w * 0.45, D.ip); y += w * 0.45 + 30 * u; }
      txBody(ctx, D, x, y, w, H - m, C, al);
    } else if (lay === 'formal') {
      ctx.strokeStyle = C.acc; ctx.lineWidth = 2.5 * u; ctx.strokeRect(36 * u, 36 * u, W - 72 * u, H - 72 * u); ctx.lineWidth = 1 * u; ctx.strokeRect(46 * u, 46 * u, W - 92 * u, H - 92 * u);
      y = m + 40 * u;
      if (img) { cover(ctx, img, x + w * 0.2, y, w * 0.6, w * 0.45, D.ip); ctx.strokeStyle = C.acc; ctx.strokeRect(x + w * 0.2 - 8 * u, y - 8 * u, w * 0.6 + 16 * u, w * 0.45 + 16 * u); y += w * 0.45 + 50 * u; }
      else { txOrn(ctx, D, W / 2 - 60 * u, y, 120 * u, 120 * u); y += 160 * u; }
      if (D.say) y = tBlock(ctx, D.say, { x: x, y: y, w: w, size: 34 * u, min: 24 * u, fam: fam, weight: 400, color: C.sub, align: 'center', lines: 3 }) + 30 * u;
      y = title(y, { size: 88 * u, weight: 600 });
      ctx.fillStyle = C.acc; ctx.save(); ctx.translate(W / 2, y + 4 * u); ctx.rotate(Math.PI / 4); ctx.fillRect(-8 * u, -8 * u, 16 * u, 16 * u); ctx.restore(); y += 50 * u;
      txBody(ctx, Object.assign({}, D, { say: '' }), x, y, w, H - m - 20 * u, C, al);
    } else { // frame
      txOrn(ctx, D, -30 * u, -30 * u, 340 * u, 340 * u); txOrn(ctx, D, W - 310 * u, H - 310 * u, 340 * u, 340 * u, .7, Math.PI);
      y = Math.max(m + 200 * u, H * 0.2); if (img) { cover(ctx, img, x + w * 0.18, y, w * 0.64, w * 0.48, D.ip); y += w * 0.48 + 40 * u; }
      y = txEyebrow(ctx, D.hd, x, y, w, C.acc, u); y = title(y, { size: 88 * u });
      txBody(ctx, D, x, y, w, H - m - 120 * u, C, al);
    }
  };
