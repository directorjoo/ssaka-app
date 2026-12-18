/* 📣 E4 싸바 공식 인스타·페이스북에 올리기 창 (12-18) — 관리인(대표)에게만 보임
   벤치마킹 docs/designs/sns-e4/README.md: 메타 비즈니스 스위트 '게시물 만들기'(올릴 곳 체크 → 미리 보기 → 게시) ·
   캔바 콘텐츠 플래너(완성 그림 옆에 바로 '게시') · 버퍼(올린 뒤 링크·상태 한 줄)
   SavaSNSPost.admin()                     → Promise<bool> 관리인인가 (한 번 물어보고 기억)
   SavaSNSPost.mount(el, getter)           → 관리인이면 el 안에 '📣 싸바 공식 계정에 올리기' 단추를 넣음
       getter() → Promise<{ files:[File|Blob], cap, src, kind? }>
   SavaSNSPost.open({ files, cap, src, kind })  → 창 열기 (kind 없으면: 영상=릴스, 여러 장=여러 장 게시물, 한 장=피드)
   676 (E5): 🧵 스레드 · ▶️ 유튜브 쇼츠(영상만) 더함 — 올릴 곳 4개 중 연결된 곳만 켜짐
*/
(function (G) {
  'use strict';
  var me = null, cfg = null;
  // 관리인 탭을 한 번 연 폰(sava-full)에서만 물어봄 — 손님 폰은 서버에 묻지도 않음 (hp.js 1526과 같은 방법)
  function hdr(h) { h = h || {}; try { var k = sessionStorage.getItem('sava-adm'); if (k) h['x-admin-key'] = k; } catch (e) {} return h; }
  function admin() {
    if (me) return me;
    var full = ''; try { full = localStorage.getItem('sava-full') || ''; } catch (e) {}
    me = full !== '1' || !window.fetch ? Promise.resolve(false) : fetch('/api/admin?me=1', { credentials: 'same-origin', cache: 'no-store', headers: hdr() }).then(function (r) { return r.ok; }, function () { return false; });
    return me;
  }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function css() {
    if (document.getElementById('snsp-css')) return;
    var s = el('style'); s.id = 'snsp-css';
    s.textContent = '.snsp-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:54px;margin:10px 0 0;border:0;border-radius:16px;background:linear-gradient(100deg,#97090E,#C8283A);color:#fff;font:inherit;font-size:17px;font-weight:900;cursor:pointer;box-shadow:0 6px 16px rgba(151,9,14,.28)}' +
      '.snsp-btn small{font-size:13px;font-weight:800;background:#FFE58A;color:#4A3104;border-radius:99px;padding:2px 8px}' +
      '.snsp-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(20,10,10,.55);display:flex;align-items:flex-end;justify-content:center}' +
      '.snsp{width:100%;max-width:520px;max-height:92vh;overflow:auto;background:#fff;border-radius:22px 22px 0 0;padding:18px 16px 22px;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;color:#1a1a1a;box-sizing:border-box}' +
      '.snsp h3{margin:0 0 4px;font-size:21px;font-weight:900;display:flex;align-items:center;gap:8px}.snsp h3 button{margin-left:auto;border:0;background:#f1ece6;border-radius:99px;width:38px;height:38px;font-size:18px;cursor:pointer}' +
      '.snsp .who{font-size:15px;color:#555;font-weight:700;margin:0 0 10px}' +
      '.snsp .th{display:flex;gap:6px;overflow-x:auto;padding:4px 0 8px}.snsp .th img,.snsp .th video{flex:none;height:150px;border-radius:10px;border:1px solid #eee;background:#000}' +
      '.snsp .th .pg{flex:none;position:relative;padding:0;border:3px solid #ddd;border-radius:12px;background:none;cursor:pointer;opacity:.45}.snsp .th .pg.on{border-color:#97090E;opacity:1}.snsp .th .pg img{display:block;border:0;border-radius:9px}.snsp .th .pg i{position:absolute;left:6px;top:6px;font-style:normal;background:#97090E;color:#fff;font-size:14px;font-weight:900;border-radius:99px;padding:2px 8px}' +
      '.snsp .kind{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.snsp .kind button,.snsp .to label{min-height:44px;border-radius:12px;border:2px solid #e2dbd2;background:#fff;font:inherit;font-size:15px;font-weight:800;padding:0 12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}' +
      '.snsp .kind button.on{border-color:#97090E;background:#FFF1F1;color:#97090E}' +
      '.snsp .to{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.snsp .to label.on{border-color:#97090E;background:#FFF1F1}.snsp .to label.off{opacity:.5}.snsp .to input{width:20px;height:20px;accent-color:#97090E}' +
      '.snsp textarea{width:100%;box-sizing:border-box;min-height:140px;border:2px solid #e2dbd2;border-radius:12px;padding:10px;font:inherit;font-size:16px;line-height:1.5}' +
      '.snsp .cnt{font-size:14px;color:#777;text-align:right;font-weight:700}' +
      '.snsp .warn{background:#FFF6D6;border:2px solid #F7CF4E;border-radius:14px;padding:10px 12px;font-size:16px;font-weight:700;line-height:1.5;margin:8px 0}' +
      '.snsp .warn.red{background:#FFF1F1;border-color:#C8283A;color:#70060E}.snsp .warn.ok{background:#E9FBF0;border-color:#03C75A;color:#0b3d1f}' +
      '.snsp .go{width:100%;min-height:58px;border:0;border-radius:16px;background:#97090E;color:#fff;font:inherit;font-size:19px;font-weight:900;margin-top:10px;cursor:pointer}.snsp .go:disabled{opacity:.5}' +
      '.snsp .res a{color:#1E5BFF;font-weight:900}.snsp .res p{margin:6px 0;font-size:16px;font-weight:700}';
    document.head.appendChild(s);
  }
  function getCfg() { return fetch('/api/sns/me', { credentials: 'same-origin', cache: 'no-store', headers: hdr() }).then(function (r) { return r.json(); }); }
  function post(path, body) { return fetch('/api/sns/' + path, { method: 'POST', credentials: 'same-origin', headers: hdr({ 'content-type': 'application/json' }), body: JSON.stringify(body) }).then(function (r) { return r.json(); }); }
  var DN = [['ig', '📸 인스타그램', '인스타'], ['fb', '📘 페이스북 페이지', '페이스북'], ['th', '🧵 스레드', '스레드'], ['yt', '▶️ 유튜브 쇼츠', '유튜브']];
  var ERR = { 'yt-expired': '유튜브 연결이 끊겼어요 — 관리인 탭에서 [구글로 연결] 다시', 'yt-video': '유튜브는 영상만 올라가요', 'not-set': '아직 연결 안 됨 (관리인 탭 📣 칸)', big: '파일이 너무 커요', type: 'JPG 그림·MP4 영상만 돼요', 'no-store': '저장소가 없어요', slow: '인스타가 영상을 10분 넘게 못 받았어요', net: '인터넷이 끊겼어요', 'no-dest': '올릴 곳을 골라 주세요' };
  function errTxt(e) { e = String(e || ''); return ERR[e] || e; }

  // 그림 → JPEG (인스타는 JPEG만, 1080 넓이 넘으면 줄임)
  function toJpeg(f) {
    if (/^image\/jpeg$/.test(f.type) && f.size < 7.5e6) return Promise.resolve(f);
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, 1440 / w); var c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { b ? ok(b) : no(new Error('jpeg')); }, 'image/jpeg', 0.92); };
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('img')); }; im.src = u;
    });
  }
  // 인스타 그림 비율 4:5 ~ 1.91:1 — 벗어나면 미리 알림
  function ratioOk(f) { return new Promise(function (ok) { if (!/^image/.test(f.type)) return ok(true); var u = URL.createObjectURL(f), im = new Image(); im.onload = function () { var r = im.naturalWidth / im.naturalHeight; URL.revokeObjectURL(u); ok(r >= 0.79 && r <= 1.92); }; im.onerror = function () { ok(true); }; im.src = u; }); }

  function open(o) {
    css(); o = o || {};
    var files = (o.files || []).slice(0, 10), vid = files.length === 1 && /^video\//.test(files[0].type);
    var kind = o.kind || (vid ? 'reels' : files.length > 1 ? 'carousel' : 'image');
    var bg = el('div', 'snsp-bg'), box = el('div', 'snsp'); bg.appendChild(box);
    var h = el('h3', '', '📣 싸바 공식 계정에 올리기'), x = el('button', '', '✕'); x.type = 'button'; x.setAttribute('aria-label', '닫기'); h.appendChild(x); box.appendChild(h);
    var who = el('p', 'who', '연결 확인 중…'); box.appendChild(who);
    var th = el('div', 'th'); box.appendChild(th);
    // 캔바식 '페이지 고르기': 여러 장이면 눌러서 뺄 수 있음 (2장 이상 남아야 여러 장 게시물, 1장이면 한 장 게시물)
    var pick = files.map(function () { return true; });
    files.forEach(function (f, i) {
      var u = URL.createObjectURL(f), m = /^video/.test(f.type) ? el('video') : el('img'); m.src = u;
      if (m.tagName === 'VIDEO') { m.muted = true; m.playsInline = true; m.controls = true; th.appendChild(m); return; }
      if (files.length < 2) { th.appendChild(m); return; }
      var w = el('button', 'pg on'); w.type = 'button'; w.appendChild(m); var bd = el('i', '', String(i + 1)); w.appendChild(bd);
      w.setAttribute('aria-label', (i + 1) + '번째 장 넣기·빼기');
      w.addEventListener('click', function () { pick[i] = !pick[i]; w.className = 'pg' + (pick[i] ? ' on' : ''); bd.textContent = pick[i] ? String(i + 1) : '빼기'; var n = pick.filter(Boolean).length; kind = n > 1 ? 'carousel' : 'image'; KN = n > 1 ? [['carousel', '🗂️ 여러 장 게시물 (' + n + '장)']] : n ? [['image', '🖼️ 피드 게시물'], ['story', '⏳ 스토리']] : []; drawK(); drawTo(); go.disabled = !n; });
      th.appendChild(w);
    });
    var K = el('div', 'kind'); box.appendChild(K);
    var KN = vid ? [['reels', '🎬 릴스'], ['story', '⏳ 스토리']] : files.length > 1 ? [['carousel', '🗂️ 여러 장 게시물 (' + files.length + '장)']] : [['image', '🖼️ 피드 게시물'], ['story', '⏳ 스토리']];
    function drawK() { K.innerHTML = ''; KN.forEach(function (k) { var b = el('button', k[0] === kind ? 'on' : '', k[1]); b.type = 'button'; b.addEventListener('click', function () { kind = k[0]; drawK(); drawTo(); }); K.appendChild(b); }); }
    var TO = el('div', 'to'); box.appendChild(TO);
    var dest = { ig: true, fb: true, th: true, yt: true };
    // 안 되는 조합: 스토리 = 인스타만 · 유튜브 = 영상만
    function why(d) { return kind === 'story' && d !== 'ig' ? '스토리 안 됨' : d === 'yt' && !vid ? '영상만' : ''; }
    function can(d) { return !!(cfg && cfg[d] && cfg[d].on) && !why(d); }
    function drawTo() {
      TO.innerHTML = '';
      DN.forEach(function (d) {
        var on = cfg && cfg[d[0]] && cfg[d[0]].on, ok = can(d[0]), w = why(d[0]);
        if (!on && d[0] === 'yt' && !vid) return; // 그림일 땐 연결 안 된 유튜브는 아예 안 보임
        var l = el('label', ok && dest[d[0]] ? 'on' : ok ? '' : 'off'), c = el('input'); c.type = 'checkbox'; c.checked = !!(ok && dest[d[0]]); c.disabled = !ok;
        c.addEventListener('change', function () { dest[d[0]] = c.checked; drawTo(); });
        l.appendChild(c); l.appendChild(document.createTextNode(d[1] + (on ? (cfg[d[0]].name ? (d[0] === 'ig' || d[0] === 'th' ? ' @' : ' · ') + cfg[d[0]].name : '') : ' (연결 전)') + (on && w ? ' · ' + w : '')));
        TO.appendChild(l);
      });
      if (ytN) ytN.hidden = !(can('yt') && dest.yt);
    }
    var ytN = null;
    var ta = el('textarea'); ta.value = String(o.cap || '').slice(0, 2200); ta.maxLength = 2200; ta.setAttribute('aria-label', '올릴 글');
    var cnt = el('div', 'cnt'); function count() { var t = ta.value, tags = (t.match(/#[^\s#]+/g) || []).length; cnt.textContent = t.length + ' / 2,200자 · 해시태그 ' + tags + ' / 30' + (tags > 30 ? ' ⚠️ 30개 넘으면 인스타가 막아요' : ''); }
    ta.addEventListener('input', count); count();
    box.appendChild(ta); box.appendChild(cnt);
    var W = el('div'); box.appendChild(W);
    ytN = el('div', 'warn', '▶️ 유튜브: 제목은 글 첫 줄 + #Shorts 로 들어가요. 구글 감사를 받기 전에는 영상이 \'비공개\'로 올라가요 (감사 뒤 공개).'); ytN.hidden = true; box.appendChild(ytN);
    var R = el('div', 'res'); box.appendChild(R);
    var go = el('button', 'go', '🚀 지금 올리기'); go.type = 'button'; box.appendChild(go);
    var shut = false;
    function close() { if (shut) return; shut = true; bg.remove(); document.removeEventListener('keydown', esc); try { if (history.state && history.state.snsp) history.back(); } catch (e) {} }
    function esc(e) { if (e.key === 'Escape') close(); }
    x.addEventListener('click', close); bg.addEventListener('click', function (e) { if (e.target === bg) close(); });
    document.addEventListener('keydown', esc);
    // '이전'은 한 단계씩 — 뒤로 가기 = 이 창만 닫기 (643 원칙)
    try { history.pushState({ snsp: 1 }, ''); var pop = function () { window.removeEventListener('popstate', pop); if (!shut) { shut = true; bg.remove(); document.removeEventListener('keydown', esc); } }; window.addEventListener('popstate', pop); } catch (e) {}
    document.body.appendChild(bg);
    drawK();
    var warn = [];
    if (vid && !/mp4/.test(files[0].type)) warn.push('이 영상은 ' + (files[0].type || '모르는 모양') + ' 이라 인스타가 안 받아요. 숏츠 화면에서 🍞 굽기로 MP4를 만들어 주세요.');
    Promise.all(files.map(ratioOk)).then(function (rs) { if (rs.some(function (r) { return !r; })) { warn.push('그림 비율이 4:5 ~ 1.91:1 밖이에요. 인스타가 거절할 수 있어요.'); showW(); } });
    function showW() { W.innerHTML = ''; warn.forEach(function (t) { W.appendChild(el('div', 'warn red', '⚠️ ' + t)); }); }
    showW();
    getCfg().then(function (c) {
      cfg = c || {};
      if (c.error) { who.textContent = '관리인만 쓸 수 있어요.'; go.disabled = true; return; }
      var on = []; if (c.ig && c.ig.on) on.push('인스타 @' + (c.ig.name || '연결됨')); if (c.fb && c.fb.on) on.push('페이스북 ' + (c.fb.name || '연결됨'));
      if (c.th && c.th.on) on.push('스레드 @' + (c.th.name || '연결됨')); if (c.yt && c.yt.on) on.push('유튜브 ' + (c.yt.name || '연결됨'));
      who.textContent = on.length ? '✅ ' + on.join(' · ') + (c.limit ? ' · 인스타 오늘 ' + c.limit.used + '/' + c.limit.max + '개' : '') : '아직 연결된 계정이 없어요.';
      if (!on.length) { W.appendChild(el('div', 'warn', '👉 관리인 탭(sava.kr/admin) 📣 싸바 공식 SNS 칸에 열쇠를 붙여 넣으면 여기서 바로 올라가요.')); go.disabled = true; }
      drawTo();
    }, function () { who.textContent = '연결 상태를 못 읽었어요.'; });

    function line(t, cls) { var p = el('div', 'warn ' + (cls || ''), t); R.appendChild(p); return p; }
    go.addEventListener('click', function () {
      var to = DN.map(function (d) { return d[0]; }).filter(function (d) { return dest[d] && can(d); });
      if (!to.length) { line('올릴 곳을 하나 이상 골라 주세요.', 'red'); return; }
      if (vid && !/mp4/.test(files[0].type)) { line('MP4 영상만 올릴 수 있어요.', 'red'); return; }
      go.disabled = true; R.innerHTML = '';
      var st = line('⏫ 싸바 저장소에 올리는 중… (0/' + files.length + ')');
      files = files.filter(function (f, i) { return pick[i]; }); pick = files.map(function () { return true; });
      var cap = kind === 'story' ? '' : ta.value.trim(), id = '';
      post('new', { kind: kind, n: files.length, cap: cap, to: to, src: o.src || '', ext: vid ? 'mp4' : 'jpg' }).then(function (j) {
        if (!j.id) throw new Error(j.error || 'new');
        id = j.id; var i = 0;
        function next() {
          if (i >= files.length) return Promise.resolve();
          var f = files[i];
          return (vid ? Promise.resolve(f) : toJpeg(f)).then(function (b) {
            return fetch('/api/sns/up/' + id + '/' + i, { method: 'PUT', credentials: 'same-origin', headers: hdr({ 'content-type': vid ? 'video/mp4' : 'image/jpeg' }), body: b });
          }).then(function (r) { return r.json(); }).then(function (u) { if (!u.ok) throw new Error(u.error || 'up'); i++; st.textContent = '⏫ 싸바 저장소에 올리는 중… (' + i + '/' + files.length + ')'; return next(); });
        }
        return next();
      }).then(function () {
        st.textContent = '📣 ' + to.map(function (d) { return DN.filter(function (x) { return x[0] === d; })[0][2]; }).join('·') + '에 올리는 중…' + (vid ? ' (영상은 1~3분 걸려요)' : '');
        return post('go', { id: id });
      }).then(function (j) { if (!j.post) throw new Error(j.error || 'go'); return wait(j.post, 0); })
        .then(function (p) { st.remove(); show(p); })
        .catch(function (e) { st.className = 'warn red'; st.textContent = '😢 안 됐어요: ' + errTxt(e && e.message) + (id ? ' — 관리인 탭 📣 칸에서 [다시 하기] 할 수 있어요.' : ''); go.disabled = false; });
      function wait(p, k) {
        var wi = p.ig && p.ig.wait, wt = p.th && p.th.wait;
        if (!(wi || wt) || k > 60) return Promise.resolve(p);
        st.textContent = '🎬 ' + (wi && wt ? '인스타·스레드' : wi ? '인스타' : '스레드') + '가 ' + (vid ? '영상' : '그림') + '을 받는 중… ' + (k * 5) + '초';
        return new Promise(function (ok) { setTimeout(ok, 5000); }).then(function () { return post('check', { id: id }); }).then(function (j) { return wait(j.post || p, k + 1); });
      }
    });
    function show(p) {
      DN.forEach(function (d) {
        var r = p[d[0]]; if (!r) return;
        var b = el('div', 'warn ' + (r.ok ? 'ok' : r.wait ? '' : 'red'));
        if (r.ok) { b.appendChild(document.createTextNode('✅ ' + d[1] + '에 올렸어요 ')); if (r.link) { var a = el('a', '', '보러 가기 ↗'); a.href = r.link; a.target = '_blank'; a.rel = 'noopener'; b.appendChild(a); } }
        else b.textContent = r.wait ? '⏳ ' + d[1] + ': 아직 영상을 받는 중이에요. 관리인 탭 📣 칸에서 확인하세요.' : '❌ ' + d[1] + ': ' + errTxt(r.err);
        R.appendChild(b);
      });
      var done = el('button', 'go', '✓ 끝났어요 (닫기)'); done.type = 'button'; done.addEventListener('click', close); go.replaceWith(done);
    }
  }
  function mount(host, getter, label) {
    if (!host) return;
    admin().then(function (ok) {
      if (!ok || host.querySelector('.snsp-btn')) return;
      css();
      var b = el('button', 'snsp-btn'); b.type = 'button'; b.appendChild(document.createTextNode('📣 ' + (label || '싸바 공식 인스타·페북에 올리기') + ' ')); b.appendChild(el('small', '', '관리인만'));
      b.addEventListener('click', function () { b.disabled = true; Promise.resolve(getter()).then(function (o) { b.disabled = false; if (o && o.files && o.files.length) open(o); }, function () { b.disabled = false; }); });
      host.appendChild(b);
    });
  }
  G.SavaSNSPost = { admin: admin, open: open, mount: mount, hdr: hdr };
})(window);
