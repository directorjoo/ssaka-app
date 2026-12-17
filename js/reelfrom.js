/* 640 (12-15 대표님 ㅇㅋ): 싸바카드·홈페이지 내용 → 숏츠(reel/) 자동 완성
   카드 완성 화면 [🎬 이 카드로 숏츠] · 홈페이지 완성 화면 [🎬 이 홈페이지로 숏츠] · 숏츠 화면 [📂 내가 만든 것에서 가져오기] 가 같이 씀.
   만든 내용(사진·메뉴·가격·일시·장소·회비·전화·주소)을 숏츠 틀 하나에 맞춰 'sava-reel' 에 넣고 /reel/ 로 감.
   틀: shop(A 가게 소개) · menu(B 메뉴·상품·할인) · meet(C 모임 카운트다운) · academy(D 원생 모집) */
(function (global) {
  'use strict';
  function s(v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n || 60); }
  function won(p) { p = s(p, 20); if (!p) return ''; if (/^[\d,]+$/.test(p)) return p.replace(/\B(?=(\d{3})+(?!\d))/g, ',').replace(/,{2,}/g, ',') + '원'; return p; }
  function url(u) { return typeof u === 'string' && /^(https?:\/\/|\/)/.test(u) ? u : ''; }
  function uniq(a) { return a.filter(function (u, i) { return u && a.indexOf(u) === i; }).slice(0, 20); } // 12-16: 30·60초 숏츠라 사진 20장까지
  function region(addr) { var m = String(addr || '').match(/([가-힣]+[동읍면])(?:\s|\d|$)/); return m ? m[1] : ''; }
  function st(n, t) { return n && t ? n + (/^[년개명%회]/.test(t) ? '' : ' ') + t : ''; }
  function shortLink(u) { try { var x = new URL(u, location.origin); if (/^(www\.)?(sava|saba)\.kr$/.test(x.hostname) || x.origin === location.origin) { var p = x.pathname.replace(/\/$/, ''); if (/^\/[a-z0-9-]{3,30}$/.test(p)) return 'sava.kr' + p; } } catch (e) {} return ''; }

  // ---- 싸바카드 → 숏츠 ----
  function fromCard(k, link) {
    k = k || {}; var ct = k.contact || {}, addr = (ct.address && ct.address.street) || '';
    var imgs = uniq([url(k.image)].concat((k.gallery || []).map(url)).concat((k.menus || []).map(function (m) { return url(m.i); })));
    var body = (k.body || []).map(function (x) { return s(String(x).replace(/^[•·\-\s]+/, ''), 30); }).filter(Boolean);
    var meet = !!k.meet || k.template === 'club';
    var o = { tpl: meet ? 'meet' : 'shop', title: s(k.title || ct.name, 24), phone: s(ct.phone, 20), addr: s(addr || (k.place && k.place.name), 40), images: imgs, from: 'card' };
    if (meet) {
      var fee = ((k.info || []).filter(function (x) { return x && x.k === '회비'; })[0] || {}).v || '';
      o.subtitle = s(ct.org, 24); o.when = s(k.subtitle, 30); o.place = s(k.place && k.place.name, 30); o.fee = s(fee, 20);
      o.hook = ''; o.lines = body.slice(0, 5); o.link = s(link, 300); o.cardLink = 1;
    } else {
      o.subtitle = s(k.subtitle, 40); o.hook = '';
      o.items = (k.menus || []).slice(0, 12).map(function (m) { return { n: s(m.n, 20), p: m.p ? won(m.p) : '', i: url(m.i) }; });
      o.lines = body.slice(0, 6); o.hours = ''; o.region = region(addr); o.link = '';
    }
    return o;
  }

  // ---- 싸바 홈페이지 → 숏츠 ----
  function fromHp(d, id) {
    d = d || {}; var ph = (d.photos || []).map(function (p) { return url(p && p.u); });
    var caps = (d.photos || []).map(function (p) { return s(p && p.c, 24); });
    var o = { title: s(d.name, 24), phone: s(d.phone, 20), addr: s(d.addr, 40), link: id ? 'sava.kr/' + id : '', hours: s([d.hours, d.off ? d.off + ' 쉼' : ''].filter(Boolean).join(' · '), 50), region: region(d.addr), from: 'hp' };
    var hook = s(String(d.title || '').replace(/\n/g, ' '), 30);
    // 12-16: 사진첩(album)·사진 메뉴(items) 사진과 손님 후기(rv)까지 숏츠로
    var alb = (d.album || []).map(function (p) { return url(p && p.u); }), ipics = (d.items || []).map(function (r) { return url(r && r[5]); });
    o.revs = (d.rv || []).slice(0, 6).map(function (r) { return [s(r && r[0], 60), s(r && r[1], 12)]; }).filter(function (r) { return r[0]; });
    function photoItems() { return (d.items || []).filter(function (r) { return r && r[1]; }).slice(0, 12).map(function (r) { return { n: s(r[1], 20), p: won(r[3]), i: url(r[5]) }; }); }
    function capLines(from) { return caps.slice(from).filter(function (c) { return c && !/^(대표 사진|상품 사진|시술 사진|작품 사진|브랜드 사진|매장)$/.test(c); }).slice(0, 3); }
    if (d.ind === 'academy') {
      o.tpl = 'academy'; o.subtitle = s(d.kick, 24); o.hook = hook; o.period = '';
      o.info = (d.subj || []).slice(0, 3).map(function (x) { return [s(x[0], 18), s(x[1], 24)]; });
      o.lines = [d.bossTitle, st(d.stat1n, d.stat1t), st(d.stat2n, d.stat2t)].map(function (x) { return s(x, 24); }).filter(Boolean).slice(0, 2);
      o.images = uniq([ph[1], ph[0], ph[2], ph[3], ph[4], ph[5]].concat(alb));
      o.info = (d.subj || []).slice(0, 6).map(function (x) { return [s(x[0], 18), s(x[1], 24)]; });
    } else if (d.ind === 'shop') {
      o.tpl = 'menu'; o.subtitle = s(d.kick, 30); o.hook = s((d.bn && d.bn[0] && d.bn[0][0]) || '', 16) || '이번 주 추천';
      o.items = (d.goods || []).slice(0, 12).map(function (g, i) { return { n: s(g[1], 20), p: won(g[3]), o: won(g[4]), i: i < 4 ? ph[i + 1] || '' : '' }; });
      o.info = (d.bn || []).slice(0, 3).map(function (b) { return [s(b[0], 14), s(String(b[1] || '').replace(/\|/g, ' '), 20)]; }).filter(function (x) { return x[0] || x[1]; });
      o.lines = []; o.images = uniq([ph[0], ph[1], ph[2], ph[3], ph[4], ph[5]].concat(ipics, alb));
    } else {
      o.tpl = 'shop'; o.subtitle = s(d.kick, 30); o.hook = hook;
      var list = d.ind === 'beauty' ? (d.svc || []).map(function (x) { return [x[1], x[3]]; }) : (d.sig || []).map(function (x) { return [x[0], x[2]]; });
      o.items = list.slice(0, 12).map(function (x, i) { return { n: s(x[0], 20), p: won(x[1]), i: i < 3 ? ph[i + 1] || '' : '' }; });
      var pi = photoItems(); if (pi.length) pi.forEach(function (x) { if (!o.items.some(function (y) { return y.n === x.n; })) o.items.push(x); }); o.items = o.items.slice(0, 12);
      if (o.items.length < 3 && d.menu && d.menu.length) d.menu.slice(0, 12 - o.items.length).forEach(function (m) { if (m && m[1]) o.items.push({ n: s(m[1], 20), p: won(m[2]), i: '' }); });
      o.lines = capLines(3); o.images = uniq([ph[0], ph[5], ph[1], ph[2], ph[3], ph[4]].concat(ipics, alb));
    }
    return o;
  }

  // 숏츠 화면으로 — 사진이 바뀌면 예전 AI 장면은 뺌
  function go(o) {
    try {
      var old = JSON.parse(localStorage.getItem('sava-reel') || '{}');
      if (JSON.stringify(old.images || []) !== JSON.stringify(o.images || [])) { localStorage.removeItem('sava-reel-ai'); localStorage.removeItem('sava-reel-job'); }
      o.fromNew = 1; localStorage.setItem('sava-reel', JSON.stringify(o));
      var nr = JSON.parse(localStorage.getItem('sava-reel-nar') || '{}'); localStorage.setItem('sava-reel-nar', JSON.stringify({ lines: [], voice: nr.voice || 'off' })); // 다른 내용이면 예전 대본은 맞지 않음 (목소리 고른 건 그대로)
    } catch (e) {}
    location.href = '/reel/';
  }
  // 12-17: 같은 내용으로 인스타 카드뉴스(/news/)
  function news(o) { try { o.fromNew = 1; localStorage.setItem('sava-news', JSON.stringify(o)); } catch (e) {} location.href = '/news/'; }
  global.SavaReelFrom = { card: fromCard, hp: fromHp, go: go, news: news, won: won, shortLink: shortLink };
})(typeof window !== 'undefined' ? window : globalThis);
