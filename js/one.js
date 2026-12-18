/* 🖼️ E3 사진 한 장 → 홍보물 8가지 (/one/, 12-18)
   벤치마킹: 캔바 '매직 스위치'(디자인 하나 → 여러 SNS 크기로 한 번에 바꾸기) · 캡컷 '원클릭 템플릿'(사진 몇 장 → 박자 맞춘 영상)
            · 캔바 콘텐츠 플래너(채널마다 글을 따로) — docs/designs/one/README.md
   흐름: 사진 1~5장 + 한마디 + 가게 정보 → /api/one 글 뼈대(AI 1번, 없으면 폰이 만든 뼈대) → 기존 만들기 기능에 나눠 그림
     📝 블로그(SavaBlog.copyRich) · 📸 인스타 4:5(SavaSNS) · 🎬 릴스 15초(SavaMotion+SavaBake, 쇼츠·틱톡도 같은 영상)
     · 👍 페이스북 1:1(SavaSNS) · 💬 카톡 2:1 그림+메시지(+싸바카드로) · 📰 카드뉴스 5장(SavaNews)
   사진은 폰 안에서만 씀(서버에 안 올림). 홈페이지·숏츠·카드뉴스 파일은 고치지 않고 밖으로 나온 기능만 부름 */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function keep(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function s(v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 80); }
  function toast(m) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = m; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2400); }
  function devId() { var k = 'sava-dev-id', v = ''; try { v = localStorage.getItem(k); if (!v) { v = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem(k, v); } } catch (e) {} return v; }
  function region(addr) { var m = String(addr || '').match(/([가-힣]+[동읍면])(?:\s|\d|$)/); return m ? m[1] : ''; }

  var IND = [['food', '🍽️ 먹는 곳'], ['beauty', '💇 미용'], ['shop', '🛍️ 파는 곳'], ['academy', '🏫 학원']];
  var IND_WORD = { food: '맛집', beauty: '미용실', shop: '가게', academy: '학원' };
  var IND_CARD = { food: 'restaurant', beauty: 'beauty', shop: 'product', academy: 'academy' };
  var COLORS = [['cherry', '🍒 체리'], ['gold', '✨ 황금']];
  var ST = load('sava-one') || {}; ST.ind = ST.ind || 'food'; ST.color = ST.color || 'cherry';
  var PICS = []; // { u: dataURL 또는 주소, el: Image }
  var SK = null, OUT = {}, busy = false;
  var EX = { name: '압구정 순천만', ind: 'food', phone: '02-541-2125', hours: '11:30 – 22:00 · 일요일 쉼', addr: '서울 강남구 신사동 609-1', link: '', say: '겨울 한정 굴국밥 나왔어요, 12,000원',
    pics: ['/img/ex/suncheon-gul.jpg'], items: [{ n: '짱뚱어탕', p: '15,000원' }, { n: '생선구이 정식', p: '13,000원' }], images: ['/img/ex/suncheon-banchan.jpg', '/img/ex/suncheon-muchim.jpg', '/img/ex/suncheon-sign2.jpg'] };

  // ---------- 1 사진 ----------
  function imgEl(u) { return new Promise(function (ok) { var i = new Image(); if (/^https?:/.test(u) && u.indexOf(location.origin)) i.crossOrigin = 'anonymous'; i.onload = function () { ok(i.naturalWidth ? i : null); }; i.onerror = function () { ok(null); }; i.src = /^https?:/.test(u) && u.indexOf(location.origin) && !/^https:\/\/(www\.)?sava\.kr\//.test(u) ? '/api/pic?u=' + encodeURIComponent(u) : u; }); }
  function shrink(file, max) {
    return new Promise(function (ok) {
      var u = URL.createObjectURL(file), i = new Image();
      i.onload = function () { var k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.9)); };
      i.onerror = function () { URL.revokeObjectURL(u); ok(''); }; i.src = u;
    });
  }
  function small(el, max) { var k = Math.min(1, max / Math.max(el.naturalWidth, el.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(el.naturalWidth * k); c.height = Math.round(el.naturalHeight * k); c.getContext('2d').drawImage(el, 0, 0, c.width, c.height); try { return c.toDataURL('image/jpeg', 0.8); } catch (e) { return ''; } }
  function addPics(list) {
    return list.reduce(function (p, u) { return p.then(function () { if (PICS.length >= 5 || !u) return; return imgEl(u).then(function (el) { if (el) PICS.push({ u: u, el: el }); }); }); }, Promise.resolve()).then(paintPics);
  }
  function paintPics() {
    $('pics').innerHTML = PICS.map(function (p, i) { return '<div style="background-image:url(\'' + esc(p.u).replace(/'/g, '%27') + '\')"><b>' + (i ? i + 1 : '대표') + '</b><button type="button" data-x="' + i + '" aria-label="빼기">✕</button></div>'; }).join('');
    [].forEach.call($('pics').querySelectorAll('[data-x]'), function (b) { b.onclick = function () { PICS.splice(+b.dataset.x, 1); paintPics(); }; });
    $('drop').firstChild.textContent = PICS.length ? '📷 사진 더 넣기 (' + PICS.length + '/5)' : '📷 사진 넣기';
  }
  $('picIn').addEventListener('change', function () {
    var fs = [].slice.call(this.files || []).slice(0, 5 - PICS.length); this.value = '';
    Promise.all(fs.map(function (f) { return shrink(f, 1440); })).then(addPics);
  });

  // ---------- 3 가게 정보 ----------
  var F = { nm: 'name', ph: 'phone', hr: 'hours', ad: 'addr', lk: 'link' };
  function saveST() { Object.keys(F).forEach(function (id) { ST[F[id]] = $(id).value.trim(); }); keep('sava-one', ST); }
  function paintST() { Object.keys(F).forEach(function (id) { $(id).value = ST[F[id]] || ''; }); chips($('inds'), IND, 'ind'); chips($('colors'), COLORS, 'color'); }
  function chips(box, list, key) {
    box.innerHTML = ''; list.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (ST[key] === o[0] ? ' on' : ''); b.dataset.c = o[0]; b.textContent = o[1]; b.onclick = function () { ST[key] = o[0]; saveST(); chips(box, list, key); }; box.appendChild(b); });
  }
  Object.keys(F).forEach(function (id) { $(id).addEventListener('input', saveST); });
  function sheet(h) { $('sheetIn').innerHTML = h + '<button type="button" class="btn ghost" id="shX" style="width:100%;margin-top:14px">닫기</button>'; $('sheet').hidden = false; $('shX').onclick = closeSheet; }
  function closeSheet() { $('sheet').hidden = true; }
  $('sheet').addEventListener('click', function (e) { if (e.target === this) closeSheet(); });
  function myHps() { var a = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i), m = k && k.match(/^sava-hp-key-([a-z0-9-]{3,30})$/); if (m) a.push(m[1]); } } catch (e) {} return a.sort(); }
  function useHp(d, id) {
    var o = window.SavaReelFrom ? SavaReelFrom.hp(d, id) : {};
    ST.name = o.title || ST.name; ST.phone = o.phone || ''; ST.hours = o.hours || ''; ST.addr = o.addr || ''; ST.link = o.link || ''; ST.slug = id;
    ST.ind = /^(food|beauty|shop|academy)$/.test(d.ind) ? d.ind : 'food';
    ST.items = (o.items || []).slice(0, 6).map(function (x) { return { n: x.n, p: x.p }; }); ST.images = (o.images || []).slice(0, 8);
    keep('sava-one', ST); paintST(); $('srcNote').innerHTML = '✅ <b>sava.kr/' + esc(id) + '</b> 내용을 가져왔어요. 사진이 없으면 홈페이지 사진으로 만들어요.';
  }
  $('fromHp').addEventListener('click', function () {
    var hs = myHps(), h = '<h3 style="margin:0 0 6px;font-size:21px">📂 어느 홈페이지 내용을 쓸까요?</h3>';
    hs.forEach(function (id) { h += '<button type="button" class="chip" style="display:block;width:100%;margin-top:8px;text-align:left" data-hp="' + esc(id) + '">🏠 sava.kr/' + esc(id) + '</button>'; });
    h += '<label class="f" for="hpId">주소로 찾기 <small>(sava.kr/ 뒤 글자)</small></label><div class="two"><input class="t" id="hpId" placeholder="suncheonman" data-noauto><button type="button" class="btn" id="hpGo">가져오기</button></div><p class="note" id="hpMsg"></p>';
    sheet(h);
    function get(id, b) { id = String(id || '').replace(/^.*sava\.kr\//, '').replace(/[^a-z0-9-]/g, ''); if (!id) return; if (b) b.disabled = true; $('hpMsg').textContent = '불러오는 중…';
      fetch('/api/hp/' + id).then(function (r) { return r.json(); }).then(function (j) { if (!j.ok || !j.d) throw 0; useHp(j.d, id); closeSheet(); toast('🏠 ' + (j.d.name || id) + ' 내용을 넣었어요'); })
        .catch(function () { if (b) b.disabled = false; $('hpMsg').textContent = '😢 못 불러왔어요. 주소를 확인해 주세요.'; }); }
    [].forEach.call($('sheetIn').querySelectorAll('[data-hp]'), function (b) { b.onclick = function () { get(b.dataset.hp, b); }; });
    $('hpGo').onclick = function () { get($('hpId').value, this); };
  });
  $('fromNp').addEventListener('click', function () {
    sheet('<h3 style="margin:0 0 6px;font-size:21px">🟢 네이버 플레이스 주소</h3><p class="note">네이버 지도에서 우리 가게 → <b>공유 → 링크 복사</b>한 주소를 붙여 넣어 주세요.</p><input class="t" id="npU" placeholder="https://naver.me/…" data-noauto><button type="button" class="btn" id="npGo" style="width:100%;margin-top:10px">읽어 오기</button><p class="note" id="npMsg"></p>');
    $('npGo').onclick = function () {
      var u = $('npU').value.trim(), m = /https?:\/\/\S+/.exec(u), b = this; if (m) u = m[0]; if (!u || !window.SavaPlace) return;
      b.disabled = true; $('npMsg').textContent = '🔎 우리 가게 자료를 읽는 중…';
      SavaPlace.load(u).then(function (j) {
        b.disabled = false; if (!j || !j.ok) { $('npMsg').textContent = j && j.error === 'not-place' ? '플레이스 주소가 아니에요. [공유 → 링크 복사]로 받은 주소를 넣어 주세요.' : '자료를 못 읽었어요. 아래 칸에 직접 적어 주세요.'; return; }
        ST.name = j.name || ST.name; ST.phone = j.phone || ''; ST.addr = s(j.road || j.addr, 60); ST.hours = SavaPlace.hoursOf(j.hours).hours || ''; ST.ind = /^(food|beauty|shop|academy)$/.test(j.ind) ? j.ind : ST.ind;
        ST.items = (j.menus || []).slice(0, 6).map(function (x) { return { n: s(x.n, 20), p: s(x.p, 16) }; }).filter(function (x) { return x.n; });
        ST.images = (j.photos || []).map(function (p) { return typeof p === 'string' ? p : p && p.u; }).filter(Boolean).slice(0, 8);
        keep('sava-one', ST); paintST(); closeSheet(); $('srcNote').innerHTML = '✅ 플레이스에서 <b>' + esc(j.name) + '</b> 정보를 가져왔어요.'; toast('🟢 ' + j.name + ' 정보를 넣었어요');
      }).catch(function () { b.disabled = false; $('npMsg').textContent = '인터넷 연결을 확인해 주세요.'; });
    };
  });

  // ---------- 글 뼈대: 폰에서 바로 (AI 없을 때도 8가지가 다 나오게) ----------
  var PRICE = /(\d{1,3}(?:,\d{3})+|\d{4,})\s*원/;
  function parseSay(t) {
    t = s(t, 200); var pm = PRICE.exec(t), price = pm ? (+pm[1].replace(/,/g, '')).toLocaleString('ko-KR') + '원' : '';
    var head = t.replace(PRICE, '').split(/[,.!?~·\n]/).map(function (x) { return x.trim(); }).filter(Boolean)[0] || t;
    var core = head.replace(/\s*(이|가|을|를|도)?\s*(새로\s*)?(나왔어요|나왔습니다|나왔다|출시(했어요|합니다)?|시작(했어요|합니다|해요)?|했어요|합니다|해요|있어요|드려요|팔아요|준비했어요|들어왔어요|왔어요)\s*$/, '').trim();
    var w = core.split(' ').filter(Boolean), item = w.length ? w[w.length - 1].replace(/[이가을를은는도]$/, function (x) { return w[w.length - 1].length > 2 ? '' : x; }) : '';
    if (!pm && !/메뉴|신상|출시|나왔|들어왔/.test(t)) item = '';
    return { price: price, head: head, item: item, mod: w.slice(0, -1).join(' ') };
  }
  function wrap2(t, n) { t = s(t, 40); if (t.length <= n) return t; var w = t.split(' '), a = '', i = 0; while (i < w.length && (a + ' ' + w[i]).trim().length <= Math.ceil(t.length / 2) + 2) { a = (a + ' ' + w[i]).trim(); i++; } return a && i < w.length ? a + '\n' + w.slice(i).join(' ') : t; }
  function localSkel(say) {
    var P = parseSay(say), nm = ST.name || '우리 가게', rg = region(ST.addr), iw = IND_WORD[ST.ind] || '가게';
    var title = wrap2(P.head || nm, 11), one = title.replace(/\n/g, ' ');
    var item = P.item ? { n: P.item, p: P.price } : null;
    var pts = [item ? (P.mod ? P.mod + ' ' : '') + item.n + (item.p ? ' ' + item.p : '') : one, ST.hours && '🕐 ' + s(ST.hours.split('·')[0], 18), rg && '📍 ' + rg + '에서 만나요', ST.phone && '📞 ' + ST.phone].filter(Boolean).slice(0, 3).map(function (x) { return s(x, 24); });
    if (pts.length < 2) pts.push(ST.ind === 'academy' ? '편하게 상담 받아 보세요' : '저장해 두고 들러 주세요');
    var info = [ST.addr && '📍 ' + ST.addr, ST.hours && '🕐 ' + ST.hours, ST.phone && '📞 ' + ST.phone].filter(Boolean).join('\n');
    var tg = ['#' + (rg || '동네') + iw, '#' + nm.replace(/\s+/g, ''), item ? '#' + item.n : '', rg ? '#' + rg : '', '#' + (rg || '') + (item ? item.n : iw), ST.ind === 'food' ? '#맛집추천' : '#' + iw + '추천', '#신메뉴', '#오늘의소식', '#동네가게', '#싸바'].filter(function (x, i, a) { return x && x.length > 1 && a.indexOf(x) === i; }).slice(0, 10);
    var scenes = [one, item ? item.n + (item.p ? ' ' + item.p : '') : '', (pts[1] || '').replace(/^\S+\s/, ''), nm, ST.ind === 'academy' ? '지금 상담 받아 보세요' : '저장해 두고 들러 주세요'].map(function (x) { return s(x, 22); }).filter(Boolean);
    var blog = { title: s((rg ? rg + ' ' : '') + iw + ' ' + nm + ' | ' + one, 60), tags: tg, blocks: [
      { t: 'img', n: 1, hint: '대표 사진' },
      { t: 'p', text: (rg ? rg + ' ' + iw + ' ' : '') + nm + '에서 새 소식을 전해 드려요. ' + s(say, 200) },
      { t: 'h', text: item ? item.n + ' 소개' : '이번 소식' },
      { t: 'p', text: item ? item.n + (item.p ? '는 ' + item.p + '에 드려요.' : '를 준비했어요.') + ' 사진으로 먼저 보시고, 가까이 오시면 한번 들러 주세요.' : s(say, 200) },
      { t: 'img', n: 2, hint: '가게 안 모습' },
      { t: 'h', text: '이용 안내' },
      { t: 'p', text: [ST.hours && '영업시간은 ' + ST.hours + '입니다.', ST.addr && '주소는 ' + ST.addr + '예요.', ST.phone && '문의는 ' + ST.phone + '로 편하게 주세요.'].filter(Boolean).join(' ') || '자세한 내용은 편하게 문의해 주세요.' },
      { t: 'img', n: 3, hint: '찾아오는 길' },
      { t: 'p', text: '오늘도 ' + nm + '에서 기다릴게요. 저장해 두고 꼭 들러 주세요.' }] };
    return {
      title: title, kick: item ? '새 메뉴 · 소식' : '오늘의 소식', item: item, points: pts, scenes: scenes,
      ig: '✨ ' + one + '\n\n' + s(say, 200) + '\n\n' + (info ? info + '\n\n' : '') + '저장해 두고 들러 주세요!',
      fb: nm + '에서 새 소식이에요.\n\n' + s(say, 200) + '\n\n' + (info || ''),
      tt: one + ' ' + (item && item.p ? item.p + ' ' : '') + '👀',
      yt: { title: s(nm + ' ' + one, 50) + ' #Shorts', desc: s(say, 200) + (info ? '\n' + info : '') },
      kakao: '안녕하세요, ' + nm + '입니다 😊\n' + s(say, 200) + '\n' + (ST.hours ? '🕐 ' + ST.hours + '\n' : '') + '아래 카드에서 길찾기·전화가 돼요.',
      tags: tg, blog: blog, ai: 0
    };
  }
  function askAI(say) {
    var b = { say: say, name: ST.name, ind: ST.ind, region: region(ST.addr), addr: ST.addr, hours: ST.hours, phone: ST.phone, link: ST.link, dev: devId(), items: (ST.items || []).map(function (x) { return [x.n, x.p]; }) };
    if (PICS[0]) b.img = small(PICS[0].el, 640);
    function once(part) { var x = Object.assign({}, b, { part: part }); return fetch('/api/one', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x) }).then(function (r) { return r.json(); }).catch(function () { return { error: 'net' }; }); }
    // 676: AI가 붐비거나(overloaded) 글 모양이 깨지면 그 부분만 한 번 더 (하루 한도·키 없음은 다시 안 부름)
    function call(part) { return once(part).then(function (j) { return j && /^(ai|parse|net)$/.test(j.error || '') ? once(part).then(function (k) { return k && !k.error ? k : j; }) : j; }); }
    // 글 뼈대와 블로그를 동시에 (한 번에 다 쓰면 오래 걸려 끊김)
    return Promise.all([call('main'), call('blog')]).then(function (a) { var m = a[0] || {}, bl = a[1] || {}; if (!m.error && bl.blog) m.blog = bl.blog; if (m.error && bl.blog) return { error: m.error, blog: bl.blog }; return m; });
  }
  function merge(ai, loc) { // AI가 빠뜨린 칸은 폰 뼈대로 채움
    if (!ai || ai.error || !ai.title) { if (ai && ai.blog && ai.blog.blocks && ai.blog.blocks.length) loc.blog = ai.blog; return loc; }
    Object.keys(loc).forEach(function (k) { var v = ai[k]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) ai[k] = loc[k]; });
    if (!ai.yt || !ai.yt.title) ai.yt = loc.yt; if (!ai.blog || !ai.blog.blocks || !ai.blog.blocks.length) ai.blog = loc.blog; if (ai.scenes.length < 3) ai.scenes = loc.scenes;
    if (!ai.item && loc.item) ai.item = loc.item;
    return ai;
  }

  // ---------- 만들기 ----------
  var STEPS = [['skel', '✍️ 글 뼈대'], ['blog', '📝 블로그'], ['ig', '📸 인스타 게시물'], ['reel', '🎬 릴스·쇼츠·틱톡 영상'], ['fb', '👍 페이스북'], ['kakao', '💬 카톡 홍보'], ['news', '📰 카드뉴스 5장']];
  function prog(k, st, msg) { var d = $('pg-' + k); if (!d) return; d.className = st || ''; d.textContent = (st === 'ok' ? '✅ ' : st === 'no' ? '⚠️ ' : '⏳ ') + STEPS.filter(function (x) { return x[0] === k; })[0][1] + (msg ? ' — ' + msg : ''); }
  function images() { // 그림에 쓸 사진: 넣은 사진 먼저, 모자라면 홈페이지·플레이스 사진
    var a = PICS.map(function (p) { return p.u; }); (ST.images || []).forEach(function (u) { if (a.length < 8 && a.indexOf(u) < 0) a.push(u); }); return a;
  }
  function snsD() {
    var im = images(), it = SK.item, r = [];
    if (it && it.p) r.push([0, it.n, 0, it.p, 0, im[0]]);
    (ST.items || []).forEach(function (x) { if (r.length < 3 && x.n && x.p && (!it || x.n !== it.n)) r.push([0, x.n, 0, x.p, 0, '']); });
    return { ind: ST.ind, name: ST.name || '우리 가게', title: SK.title, kick: SK.kick, sub: (SK.points || [])[0] || '', photos: [{ u: im[1] || im[0] }, { u: im[0] }], items: r, addr: ST.addr, phone: ST.phone, hours: ST.hours };
  }
  function draw(size, style) { var S = SavaSNS.data(snsD(), ST.slug || ''); var z = SavaSNS.SIZES.filter(function (x) { return x.k === size; })[0]; return SavaSNS.draw(S, z, style); }
  function newsO() {
    var im = images(), it = SK.item, items = [];
    if (it) items.push({ n: it.n, p: it.p, i: im[0] });
    (ST.items || []).forEach(function (x) { if (items.length < 5 && x.n && (!it || x.n !== it.n)) items.push({ n: x.n, p: x.p }); });
    return { tpl: it ? 'menu' : 'shop', title: ST.name || '우리 가게', hook: SK.title, subtitle: SK.kick, region: region(ST.addr), items: items, lines: SK.points, images: im, addr: ST.addr, hours: ST.hours, phone: ST.phone, link: ST.link };
  }
  function build() {
    if (busy) return; saveST();
    var say = $('say').value.trim();
    if (!PICS.length && !(ST.images || []).length) { toast('👆 먼저 사진을 한 장 넣어 주세요'); $('drop').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (!say) { toast('👆 한마디를 써 주세요'); $('say').focus(); return; }
    if (!ST.name) { toast('👆 가게 이름을 써 주세요'); $('nm').focus(); return; }
    busy = true; $('go').disabled = true; $('out').hidden = true; $('check').hidden = true; OUT = {};
    $('prog').hidden = false; $('prog').innerHTML = STEPS.map(function (x) { return '<div id="pg-' + x[0] + '">⏳ ' + x[1] + '</div>'; }).join('');
    $('prog').scrollIntoView({ behavior: 'smooth', block: 'start' });
    var loc = localSkel(say);
    var t0 = Date.now();
    askAI(say).then(function (j) {
      SK = merge(j, loc);
      prog('skel', 'ok', SK.ai ? 'AI가 썼어요 (' + Math.round((Date.now() - t0) / 1000) + '초)' : { nokey: '폰에서 바로 썼어요', limit: '오늘 AI를 다 써서 폰에서 썼어요', busy: '오늘 AI를 다 써서 폰에서 썼어요' }[j && j.error] || '폰에서 바로 썼어요');
      prog('blog', 'ok', '글 ' + SK.blog.blocks.filter(function (b) { return b.t === 'p'; }).map(function (b) { return b.text; }).join('').replace(/\s/g, '').length + '자');
      var jobs = [
        draw('feed', 'sign').then(function (c) { OUT.ig = c; prog('ig', 'ok', '4:5'); }),
        draw('square', SK.item && SK.item.p ? 'menu' : 'band').then(function (c) { OUT.fb = c; prog('fb', 'ok', '1:1'); }),
        draw('kakao', 'sign').then(function (c) { OUT.kakao = c; prog('kakao', 'ok', '2:1 그림 + 메시지'); }),
        SavaNews.build(newsO(), ST.color).then(function (r) { var sl = r.slides; if (sl.length > 5) sl = sl.slice(0, 4).concat(sl.slice(-1)); OUT.news = sl; OUT.newsWarn = r.warn; prog('news', 'ok', sl.length + '장'); }),
        reelPrep().then(function () { prog('reel', 'ok', '약 ' + Math.round(OUT.M.total) + '초 미리보기 (영상은 아래에서 굽기)'); })
      ].map(function (p, i) { return p.catch(function (e) { prog(['ig', 'fb', 'kakao', 'news', 'reel'][i], 'no', '못 만들었어요'); console.warn(e); }); });
      return Promise.all(jobs);
    }).then(function () { busy = false; $('go').disabled = false; paint(); }).catch(function (e) { busy = false; $('go').disabled = false; toast('😢 만들다 멈췄어요. 다시 눌러 주세요'); console.warn(e); });
  }

  // ---------- 🎬 릴스 (사진 한 장도 장면 5개: 확대·축소 + 글자 장면) ----------
  var MV = window.SavaMotion, SM = window.SavaMusic, MUSIC = 'pop-1';
  function reelPrep() {
    var urls = images().slice(0, 4);
    return Promise.all(urls.map(function (u) { var p = PICS.filter(function (x) { return x.u === u; })[0]; return p ? Promise.resolve(p.el) : imgEl(u); })).then(function (els) {
      els = els.filter(Boolean); var lines = (SK.scenes || []).slice(1, 5), media = [];
      var n = Math.min(lines.length, Math.max(2, els.length)); for (var i = 0; i < n; i++) if (els.length) media.push({ kind: 'img', el: els[i % els.length] });
      OUT.M = MV.make({ mode: 'daily', brand: ST.color, font: 'bold', bpm: SM && SM.bpm ? SM.bpm(MUSIC) : 104, title: ST.name, sub: ST.phone || ST.link || '', hook: (SK.scenes || [SK.title])[0], lines: lines, media: media, cta: '저장해 두고 들러 주세요' });
    });
  }
  var playing = false, raf = 0, AC = null, mus = null;
  function stopPlay() { playing = false; cancelAnimationFrame(raf); if (mus) { try { mus.gain.value = 0; mus.disconnect(); } catch (e) {} mus = null; } var b = $('rPlay'); if (b) b.textContent = '▶ 미리보기'; }
  function playReel() {
    var cv = $('rCv'), M = OUT.M; if (!cv || !M) return; var cx = cv.getContext('2d');
    if (playing) { stopPlay(); M.frame(cx, 1); return; }
    try { var A = window.AudioContext || window.webkitAudioContext; if (!AC && A) AC = new A(); if (AC && AC.state === 'suspended') AC.resume(); if (AC && SM) mus = SM.play(AC, MUSIC, M.total, [AC.destination], 0.9); } catch (e) {}
    playing = true; $('rPlay').textContent = '■ 멈추기'; var t0 = performance.now();
    (function loop() { if (!playing) return; var t = (performance.now() - t0) / 1000; if (t >= M.total) { stopPlay(); M.frame(cx, 1); return; } if (M.live) M.live(t); M.frame(cx, t); raf = requestAnimationFrame(loop); })();
  }
  function bakeReel(b) {
    var cv = $('rCv'), M = OUT.M, cx = cv.getContext('2d'); stopPlay(); b.disabled = true;
    var needA = !!SM;
    var go = window.SavaBake && SavaBake.has() ? SavaBake.probe(1080, 1920, 30).then(function (cap) { if (!cap || (needA && !cap.a)) throw new Error('cap'); return needA ? SavaBake.renderAudio(M.total, function (oc) { SM.play(oc, MUSIC, M.total, [oc.destination], 0.9); }) : null; })
      .then(function (buf) { return SavaBake.bake({ canvas: cv, fps: 30, total: M.total, audio: buf, needAudio: needA, draw: function (t) { var p = M.prep(t); return p ? p.then(function () { M.frame(cx, t); }) : M.frame(cx, t); }, onProgress: function (r) { b.textContent = '🍞 굽는 중… ' + Math.round(r * 100) + '%'; } }); })
      .then(function (blob) { return { blob: blob, ext: 'mp4' }; }) : Promise.reject(new Error('nobake'));
    go.catch(function () { return recLive(cv, M, b); }).then(function (r) {
      var name = (ST.name || '싸바').replace(/[\\/:*?"<>|\s]+/g, '_') + '_릴스.' + r.ext;
      OUT.video = new File([r.blob], name, { type: r.blob.type }); var u = URL.createObjectURL(r.blob);
      [].forEach.call(document.querySelectorAll('[data-vid]'), function (v) { v.src = u; v.hidden = false; });
      [].forEach.call(document.querySelectorAll('[data-vbtn]'), function (x) { x.hidden = false; });
      b.textContent = '✅ 영상 완성 (쇼츠·틱톡도 같은 영상)'; window.__oneVideo = 1; M.frame(cx, 1);
    }).catch(function () { b.disabled = false; b.textContent = '😢 이 폰에선 영상을 못 만들었어요 — 다시'; });
  }
  function recLive(cv, M, b) {
    return new Promise(function (ok, no) {
      if (!window.MediaRecorder || !cv.captureStream) return no(new Error('norec'));
      var stream = cv.captureStream(30), cx = cv.getContext('2d');
      var T = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].filter(function (x) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(x); })[0] || '';
      var rec = new MediaRecorder(stream, T ? { mimeType: T, videoBitsPerSecond: 8e6 } : undefined), ch = [];
      rec.ondataavailable = function (e) { if (e.data && e.data.size) ch.push(e.data); };
      rec.onstop = function () { var mp4 = /mp4/.test(rec.mimeType || T); ok({ blob: new Blob(ch, { type: mp4 ? 'video/mp4' : 'video/webm' }), ext: mp4 ? 'mp4' : 'webm' }); };
      rec.start(500); b.textContent = '🔴 만드는 중… 화면을 그대로 두세요'; var t0 = performance.now();
      (function loop() { var t = (performance.now() - t0) / 1000; if (t >= M.total) { setTimeout(function () { rec.stop(); }, 200); return; } if (M.live) M.live(t); M.frame(cx, t); requestAnimationFrame(loop); })();
    });
  }

  // ---------- 내보내기 도구 ----------
  function blobOf(c, q) { return new Promise(function (ok) { c.toBlob(function (b) { ok(b); }, 'image/jpeg', q || 0.92); }); }
  function fileOf(c, name) { return blobOf(c).then(function (b) { return new File([b], name, { type: 'image/jpeg' }); }); }
  function base() { return (ST.name || '싸바').replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 16) || '싸바'; }
  function copy(t) {
    var done = function () { toast('📋 복사했어요 — 붙여 넣기만 하세요'); };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t).then(done, function () { old(t); done(); });
    old(t); done(); return Promise.resolve();
    function old(x) { var a = document.createElement('textarea'); a.value = x; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  }
  function download(files) { files.forEach(function (f, i) { setTimeout(function () { var a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }, i * 350); }); }
  function share(files, text) { // 글은 먼저 복사(인스타는 공유 글을 버리므로) → 사진·영상 공유 창
    var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: files })); } catch (e) {}
    var p = text ? copy(text) : Promise.resolve();
    return p.then(function () { if (can) return navigator.share({ files: files, text: text || '' }).catch(function () {}); download(files); toast('📥 받아 둘게요 — 앱에서 사진·영상을 골라 올려 주세요'); });
  }
  function tagsLine() { return (SK.tags || []).join(' '); }
  function txt(k) { var el = document.querySelector('[data-t="' + k + '"]'); return el ? el.value : ''; }
  function blogHtml() { var p = { blocks: SK.blog.blocks }; return '<h2>' + esc(SK.blog.title) + '</h2>' + SavaBlog.toHtml(p) + '<p>' + esc((SK.blog.tags || SK.tags).join(' ')) + '</p>'; }
  function blogText() { return SK.blog.title + '\n\n' + SavaBlog.toText({ blocks: SK.blog.blocks }) + '\n\n' + (SK.blog.tags || SK.tags).join(' '); }
  function cardLink() { // 💌 영업장 싸바카드로: 글 뼈대로 칸 채워서 만들기 화면으로
    var D = window.SsakaDesigns, ind = IND_CARD[ST.ind] || 'restaurant', ds = D && D.list ? D.list(ind) : [], im = images().filter(function (u) { return /^https?:/.test(u); })[0] || '';
    var c = { design: ds[0] ? ds[0].id : undefined, title: ST.name, subtitle: SK.title.replace(/\n/g, ' '), greet: String(txt('kakao') || SK.kakao).split('\n').slice(0, 4), image: im,
      contact: { phone: ST.phone, address: ST.addr ? { street: ST.addr } : undefined }, menus: SK.item ? [{ n: SK.item.n, p: SK.item.p }] : undefined };
    return '/make/?copy=' + SsakaCodec.encode(c);
  }

  // ---------- 결과 8칸 ----------
  function card(n, icon, name, size, body) { return '<section class="card" id="c-' + n + '"><h3><span class="n">' + n + '</span>' + icon + ' ' + name + '<small>' + size + '</small></h3>' + body + '</section>'; }
  function ta(k, v, rows) { return '<textarea class="txt" data-t="' + k + '" rows="' + (rows || 6) + '" data-noauto>' + esc(v) + '</textarea>'; }
  function img(c) { return c ? c.toDataURL('image/jpeg', 0.85) : ''; }
  function paint() {
    var ttl = SK.title.replace(/\n/g, ' '), h = '';
    var bp = SK.blog.blocks.filter(function (b) { return b.t !== 'img'; }).slice(0, 3).map(function (b) { return b.t === 'h' ? '<b>■ ' + esc(b.text) + '</b>' : esc(b.text); }).join('\n');
    h += card(1, '📝', '네이버 블로그', '1편 · 사진 자리 ' + SK.blog.blocks.filter(function (b) { return b.t === 'img'; }).length,
      '<div class="txt"><b>' + esc(SK.blog.title) + '</b>\n\n' + bp + '\n…</div><div class="row"><button type="button" class="btn" data-a="blogCopy">📋 글 복사 (서식 그대로)</button><a class="btn ghost" href="https://m.blog.naver.com/" target="_blank" rel="noopener">블로그 열기</a></div><p class="note">블로그 앱 글쓰기에 붙여 넣고, [사진 n] 자리에 사진을 넣어 주세요.</p>');
    h += card(2, '📸', '인스타 게시물', '4:5 · 1080×1350', '<img class="pv" alt="인스타 게시물" src="' + img(OUT.ig) + '">' + ta('ig', SK.ig + '\n\n' + tagsLine(), 7) + '<div class="row"><button type="button" class="btn" data-a="igShare">📤 인스타로 보내기</button><button type="button" class="btn ghost" data-a="igSave">📥 그림 받기</button></div><div data-sns="ig"></div>');
    h += card(3, '🎬', '인스타 릴스', '9:16 · 약 ' + (OUT.M ? Math.round(OUT.M.total) : 15) + '초', '<canvas class="pv v" id="rCv" width="1080" height="1920"></canvas><div class="row"><button type="button" class="btn ghost" id="rPlay">▶ 미리보기</button><button type="button" class="btn" id="rBake">🎬 영상 만들기</button></div>'
      + '<video class="vid" data-vid controls playsinline hidden></video>' + ta('reel', ttl + '\n\n' + tagsLine(), 4) + '<div class="row" data-vbtn hidden><button type="button" class="btn" data-a="reelShare">📤 인스타 릴스로 보내기</button><button type="button" class="btn ghost" data-a="vSave">📥 영상 받기</button></div><div data-sns="reel"></div><p class="note">영상은 한 번만 구우면 4·5번(쇼츠·틱톡)에도 같이 써요.</p>');
    h += card(4, '▶️', '유튜브 쇼츠', '같은 영상 · 제목·설명', ta('yt', SK.yt.title + '\n\n' + SK.yt.desc, 5) + '<div class="row"><button type="button" class="btn" data-a="ytCopy">📋 제목·설명 복사</button><a class="btn ghost" href="https://m.youtube.com/" target="_blank" rel="noopener">유튜브 열기</a></div><div class="row" data-vbtn hidden><button type="button" class="btn ghost" data-a="vShare">📤 영상 보내기</button></div>');
    h += card(5, '🎵', '틱톡', '같은 영상 · 짧은 글', ta('tt', SK.tt + '\n' + (SK.tags || []).slice(0, 5).join(' '), 3) + '<div class="row"><button type="button" class="btn" data-a="ttCopy">📋 글 복사</button><a class="btn ghost" href="https://www.tiktok.com/upload" target="_blank" rel="noopener">틱톡 열기</a></div><div class="row" data-vbtn hidden><button type="button" class="btn ghost" data-a="vShare">📤 영상 보내기</button></div>');
    h += card(6, '👍', '페이스북', '1:1 · 1080×1080', '<img class="pv" alt="페이스북 홍보물" src="' + img(OUT.fb) + '">' + ta('fb', SK.fb + '\n\n' + tagsLine(), 6) + '<div class="row"><button type="button" class="btn" data-a="fbShare">📤 페이스북으로 보내기</button><a class="btn ghost" href="https://m.facebook.com/" target="_blank" rel="noopener">페이스북 열기</a></div><div data-sns="fb"></div>');
    h += card(7, '💬', '카톡 홍보 메시지', '2:1 그림 + 메시지', '<img class="pv" alt="카톡 미리보기 그림" src="' + img(OUT.kakao) + '">' + ta('kakao', SK.kakao, 5) + '<div class="row"><button type="button" class="btn" data-a="kShare">💬 카톡으로 보내기</button><a class="btn gold" id="kCard" href="#">💌 싸바카드로 만들기</a></div><p class="note">💌 싸바카드로 만들면 받은 분이 길찾기·전화·예약을 한 번에 눌러요.</p>');
    h += card(8, '📰', '카드뉴스', (OUT.news || []).length + '장 · 4:5', '<div class="strip">' + (OUT.news || []).map(function (x, i) { return '<img alt="카드뉴스 ' + (i + 1) + '" src="' + img(x.c) + '">'; }).join('') + '</div><p class="note">← 옆으로 넘겨 보세요</p><div class="row"><button type="button" class="btn" data-a="newsShare">📤 인스타로 ' + (OUT.news || []).length + '장 보내기</button><button type="button" class="btn ghost" data-a="newsSave">📥 받기</button></div><div data-sns="news"></div>');
    $('cards').innerHTML = h; $('out').hidden = false;
    $('kCard').href = cardLink();
    if (OUT.M) { OUT.M.frame($('rCv').getContext('2d'), Math.min(OUT.M.total - 0.01, (OUT.M.scenes[1] ? OUT.M.scenes[1].t0 + 1 : 1))); $('rPlay').onclick = playReel; $('rBake').onclick = function () { bakeReel(this); }; }
    else { $('rPlay').disabled = true; $('rBake').disabled = true; }
    snsMount();
    checks();
    setTimeout(function () { $('out').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 200);
    window.__oneDone = 1;
  }
  // 📣 E4·E5 싸바 공식 계정(인스타·페북·스레드·유튜브)에 바로 올리기 — 관리인(대표) 폰에만 단추가 생김 (손님 폰은 서버에 묻지도 않음)
  function snsMount() {
    var P = window.SavaSNSPost; if (!P) return;
    var nm = base(), Q = function (k) { return document.querySelector('[data-sns="' + k + '"]'); };
    P.mount(Q('ig'), function () { return fileOf(OUT.ig, nm + '-인스타.jpg').then(function (f) { return { files: [f], cap: txt('ig'), src: 'one-ig' }; }); }, '싸바 공식 계정에 이 그림 올리기');
    P.mount(Q('fb'), function () { return fileOf(OUT.fb, nm + '-페이스북.jpg').then(function (f) { return { files: [f], cap: txt('fb'), src: 'one-fb' }; }); }, '싸바 공식 계정에 이 그림 올리기');
    P.mount(Q('news'), function () { return SavaNews.files(OUT.news, nm).then(function (fs) { return { files: fs, cap: txt('ig'), src: 'one-news' }; }); }, '싸바 공식 계정에 ' + (OUT.news || []).length + '장 올리기');
    P.mount(Q('reel'), function () {
      if (!OUT.video) { toast('🎬 먼저 [영상 만들기]를 눌러 주세요'); return null; }
      if (!/mp4/.test(OUT.video.type)) { toast('이 폰은 MP4를 못 만들어 올릴 수 없어요 — [영상 받기]로 받아 주세요'); return null; }
      return { files: [OUT.video], cap: txt('reel'), src: 'one-reel' }; // 유튜브 제목 = 글 첫 줄 + #Shorts
    }, '싸바 공식 릴스·쇼츠·스레드에 올리기');
  }
  $('cards').addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, nm = base();
    if (a === 'blogCopy') return SavaBlog.copyRich(blogHtml(), blogText()).then(function () { toast('📋 블로그 글을 복사했어요 — 글쓰기에 붙여 넣으세요'); }, function () { copy(blogText()); });
    if (a === 'igShare') return fileOf(OUT.ig, nm + '-인스타.jpg').then(function (f) { share([f], txt('ig')); });
    if (a === 'igSave') return fileOf(OUT.ig, nm + '-인스타.jpg').then(function (f) { download([f]); });
    if (a === 'fbShare') return fileOf(OUT.fb, nm + '-페이스북.jpg').then(function (f) { share([f], txt('fb')); });
    if (a === 'kShare') return fileOf(OUT.kakao, nm + '-카톡.jpg').then(function (f) { share([f], txt('kakao')); });
    if (a === 'newsShare') return SavaNews.files(OUT.news, nm).then(function (fs) { share(fs, txt('ig')); });
    if (a === 'newsSave') return SavaNews.files(OUT.news, nm).then(download);
    if (a === 'ytCopy') return copy(txt('yt'));
    if (a === 'ttCopy') return copy(txt('tt'));
    if (a === 'reelShare') return OUT.video && share([OUT.video], txt('reel'));
    if (a === 'vShare') return OUT.video && share([OUT.video], '');
    if (a === 'vSave') return OUT.video && download([OUT.video]);
  });

  // ---------- 🧐 만들기 전·후 검수 (665 숏츠 검수 넓힘) ----------
  function checks() {
    var w = [], say = $('say').value;
    if (!PICS.length) w.push('넣은 사진이 없어서 홈페이지·플레이스 사진으로 만들었어요');
    else PICS.forEach(function (p, i) { if (Math.max(p.el.naturalWidth, p.el.naturalHeight) < 700) w.push((i ? i + 1 + '번' : '대표') + ' 사진이 작아요 — 그림이 흐릿할 수 있어요'); });
    if (SK.item && !SK.item.p && /메뉴|나왔/.test(say)) w.push(SK.item.n + ' 가격이 비어 있어요 — 한마디에 가격을 쓰면 그림에 크게 들어가요');
    if (!ST.addr) w.push('주소가 비어 있어요 — 카드뉴스 오시는 길·블로그 안내가 빠져요');
    if (!ST.phone) w.push('전화가 비어 있어요');
    (SK.scenes || []).forEach(function (l) { if (l.length > 16) w.push('릴스 자막 "' + l.slice(0, 10) + '…"이 길어서 글씨가 작아질 수 있어요'); });
    (OUT.newsWarn || []).forEach(function (x) { w.push('카드뉴스: ' + x); });
    var fails = STEPS.filter(function (x) { var d = $('pg-' + x[0]); return d && d.className === 'no'; }).map(function (x) { return x[1]; });
    if (fails.length) w.unshift(fails.join(' · ') + '을(를) 못 만들었어요 — [✨ 8가지 한 번에 만들기]를 다시 눌러 주세요');
    $('check').hidden = !w.length;
    $('check').innerHTML = '🧐 <b>올리기 전에 확인해 주세요</b><ul>' + w.slice(0, 8).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  // ---------- 시작 ----------
  $('go').addEventListener('click', build);
  $('again').addEventListener('click', function () { PICS = []; paintPics(); $('say').value = ''; $('out').hidden = true; $('prog').hidden = true; $('check').hidden = true; window.scrollTo({ top: 0, behavior: 'smooth' }); });
  $('exBtn').addEventListener('click', function (e) {
    e.preventDefault(); Object.keys(EX).forEach(function (k) { if (k !== 'pics' && k !== 'say') ST[k] = EX[k]; }); ST.slug = ''; keep('sava-one', ST); paintST();
    $('say').value = EX.say; PICS = []; addPics(EX.pics).then(build);
  });
  paintST(); paintPics();
  var q = new URLSearchParams(location.search), hp = (q.get('hp') || '').replace(/[^a-z0-9-]/g, '');
  if (hp) fetch('/api/hp/' + hp).then(function (r) { return r.json(); }).then(function (j) { if (j.ok && j.d) useHp(j.d, hp); }).catch(function () {});
  if (q.get('dbg') === '1') window.__one = { ST: ST, PICS: PICS, SK: function () { return SK; }, OUT: OUT, out: function () { return OUT; }, parseSay: parseSay, localSkel: localSkel, build: build, addPics: addPics };
})();
