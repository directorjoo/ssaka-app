/* 싸바 홈페이지 손님 칸 (12-14 대표님) — ☰ 메뉴 · 탭 화면 · 상담 신청 저장 · 자유게시판 · 원장님 관리
   싸바 홈페이지(js/hp.js)와 손수 만든 홈페이지(jopjipgetoefl)가 같이 씀.
   쪽 나누기: [data-pg="home ask"] 처럼 칸마다 어느 탭에 보일지 적어 둠 → 탭을 누르면 그 탭 칸만 보임 (주소 #about 등, 뒤로가기 됨)
   SavaHPX.init({ root, id, name, phone, courses:[…], keyName, pages:[[k,이름,아이콘],…], anchors:{ 'hp-apply':'ask', … } }) */
(function () {
  'use strict';
  function BS() { return esc((C && C.boss) || '원장님'); }
  function TK() { return esc((C && C.talk) || '상담'); } // 648 업종 말: 상담·문의·예약 문의
  function AW() { return esc((C && C.askW) || '상담 신청'); }
  var C, R, OWN = false, BOARD_ON = true, STAT = { ask: 0, bd: 0 }, CUR = 'home';
  var API = function (p) { return '/api/hpx/' + encodeURIComponent(C.id) + p; };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function digits(p) { return String(p || '').replace(/[^0-9+]/g, ''); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return ''; } }
  function key() { return ls(C.keyName); }
  function wk() { // 이 폰에서 쓴 글 열쇠
    var n = 'sava-hpw-' + C.id, v = ls(n);
    if (!v) { var a = new Uint8Array(24); crypto.getRandomValues(a); v = Array.prototype.map.call(a, function (x) { return 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x % 56]; }).join(''); ls(n, v); }
    return v;
  }
  function req(method, p, body, extra) {
    var h = { 'content-type': 'application/json' };
    if (key()) h['x-key'] = key();
    h['x-wk'] = wk();
    for (var k in (extra || {})) h[k] = extra[k];
    return fetch(API(p), { method: method, headers: h, body: body ? JSON.stringify(body) : undefined }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._s = r.status; return j; }); });
  }
  function toast(m) {
    var t = document.createElement('div'); t.className = 'hpx-toast'; t.textContent = m; document.body.appendChild(t);
    setTimeout(function () { t.classList.add('on'); }, 10); setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); }, 2400);
  }
  function errMsg(j) {
    return { 'bad-words': '광고·도박·성인 낱말이나 단축 주소가 들어 있어 올릴 수 없어요', limit: '잠시 뒤에 다시 해 주세요 (너무 자주 보냈어요)', pin: '숫자 4자리가 맞지 않아요', need: '빈칸을 채워 주세요', off: '지금은 게시판이 꺼져 있어요', writer: '쓴 분만 고칠 수 있어요', key: '' + BS() + ' 폰에서만 할 수 있어요' }[j.error] || '저장하지 못했어요. 잠시 뒤 다시 해 주세요';
  }
  function when(t) {
    var d = new Date(t), n = new Date(), diff = (n - d) / 60000;
    if (diff < 1) return '방금'; if (diff < 60) return Math.floor(diff) + '분 전'; if (diff < 1440 && d.getDate() === n.getDate()) return Math.floor(diff / 60) + '시간 전';
    return (d.getFullYear() !== n.getFullYear() ? d.getFullYear() + '. ' : '') + (d.getMonth() + 1) + '. ' + d.getDate() + '.';
  }

  // ---- 아래에서 올라오는 창 ----
  function sheet(html, cls) {
    var w = document.createElement('div'); w.className = 'hpx-sh ' + (cls || '');
    w.innerHTML = '<div class="bg"></div><div class="pn" role="dialog" aria-modal="true"><button class="x" aria-label="닫기">✕</button>' + html + '</div>';
    document.body.appendChild(w); document.body.classList.add('hpx-lock');
    setTimeout(function () { w.classList.add('on'); }, 10);
    function close() { w.classList.remove('on'); document.body.classList.remove('hpx-lock'); setTimeout(function () { w.remove(); }, 300); }
    w.querySelector('.bg').onclick = close; w.querySelector('.x').onclick = close;
    w.close = close; return w;
  }

  // ---- 탭(쪽) ----
  function pagesHere() {
    return C.pages.filter(function (p) {
      if (p[0] === 'home') return true;
      if (C.one && p[0] === 'story') return false; // 한 장: 우리 이야기 = 가게 소개 (☰에 두 번 안 나오게)
      if (p[0] === 'board') return (BOARD_ON || OWN) && !!R.querySelector('[data-pg~="board"]'); // 680 게시판 챕터를 빼면 ☰에서도 빠짐
      return !!R.querySelector('[data-pg~="' + p[0] + '"]');
    });
  }
  function pname(k) { for (var i = 0; i < C.pages.length; i++) if (C.pages[i][0] === k) return C.pages[i]; return null; }
  // 12-16 대표님: '한 장 구성' — 바둑판 바로가기 없이 처음 화면에 모든 칸이 차례로 이어짐, ☰는 그 칸으로 내려가는 목차 (게시판 전체 목록만 따로 쪽)
  function oneShow(k, noScroll) {
    CUR = k === 'board' ? 'board' : 'home';
    R.querySelectorAll('[data-pg]').forEach(function (el) { var g = ' ' + el.getAttribute('data-pg') + ' '; el.hidden = CUR === 'board' ? g.indexOf(' board ') < 0 : g === ' board '; });
    var pt = R.querySelector('.hpx-ptitle'), p = pname('board');
    if (pt) { pt.hidden = CUR !== 'board'; if (p && CUR === 'board') pt.innerHTML = '<div class="in"><button class="bk" data-hpx-go="home" aria-label="처음 화면">‹</button><div><small>' + esc(C.name) + '</small><h2>' + p[2] + ' ' + esc(p[1]) + '</h2></div></div>'; }
    R.setAttribute('data-cur', CUR);
    if (CUR === 'board') { if (!noScroll) window.scrollTo(0, 0); loadBoard(); if (OWN) req('POST', '/seen').then(function () { STAT.bd = 0; dot(); }); return; }
    if (k === 'home') { if (!noScroll) window.scrollTo(0, 0); return; }
    var t = (k === 'about' && R.querySelector('#hp-story')) || R.querySelector('[data-pg~="' + k + '"]:not([hidden]):not(.hpx-gone)');
    if (t) setTimeout(function () { t.scrollIntoView({ block: 'start', behavior: noScroll ? 'auto' : 'smooth' }); }, 30);
  }
  function show(k, noScroll) {
    if (C.one) return oneShow(k, noScroll);
    var ok = pagesHere().some(function (p) { return p[0] === k; });
    if (!ok) k = 'home';
    CUR = k;
    R.querySelectorAll('[data-pg]').forEach(function (el) { el.hidden = (' ' + el.getAttribute('data-pg') + ' ').indexOf(' ' + k + ' ') < 0; });
    var pt = R.querySelector('.hpx-ptitle'), p = pname(k);
    if (pt) { pt.hidden = k === 'home'; if (p) pt.innerHTML = '<div class="in"><button class="bk" data-hpx-go="home" aria-label="처음 화면">‹</button><div><small>' + esc(C.name) + '</small><h2>' + p[2] + ' ' + esc(p[1]) + '</h2></div></div>'; }
    R.setAttribute('data-cur', k);
    if (!noScroll) window.scrollTo(0, 0);
    if (k === 'board') { loadBoard(); if (OWN) req('POST', '/seen').then(function () { STAT.bd = 0; dot(); }); }
  }
  function go(k, anchor) {
    if (C.one && k !== 'board') { // 한 장: 쪽을 바꾸지 않고 그 칸으로 내려감 (게시판에서 돌아올 땐 한 단계 뒤로)
      if (CUR === 'board') { history.pushState({ pg: 'home' }, '', location.pathname + location.search); }
      oneShow(k); if (anchor) { var b = document.getElementById(anchor); if (b && !b.hidden) setTimeout(function () { b.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 40); }
      return;
    }
    var h = k === 'home' ? location.pathname + location.search : '#' + k;
    if (('#' + k) !== location.hash || k === 'home') history.pushState({ pg: k }, '', h);
    show(k);
    if (anchor) { var a = document.getElementById(anchor); if (a && !a.hidden) setTimeout(function () { a.scrollIntoView({ block: 'start' }); }, 30); }
  }
  function fromHash() { var k = (location.hash || '').replace('#', ''); show(pname(k) ? k : 'home', true); if (!pname(k)) window.scrollTo(0, 0); }

  // ---- ☰ 메뉴 ----
  function menu() {
    var top = OWN ?
      '<button class="own" data-hpx-admin><small>🔑 ' + BS() + ' 관리</small><b>' + AW() + ' <em>' + STAT.ask + '</em>건 · 새 글 <em>' + STAT.bd + '</em>건</b><span>눌러서 보기 ›</span></button>' :
      '<div class="gst"><b>' + esc(C.name) + '</b><span>' + TK() + '은 언제든 남겨 주세요</span></div>';
    var w = sheet('<div class="hd">' + top + '</div><nav>' + pagesHere().map(function (p) {
      return '<button data-hpx-go="' + p[0] + '"' + (p[0] === CUR ? ' class="on"' : '') + '><i>' + p[2] + '</i>' + esc(p[1]) + (p[0] === 'board' && !BOARD_ON ? ' <small>(꺼짐)</small>' : '') + '</button>';
    }).join('') + '</nav>' + (C.phone ? '<a class="call" href="tel:' + digits(C.phone) + '">📞 ' + esc(C.phone) + '</a>' : ''), 'hpx-dr');
    w.addEventListener('click', function (e) {
      var g = e.target.closest('[data-hpx-go]'); if (g) { w.close(); go(g.getAttribute('data-hpx-go')); return; }
      if (e.target.closest('[data-hpx-admin]')) { w.close(); admin(); }
    });
  }
  function dot() {
    var n = STAT.ask + STAT.bd;
    R.querySelectorAll('[data-hpx-menu]').forEach(function (b) { b.classList.toggle('dot', OWN && n > 0); });
    var f = document.querySelector('.hpx-ownbtn'); if (f) f.innerHTML = '🔑 관리' + (n ? ' <em>' + n + '</em>' : '');
  }

  // ---- 상담 신청 ----
  function ask(course) {
    var cs = C.courses || [];
    var w = sheet('<div class="frm"><small>온라인 문의</small><h3>' + AW() + '</h3><p class="d">남겨 주시면 ' + esc(C.name) + '에서 확인하고 연락드려요.</p>' +
      '<label>이름</label><input id="xa-n" maxlength="30" placeholder="' + esc(C.nameP || '이름') + '" autocomplete="name">' +
      '<label>연락처</label><input id="xa-p" type="tel" inputmode="tel" maxlength="30" placeholder="010-0000-0000" autocomplete="tel">' +
      (cs.length ? '<label>' + esc(C.cLabel || '관심 과정') + '</label><select id="xa-c">' + cs.map(function (c) { return '<option' + (c === course ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '<option>기타 · 잘 모르겠어요</option></select>' : '') +
      '<label>내용 <small>(선택)</small></label><textarea id="xa-m" maxlength="1000" placeholder="' + esc(C.msgP || '궁금한 점') + '"></textarea>' +
      '<label class="agree"><input type="checkbox" id="xa-a"><span>' + TK() + '을 위한 개인정보(이름·연락처) 수집 및 이용에 동의합니다. ' + TK() + '이 끝나면 지워요.</span></label>' +
      '<button class="go" id="xa-go">✉️ ' + AW() + ' 보내기</button></div>', 'hpx-ask');
    var n0 = ls('sava-hpx-me'); if (n0) { try { var o = JSON.parse(n0); w.querySelector('#xa-n').value = o.n || ''; w.querySelector('#xa-p').value = o.p || ''; } catch (e) {} }
    w.querySelector('#xa-go').onclick = function () {
      var n = w.querySelector('#xa-n').value.trim(), p = w.querySelector('#xa-p').value.trim(), c = w.querySelector('#xa-c'), m = w.querySelector('#xa-m').value.trim();
      if (!n || !p) { toast('이름과 연락처를 적어 주세요'); return; }
      if (p.replace(/[^0-9]/g, '').length < 8) { toast('연락처를 다시 확인해 주세요'); return; }
      if (!w.querySelector('#xa-a').checked) { toast('개인정보 수집·이용에 동의해 주세요'); return; }
      var btn = this; btn.disabled = true; btn.textContent = '보내는 중…';
      var body = { n: n, p: p, c: c ? c.value : '', m: m };
      req('POST', '/ask', body).then(function (j) {
        if (!j.ok) { btn.disabled = false; btn.textContent = '✉️ ' + AW() + ' 보내기'; toast(errMsg(j)); return; }
        ls('sava-hpx-me', JSON.stringify({ n: n, p: p }));
        var t = '[' + C.name + ' ' + AW() + ']\n이름: ' + n + '\n연락처: ' + p + (body.c ? '\n' + (C.cLabel || '과정') + ': ' + body.c : '') + (m ? '\n내용: ' + m : '');
        w.querySelector('.pn').innerHTML = '<div class="done"><div class="ok">✅</div><h3>' + AW() + '이 접수됐어요</h3><p>' + esc(C.name) + '에서 확인하고<br>' + esc(p) + '(으)로 연락드릴게요.</p>' +
          (C.phone ? '<a class="go2" href="sms:' + digits(C.phone) + (/iPhone|iPad/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(t) + '">💬 ' + BS() + '께 문자로도 알리기</a>' : '') +
          '<button class="go" id="xa-x">확인</button></div>';
        w.querySelector('#xa-x').onclick = w.close;
      }, function () { btn.disabled = false; btn.textContent = '✉️ ' + AW() + ' 보내기'; toast('인터넷 연결을 확인해 주세요'); });
    };
  }

  // ---- 자유게시판 ----
  var POSTS = [], PINS = {};
  function loadBoard() {
    var boxes = R.querySelectorAll('[data-hpx-board],[data-hpx-board-mini]');
    if (!boxes.length) return;
    req('GET', '/bd').then(function (j) {
      if (!j.ok) return;
      BOARD_ON = !j.off; POSTS = j.list || [];
      // 다른 폰에서 숫자로 연 비밀글
      POSTS.forEach(function (p) { if (PINS[p.k] && PINS[p.k].post) { p.tx = PINS[p.k].post.tx; p.rp = PINS[p.k].post.rp; p.pinMine = 1; } });
      drawBoard();
    });
  }
  function postHtml(p, mini) {
    var see = !p.sec || p.mine || OWN || p.pinMine;
    var acts = '';
    if (!mini) {
      if (p.mine || p.pinMine) acts += '<button data-x="ed">✏️ 고치기</button><button data-x="del">🗑 지우기</button>';
      if (OWN) acts += '<button data-x="rp">💬 ' + (p.rp ? '답글 고치기' : '답글') + '</button>' + (p.mine ? '' : '<button data-x="odel" class="r">🗑 지우기</button>');
      if (!p.mine && !p.pinMine && !OWN) acts += '<button data-x="pin" class="sm">' + (p.sec ? '🔒 내 글 보기' : '내 글 고치기') + '</button>';
    }
    return '<article class="post" data-k="' + p.k + '"><div class="ph"><b>' + esc(p.nm) + '</b>' + (p.sec ? '<span class="lk">🔒 비밀글</span>' : '') + (p.mine ? '<span class="me">내 글</span>' : '') + '<time>' + when(p.at) + (p.up ? ' · 고침' : '') + '</time></div>' +
      '<p class="tx">' + (see ? br(mini && p.tx.length > 80 ? p.tx.slice(0, 80) + '…' : p.tx) : '<span class="hid">🔒 비밀글이에요. 쓴 분과 ' + BS() + '만 볼 수 있어요.</span>') + '</p>' +
      (p.rp ? '<div class="rp"><small>' + BS() + ' 답변</small>' + (see && typeof p.rp === 'string' ? '<p>' + br(p.rp) + '</p>' : '<p class="hid">🔒 답변이 달렸어요</p>') + '</div>' : '') +
      (acts ? '<div class="acts">' + acts + '</div>' : '') + '</article>';
  }
  function drawBoard() {
    R.querySelectorAll('[data-hpx-board]').forEach(function (b) {
      var off = !BOARD_ON;
      b.innerHTML = (off && OWN ? '<div class="offn">🔕 게시판이 꺼져 있어요. 손님에게는 안 보여요. <button data-hpx-bon>켜기</button></div>' : '') +
        '<div class="bh"><p>궁금한 점, 하고 싶은 말을 편하게 남겨 주세요.<br><small>전화번호 같은 개인정보는 🔒 비밀글로 남겨 주세요.</small></p>' + (off ? '' : '<button class="wr" data-hpx-write>✍️ 글쓰기</button>') + '</div>' +
        (POSTS.length ? POSTS.map(function (p) { return postHtml(p); }).join('') : '<div class="none">아직 글이 없어요.<br>첫 글을 남겨 주세요! 🙌</div>');
    });
    R.querySelectorAll('[data-hpx-board-mini]').forEach(function (b) {
      var sec = b.closest('[data-pg]');
      if (!BOARD_ON) { b.innerHTML = ''; if (sec && !OWN) sec.classList.add('hpx-gone'); return; }
      if (sec) sec.classList.remove('hpx-gone');
      b.innerHTML = (POSTS.length ? POSTS.slice(0, 3).map(function (p) { return postHtml(p, true); }).join('') : '<div class="none">아직 글이 없어요. 첫 글을 남겨 주세요!</div>') +
        '<div class="mrow"><button class="wr" data-hpx-write>✍️ 글쓰기</button><button class="mo" data-hpx-go="board">게시판 전체 보기 ›</button></div>';
    });
  }
  function write(p) {
    var ed = !!p, me = ls('sava-hpx-nm');
    var w = sheet('<div class="frm"><small>자유게시판</small><h3>' + (ed ? '글 고치기' : '글쓰기') + '</h3>' +
      (ed ? '' : '<label>이름 (별명)</label><input id="xb-n" maxlength="20" placeholder="예) 고2 학부모" value="' + esc(me) + '">') +
      '<label>내용</label><textarea id="xb-t" maxlength="1000" placeholder="궁금한 점이나 하고 싶은 말">' + (ed ? esc(p.tx) : '') + '</textarea>' +
      '<label class="agree"><input type="checkbox" id="xb-s"' + (ed && p.sec ? ' checked' : '') + '><span>🔒 비밀글 — 나와 ' + BS() + '만 볼 수 있어요</span></label>' +
      (ed ? '' : '<label>숫자 4자리 <small>(다른 폰에서 고치거나 지울 때 써요)</small></label><input id="xb-p" type="tel" inputmode="numeric" maxlength="4" placeholder="예) 1234">') +
      '<button class="go" id="xb-go">' + (ed ? '✓ 고친 글 올리기' : '✍️ 올리기') + '</button></div>', 'hpx-ask');
    w.querySelector('#xb-go').onclick = function () {
      var t = w.querySelector('#xb-t').value.trim(), sec = w.querySelector('#xb-s').checked ? 1 : 0;
      if (!t) { toast('내용을 적어 주세요'); return; }
      var pr;
      if (ed) pr = req('PUT', '/bd/' + p.k, { tx: t, sec: sec }, PINS[p.k] ? { 'x-pin': PINS[p.k].pin } : null);
      else {
        var n = w.querySelector('#xb-n').value.trim(), pin = w.querySelector('#xb-p').value.trim();
        if (!n) { toast('이름(별명)을 적어 주세요'); return; }
        if (!/^[0-9]{4}$/.test(pin)) { toast('숫자 4자리를 정해 주세요'); return; }
        ls('sava-hpx-nm', n);
        pr = req('POST', '/bd', { nm: n, tx: t, sec: sec, pin: pin });
      }
      var btn = this; btn.disabled = true;
      pr.then(function (j) {
        btn.disabled = false;
        if (!j.ok) { toast(errMsg(j)); return; }
        if (ed && PINS[p.k] && PINS[p.k].post) PINS[p.k].post.tx = t;
        w.close(); toast(ed ? '고쳤어요' : '올렸어요'); loadBoard();
      }, function () { btn.disabled = false; toast('인터넷 연결을 확인해 주세요'); });
    };
  }
  function reply(p) {
    var w = sheet('<div class="frm"><small>' + BS() + ' 답글</small><h3>' + esc(p.nm) + ' 님 글에 답하기</h3><p class="d q">' + br(p.tx) + '</p>' +
      '<textarea id="xr-t" maxlength="1000" placeholder="답글을 적어 주세요">' + esc(typeof p.rp === 'string' ? p.rp : '') + '</textarea>' +
      '<button class="go" id="xr-go">✓ 답글 올리기</button>' + (p.rp ? '<button class="go2" id="xr-del">답글 지우기</button>' : '') + '</div>', 'hpx-ask');
    function send(rp) { req('POST', '/bd/' + p.k + '/rp', { rp: rp }).then(function (j) { if (!j.ok) { toast(errMsg(j)); return; } w.close(); toast(rp ? '답글을 올렸어요' : '답글을 지웠어요'); loadBoard(); }); }
    w.querySelector('#xr-go').onclick = function () { var t = w.querySelector('#xr-t').value.trim(); if (!t) { toast('답글을 적어 주세요'); return; } send(t); };
    var d = w.querySelector('#xr-del'); if (d) d.onclick = function () { send(''); };
  }
  function boardClick(e) {
    if (e.target.closest('[data-hpx-write]')) { write(); return true; }
    if (e.target.closest('[data-hpx-bon]')) { req('PUT', '/opt', { board: 1 }).then(function (j) { if (j.ok) { BOARD_ON = true; toast('게시판을 켰어요'); loadBoard(); } }); return true; }
    var b = e.target.closest('.post [data-x]'); if (!b) return false;
    var k = b.closest('.post').getAttribute('data-k'), p = POSTS.filter(function (x) { return x.k === k; })[0]; if (!p) return true;
    var x = b.getAttribute('data-x');
    if (x === 'ed') write(p);
    else if (x === 'rp') reply(p);
    else if (x === 'del' || x === 'odel') {
      if (!confirm(x === 'odel' ? '이 글을 지울까요? (' + BS() + ' 지우기)' : '내 글을 지울까요?')) return true;
      req('DELETE', '/bd/' + k, null, PINS[k] ? { 'x-pin': PINS[k].pin } : null).then(function (j) { if (!j.ok) { toast(errMsg(j)); return; } toast('지웠어요'); delete PINS[k]; loadBoard(); });
    } else if (x === 'pin') {
      var pin = prompt('글 쓸 때 정한 숫자 4자리를 넣어 주세요'); if (!pin) return true;
      pin = pin.replace(/[^0-9]/g, '');
      req('GET', '/bd/' + k, null, { 'x-pin': pin }).then(function (j) {
        if (!j.ok) { toast(errMsg(j)); return; }
        PINS[k] = { pin: pin, post: j.post }; p.tx = j.post.tx; p.rp = j.post.rp || ''; p.pinMine = 1; drawBoard(); toast('내 글이 맞아요. 고치거나 지울 수 있어요');
      });
    }
    return true;
  }

  // ---- 원장님 관리 ----
  function admin() {
    var w = sheet('<div class="adm"><small>🔑 ' + BS() + ' 관리</small><h3>' + esc(C.name) + '</h3>' +
      '<div class="seg"><button class="on" data-t="ask">📋 ' + AW() + '</button><button data-t="set">⚙️ 설정</button></div><div class="body"><p class="ld">불러오는 중…</p></div></div>', 'hpx-ask hpx-adm');
    var body = w.querySelector('.body'), LIST = [];
    function drawAsk() {
      if (!LIST.length) { body.innerHTML = '<div class="none">아직 ' + AW() + '이 없어요.<br>손님이 [' + AW() + ']을 보내면 여기 모여요.</div>'; return; }
      var open = LIST.filter(function (a) { return !a.done; }).length;
      body.innerHTML = '<p class="cnt">모두 ' + LIST.length + '건 · ' + TK() + ' 전 <b>' + open + '</b>건</p>' + LIST.map(function (a) {
        return '<div class="ask' + (a.done ? ' dn' : '') + (a.seen ? '' : ' nw') + '" data-k="' + a.k + '"><div class="h"><b>' + esc(a.n) + '</b>' + (a.seen ? '' : '<span class="new">새 신청</span>') + (a.done ? '<span class="fin">' + TK() + ' 끝</span>' : '') + '<time>' + when(a.at) + '</time></div>' +
          '<div class="p">📱 ' + esc(a.p) + (a.c ? ' · ' + esc(a.c) : '') + '</div>' + (a.m ? '<p>' + br(a.m) + '</p>' : '') +
          '<div class="b"><a href="tel:' + digits(a.p) + '">📞 전화</a><a href="sms:' + digits(a.p) + '">💬 문자</a><button data-a="done">' + (a.done ? '↩ 다시 ' + TK() + ' 전' : '✅ ' + TK() + ' 끝') + '</button><button data-a="del" class="r">🗑</button></div></div>';
      }).join('');
    }
    function loadAsk() {
      req('GET', '/ask').then(function (j) { if (!j.ok) { body.innerHTML = '<p class="ld">' + errMsg(j) + '</p>'; return; } LIST = j.list || []; STAT.ask = 0; dot(); drawAsk(); });
    }
    function drawSet() {
      body.innerHTML = '<div class="set"><div class="row"><div><b>💬 자유게시판</b><p>' + (BOARD_ON ? '켜짐 — 손님이 글을 남길 수 있어요' : '꺼짐 — 손님에게 안 보여요') + '</p></div><button class="tg' + (BOARD_ON ? ' on' : '') + '" data-a="board" aria-label="게시판 켜기·끄기"><i></i></button></div>' +
        '<button class="go2" data-a="goboard">게시판 보러 가기 ›</button>' +
        '<p class="nt">' + AW() + '은 ' + BS() + ' 폰에서만 보여요. 상담이 끝나면 🗑로 지워 주세요.</p></div>';
    }
    loadAsk();
    w.addEventListener('click', function (e) {
      var t = e.target.closest('.seg [data-t]');
      if (t) { w.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b === t); }); if (t.dataset.t === 'ask') drawAsk(); else drawSet(); return; }
      var a = e.target.closest('[data-a]'); if (!a) return;
      var row = a.closest('.ask'), k = row && row.getAttribute('data-k'), it = LIST.filter(function (x) { return x.k === k; })[0];
      if (a.dataset.a === 'done' && it) req('POST', '/ask/' + k + '/done', { done: it.done ? 0 : 1 }).then(function (j) { if (j.ok) { it.done = it.done ? 0 : 1; drawAsk(); } });
      if (a.dataset.a === 'del' && it && confirm(it.n + ' 님 ' + AW() + '을 지울까요?')) req('DELETE', '/ask/' + k).then(function (j) { if (j.ok) { LIST = LIST.filter(function (x) { return x !== it; }); drawAsk(); toast('지웠어요'); } });
      if (a.dataset.a === 'board') req('PUT', '/opt', { board: BOARD_ON ? 0 : 1 }).then(function (j) { if (j.ok) { BOARD_ON = !!j.board; drawSet(); loadBoard(); toast(BOARD_ON ? '게시판을 켰어요' : '게시판을 껐어요'); } });
      if (a.dataset.a === 'goboard') { w.close(); go('board'); }
    });
  }

  // ---- 처음 화면 바로가기 칸(비어 있으면 채움) ----
  function quick() {
    R.querySelectorAll('[data-hpx-quick]').forEach(function (q) {
      q.innerHTML = pagesHere().filter(function (p) { return p[0] !== 'home'; }).map(function (p) { return '<button data-hpx-go="' + p[0] + '"><i>' + p[2] + '</i><b>' + esc(p[1]) + '</b><span>›</span></button>'; }).join('');
    });
  }

  // 손님 화면 한 장 구성의 칸 순서 (680: 고치기 화면도 같은 순서를 씀)
  function arrange(R) {
    // 칸 순서: 첫 화면 → 신뢰 숫자 → 소개 → 강점 카드 → 대표 메뉴·사진 메뉴 → 사진 → 가격 → 이용 순서·묻고 답 → 오시는 길 → 마지막 행동 유도 → 문의
    var RK = { 'hp-proof': 2, 'hp-story': 3, 'hp-bento': 4, 'hp-sig': 5, 'hp-subj': 5, 'hp-svc': 5.5, 'hp-items': 6, 'hp-staff': 6.5, 'hp-boss': 6.5, 'hp-teach': 6.6, 'hp-album': 7, 'hp-gal': 7.1, 'hp-menu': 8, 'hp-mpic': 8.2, 'hp-pay': 8.4, 'hp-rv': 8.6, 'hp-news': 8.7, 'hp-video': 8.8, 'hp-steps': 9, 'hp-faq': 9.2, 'hp-info': 9.4, 'hp-pinfo': 9.5, 'hp-where': 9.6, 'hp-np': 9.8, 'hp-final': 10, 'hp-apply': 10.2, 'hp-board': 11 };
    var kids = [].slice.call(R.children), dock = R.querySelector(':scope > .dock'), first = -1;
    kids.forEach(function (e, i) { if (first < 0 && e.querySelector && e.querySelector('.hero')) first = i; });
    if (first >= 0) {
      var head = kids.slice(0, first + 1), rest = kids.slice(first + 1).filter(function (e) { return e !== dock; });
      rest.forEach(function (e, i) { e._rk = e.id && RK[e.id] != null ? RK[e.id] : e.classList.contains('ann') || e.classList.contains('band') && false ? 1 : e.classList.contains('xbm') ? 11 : !e.hasAttribute('data-pg') ? 12 + i / 100 : 1.5 + i / 1000; });
      rest.forEach(function (e) { if (e.classList.contains('ann')) e._rk = 1; if (e.classList.contains('band')) e._rk = 6.8; });
      rest.slice().sort(function (a, b) { return a._rk - b._rk; }).forEach(function (e) { R.insertBefore(e, dock || null); });
    }
    var pin = R.querySelector('#hp-pinfo'), inf = R.querySelector('#hp-info'); if (pin && inf) inf.classList.add('hpx-gone'); // 이용 안내 = 이용 정보 한눈에
    var gal = R.querySelector('#hp-gal'), alb = R.querySelector('#hp-album'); if (gal && alb && alb.querySelectorAll('img,[style*="background"]').length >= 6) gal.classList.add('hpx-gone'); // 둘러보기 사진 띠는 사진첩과 겹침
    return first;
  }

  function init(cfg) {
    C = cfg; R = cfg.root;
    R.classList.add('hpx-on');
    if (C.one) { // 사장님 소개(우리 이야기)는 첫 화면 바로 아래로
      R.classList.add('hpx-one');
      var st = R.querySelector('#hp-story'), hero = R.querySelector('.hero'), hb = hero && hero.closest('[data-pg]');
      if (st) { var tx = st.querySelector('.tx'); if (tx && tx.textContent.length > 260) { tx.classList.add('fold'); var mb = document.createElement('button'); mb.className = 'xmore'; mb.textContent = '소개 더 읽기 ▾'; mb.onclick = function () { var o = tx.classList.toggle('fold'); mb.textContent = o ? '소개 더 읽기 ▾' : '접기 ▴'; if (o) st.scrollIntoView({ block: 'start' }); }; tx.after(mb); } }
      var first = arrange(R);
      // 살짝 떠오르며 나타나기 · 숫자 세기 (마이크로 인터랙션)
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; var el = en.target; el.classList.add('in'); io.unobserve(el);
          el.querySelectorAll('[data-cnt]').forEach(function (b) { var raw = b.getAttribute('data-cnt'), m = raw.match(/^([^0-9]*)([0-9][0-9,]*\.?[0-9]*)(.*)$/); if (!m) return; var to = +m[2].replace(/,/g, ''), dp = (m[2].split('.')[1] || '').length, t0 = 0;
            (function f(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900), v = to * (1 - Math.pow(1 - k, 3)); b.textContent = m[1] + (dp ? v.toFixed(dp) : Math.round(v).toLocaleString('ko-KR')) + m[3]; if (k < 1) requestAnimationFrame(f); })(performance.now()); }); }); }, { rootMargin: '0px 0px -12% 0px' });
        R.querySelectorAll('.sec, .xfinal').forEach(function (e) { e.classList.add('rv'); io.observe(e); });
      }
      if (st && hb && first < 0) { var nx = hb.nextElementSibling; while (nx && (nx.classList.contains('ann') || nx.matches('a[data-pg="home"]'))) { hb = nx; nx = nx.nextElementSibling; } hb.after(st); }
    }
    if (!R.querySelector('.hpx-ptitle')) { var top = R.querySelector('.top'); var pt = document.createElement('div'); pt.className = 'hpx-ptitle'; pt.hidden = true; if (top) top.after(pt); else R.prepend(pt); }
    R.addEventListener('click', function (e) {
      if (boardClick(e)) { e.preventDefault(); return; }
      if (e.target.closest('[data-hpx-menu]')) { e.preventDefault(); menu(); return; }
      var a = e.target.closest('[data-hpx-ask]'); if (a) { e.preventDefault(); ask(a.getAttribute('data-c') || ''); return; }
      var g = e.target.closest('[data-hpx-go]'); if (g) { e.preventDefault(); go(g.getAttribute('data-hpx-go')); return; }
      var l = e.target.closest('a[href^="#"]');
      if (l) {
        var h = l.getAttribute('href').slice(1);
        if (pname(h)) { e.preventDefault(); go(h); return; }
        if (h === 'hp-apply' && C.one && !document.getElementById(h)) { e.preventDefault(); ask(''); return; } // 680 문의 챕터를 뺐어도 단추는 문의 창으로
        if (C.anchors[h]) { e.preventDefault(); go(C.anchors[h], h); return; }
      }
    });
    window.addEventListener('popstate', fromHash);
    // 주인이면 숫자 표시 + 관리 단추
    var ready = Promise.resolve();
    if (key()) ready = req('GET', '/stat').then(function (j) {
      if (j.ok) {
        OWN = true; STAT.ask = j.ask || 0; STAT.bd = j.bd || 0; BOARD_ON = !!j.board;
        var b = document.createElement('button'); b.className = 'hpx-ownbtn'; b.onclick = admin; document.body.appendChild(b);
      }
    }, function () {});
    // 게시판 켜짐 여부는 글 목록을 받아 봐야 앎
    ready.then(function () { return req('GET', '/bd').then(function (j) { if (j.ok) { BOARD_ON = !j.off; POSTS = j.list || []; } }, function () {}); }).then(function () {
      quick(); dot(); drawBoard(); fromHash();
    });
    quick(); fromHash();
  }

  window.SavaHPX = { arrange: arrange, init: init, go: go, ask: ask };
})();
