/* ⚡ 네이버 플레이스 주소 → 싸바 홈페이지 초안 (651)
   SavaPlace.load(주소) → 서버(/api/placeauto)가 그 가게 한 곳만 읽은 자료
   SavaPlace.build(H, info, ind, skin, onStep) → 홈페이지 자료 D (사진은 폰에서 줄여 data:로 — 완성 때 싸바에 올라감)
   업주가 올린 사진·메뉴·영업시간만 씀. 손님 리뷰 사진·리뷰 글은 안 씀. 지어 쓴 글(큰 제목·소개)은 빨간 테로 '확인해 주세요' */
(function () {
  'use strict';
  var DAYS = ['월', '화', '수', '목', '금', '토', '일'];
  var KEEP = /Title$|^askSub$|^svcTitle$|^goodsTitle$|^subjTitle$|^bossTitle$|^galTitle$|^sigTitle$|^menuTitle$/; // 칸 제목은 그대로

  function load(u) {
    return fetch('/api/placeauto?u=' + encodeURIComponent(String(u || '').trim())).then(function (r) { return r.json(); });
  }
  function clean(s) { return String(s || '').replace(/[\u200b\u00a0]/g, ' ').replace(/[ \t]+/g, ' ').trim(); }
  function won(p) { p = clean(p); if (/^\d{3,}$/.test(p)) p = (+p).toLocaleString('ko-KR') + '원'; return p; }
  function noWon(p) { return won(p).replace(/원$/, ''); }

  // 영업시간: 같은 시간끼리 요일 묶기 → "매일 11:00 – 22:00 (15:00–17:00 쉬는 시간 · 라스트오더 21:30)"
  function hoursOf(H) {
    var list = (H || []).filter(function (h) { return h.s && h.e; });
    if (!list.length) return { hours: '', off: '' };
    var g = {}, order = [];
    list.forEach(function (h) { var k = h.s + ' – ' + h.e; if (!g[k]) { g[k] = []; order.push(k); } g[k].push(h.day); });
    var all = list.length === 1 && list[0].day === '매일';
    var txt = order.map(function (k) {
      var ds = g[k].filter(function (d) { return DAYS.indexOf(d) > -1; }).sort(function (a, b) { return DAYS.indexOf(a) - DAYS.indexOf(b); });
      if (all || ds.length === 7 || order.length === 1 && !ds.length) return '매일 ' + k;
      if (order.length === 1 && ds.length >= 5) return '매일 ' + k;
      return span(ds) + ' ' + k;
    }).join(' · ');
    var b = list.filter(function (h) { return h.brk && h.brk.length; })[0], l = list.filter(function (h) { return h.last; })[0];
    var more = [];
    if (b) more.push(b.brk[0][0] + '–' + b.brk[0][1] + ' 쉬는 시간');
    if (l) more.push('라스트오더 ' + l.last);
    if (more.length) txt += ' (' + more.join(' · ') + ')';
    var have = {}; list.forEach(function (h) { have[h.day] = 1; });
    var off = all ? '' : DAYS.filter(function (d) { return !have[d]; });
    var off2 = list.filter(function (h) { return /휴무|정기/.test(h.note || ''); }).map(function (h) { return h.day; });
    off = (Array.isArray(off) ? off : []).concat(off2);
    return { hours: txt, off: off.length && off.length < 7 ? off.join('·') + '요일 쉼' : '' };
  }
  // 이어진 요일은 '월–금'처럼
  function span(ds) {
    var idx = ds.map(function (d) { return DAYS.indexOf(d); }), out = [], i = 0;
    while (i < idx.length) { var j = i; while (j + 1 < idx.length && idx[j + 1] === idx[j] + 1) j++; out.push(j - i >= 2 ? DAYS[idx[i]] + '–' + DAYS[idx[j]] : idx.slice(i, j + 1).map(function (n) { return DAYS[n]; }).join('·')); i = j + 1; }
    return out.join('·');
  }
  // 도로명 주소 → 주소 + 건물·층
  function splitAddr(road) {
    road = clean(road);
    var m = /^(.*?(?:로|길)\s*\d+(?:-\d+)?)\s+(.+)$/.exec(road);
    return m ? [m[1], m[2]] : [road, ''];
  }
  function dongOf(info) {
    var m = /(\S+?동)\d*가?\s/.exec((info.addr || '') + ' ') || /(\S+?(?:동|읍|면))\s/.exec((info.road || '') + ' ');
    return m ? m[1].replace(/\d+가$/, '') : '';
  }
  function firstLines(desc, n, max) {
    var t = clean(String(desc || '').replace(/\n+/g, ' ')).replace(/([.!?。])\s+/g, '$1\n').split('\n').filter(function (x) { return x.length > 6; });
    var out = ''; for (var i = 0; i < t.length && i < n; i++) { if ((out + t[i]).length > max) break; out += (out ? ' ' : '') + t[i]; }
    return out || clean(desc).slice(0, max);
  }
  function storyOf(desc) { return String(desc || '').replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, 900); }

  var AMAP = [[/주차|발렛/, 'park'], [/무선|와이파이|wifi/i, 'wifi'], [/단체/, 'group'], [/룸|별실|개별/, 'room'], [/포장/, 'takeout'], [/배달/, 'deliv'], [/예약/, 'resv'], [/반려/, 'pet'], [/유아|키즈|아이/, 'kids'], [/휠체어|장애인/, 'wheel']];
  function amenOf(info) {
    var a = [];
    (info.conv || []).forEach(function (c) { AMAP.forEach(function (m) { if (m[0].test(c) && a.indexOf(m[1]) < 0) a.push(m[1]); }); });
    (info.pay || []).forEach(function (p) { if (/제로페이/.test(p) && a.indexOf('zero') < 0) a.push('zero'); if (/지역화폐/.test(p) && a.indexOf('gift') < 0) a.push('gift'); });
    return a;
  }
  function faqOf(info, h, ind) {
    var f = [], c = (info.conv || []).join(' ');
    var place = ind === 'academy' ? '학원' : '가게';
    if (/예약/.test(c) || info.book) f.push(['예약할 수 있나요?', '네. ' + (info.book ? '네이버 예약이나 ' : '') + '전화, [예약·문의]로 남겨 주세요.']);
    if (/주차/.test(c)) f.push(['주차할 수 있나요?', info.park ? clean(info.park.split('\n').filter(function (x) { return /주차/.test(x); })[0] || '네, 주차할 수 있어요.').slice(0, 90) : '네, 주차할 수 있어요.']);
    if (/쉬는 시간/.test(h.hours)) { var m = /(\d\d:\d\d)–(\d\d:\d\d) 쉬는/.exec(h.hours); if (m) f.push(['쉬는 시간이 있나요?', m[1] + '부터 ' + m[2] + '까지 쉬어요.']); }
    if (/라스트오더/.test(h.hours)) { var l = /라스트오더 (\d\d:\d\d)/.exec(h.hours); if (l) f.push(['마지막 주문은 몇 시예요?', l[1] + '까지 받아요.']); }
    if (/단체/.test(c)) f.push(['단체로 가도 되나요?', '네. 인원과 시간을 [예약·문의]로 남겨 주시면 자리를 준비해 드려요.']);
    if (/포장/.test(c)) f.push(['포장 되나요?', '네, 포장돼요. 전화로 미리 주문하시면 빨라요.']);
    if (info.way) f.push(['어떻게 찾아가요?', info.way + ' 거리에 있는 ' + place + '예요.']);
    return f.slice(0, 6);
  }
  function skinFor(info, ind) {
    var c = info.cat || '';
    if (ind === 'food') return /카페|커피|디저트/.test(c) ? 'fa' : /베이커리|빵|제과|케이크|도넛/.test(c) ? 'fb' : 'fe';
    if (ind === 'beauty') return /네일|속눈썹/.test(c) ? 'bb' : /피부|에스테틱|왁싱|두피/.test(c) ? 'bc' : /바버|남성/.test(c) ? 'bd' : 'ba';
    if (ind === 'shop') return /화장품|향수/.test(c) ? 'sa' : /액세서리|주얼리|귀금속/.test(c) ? 'sb' : /의류|옷|패션/.test(c) ? 'sc' : 'sd';
    return 'b';
  }

  // 사진: 싸바 서버를 거쳐 받아(캔버스에 쓰려고) 폰에서 줄임 → data:image/jpeg
  var CACHE = {};
  function px(u) { return '/api/placeauto?img=' + encodeURIComponent(u); }
  function shrinkUrl(u, max, q) {
    var k = u + '|' + max; if (CACHE[k]) return CACHE[k];
    CACHE[k] = new Promise(function (ok) {
      var img = new Image(); img.crossOrigin = 'anonymous';
      var t = setTimeout(function () { ok(''); }, 20000);
      img.onload = function () {
        clearTimeout(t);
        try {
          var w = img.naturalWidth, h = img.naturalHeight, r = Math.min(1, max / Math.max(w, h));
          if (w < 120 || h < 120) { ok(''); return; } // 아주 작은 그림(로고 조각 등)은 뺌
          var c = document.createElement('canvas'); c.width = Math.round(w * r); c.height = Math.round(h * r);
          var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
          ok(c.toDataURL('image/jpeg', q));
        } catch (e) { ok(''); }
      };
      img.onerror = function () { clearTimeout(t); ok(''); };
      img.src = px(u);
    });
    return CACHE[k];
  }
  function many(list, max, q, onStep) { // 4개씩 나눠 받기
    var out = new Array(list.length), i = 0, done = 0;
    return new Promise(function (ok) {
      if (!list.length) { ok(out); return; }
      function next() {
        if (i >= list.length) return;
        var j = i++;
        shrinkUrl(list[j], max, q).then(function (d) { out[j] = d; done++; if (onStep) onStep(done, list.length); if (done === list.length) ok(out); else next(); });
      }
      for (var k = 0; k < 4; k++) next();
    });
  }

  function build(H, info, ind, skin, onStep) {
    var d = H.fresh(ind, skin);
    // 예시는 모두 비움 (칸 제목만 남김) — 빈 칸은 손님 화면에서 저절로 빠짐
    Object.keys(d).forEach(function (k) {
      if (k === 'ind' || k === 'skin' || k === 'v' || k === 'mt' || k === 'links' || k === 'pay' || k === 'np') return;
      if (KEEP.test(k) && typeof d[k] === 'string') return;
      if (typeof d[k] === 'string') d[k] = ''; else if (Array.isArray(d[k]) && k !== 'photos') d[k] = [];
    });
    d.photos = [0, 1, 2, 3, 4, 5].map(function () { return { u: '', c: '' }; });
    d.album = []; d.mpic = []; d.amen = []; d.news = []; d.rv = []; d.video = [];
    var nm = clean(info.name), menus = (info.menus || []).filter(function (m) { return m.n; });
    var pop = menus.filter(function (m) { return m.pop; }).concat(menus.filter(function (m) { return !m.pop; }));
    var h = hoursOf(info.hours), ad = splitAddr(info.road || info.addr), dong = dongOf(info);
    d.name = nm; d.phone = clean(info.phone); d.addr = ad[0]; d.addr2 = ad[1]; d.way = clean(info.way);
    d.hours = h.hours; d.off = h.off;
    if ('park' in d || info.park) d.park = clean(String(info.park || '').replace(/\n+/g, ' ')).slice(0, 200);
    d.story = storyOf(info.desc);
    d.amen = amenOf(info);
    d.faq = faqOf(info, h, ind);
    d.links = d.links || {}; ['home', 'youtube', 'blog', 'insta', 'cafe', 'kakao'].forEach(function (k) { d.links[k] = (info.links || {})[k] || ''; });
    d.pay = d.pay || { link: '', store: '', book: '', bank: '' }; if (info.book) d.pay.book = info.book;
    d.np = { url: info.url || '' }; // 650 네이버 플레이스 탭
    var cat = clean(info.cat), m1 = pop[0] && pop[0].n, m2 = pop[1] && pop[1].n, names = pop.slice(0, 3).map(function (m) { return m.n; });
    d.kick = [dong, cat].filter(Boolean).join(' · ');
    var lead = firstLines(info.desc, 1, 46);
    var ex = ['kick', 'title', 'sub'];
    if (ind === 'food') {
      d.title = m1 ? (m2 ? m1 + '부터 ' + m2 + '까지,\n정성껏 차립니다' : m1 + ',\n정성껏 차립니다') : nm + ',\n정성껏 차립니다';
      d.sub = (names.length ? names.join(' · ') + '\n' : '') + (lead || (d.way ? d.way : ''));
      d.sig = pop.slice(0, 4).map(function (m) { return [m.n, m.d, won(m.p)]; });
      d.menu = menus.map(function (m) { return [m.c || '메뉴', m.n, noWon(m.p)]; }).slice(0, 30);
      if ('vt' in d) d.vt = nm.replace(/\s.*$/, '').slice(0, 4);
      if ('sigSub' in d) { d.sigSub = lead; if (lead) ex.push('sigSub'); }
    } else if (ind === 'beauty') {
      var st = (info.styles || [])[0] || m1 || cat;
      d.title = st + '\n잘하는 ' + (cat || '우리 가게');
      d.sub = (info.styles && info.styles.length ? info.styles.slice(0, 3).join(' · ') : names.join(' · ')) + '\n예약하고 오시면 기다림 없이';
      d.lead = lead; if (lead) ex.push('lead');
      d.svc = pop.slice(0, 6).map(function (m) { return [m.c, m.n, m.d, won(m.p)]; });
      d.menu = menus.map(function (m) { return [m.c || '시술', m.n, noWon(m.p)]; }).concat((info.addPrice || []).map(function (a) { return ['추가', '기장 추가 (' + a[0] + ')', noWon(a[1])]; })).slice(0, 30);
      d.staff = (info.staff || []).map(function (s) { return [s.n, '', s.d]; }).slice(0, 6);
    } else if (ind === 'shop') {
      d.title = nm + '\n새로 들어온 상품';
      d.sub = (names.length ? names.join(' · ') : cat) + '\n' + (lead || '');
      d.lead = lead; if (lead) ex.push('lead');
      d.goods = pop.slice(0, 20).map(function (m) { return [m.c, m.n, m.d, won(m.p), '', '']; });
    } else {
      d.title = (m1 || cat || '수업') + ',\n' + nm + '에서 시작하세요';
      d.sub = (names.length ? names.join(' · ') + '\n' : '') + (lead || '');
      d.subj = pop.slice(0, 8).map(function (m) { return [m.n, m.d || m.c, m.p ? won(m.p) : '모집 중']; });
    }
    if (!d.sub.trim()) ex.splice(ex.indexOf('sub'), 1);
    d.ex = ex; // 자동으로 쓴 글: 빨간 테로 '확인해 주세요'

    // ---- 사진 ----
    var biz = (info.photos || []).filter(function (p) { return p.k === 'business'; }).sort(function (a, b) { return /\.png/i.test(a.u) - /\.png/i.test(b.u); }) /* 로고(png)는 뒤로 */, sty = (info.photos || []).filter(function (p) { return p.k === 'style'; });
    var mph = pop.filter(function (m) { return m.u; });
    var want = []; function W(u) { if (u && want.indexOf(u) < 0) want.push(u); return u; }
    // 디자인 사진 6칸: 0 대표(가게) · 1~3 메뉴·스타일 · 4~5 가게·메뉴
    var slot = [];
    var lead0 = biz[0] ? biz[0].u : (sty[0] || mph[0] || {}).u;
    slot[0] = [lead0, biz[0] ? nm : (sty[0] ? sty[0].t : (mph[0] || {}).n)];
    var rest = (ind === 'beauty' ? sty.map(function (p) { return [p.u, p.t]; }) : []).concat(mph.map(function (m) { return [m.u, m.n]; })).filter(function (x) { return x[0] !== lead0; });
    var bz = biz.slice(1).map(function (p) { return [p.u, p.t || nm]; });
    slot[1] = rest[0]; slot[2] = rest[1]; slot[3] = rest[2];
    slot[4] = bz[0] || rest[3]; slot[5] = bz[1] || rest[4] || rest[3];
    slot.forEach(function (s) { if (s) W(s[0]); });
    // 사진 메뉴 카드(items): 사진 있는 메뉴 먼저, 16개까지
    var items = [];
    if (ind === 'beauty') sty.forEach(function (p) { items.push(['인기 스타일', p.t || '스타일', '', '', '인기', W(p.u), '']); });
    pop.slice(0, 24).forEach(function (m) { if (items.length < 16) items.push([m.c || (ind === 'beauty' ? '시술' : ind === 'academy' ? '강좌' : ind === 'shop' ? '상품' : '대표 메뉴'), m.n, m.d, won(m.p), m.pop && items.length < 4 ? '인기' : '', m.u ? W(m.u) : '', '']); });
    d.items = items;
    // 사진첩: 가게 사진 + 메뉴 사진 (16장까지)
    var alb = biz.map(function (p) { return [p.u, p.t || nm]; }).concat(mph.map(function (m) { return [m.u, m.n]; })).slice(0, 16);
    alb.forEach(function (a) { W(a[0]); });
    var boards = (info.menuImgs || []).slice(0, 4);
    var step = function (n, t) { if (onStep) onStep(n, t); };
    return many(want, 1280, 0.82, step).then(function (got) {
      var map = {}; want.forEach(function (u, i) { map[u] = got[i] || ''; });
      slot.forEach(function (s, i) { if (s && map[s[0]]) d.photos[i] = { u: map[s[0]], c: clean(s[1] || '') }; });
      d.items = d.items.map(function (r) { r[5] = r[5] ? map[r[5]] || '' : ''; return r; });
      d.album = alb.map(function (a) { return { u: map[a[0]] || '', c: clean(a[1] || '') }; }).filter(function (p) { return p.u; });
      return many(boards, 1800, 0.85).then(function (bd) {
        d.mpic = bd.filter(Boolean).map(function (u, i) { return { u: u, c: '메뉴판 ' + (i + 1) }; });
        d.from = 'place'; // 플레이스에서 시작한 홈페이지 (화면 안내용)
        return d;
      });
    });
  }
  // 불러온 자료 한 줄 요약
  function sumOf(info) {
    var ph = (info.photos || []).length + (info.menus || []).filter(function (m) { return m.u; }).length;
    return { menus: (info.menus || []).length, photos: ph, boards: (info.menuImgs || []).length, hours: !!hoursOf(info.hours).hours };
  }
  window.SavaPlace = { load: load, build: build, skinFor: skinFor, sumOf: sumOf, hoursOf: hoursOf, splitAddr: splitAddr };
})();
