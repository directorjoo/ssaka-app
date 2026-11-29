/* 싸바 — 카톡방에 올렸던 모임 공지 글을 붙여넣으면 카드 칸을 자동으로 채움
 * SsakaNotice.parse(text) → { title, subtitle, body[], place, stops[], account, fee, pre[] }
 * 카톡 말풍선에서 줄이 접혀 복사돼도 읽히도록, 줄을 이어 붙인 글에서도 한 번 더 찾음.
 */
(function (global) {
  var BANK = '(카카오\\s*뱅크|케이\\s*뱅크|토스\\s*뱅크|KB\\s*국민|국민|신한|우리|하나|농협|NH|기업|IBK|SC\\s*제일|제일|우체국|새마을\\s*금고|새마을|신협|수협|부산|대구|광주|전북|경남|제주|씨티|[가-힣]{1,4}은행)';
  var DAYS = '월화수목금토일';
  function sq(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function hhmm(h, m) { h = +h; m = +(m || 0); return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }

  function parse(raw, inner) {
    var text = String(raw || '').replace(/\r/g, '');
    // 11-26: 카톡 '참석자 이어가기'·'참석 현황' 같은 머리말도 명단 시작으로
    var cut = text.search(/참석\s*자?\s*명\s*단|참가\s*자?\s*명\s*단|신청\s*자?\s*명\s*단|(?:참석|참가|신청)\s*자?\s*(?:이어\s*가기|이어\s*쓰기|현황|확인|체크)|이어\s*가기/);
    // 머리말이 없어도 '1. 홍길동' 같은 번호 줄이 3줄 이상 이어지면 그 첫 줄부터 명단
    if (cut < 0) { var nm = text.match(/(?:^|\n)(\s*\d{1,3}\s*[.)]\s*[가-힣]{2,5}[^\n]*\n){2,}\s*\d{1,3}\s*[.)]\s*[가-힣]{2,5}/); if (nm) cut = text.indexOf(nm[0]) + (nm[0].charAt(0) === '\n' ? 1 : 0); if (cut >= 0) text = text.slice(0, cut) + '참석자명단\n' + text.slice(cut); }
    var head = cut >= 0 ? text.slice(0, cut) : text, tail = cut >= 0 ? text.slice(cut).replace(/^[^\n]*\n?/, '') : '';
    var lines = head.split('\n').map(sq).filter(Boolean);
    var flat = sq(head);
    var out = { body: [], stops: [], pre: [] };

    // 제목: 일시·집결 줄이 나오기 전까지의 첫 줄들
    var t = [];
    for (var i = 0; i < lines.length && t.length < 3; i++) {
      if (/^[○●◎■□▶▷★☆※\-—]|일\s*시|집\s*결|장\s*소|회\s*비|계\s*좌|코스|^\d{1,2}\s*[:시]/.test(lines[i])) break;
      // 11-29 대표님: 제목 줄에 날짜·시간·장소가 같이 있으면 날짜 앞까지만 제목
      var dAt = lines[i].search(/\d{1,2}\s*월\s*\d{1,2}\s*일|(?:20)?\d{2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{1,2}|\d{1,2}\s*[.\/]\s*\d{1,2}\s*\(\s*[월화수목금토일]/);
      if (dAt >= 0) { var tt0 = lines[i].slice(0, dAt).replace(/[\s,·\-–—:|/(\[]+$/, ''); if (tt0) t.push(tt0); break; }
      t.push(lines[i]);
    }
    out.title = sq(t.join(' ')).replace(/^(\d+)\s*회\s*/, '제$1차 ').replace(/중\s*\.\s*고/g, '중·고').slice(0, 60);

    // 날짜·요일
    var d = flat.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*\(?\s*([월화수목금토일])?\s*\)?/);
    // 탑승지: "7시-당산역 8번 출구", "7시20분 - 교대역 14번 출구", "07:20 교대역 14번 출구"
    var re = /(\d{1,2})\s*(?:시\s*(?:(\d{1,2})\s*분)?|:\s*(\d{2}))\s*[-–~:]?\s*([가-힣A-Za-z0-9]+?(?:역|터미널|정류장|광장|주차장)(?:\s*\d+\s*번\s*(?:출구|게이트|승강장))?)/g, m;
    while ((m = re.exec(flat)) && out.stops.length < 8) {
      var s = hhmm(m[1], m[2] || m[3]) + ' ' + sq(m[4]).replace(/(\d+)\s*번\s*/, '$1번 ');
      if (!/월정사|주차장$/.test(m[4]) || out.stops.length === 0) { if (out.stops.indexOf(s) < 0) out.stops.push(s); }
    }
    if (d) {
      var tm = out.stops[0] ? out.stops[0].slice(0, 5).split(':') : null;
      var hm = tm ? (+tm[0] < 12 ? '오전 ' : '오후 ') + ((+tm[0] % 12) || 12) + '시' + (+tm[1] ? ' ' + (+tm[1]) + '분' : '') + ' 출발' : '';
      // 11-29: 탑승 시간이 없으면 날짜 바로 뒤의 시간(오후 6시 · 18:30 · 6시 반)도 일시에
      if (!hm) {
        var af = flat.slice(flat.indexOf(d[0]) + d[0].length, flat.indexOf(d[0]) + d[0].length + 24);
        var tq = af.match(/^\s*[,·]?\s*(오전|오후|낮|저녁|밤|새벽)?\s*(\d{1,2})\s*(?::\s*(\d{2})|시\s*(?:(\d{1,2})\s*분|(반))?)/);
        if (tq) {
          var th0 = +tq[2], tm0 = tq[3] ? +tq[3] : tq[4] ? +tq[4] : tq[5] ? 30 : 0, ap = tq[1];
          if (!ap) { ap = th0 >= 12 ? (th0 === 12 ? '낮' : '오후') : (th0 <= 6 && !tq[3] ? '오후' : '오전'); }
          if (th0 > 12) th0 -= 12;
          if (th0 <= 24 && tm0 < 60) hm = ap + ' ' + (th0 || 12) + '시' + (tm0 ? ' ' + tm0 + '분' : '');
        }
      }
      out.subtitle = d[1] + '월 ' + d[2] + '일' + (d[3] ? '(' + d[3] + ')' : '') + (hm ? ' ' + hm : '');
    }
    if (out.stops[0]) out.place = out.stops[0].slice(6);

    // 계좌: 은행 + 번호 + (예금주)
    var a = flat.match(new RegExp(BANK + '[^0-9]{0,8}?(\\d[\\d\\s-]{6,22}\\d)\\s*\\(?\\s*([가-힣](?:\\s?[가-힣]){1,4})?\\s*\\)?'));
    if (a) out.account = [a[1].replace(/\s+/g, ''), a[2].replace(/\s+/g, ''), a[3] ? a[3].replace(/\s+/g, '') : ''].filter(Boolean).join(' ');
    var fee = flat.match(/회\s*비\s*[:：]?\s*(\d[\d,]*\s*만?\s*원(?:\s*\([^)]{1,20}\))?)/);
    if (fee) out.fee = sq(fee[1]).replace(/\s*\(\s*/, ' (').replace(/\s*\)/, ')');

    // 본문: 코스·차량·점심·주차·회비
    var course = [], cm, cre = /([A-Z])\s*코스\s*[:：]?\s*(.+?)(?=\s*[A-Z]\s*코스|\s*점심|\s*중식|\s*[—\-]{1,2}|\s*회\s*비|\s*산악회\s*통장|$)/g;
    while ((cm = cre.exec(flat))) course.push(cm[1] + ' ' + sq(cm[2]).replace(/\s*,\s*/g, '·'));
    if (course.length) out.body.push('코스: ' + course.join(' / '));
    var car = flat.match(/([가-힣A-Za-z]+(?:관광|여행|버스|고속))\s*(\d{2,3}\s*[가-힣]\s*\d{4})?/);
    if (car) out.body.push('차량: ' + sq(car[1] + (car[2] ? ' ' + car[2].replace(/\s+/g, '') : '')));
    var lunch = flat.match(/(?:점심|중식)\s*(?:식당)?\s*[:：]\s*([^:：]+?)(?=\s*(?:—|-{2}|회\s*비|산악회|[A-Z]\s*코스|$))/);
    if (lunch) out.body.push('점심: ' + sq(lunch[1]).slice(0, 30));
    var park = flat.match(/주차장?\s*[-–:：]\s*([가-힣A-Za-z0-9 ]+?주차장)/);
    if (park) out.body.push('도착·주차: ' + sq(park[1]));
    if (out.fee) out.body.push('회비: ' + out.fee);

    // 이미 올라온 참석자 명단: "01.정병회34 교대", "17.이병록27 +1 당산", "18.유충남31(가족) 교대"
    var seen = {};
    tail.split('\n').forEach(function (l) {
      // 11-26: "홍길동 32회", "김철수(35기) +1", "박영희 부부"도 (기·회·학번 글자는 기수로, 부부는 +1)
      var r = sq(l).match(/^\d{1,3}\s*[.)]\s*([가-힣]{2,5})\s*(?:\(\s*(\d{1,3})\s*(?:기|회|학번)?\s*\)|(\d{1,3})\s*(?:기|회|학번)?)?\s*(\(\s*가족\s*\)|가족|부부)?\s*(?:\+\s*(\d))?\s*([가-힣]{1,6})?/);
      if (!r || seen[r[1]] || /^(일시|장소|회비|코스|준비물|집결|시간|계좌|문의|점심|중식|참석자?|참가자?|신청자?|명단|불참자?)$/.test(r[1])) return;
      seen[r[1]] = 1;
      var cp = +(r[5] || 0); if (!cp && r[4] === '부부') cp = 1;
      out.pre.push({ n: r[1], g: r[2] || r[3] || '', p: cp, s: r[6] || '', fam: r[4] && r[4] !== '부부' ? 1 : 0 });
    });
    // 11-29 대표님(맨 위 '공지 글 통째로 붙여넣기'로 넣으면 명단이 빠짐): 8번 명단 칸과 같은 읽기(preCheck)로 한 번 더 —
    //   "1 홍길동"(점 없음) · "홍길동님" · "김 철 수" · "[송년회 이어쓰기]" 머리말 · 머리말 없는 번호 명단 · 한 줄 여러 명. 더 많이 읽힌 쪽을 씀
    if (!inner) {
      var all = String(raw || '').replace(/\r/g, '');
      var hm = all.match(/(?:^|\n)[^\n]{0,30}(?:참석|참가|신청|명\s*단|이어\s*가기|이어\s*쓰기|현황)[^\n]{0,30}(?=\n|$)/);
      var nNum = (all.match(/(?:^|\n)\s*(?:\d{1,3}\s*[.)]?\s*[가-힣A-Za-z]|[①-⑳])/g) || []).length;
      var from = hm ? all.slice(all.indexOf(hm[0])) : nNum >= 2 ? all : '';
      if (from) { var alt = preCheck(from).list; if (alt.length) out.pre = alt; } // '불참' 아래는 빼는 읽기라 이쪽을 우선
    }
    // ---- 초대장·행사 안내 형식 (행사명 / 일시 / 장소 / 주최 …) ----
    var KV = {}, kre = /^(행사명|모임명|제목|일시|날짜|일정|시간|장소|위치|주소|주최|주관|참가비|회비|문의|연락처|드레스\s*코드|준비물|프로그램|참여\s*감독|참석|대상|파트너|후원)\s*[:：]?\s*(.+)$/;
    lines.forEach(function (l) { var mm = l.match(kre); if (mm && !KV[mm[1].replace(/\s/g, '')]) KV[mm[1].replace(/\s/g, '')] = sq(mm[2]); });
    var isInv = KV['행사명'] || KV['모임명'] || ((KV['일시'] || KV['날짜']) && (KV['장소'] || KV['위치']));
    if (isInv) {
      if (/초대합니다|초대드립니다|모십니다/.test(text)) out.kick = /모십니다/.test(text) && !/초대/.test(text) ? '모십니다' : '초대합니다';
      var tt2 = KV['행사명'] || KV['모임명'] || KV['제목'];
      if (tt2) out.title = tt2.slice(0, 60);
      else { var f = lines.filter(function (l) { return !/^(안녕|INFORMATION|TIMETABLE)/i.test(l) && l.length <= 40; })[0]; if (f) out.title = f; }
      var when = KV['일시'] || KV['날짜'] || KV['일정'] || '';
      var dm = when.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*\(?\s*([월화수목금토일])?\s*\)?/), tmm = when.match(/(\d{1,2})\s*:\s*(\d{2})(?:\s*[-–~]\s*(\d{1,2})\s*:\s*(\d{2}))?/);
      var hk = function (h, m) { h = +h; m = +m; return (h < 12 ? '오전 ' : h === 12 ? '낮 ' : '오후 ') + ((h % 12) || 12) + '시' + (m ? ' ' + m + '분' : ''); };
      if (dm) out.subtitle = dm[1] + '월 ' + dm[2] + '일' + (dm[3] ? '(' + dm[3] + ')' : '') + (tmm ? ' ' + hk(tmm[1], tmm[2]) + (tmm[3] ? ' – ' + hk(tmm[3], tmm[4]).replace(/^(오전|오후|낮) /, function (x) { return x; }) : '') : '');
      var where = KV['장소'] || KV['위치'] || KV['주소'];
      if (where) { out.place = where.slice(0, 60); out.stops = []; }
      var bd = [];
      // 초대 인사말: 제목 다음부터 정보표(행사명·일시·INFORMATION) 앞까지의 글
      var stopI = lines.findIndex(function (l) { return kre.test(l) || /^(INFORMATION|TIMETABLE|안내|일정표|\d{1,2}:\d{2})/i.test(l); });
      lines.slice(0, stopI < 0 ? lines.length : stopI).forEach(function (l) { if (l !== out.title && !/^(Filmmakers|THE COLLABORATION)/i.test(l) && l !== tt2) bd.push(l); });
      if (bd.length) bd.push('');
      ['프로그램', '참여감독', '대상', '참가비', '회비', '드레스코드', '준비물', '주최', '주관', '파트너', '후원', '문의'].forEach(function (k) { if (KV[k]) bd.push((k === '참여감독' ? '참여 감독' : k) + ': ' + KV[k]); });
      // 시간표: "12:00 - 12:26 오프닝"
      lines.forEach(function (l) { var tl = l.match(/^(\d{1,2}:\d{2})\s*(?:[-–~]\s*\d{1,2}:\d{2})?\s+(.+)$/); if (tl && bd.length < 30) bd.push(tl[1] + ' ' + tl[2]); });
      if (where && /관|홀|층|호/.test(where)) bd.push('장소: ' + where);
      out.body = bd.map(function (x) { return x.slice(0, 160); });
      if (KV['참가비'] || KV['회비']) out.fee = KV['참가비'] || KV['회비'];
    }
    return out;
  }
  // 명단 한 줄 ↔ 글
  function preText(list) { return (list || []).map(function (x) { return x.n + (x.g || '') + (x.fam ? '(가족)' : '') + (x.p ? '+' + x.p : '') + (x.s ? ' ' + x.s : ''); }).join('\n'); }
  // 참석자 칸: 번호가 이미 붙어 있으면(카톡 이어가기 그대로) 번호를 떼고 다시 매김, 머리말·빈 번호 줄은 건너뜀
  // 11-27: 붙여 넣은 명단 — "1. 홍길동" · "1 홍길동" · 번호 없이 한 줄에 한 명 · "홍길동, 김철수" 한 줄에 여러 명 모두.
  //   번호 없는 머리말 줄(…참석자·명단·이어가기·현황)은 건너뛰고, '불참'·'못 가요' 머리말이 나오면 그 아래는 넣지 않음
  // 11-27 대표님(16명 붙여도 안 들어감): 더 많은 카톡 명단 모양을 읽음
  //   ①②③ 번호 · 한 줄에 여러 번호(1.홍길동 2.김철수) · 이름 앞 이모지(✅홍길동) · 띄어 쓴 이름(이 영 희) · 영어 이름 · '님' 붙은 이름
  //   번호 줄이 하나라도 있으면 번호 없는 줄은 머리말로 보고 건너뜀(쉼표로 여러 이름이 있는 줄만 이름으로)
  //   preCheck(text) → { list, bad } — bad = 이름을 못 찾은 줄 (화면에 보여 주고 고치게)
  var CIRC = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳';
  function preLines(text) {
    var out = [];
    String(text || '').replace(/\r/g, '').split('\n').forEach(function (l) {
      l = l.replace(/[①-⑳]/g, function (c) { return ' ' + (CIRC.indexOf(c) + 1) + '. '; })
        .replace(/[​﻿]/g, '').trim();
      if (!l) return;
      // "참석자: 홍길동, 김철수" — 줄 앞 '참석자:' 같은 이름표는 떼고 이름만
      l = l.replace(/^[^:：\d]{0,12}(?:참석|참가|명단|신청)[^:：]{0,6}[:：]\s*(?=\S)/, '');
      // 한 줄에 번호가 여럿이면 번호마다 나눔: "1.홍길동 2.김철수 3.이영희"
      l.split(/\s+(?=\d{1,3}\s*[.)]\s*\S)/).forEach(function (x) { x = x.trim(); if (x) out.push(x); });
    });
    return out;
  }
  function preClean(s) {
    s = String(s || '')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{2190}-\u{21FF}\u{25A0}-\u{25FF}]/gu, ' ')
      .replace(/[★☆※▶▷●○◎■□♥♡✓✔☑]/g, ' ').replace(/^[\s\-–—·•:：]+/, '').replace(/\s+/g, ' ').trim();
    // 띄어 쓴 이름: "이 영 희" → "이영희"
    if (/^[가-힣](?: [가-힣]){1,4}(?:\s|$)/.test(s)) s = s.replace(/^([가-힣](?: [가-힣]){1,4})/, function (m) { return m.replace(/ /g, ''); });
    // "홍길동님" → "홍길동" (두 글자 이름+님은 그대로 둘 수 없으니 세 글자 이상일 때만)
    s = s.replace(/^([가-힣]{2,4})님(?=\s|$|[(+])/, '$1');
    return s;
  }
  function preCheck(text) {
    var lines = preLines(text), stop = false, rows = [], bad = [];
    var anyNum = lines.some(function (l) { return /^\d{1,3}\s*[.)]?\s*\S/.test(l) && !/^\d{1,3}\s*[월일시:]/.test(l); });
    lines.forEach(function (l) {
      if (stop) return;
      var numbered = /^\d{1,3}\s*[.)]?\s*\S/.test(l) && !/^\d{1,3}\s*[월일시:년]/.test(l);
      var multi = /[,，、/]/.test(l);
      if (!numbered && /불참|못\s*가|미참/.test(l) && !multi) { stop = true; return; }
      if (!numbered && /참석|참가|명단|이어\s*가기|현황|신청|공지|일시|장소|회비/.test(l) && !multi) return;
      if (!numbered && anyNum && !multi) return; // 번호 명단 속 번호 없는 줄 = 머리말
      l = l.replace(/^\d{1,3}\s*[.)]?\s*/, '');
      (multi ? l.split(/[,，、/]+/) : [l]).forEach(function (x) { x = preClean(x); if (x) rows.push(x); });
    });
    var list = [], seen = {};
    rows.forEach(function (r) {
      // 11-29: 기수가 이름 앞에 오는 줄 — "32 홍길동", "32회 홍길동", "(32)홍길동" → "홍길동32"
      var gm = /^\(?\s*(\d{1,3})\s*(?:기|회|학번)?\s*\)?\s*[.\-·]?\s*([가-힣]{2,5})(.*)$/.exec(r);
      if (gm) r = gm[2] + gm[1] + gm[3];
      var p = parse('참석자명단\n1.' + r, true).pre[0];
      if (!p) {
        // 영어 이름 등: 글자로 시작하는 짧은 이름이면 그대로
        var m = /^([A-Za-z][A-Za-z .'-]{0,19}|[가-힣][가-힣A-Za-z]{0,7})(?:\s*\+\s*(\d))?/.exec(r);
        if (m && !/\d/.test(m[1])) p = { n: m[1].trim(), g: '', p: +(m[2] || 0), s: '', fam: 0 };
      }
      if (!p) { bad.push(r); return; }
      if (seen[p.n]) return; seen[p.n] = 1;
      list.push(p);
    });
    return { list: list, bad: bad };
  }
  function preParse(text) { return preCheck(text).list; }

  var api = { parse: parse, preText: preText, preParse: preParse, preCheck: preCheck };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SsakaNotice = api;
})(typeof window !== 'undefined' ? window : globalThis);
