/* 📅 매주 자동 올리기 — 홈페이지 내용(D)으로 이번 주 그림 3장 + 글 만들기
   주마다 바뀜: 이야기 4가지(가게 소개 → 대표 메뉴 → 이번 달 이야기 → 오시는 길) × 그림 모양 3가지(간판형 · 띠 제목형 · 메뉴 카드형)
   사장님 폰(첫 결과 미리보기)과 매주 자동(GitHub Actions 의 /auto/render.html)이 같은 것을 씀
   SavaAuto.make(D, slug, n) → Promise<{ theme, style, cap, blog, canv:{feed,story,kakao} }>   · 그림은 js/snsauto.js */
(function () {
  'use strict';
  var THEMES = [{ k: 'intro', n: '가게 소개' }, { k: 'menu', n: '대표 메뉴' }, { k: 'month', n: '이번 달 이야기' }, { k: 'way', n: '오시는 길' }];
  var STY = ['sign', 'menu', 'band'];
  var c1 = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  function area(addr) { var m = /(\S+?)(구|군|시)\s/.exec(String(addr || '') + ' '); return m ? m[1].replace(/^(서울|부산|대구|인천|광주|대전|울산|세종)(특별시|광역시)?$/, '') : ''; }
  var WORD = { food: ['맛집', '식당'], beauty: ['미용실', '뷰티'], academy: ['학원', '공부'], shop: ['쇼핑', '선물'] };
  // 달마다 한 줄 (모든 업종에 맞게 두루)
  var MONTH = {
    1: '새해 첫 달, 올해도 반갑게 맞이할게요', 2: '설 연휴 앞뒤로 영업시간을 미리 확인해 주세요', 3: '새 학기·새 출발, 봄맞이 준비했어요',
    4: '꽃 피는 4월, 나들이 길에 들러 주세요', 5: '가정의 달, 가족과 함께 오세요', 6: '초여름, 시원하게 준비했어요',
    7: '한여름 더위, 쉬어 가세요', 8: '휴가철에도 문 열어요', 9: '선선한 가을, 추석 앞뒤 영업 안내 확인해 주세요',
    10: '가을이 깊어 가는 10월, 좋은 날 함께해요', 11: '한 해 마무리 준비, 단골 손님 고맙습니다', 12: '연말 모임·송년회, 미리 예약해 주세요'
  };
  function menuRows(D) {
    var ind = D.ind || 'food', src = ind === 'beauty' ? D.svc : ind === 'shop' ? D.goods : ind === 'academy' ? D.subj : D.sig, out = [];
    (src || []).forEach(function (r) {
      var nm = r[ind === 'academy' || ind === 'food' ? 0 : 1], pr = r[ind === 'academy' || ind === 'food' ? 2 : 3];
      if (nm) out.push([c1(nm), c1(pr)]);
    });
    (D.items || []).forEach(function (r) { if (r && r[1] && !out.some(function (m) { return m[0] === c1(r[1]); })) out.push([c1(r[1]), c1(r[3])]); });
    (D.menu || []).forEach(function (r) { if (r && r[1] && !out.some(function (m) { return m[0] === c1(r[1]); })) out.push([c1(r[1]), c1(r[2])]); });
    return out.slice(0, 4);
  }
  function caption(D, slug, n) {
    var ind = D.ind || 'food', w = WORD[ind] || WORD.food, name = c1(D.name) || '우리 가게', ar = area(D.addr);
    var addr = c1((D.addr || '') + ' ' + (D.addr2 || '')), t = THEMES[n % 4].k, L = [], mo = new Date(Date.now() + 9 * 3600e3).getUTCMonth() + 1;
    var head = '📍 ' + (ar ? ar + ' ' : '') + name + (D.kick ? ' · ' + c1(D.kick) : '');
    L.push(head, '');
    if (t === 'intro') {
      if (D.title) L.push(c1(D.title));
      String(D.sub || '').split('\n').map(c1).filter(Boolean).slice(0, 3).forEach(function (x) { L.push(x); });
    } else if (t === 'menu') {
      L.push(ind === 'academy' ? '📚 모집 중인 강좌' : ind === 'beauty' ? '✂️ 시술 · 가격' : ind === 'shop' ? '🛍️ 추천 상품' : '🍽️ 이번 주 추천 메뉴');
      menuRows(D).forEach(function (m) { L.push('· ' + m[0] + (m[1] ? '  ' + m[1] : '')); });
    } else if (t === 'month') {
      L.push('🗓️ ' + mo + '월 이야기', MONTH[mo]);
      if (D.ann) L.push('📢 ' + c1(D.ann));
      if (D.promo) L.push('🎁 ' + c1(D.promo).replace(/\n/g, ' '));
    } else {
      L.push('🚶 오시는 길');
      if (addr) L.push(addr);
      if (D.way) L.push(c1(D.way));
      if (D.park) L.push('🅿️ ' + c1(D.park).slice(0, 80));
      var rv = (D.rv || []).filter(function (r) { return r && r[0]; })[0];
      if (rv) L.push('', '⭐ 손님 한마디: "' + c1(rv[0]).slice(0, 70) + '"');
    }
    L.push('');
    if (D.hours) L.push('🕒 ' + c1(D.hours));
    if (D.phone) L.push('📞 ' + c1(D.phone));
    L.push("🗺️ 네이버지도에서 '" + name + "' 검색");
    if (slug) L.push('🔗 sava.kr/' + slug);
    L.push('');
    var tag = function (s) { return '#' + String(s).replace(/[^0-9A-Za-z가-힣]/g, ''); };
    var tags = [tag(name)];
    if (ar) tags.push(tag(ar + w[0]), tag(ar + w[1]));
    tags.push(tag(w[0]));
    if (D.kick) c1(D.kick).split(/[·,/]/).map(c1).filter(function (x) { return x && x.length <= 10; }).slice(0, 2).forEach(function (x) { tags.push(tag(x)); });
    tags.push('#싸바', '#sava');
    L.push(tags.filter(function (x, i, a) { return x.length > 1 && a.indexOf(x) === i; }).join(' '));
    return L.join('\n');
  }
  // 네이버 블로그·플레이스 소식용: 제목 한 줄 + 같은 글 (해시태그 줄 빼고)
  function blog(D, cap, n) {
    var name = c1(D.name) || '우리 가게', ar = area(D.addr);
    var title = (ar ? ar + ' ' : '') + name + ' — ' + THEMES[n % 4].n + (D.kick ? ' (' + c1(D.kick) + ')' : '');
    return { title: title, body: cap.split('\n').filter(function (l) { return !/^#/.test(l); }).join('\n').trim() };
  }
  function jpg(c, q) { return c.toDataURL('image/jpeg', q || 0.86); }
  function make(D, slug, n) {
    n = +n || 0;
    var s = window.SavaSNS.data(D, slug), style = STY[n % 3], size = {};
    window.SavaSNS.SIZES.forEach(function (z) { size[z.k] = z; });
    if (THEMES[n % 4].k === 'month' && D.promo) s.kick = c1(D.promo).slice(0, 24);
    var cap = caption(D, slug, n);
    return Promise.all(['feed', 'story', 'kakao'].map(function (k) { return window.SavaSNS.draw(s, size[k], style); })).then(function (cs) {
      return { theme: THEMES[n % 4], style: style, cap: cap, blog: blog(D, cap, n), canv: { feed: cs[0], story: cs[1], kakao: cs[2] } };
    });
  }
  window.SavaAuto = { THEMES: THEMES, make: make, caption: caption, blog: blog, jpg: jpg };
})();
