/* 649 네이버 플레이스 연결 탭 — 카드(render.js)·홈페이지(hp.js)가 같이 씀
   SavaNPlace.links(주소, 가게 이름, 주소 글) → { home, tabs:[[이름, 그림, 주소]…] } 또는 null
   플레이스 주소(m.place·pcmap·map.naver.com/…/place/번호)면 탭마다 바로 가기, naver.me 짧은 주소는 그 주소 하나,
   주소가 없으면 가게 이름·주소로 네이버 지도 검색 (한 단추) */
(function () {
  'use strict';
  function parse(u) {
    u = String(u || '').trim();
    var m = /^https?:\/\/(?:m\.|pcmap\.)?place\.naver\.com\/([a-z]+)\/(\d{4,})/i.exec(u);
    if (m) return { type: m[1].toLowerCase(), id: m[2] };
    m = /^https?:\/\/(?:m\.)?map\.naver\.com\/.*?(?:place\/|[?&](?:place|pinId)=)(\d{4,})/i.exec(u);
    if (m) return { type: 'place', id: m[1] };
    return null;
  }
  // ind: 업종 말(메뉴/시술/상품/과정) — 메뉴 탭 이름
  function links(u, name, addr, item, book) {
    u = String(u || '').trim();
    var p = parse(u), T = [];
    if (p) {
      var b = 'https://m.place.naver.com/' + p.type + '/' + p.id + '/';
      T = [['리뷰', '⭐', b + 'review/visitor'], [item || '메뉴', '📋', b + 'menu/list'], ['사진', '📷', b + 'photo'], ['지도', '📍', b + 'location']];
      if (book) T.push(['예약', '📅', book]);
      return { home: b + 'home', tabs: T, exact: 1 };
    }
    if (/^https:\/\/\S+$/.test(u) && /naver\.(me|com)/i.test(u)) return { home: u, tabs: book ? [['예약', '📅', book]] : [], exact: 0 };
    var q = String((name || '') + ' ' + (addr || '')).replace(/\s+/g, ' ').trim();
    if (!name) return null;
    return { home: 'https://map.naver.com/p/search/' + encodeURIComponent(q), tabs: book ? [['예약', '📅', book]] : [], exact: 0, search: 1 };
  }
  window.SavaNPlace = { parse: parse, links: links };
})();
