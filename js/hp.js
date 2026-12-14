/* 싸바 홈페이지 (12-14 대표님) — 내용(d) 하나를 디자인 4가지(A 블루 카드 · B 아이비 · C 주니어 · D 체리)로 그림
   만들기 화면(hp/)과 공개 화면(sava.kr/영어이름)이 같은 그리기를 씀 → 디자인을 바꿔도 내용은 그대로.
   고치기 화면에선 [data-f] 글칸 · [data-l] 목록 · [data-p] 사진 · [data-box] 주소·결제 칸을 누르면 바로 고침. */
(function () {
  'use strict';
  var SKINS = [
    { k: 'a', n: 'A 블루 카드형', d: '넘기는 카드 · 과정 추천 · 책 표지 강좌' },
    { k: 'b', n: 'B 프리미엄 아이비형', d: '남색 + 금빛 · 명조 · 엠블럼' },
    { k: 'c', n: 'C 밝은 주니어형', d: '파스텔 · 둥근 카드 · 아이콘' },
    { k: 'd', n: 'D 체리 매거진형', d: '체리 바탕 · 큰 글씨 · 숫자 강조' }
  ];
  // 629 (12-14 대표님 ㅇㅋ): ☕ 먹는 곳(카페·베이커리·식당) 디자인 4가지 — 벤치마킹 표 docs/designs/hp-food/
  // 12-14 대표님 ㅇㅋ: E 한옥 먹빛(프리미엄, 아임웹 Hanok Stay 벤치마킹 docs/designs/hp-premium/)을 맨 앞에
  var SKINS_F = [
    { k: 'fe', n: '✨ E 한옥 먹빛 · 프리미엄', d: '사진 가득 · 세로 이름 · 덜어 낸 고급' },
    { k: 'fa', n: 'A 크림 미니멀 · 카페', d: '큰 사진 · 명조 제목 · 점선 가격표' },
    { k: 'fb', n: 'B 버터 옐로 · 베이커리', d: '아치 사진 · 오늘 나오는 빵 · 상품 카드' },
    { k: 'fc', n: 'C 먹빛 금테 · 식당', d: '어두운 바탕 · 금빛 선 · 대표 요리' },
    { k: 'fd', n: 'D 딥 그린 아치 · 식당', d: '초록 + 금테 · 예약 띠 · 메뉴판 상자' }
  ];
  function skinsOf(ind) { return ind === 'food' ? SKINS_F : SKINS; }
  // 학원 예시 (족집게어학원) — 아직 안 바꾼 칸은 d.ex 에 이름이 남아 고치기 화면에서 빨간 테로 깜빡임
  var DEF = {
    academy: {
      v: 1, ind: 'academy', skin: 'a',
      name: '족집게어학원', en: 'JOKJIPGE ACADEMY', phone: '0507-1469-0583',
      addr: '서울 강남구 역삼로63길 6', addr2: '1관 4층 · 2관 5층', way: '선릉역 1번 출구에서 483m', hours: '밤 10시까지',
      ann: '❄️ 겨울방학 특강 선착순 모집 중! 단기 완성 코스',
      kick: '겨울방학 특강 · 선착순 모집',
      title: '유학 준비,\n이번 방학에 끝내세요',
      sub: 'EBS 토플 교재 저자 원장 직강\n유학 준비 중·고생 · 대학생 · 대학원',
      tileBig: 'WINTER\nCLASS', tileSmall: 'TOEFL · SAT · IELTS',
      stat1n: '20+', stat1t: '년 대치·강남 토플', stat2n: 'EBS', stat2t: '토플 교재 단독 저자',
      bossTitle: '원장 직강', bossSub: '원장이 교재를 쓰고, 원장이 직접 가르칩니다.',
      boss: [['저서', 'EBS 『만만해지는 TOEFL iBT Listening』 단독 저자'], ['저서', 'CBT 토플 베스트셀러 『초토』 단독 저자'], ['경력', '前 EBS · 前 메가스터디 토플 인터넷 강사'], ['강의', '대치동 · 강남 토플 전문 20년 이상']],
      subjTitle: '지금 모집 중인 강좌',
      subj: [['개정 TOEFL', '2026 개정 시험 4영역 · 원장 직강', '선착순'], ['SAT 기초 & 실전', '미국 대학 입시 준비', '모집 중'], ['IELTS', '영국·호주·캐나다 유학·이민', '모집 중'],
        ['듀오링고', '짧게 준비하는 영어 시험', '단기'], ['내신 · 수능영어', '중·고등 방학 동안 다지기', '모집 중'], ['기초 토익', '영어 기초부터 차근차근', '모집 중']],
      band: '대치·강남 토플 소수정예는\n족집게어학원입니다.', bandSub: 'EBS 저자 원장 직강, 끝까지 짚어 주는 수업으로\n목표 점수까지 함께 가겠습니다.',
      galTitle: '학원 둘러보기', galSub: '선릉역 1번 출구 · 1관 4층 · 2관 5층',
      photos: [{ u: '/img/ex/jok-building.jpg', c: '학원 건물' }, { u: '/img/ex/jok-class.jpg', c: '강의실' }, { u: '/img/ex/jok-room.jpg', c: '자습 공간' },
        { u: '/img/ex/jok-books.jpg', c: '교재 · 자료실' }, { u: '/img/ex/jok-lounge.jpg', c: '라운지' }, { u: '/img/ex/jok-sign.jpg', c: '1관 · 2관 간판' }],
      promo: '지금 상담 신청하면\n레벨 테스트 무료\n내게 맞는 반을 알려 드려요',
      askSub: '수업, 반 편성, 시간표 등 궁금한 점을 남겨 주시면 하루 안에 연락드려요.',
      teach: [['○○○ 선생님', 'IELTS · 듀오링고', '말하기·쓰기 1:1 첨삭'], ['○○○ 선생님', '내신 · 수능영어', '중·고등 내신 10년']],
      faq: [['누가 가르치나요?', 'EBS 토플 교재를 쓴 원장이 직접 가르칩니다.'], ['대학생·대학원 준비생도 들을 수 있나요?', '네. 중·고생부터 대학생, 해외 대학원 준비생까지 목표 점수에 맞춰 수업합니다.'],
        ['수업은 몇 시까지 하나요?', '밤 10시까지 합니다. 학교·학원 일정에 맞춰 반을 정해요.']],
      links: { home: '', youtube: '', blog: '', insta: '', cafe: '', kakao: '' },
      pay: { link: '', store: '', book: '', bank: '' }
    }
  };

  // ☕ 먹는 곳 예시 — 디자인마다 어울리는 예시(A 카페 싸바 · B 싸바 베이커리 · C·D 압구정 순천만), 디자인을 바꿔도 쓴 내용은 그대로
  var FOOD_SC = {
    v: 1, ind: 'food', skin: 'fc',
    name: '압구정 순천만', en: 'SUNCHEON · SINSA', phone: '02-541-2125',
    addr: '서울 강남구 신사동 609-1', addr2: '지하1층', way: '', hours: '11:30 – 22:00 (15–17시 쉬는 시간)', off: '일요일 · 공휴일',
    ann: '', kick: '남도 손맛 그대로', title: '순천만 갯벌의 맛을\n압구정에서', sub: '짱뚱어탕 · 홍어삼합 · 생선찜\n남도 손맛 그대로 차립니다',
    sigTitle: '대표 요리', menuTitle: '메뉴',
    sig: [['짱뚱어탕', '순천만 짱뚱어로 끓인 보양탕', '15,000원'], ['굴국밥', '생굴을 듬뿍 넣은 국밥', '12,000원'], ['생선구이', '고등어 · 갈치 (점심)', '13,000원']],
    menu: [['점심', '짱뚱어탕', '15,000'], ['점심', '굴국밥 · 매생이 굴떡국', '12,000'], ['점심', '생선구이 (고등어 · 갈치)', '13,000'], ['저녁', '홍어삼합', '시가'], ['저녁', '생선찜', '시가']],
    times: [],
    galTitle: '가게 둘러보기', galSub: '',
    askSub: '단체 예약·대관·포장 문의를 남겨 주시면 연락드려요.',
    photos: [{ u: '/img/ex/suncheon-jorim.jpg', c: '대표 사진' }, { u: '/img/ex/suncheon-tang.jpg', c: '짱뚱어탕' }, { u: '/img/ex/suncheon-gul.jpg', c: '굴국밥' },
      { u: '/img/ex/suncheon-gui.jpg', c: '생선구이' }, { u: '/img/ex/suncheon-banchan.jpg', c: '남도 반찬' }, { u: '/img/ex/suncheon-sign2.jpg', c: '간판' }],
    faq: [['예약할 수 있나요?', '네. 전화나 [예약·문의]로 남겨 주시면 자리를 잡아 드려요.'], ['쉬는 시간이 있나요?', '오후 3시부터 5시까지 쉬어요.']],
    links: { home: '', youtube: '', blog: '', insta: '', cafe: '', kakao: '' },
    pay: { link: '', store: '', book: '', bank: '' }
  };
  function foodEx(skin) {
    var d = JSON.parse(JSON.stringify(FOOD_SC)); d.skin = skin;
    var none = [{ u: '', c: '대표 사진' }, { u: '', c: '' }, { u: '', c: '' }, { u: '', c: '' }, { u: '', c: '' }, { u: '', c: '' }];
    if (skin === 'fa') {
      d.name = '카페 싸바'; d.en = 'CAFE SAVA'; d.phone = '010-0000-0000'; d.addr = '서울 성동구 성수동'; d.addr2 = '1층'; d.hours = '08:00 – 21:00'; d.off = '연중무휴';
      d.kick = 'SINCE 2026 · SEONGSU'; d.title = '천천히 내린 한 잔,\n오래 머무는 자리'; d.sub = '매일 아침 볶은 원두로 내립니다.\n창가 자리는 노트북 환영이에요.';
      d.sigTitle = '시그니처'; d.sig = [['크림 라떼', '부드러운 크림을 얹은 라떼', '6,000원'], ['바닐라 빈 라떼', '마다가스카르 바닐라', '5,500원'], ['핸드드립', '오늘의 원두', '7,000원']];
      d.menu = [['커피', '아메리카노', '4,500'], ['커피', '카페 라떼', '5,000'], ['티', '밀크티', '5,500'], ['디저트', '바스크 치즈케이크', '6,500']];
      d.faq = [['주차할 수 있나요?', '가게 앞 2대까지 돼요.'], ['단체 주문 되나요?', '10잔 이상은 하루 전에 문의해 주세요.']];
      d.askSub = '단체 주문·대관 문의를 남겨 주시면 연락드려요.'; d.photos = none;
    } else if (skin === 'fb') {
      d.name = '싸바 베이커리'; d.en = 'SAVA BAKERY'; d.phone = '010-0000-0000'; d.addr = '서울 마포구 연남동'; d.addr2 = '1층'; d.hours = '08:00 – 20:00 (빵 떨어지면 마감)'; d.off = '월요일';
      d.ann = '🎄 크리스마스 케이크 예약 12/20까지'; d.kick = '매일 새벽 4시에 굽는'; d.title = '버터 향 가득한\n우리 동네 빵집'; d.sub = '천연 발효종 · 프랑스산 버터';
      d.sigTitle = '인기 빵'; d.sig = [['버터 크루아상', '', '4,200원'], ['우유 식빵', '품절', '5,800원'], ['소금빵', '', '3,000원'], ['딸기 케이크', '예약 주문', '38,000원']];
      d.times = [['오전 8시', '크루아상 · 소금빵'], ['오전 11시', '식빵 · 바게트'], ['오후 3시', '스콘 · 휘낭시에']];
      d.menu = [['빵', '버터 크루아상', '4,200'], ['빵', '소금빵', '3,000'], ['케이크', '딸기 케이크 (1호)', '38,000'], ['음료', '아메리카노', '3,500']];
      d.faq = [['케이크 예약은 언제까지요?', '받으시기 3일 전까지 해 주세요.'], ['빵은 몇 시에 나와요?', '위 [오늘 나오는 빵] 시간표를 봐 주세요.']];
      d.askSub = '케이크 예약·단체 주문을 남겨 주시면 연락드려요.'; d.photos = none;
    } else if (skin === 'fe') {
      d.vt = '順天灣'; d.en = 'NAMDO TABLE · SINSA'; d.kick = ''; d.title = '남도 한 상,\n정성껏 차립니다';
      d.sub = '순천만 갯벌에서 나는 것들로\n남도의 한 상을 차립니다.\n짱뚱어탕과 홍어삼합, 생선찜까지\n— 고향의 손맛을 압구정에서';
      d.sigTitle = '남도 한 상'; d.sigSub = '순천만의 계절이 그릇마다 담깁니다.\n점심과 저녁, 차림이 조금씩 달라요.';
      d.sig = [['짱뚱어탕', '점심 · 순천만 짱뚱어 보양탕', '15,000원'], ['굴국밥', '점심 · 생굴을 듬뿍', '12,000원'], ['생선구이', '점심 · 고등어 · 갈치', '13,000원'], ['홍어삼합', '저녁 · 술상', '시가']];
      d.mt = 'photo';
      d.photos = [{ u: '/img/ex/suncheon-sunset.jpg', c: '순천만' }, { u: '/img/ex/suncheon-tang.jpg', c: '짱뚱어탕' }, { u: '/img/ex/suncheon-gul.jpg', c: '굴국밥' },
        { u: '/img/ex/suncheon-gui.jpg', c: '생선구이' }, { u: '/img/ex/suncheon-banchan.jpg', c: '남도 반찬' }, { u: '/img/ex/suncheon-sign2.jpg', c: '압구정 순천만 간판' }];
    } else if (skin === 'fd') {
      d.kick = 'NAMDO TABLE · SINCE SINSA'; d.title = '남도 한 상,\n정성껏 차립니다'; d.sub = '짱뚱어탕 · 홍어삼합 · 생선찜';
      d.photos[0] = { u: '/img/ex/suncheon-banchan.jpg', c: '대표 사진' }; d.photos[4] = { u: '/img/ex/suncheon-jorim.jpg', c: '생선조림' };
    }
    return d;
  }
  // 예시로 남은 칸 이름(처음엔 모두)
  function allEx(d) {
    var ex = [];
    ['name', 'en', 'phone', 'addr', 'addr2', 'way', 'hours', 'ann', 'kick', 'title', 'sub', 'tileBig', 'tileSmall', 'stat1n', 'stat1t', 'stat2n', 'stat2t', 'bossTitle', 'bossSub', 'band', 'bandSub', 'subjTitle', 'galTitle', 'galSub', 'promo', 'askSub', 'boss', 'subj', 'teach', 'faq'].forEach(function (k) { if (d[k] && (d[k].length || typeof d[k] === 'string')) ex.push(k); });
    for (var i = 0; i < 6; i++) ex.push('p' + i);
    return ex;
  }
  function allExF(d) {
    var ex = ['name', 'en', 'phone', 'addr', 'addr2', 'hours', 'off', 'ann', 'kick', 'title', 'sub', 'sigTitle', 'galTitle', 'askSub', 'sig', 'menu', 'times', 'faq'];
    ['vt', 'sigSub'].forEach(function (k) { if (d[k]) ex.push(k); });
    for (var i = 0; i < 6; i++) if (d.photos[i] && d.photos[i].u) ex.push('p' + i);
    return ex;
  }
  function fresh(ind, skin) {
    if (ind === 'food') { var f = foodEx(skin || 'fc'); f.ex = allExF(f); return f; }
    var d = JSON.parse(JSON.stringify(DEF[ind] || DEF.academy));
    if (skin) d.skin = skin;
    d.ex = allEx(d);
    return d;
  }
  // 이름표 (고치기 창 제목)
  var LABEL = {
    name: '학원 이름', en: '영어 이름(디자인 장식용)', phone: '전화번호', addr: '주소', addr2: '건물·층', way: '찾아오는 길', hours: '수업 시간',
    ann: '맨 위 알림 띠', kick: '작은 머리말', title: '큰 제목', sub: '소개 한두 줄', tileBig: '큰 장식 글씨', tileSmall: '과목 한 줄',
    stat1n: '숫자 1', stat1t: '숫자 1 설명', stat2n: '숫자 2', stat2t: '숫자 2 설명', bossTitle: '원장 칸 제목', bossSub: '원장 칸 설명',
    band: '모집 문구', bandSub: '모집 문구 설명', subjTitle: '과목 칸 제목', galTitle: '사진 칸 제목', galSub: '사진 칸 설명',
    promo: '혜택 띠 (세 줄 · 가운데 줄이 강조돼요)', askSub: '온라인 문의 설명'
  };
  var LABEL_F = {
    name: '가게 이름', en: '영어 이름(디자인 장식용)', phone: '전화번호', addr: '주소', addr2: '건물·층', way: '찾아오는 길', hours: '영업시간', off: '쉬는 날',
    ann: '맨 위 알림 띠', kick: '작은 머리말', title: '큰 제목', sub: '소개 한두 줄', sigTitle: '대표 메뉴 칸 제목', menuTitle: '메뉴판 제목', vt: '세로 이름 (사진 위에 한 글자씩 세로로)', sigSub: '대표 메뉴 칸 설명',
    galTitle: '사진 칸 제목', galSub: '사진 칸 설명', askSub: '예약·문의 설명'
  };
  var LABELS = { academy: LABEL, food: LABEL_F };
  var LISTS = {
    sig: { n: '대표 메뉴', cols: ['이름', '한 줄 설명 (품절이라고 쓰면 빨간 딱지)', '가격'], max: 6 },
    menu: { n: '메뉴판', cols: ['갈래 (커피·점심·케이크…)', '메뉴 이름', '가격'], max: 30 },
    times: { n: '오늘 나오는 시간', cols: ['시각', '나오는 것'], max: 8 },
    boss: { n: '원장 경력', cols: ['항목 (저서·경력·강의…)', '내용'], max: 8 },
    subj: { n: '과목·강좌', cols: ['과목 이름', '한 줄 설명', '표시 (모집 중·선착순…)'], max: 10 },
    teach: { n: '강사진', cols: ['이름', '과목', '한 줄 소개'], max: 10 },
    faq: { n: '자주 묻는 질문', cols: ['질문', '답'], max: 10 }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function br(s) { return esc(s).replace(/\n/g, '<br>'); }
  function digits(p) { return String(p || '').replace(/[^0-9+]/g, ''); }

  // ---- 칸 그리기 도우미 ----
  var D, ED;
  function isEx(k) { return ED && D.ex && D.ex.indexOf(k) > -1; }
  function F(k, tag, cls, html) { // 글칸
    var v = D[k];
    if (!v && !ED) return '';
    var inner = html != null ? html : (v ? br(v) : '<span class="ph">✏️ ' + esc(LABEL[k] || '') + '</span>');
    return '<' + tag + ' class="' + (cls || '') + (isEx(k) ? ' hp-ex' : '') + '"' + (ED ? ' data-f="' + k + '"' : '') + '>' + inner + '</' + tag + '>';
  }
  function LA(k) { return ED ? ' data-l="' + k + '"' : ''; }
  function LX(k) { return isEx(k) ? ' hp-ex' : ''; }
  function photo(i) { var p = D.photos[i] || {}; return p.u || ''; }
  function PA(i) { return (ED ? ' data-p="' + i + '"' : '') ; }
  function PX(i) { return isEx('p' + i) ? ' hp-ex' : ''; }
  function list(k) { return D[k] || []; }
  function tel() { return 'tel:' + digits(D.phone); }

  var SNS = {
    home: ['홈페이지', '<svg viewBox="0 0 24 24"><path d="M12 3 2 11h3v9h5v-6h4v6h5v-9h3z"/></svg>'],
    youtube: ['유튜브', '<svg viewBox="0 0 24 24"><path d="M9 7v10l8-5z"/></svg>'],
    blog: ['블로그', 'b'],
    insta: ['인스타그램', '<svg viewBox="0 0 24 24"><path d="M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zm5 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm5-3.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>'],
    cafe: ['카페', '☕'], kakao: ['카톡채널', 'TALK']
  };
  var EMO = ['🎓', '🇺🇸', '🇬🇧', '⚡', '📘', '💼', '📚', '✏️', '🧮', '🔬'];
  var BOOK = ['#1F5BFF', '#20232B', '#7B5CE0', '#14A85A', '#16206B', '#F0A020', '#E0457B', '#0E9AA7', '#8C5A2B', '#5A6B7B'];
  var ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ'];

  // ---- 공통 칸 ----
  // 12-14 대표님: 맨 위 왼쪽 ☰ 메뉴 · 가운데 이름 · 오른쪽 🎧 상담 (새솔 배치)
  var HEAD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a8 8 0 0 0-8 8v6a3 3 0 0 0 3 3h1a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H6v-2a6 6 0 0 1 12 0v2h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2v.5a1.5 1.5 0 0 1-1.5 1.5H13a1 1 0 0 0 0 2h3.5a3.5 3.5 0 0 0 3.5-3.5V11a8 8 0 0 0-8-8z"/></svg>';
  function topBar() {
    var logo = F('name', 'b', 'logo');
    if (D.skin === 'fe') logo = '<div class="logo elg"><span class="mk">' + esc((D.vt || D.name || '').trim().charAt(0)) + '</span><span>' + F('name', 'b', '') + F('en', 'small', '') + '</span></div>';
    return '<header class="top hx"><div class="wrap"><button class="mn" data-hpx-menu aria-label="메뉴"><i></i><i></i><i></i></button>' + logo +
      '<a class="hs" href="#ask" aria-label="상담 예약">' + HEAD + '</a></div></header>';
  }
  function ann() { return (D.ann || ED) ? F('ann', 'a', 'ann', D.ann ? br(D.ann) : null).replace('<a class', '<a data-pg="home" href="#hp-apply" class') : ''; }

  function heroA() {
    var s = list('subj');
    var h = '<div data-pg="home"><div class="slides" id="hp-slides">' +
      '<div class="slide s1"><div class="snow"></div>' + F('kick', 'small', '') + F('title', 'h1', '') +
      '<a class="more" href="#hp-subj">과정 보기 <i>›</i></a>' +
      '<div class="art"><div class="tile">' + F('tileBig', 'b', '') + F('tileSmall', 'span', '') + '</div></div><span class="num">1 / 3</span></div>' +
      '<div class="slide s2">' + F('bossTitle', 'small', '') + F('bossSub', 'h2', '') + '<a class="more" href="#hp-boss">원장 소개 보기 <i>›</i></a>' +
      '<div class="art">' + (photo(1) ? '<img src="' + esc(photo(1)) + '" alt="" class="' + PX(1) + '"' + PA(1) + '>' : '') + '</div><span class="num">2 / 3</span></div>' +
      '<div class="slide s3">' + F('name', 'small', '') + F('sub', 'h2', '') + '<a class="more" href="#hp-subj">내 과정 찾기 <i>›</i></a>' +
      '<div class="art' + LX('subj') + '"' + LA('subj') + '>' + s.slice(0, 4).map(function (r, i) { return '<div><i>' + EMO[i] + '</i>' + esc(r[0]) + '</div>'; }).join('') + '</div><span class="num">3 / 3</span></div>' +
      '</div><div class="dots" id="hp-dots"><span class="on"></span><span></span><span></span></div></div>';
    return h;
  }
  // 12-14 대표님 ㅇㅋ: B 아이비를 E처럼 '덜어 내는 고급'으로 — 사진 가득 + 명조 제목, 남색 띠에 채운/테두리 단추, 작은 사진 + 긴 글 + 밑줄 링크
  function heroB() {
    var u = photo(0);
    return '<div data-pg="home"><section class="hero"><div class="bph' + PX(0) + '"' + PA(0) + (u ? ' style="background-image:url(' + esc(u) + ')"' : '') + '>' +
      (u ? '' : (ED ? '<span class="ps">📷 사진 넣기</span>' : '')) + '<div class="in">' + F('en', 'small', 'spaced') + F('title', 'h1', 'serif') + '</div></div></section>' +
      '<div class="bband"><a class="f" href="#hp-apply">상담 예약</a><a class="o" href="#hp-subj">과정 보기</a></div>' +
      '<div class="bintro">' + (photo(2) || ED ? '<i class="' + PX(2) + '"' + PA(2) + (photo(2) ? ' style="background-image:url(' + esc(photo(2)) + ')"' : '') + '></i>' : '') +
      '<div>' + F('sub', 'p', '') + '<a class="more" href="#hp-boss">원장 소개 더 알아보기 →</a></div></div></div>';
  }
  function heroC() {
    return '<section class="hero" data-pg="home"><div class="card">' + F('kick', 'span', 'badge') + F('title', 'h1', '') + F('sub', 'p', '') +
      '<div class="pics">' + [0, 1, 2].map(function (i) { return photo(i) ? '<i class="' + PX(i) + '"' + PA(i) + ' style="background-image:url(' + esc(photo(i)) + ')"></i>' : ''; }).join('') + '</div></div>' +
      '<div class="two"><a class="btn o" href="#hp-apply">✍️ 상담 신청</a><a class="btn w" href="#hp-subj">과정 보기</a></div></section>';
  }
  function heroD() {
    var t = D.title || '', lines = t.split('\n'), last = lines.pop();
    var th = (lines.length ? lines.map(esc).join('<br>') + '<br>' : '') + '<em>' + esc(last) + '</em>';
    return '<div data-pg="home"><section class="hero">' + F('en', 'div', 'en') + F('kick', 'small', '') + F('title', 'h1', '', t ? th : null) + F('sub', 'p', '') + '</section>' +
      ((D.stat1n || D.stat2n || ED) ? '<div class="stat"><div>' + F('stat1n', 'b', '') + F('stat1t', 'p', '') + '</div><div>' + F('stat2n', 'b', '') + F('stat2t', 'p', '') + '</div></div>' : '') +
      '<a class="cta" href="#hp-apply">' + esc(D.kick ? D.kick.split('·')[0].trim() + ' 상담 신청' : '상담 신청') + '</a></div>';
  }

  function subjects() {
    var s = list('subj'), sk = D.skin;
    if (!s.length && !ED) return '';
    var head = '<h2 class="t">' + (sk === 'b' ? '<small class="s">PROGRAMS</small>' : sk === 'd' ? '<small class="s">PROGRAMS</small>' : '') + (F('subjTitle', 'span', '') || '과정 안내') + '</h2>';
    var body;
    if (sk === 'a') {
      body = '<div class="goals' + LX('subj') + '"' + LA('subj') + '>' + s.map(function (r, i) { return '<button class="goal' + (i ? '' : ' on') + '" data-i="' + i + '"><span class="e">' + EMO[i % EMO.length] + '</span><b>' + esc(r[0]) + '</b></button>'; }).join('') + '</div>' +
        '<div class="answer" id="hp-answer"></div>' +
        '<div class="courses' + LX('subj') + '"' + LA('subj') + '>' + s.map(function (r, i) {
          return '<div class="cc"><div class="bk"><div class="book" style="background:' + BOOK[i % BOOK.length] + '"><small>' + esc((D.name || '').slice(0, 6)) + '</small><b>' + esc(r[0]) + '</b></div></div>' +
            '<h4>' + esc(r[0]) + (r[1] ? ': ' + esc(r[1]) : '') + '</h4><div class="tg">' + (r[2] ? '<span class="' + (/선착|마감/.test(r[2]) ? 'r' : 'b') + '">' + esc(r[2]) + '</span>' : '') + '</div></div>';
        }).join('') + '</div>';
    } else if (sk === 'b') {
      body = '<div class="rows' + LX('subj') + '"' + LA('subj') + '>' + s.map(function (r, i) { return '<div class="row"><i>' + ROMAN[i] + '</i><div><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p></div>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</div>'; }).join('') + '</div>';
    } else if (sk === 'c') {
      body = '<div class="grid' + LX('subj') + '"' + LA('subj') + '>' + s.map(function (r, i) { return '<div class="pc c' + (i % 4) + '"><i>' + EMO[i % EMO.length] + '</i><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</div>'; }).join('') + '</div>';
    } else {
      body = '<div class="its' + LX('subj') + '"' + LA('subj') + '>' + s.map(function (r) { return '<div class="it"><div><b>' + esc(r[0]) + '</b><p>' + esc(r[1]) + '</p></div>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</div>'; }).join('') + '</div>';
    }
    if (ED && !s.length) body = '<div class="empty"' + LA('subj') + '>➕ 과목·강좌 넣기</div>';
    return '<section class="sec" id="hp-subj" data-pg="course"><div class="wrap">' + head + body + '</div></section>';
  }

  function boss() {
    var b = list('boss');
    if (!b.length && !D.bossTitle && !ED) return '';
    return '<section class="sec g" id="hp-boss" data-pg="teach"><div class="wrap">' +
      '<h2 class="t">' + (D.skin === 'b' || D.skin === 'd' ? '<small class="s">DIRECTOR</small>' : '') + '누가 가르치나요?</h2>' + F('bossSub', 'p', 'd') +
      '<div class="tcard">' + F('bossTitle', 'h3', '') +
      '<div class="chips' + LX('boss') + '"' + LA('boss') + '>' + (b.length ? b.map(function (r) { return '<div class="chip"><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>'; }).join('') : (ED ? '<div class="chip">➕ 원장 경력 넣기</div>' : '')) + '</div>' +
      (photo(3) ? '<div class="pic' + PX(3) + '"' + PA(3) + ' style="background-image:url(' + esc(photo(3)) + ')"></div>' : '') +
      '</div></div></section>';
  }
  function band() {
    if (!D.band && !ED) return '';
    return '<section class="band" data-pg="home">' + F('band', 'h2', '') + F('bandSub', 'p', '') + '<a href="#hp-apply">상담 신청</a></section>';
  }
  function gallery() {
    var ps = (D.photos || []).map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return x.p.u || ED; });
    if (!ps.length) return '';
    return '<section class="sec" id="hp-gal" data-pg="about"><div class="wrap">' + (F('galTitle', 'h2', 't') || '<h2 class="t">둘러보기</h2>') + F('galSub', 'p', 'd') +
      '<div class="gal">' + ps.map(function (x) {
        var i = x.i, u = x.p.u;
        return '<figure>' + (u ? '<img src="' + esc(u) + '" alt="" loading="lazy" class="' + PX(i) + '"' + PA(i) + '>' : '<div class="noimg"' + PA(i) + '>📷<br>사진 넣기</div>') +
          (x.p.c || ED ? '<figcaption' + (ED ? ' data-f="photos.' + i + '.c"' : '') + '>' + (x.p.c ? esc(x.p.c) : '<span class="ph">✏️ 설명</span>') + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div></div></section>';
  }
  function faq() {
    var q = list('faq');
    if (!q.length && !ED) return '';
    return '<section class="sec g" id="hp-faq" data-pg="ask"><div class="wrap faq' + LX('faq') + '"' + LA('faq') + '><h2 class="t">자주 묻는 질문</h2>' +
      (q.length ? q.map(function (r, i) { return '<details' + (i ? '' : ' open') + '><summary>' + esc(r[0]) + '</summary><p>' + esc(r[1]) + '</p></details>'; }).join('') : '<div class="empty">➕ 자주 묻는 질문 넣기</div>') +
      '</div></section>';
  }
  function pay() {
    var P = D.pay || {}, btn = [];
    if (P.link) btn.push('<a class="btn b" href="' + esc(P.link) + '" target="_blank" rel="noopener">💳 결제하기</a>');
    if (P.store) btn.push('<a class="btn w" href="' + esc(P.store) + '" target="_blank" rel="noopener">🛍️ 스토어</a>');
    if (P.book) btn.push('<a class="btn w" href="' + esc(P.book) + '" target="_blank" rel="noopener">📅 예약하기</a>');
    if (P.bank) btn.push('<button class="btn w" data-copy="' + esc(P.bank) + '">🏦 계좌 복사</button>');
    if (!btn.length && !ED) return '';
    return '<section class="sec" id="hp-pay" data-pg="course"><div class="wrap"><h2 class="t">💳 수강료 결제·예약</h2>' +
      (ED ? '<div class="box-ed" data-box="pay">' + (btn.length ? '<div class="btns">' + btn.join('') + '</div><p class="hint">✏️ 눌러서 고치기</p>' : '<b>➕ 결제·예약 넣기</b><p>결제 링크 · 스마트스토어 · 예약 · 계좌번호 중 있는 것만 — 안 넣으면 홈페이지에 안 보여요</p>') + '</div>' :
        (P.bank ? '<p class="d">' + esc(P.bank) + '</p>' : '') + '<div class="btns">' + btn.join('') + '</div><p class="note">결제는 ' + esc(D.name) + '(으)로 바로 들어가요.</p>') +
      '</div></section>';
  }
  // 12-14 대표님: 새솔식 상담 칸 — 혜택 사진 띠(가운데 줄 형광 강조) · 온라인 문의 카드(누르면 신청 창 → 싸바에 저장) · 전화 상담 카드
  function promo() {
    if (!D.promo && (!ED || D.ind === 'food')) return '';
    var ls = String(D.promo || '').split('\n'), inner = ls.map(function (l, i) { return i === 1 ? '<em>' + esc(l) + '</em>' : esc(l); }).join('<br>');
    var bg = photo(1) ? ' style="background-image:linear-gradient(100deg,rgba(10,14,28,.78) 0%,rgba(10,14,28,.35) 70%,rgba(10,14,28,.1)),url(' + esc(photo(1)) + ')"' : '';
    return '<div class="xpromo"' + bg + '>' + F('promo', 'h3', '', D.promo ? inner : null) + '</div>';
  }
  function apply() {
    if (!D.phone && !ED) return '';
    var lines = String(D.askSub || '').split('\n');
    return '<section class="sec xask" id="hp-apply" data-pg="ask home"><div class="wrap">' + promo() +
      '<button class="xc" data-hpx-ask' + (ED ? ' disabled' : '') + '><small>온라인 ' + (D.ind === 'food' ? '예약·문의' : '문의') + '</small><h3>' + (D.ind === 'food' ? '예약·문의 남기기' : '문의 남기기') + '</h3>' + F('askSub', 'p', '') + '<i class="ar">↗</i></button>' +
      '<a class="xc" href="' + (ED ? '#' : tel()) + '"><small>' + (D.ind === 'food' ? '전화 예약' : '전화 상담') + '</small>' + F('phone', 'div', 'big') + F('hours', 'p', '') + '<i class="ar">' +
      '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg></i></a>' +
      '</div></section>';
  }
  function teach() {
    var t = list('teach');
    if (!t.length && !ED) return '';
    return '<section class="sec" id="hp-teach" data-pg="teach"><div class="wrap"><h2 class="t">' + (D.skin === 'b' || D.skin === 'd' ? '<small class="s">TEACHERS</small>' : '') + '함께 가르치는 선생님</h2>' +
      '<div class="xteach' + LX('teach') + '"' + LA('teach') + '>' + (t.length ? t.map(function (r, i) {
        var nm = String(r[0] || ''), first = nm.replace(/[○\s]/g, '').charAt(0) || (i + 1);
        return '<div class="tc"><i class="av av' + (i % 4) + '">' + esc(first) + '</i><div><small>' + esc(r[1]) + '</small><b>' + esc(nm) + '</b><p>' + esc(r[2]) + '</p></div></div>';
      }).join('') : '<div class="empty">➕ 선생님 넣기</div>') + '</div></div></section>';
  }
  function quickMenu() {
    if (ED) return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick ed"><button><i>🏫</i><b>학원 소개</b><span>›</span></button><button><i>📚</i><b>과정 안내</b><span>›</span></button><button><i>👩‍🏫</i><b>강사진</b><span>›</span></button><button><i>🎧</i><b>상담 예약</b><span>›</span></button><button><i>💬</i><b>자유게시판</b><span>›</span></button></div><p class="hint">☰ 메뉴와 이 칸은 완성하면 눌러져요 — 탭마다 따로 열려요</p></div></section>';
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick" data-hpx-quick></div></div></section>';
  }
  function board() {
    if (ED) return '<section class="sec g" id="hp-board" data-pg="board"><div class="wrap"><h2 class="t">💬 자유게시판</h2><div class="xboard"><div class="none">손님이 궁금한 점을 남기는 곳이에요.<br>완성하면 열려요 · 원장님은 지우기·답글을 할 수 있어요</div></div></div></section>';
    return '<section class="sec g" id="hp-board" data-pg="board"><div class="wrap"><div class="xboard" data-hpx-board></div></div></section>' +
      '<section class="sec g xbm" data-pg="home"><div class="wrap"><h2 class="t">💬 자유게시판</h2><p class="d">궁금한 점을 편하게 남겨 주세요</p><div class="xboard" data-hpx-board-mini></div></div></section>';
  }
  function where() {
    if (!D.addr && !ED) return '';
    var q = encodeURIComponent((D.name || '') + ' ' + (D.addr || ''));
    return '<section class="sec g" id="hp-where" data-pg="about"><div class="wrap"><h2 class="t">오시는 길</h2><div class="where">' +
      '<div class="row"><b>주소</b>' + F('addr', 'span', '') + '</div>' +
      ((D.addr2 || ED) ? '<div class="row"><b>건물</b>' + F('addr2', 'span', '') + '</div>' : '') +
      ((D.way || ED) ? '<div class="row"><b>오는 길</b>' + F('way', 'span', '') + '</div>' : '') +
      ((D.hours || ED) ? '<div class="row"><b>시간</b>' + F('hours', 'span', '') + '</div>' : '') +
      (D.ind === 'food' && (D.off || ED) ? '<div class="row"><b>쉬는 날</b>' + F('off', 'span', '') + '</div>' : '') +
      '</div><div class="btns"><a class="btn b" href="' + (ED ? '#' : 'https://map.naver.com/p/search/' + q) + '" target="_blank" rel="noopener">📍 네이버 길찾기</a>' +
      '<button class="btn w" data-copy="' + esc((D.addr || '') + (D.addr2 ? ' ' + D.addr2 : '')) + '">📋 주소 복사</button></div></div></section>';
  }
  function foot() {
    var L = D.links || {}, sns = '';
    for (var k in SNS) if (L[k]) sns += '<a class="' + k + '" href="' + esc(L[k]) + '" target="_blank" rel="noopener" aria-label="' + SNS[k][0] + '">' + SNS[k][1] + '</a>';
    var sbox = ED ? '<div class="box-ed" data-box="links">' + (sns ? '<div class="sns">' + sns + '</div><p class="hint">✏️ 눌러서 고치기</p>' : '<b>➕ 우리 ' + (D.ind === 'food' ? '가게' : '학원') + ' 주소 넣기</b><p>홈페이지 · 유튜브 · 블로그 · 인스타 · 카페 · 카톡채널 — 넣은 것만 동그라미 단추로 보여요</p>') + '</div>' : (sns ? '<div class="sns">' + sns + '</div>' : '');
    return '<footer><div class="wrap">' + sbox +
      '<div class="info"><b>' + esc(D.name) + '</b>' + (D.addr ? ' · ' + esc(D.addr) : '') + (D.phone ? ' · ' + esc(D.phone) : '') + '<br>' + list(D.ind === 'food' ? 'sig' : 'subj').map(function (r) { return esc(r[0]); }).join(' · ') + '</div>' +
      '<a class="mk" href="/hp/" target="_blank">🍒 싸바 홈페이지로 만들었어요 · sava.kr</a></div></footer>';
  }
  function dock() {
    if (ED || !D.phone) return '';
    return '<div class="dock"><div class="in"><a class="btn d" href="' + tel() + '">' + (D.ind === 'food' ? '📞 전화' : '📞 전화 상담') + '</a><button class="btn b" data-hpx-ask>' + (D.ind === 'food' ? '🗓️ 예약·문의' : '✍️ 상담 신청') + '</button></div></div>';
  }


  // ===== ☕ 먹는 곳 그리기 (fa 크림 미니멀 · fb 버터 옐로 · fc 먹빛 금테 · fd 딥 그린 아치) =====
  var FEMO = { fa: '☕', fb: '🥐', fc: '🍲', fd: '🍽️', fe: '🍲' };
  function fpic(i, cls, emo) { // 사진 칸 — 없으면 색 바탕 + 그림 (고치기에선 눌러 넣기)
    var u = photo(i);
    return '<div class="fp ' + (cls || '') + PX(i) + (u ? '' : ' none') + '"' + PA(i) + (u ? ' style="background-image:url(' + esc(u) + ')"' : '') + '>' +
      (u ? '' : '<em>' + (emo || FEMO[D.skin] || '🍽️') + '</em>' + (ED ? '<span class="ps">📷 사진 넣기</span>' : '')) + '</div>';
  }
  function openNow() { // '08:00 – 21:00' 처럼 쓰면 지금 영업 중인지
    var m = /(\d{1,2}):(\d{2})\s*[–~-]\s*(\d{1,2}):(\d{2})/.exec(D.hours || ''); if (!m) return null;
    var n = new Date(), t = n.getHours() * 60 + n.getMinutes(), a = +m[1] * 60 + +m[2], b = +m[3] * 60 + +m[4];
    var br = /(\d{1,2})\s*[–~-]\s*(\d{1,2})시\s*쉬/.exec(D.hours || '');
    if (br && t >= +br[1] * 60 && t < +br[2] * 60) return 'brk';
    return b > a ? (t >= a && t < b) : (t >= a || t < b);
  }
  function fOpen() {
    if (!D.hours && !ED) return '';
    var o = ED ? null : openNow();
    return '<div class="fopen"><i class="' + (o === true ? 'y' : o === 'brk' ? 'b' : o === false ? 'n' : '') + '"></i><b>' + (o === true ? '지금 영업 중' : o === 'brk' ? '지금 쉬는 시간' : o === false ? '지금은 영업 전·후' : '영업시간') + '</b>' +
      F('hours', 'span', '') + '</div>';
  }
  function price(p) { return esc(p || ''); }
  function fSig() {
    var s = list('sig'), sk = D.skin;
    if (!s.length && !ED) return '';
    var t = F('sigTitle', 'span', '') || '대표 메뉴', body;
    if (sk === 'fe') {
      var gs = []; list('menu').forEach(function (r) { var g = r[0]; if (g && gs.indexOf(g) < 0 && s.some(function (x) { return (x[1] || '').indexOf(g) > -1; })) gs.push(g); });
      body = (gs.length ? '<div class="etabs"><button class="on" data-eg="">전체</button>' + gs.map(function (g) { return '<button data-eg="' + esc(g) + '">' + esc(g) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="ecards' + LX('sig') + '"' + LA('sig') + '>' + s.map(function (r, i) {
          return '<div data-eg="' + esc(r[1] || '') + '">' + (i < 3 ? fpic(i + 1, 'c') : '<div class="fp c none"><em>🍽️</em></div>') + '<b>' + esc(r[0]) + '</b>' + (r[1] ? '<small>' + esc(r[1]) + '</small>' : '') + '<span>' + price(r[2]) + '</span></div>';
        }).join('') + '</div>';
      if (ED && !s.length) body = '<div class="empty"' + LA('sig') + '>➕ 대표 메뉴 넣기</div>';
      return '<section class="sec fsig" id="hp-sig" data-pg="home menu"><div class="wrap"><h2 class="t">' + t + '</h2>' + F('sigSub', 'p', 'd') + body + '</div></section>';
    }
    if (sk === 'fa') body = '<div class="fcards' + LX('sig') + '"' + LA('sig') + '>' + s.slice(0, 3).map(function (r, i) { return '<div>' + fpic(i + 1, 'r', '☕') + '<b>' + esc(r[0]) + '</b><span>' + price(r[2]) + '</span></div>'; }).join('') + '</div>';
    else if (sk === 'fb') body = '<div class="fgoods' + LX('sig') + '"' + LA('sig') + '>' + s.map(function (r, i) {
      var so = /품절/.test(r[1] || ''), tag = r[1] && !so ? '<small class="t">' + esc(r[1]) + '</small>' : so ? '<small class="so">품절</small>' : '';
      return '<div>' + (i < 3 ? fpic(i + 1, 'r', ['🥐', '🍞', '🥖'][i]) : '<div class="fp r none"><em>' + ['🎂', '🍰', '🧁'][i % 3] + '</em></div>') + '<b>' + esc(r[0]) + tag + '</b><span>' + price(r[2]) + '</span></div>';
    }).join('') + '</div>';
    else body = '<div class="fdish' + LX('sig') + '"' + LA('sig') + '>' + s.map(function (r, i) {
      return '<div class="it">' + (i < 3 ? fpic(i + 1, 'r') : '') + '<div><b>' + esc(r[0]) + '</b>' + (r[1] ? '<p>' + esc(r[1]) + '</p>' : '') + '<span>' + price(r[2]) + '</span></div></div>';
    }).join('') + '</div>';
    if (ED && !s.length) body = '<div class="empty"' + LA('sig') + '>➕ 대표 메뉴 넣기</div>';
    return '<section class="sec fsig" id="hp-sig" data-pg="home menu"><div class="wrap"><h2 class="t"><small class="s">SIGNATURE</small>' + t + '</h2>' + body + '</div></section>';
  }
  // 12-14 대표님 ㅇㅋ: 메뉴판 템플릿 5가지 (캔바 메뉴판 벤치마킹 docs/designs/menu-tpl/) — d.mt 로 고름, '' = 예전 점선 목록
  var MT = [['', '📄 기본 점선'], ['photo', '📷 사진 메뉴판'], ['classic', '☕ 명조 클래식'], ['bakery', '🥐 그림 카드'], ['salon', '✂️ 흑백 가격표'], ['member', '💎 회원권 안내']];
  function won(p) { p = String(p || ''); return /^[\d,]+원?$/.test(p) ? '₩' + p.replace(/원$/, '') : p; }
  function memo(n) { var E = [[/크루아상|크로와상/, '🥐'], [/식빵|빵/, '🍞'], [/바게트/, '🥖'], [/케이크|케익/, '🍰'], [/쿠키/, '🍪'], [/스콘|휘낭시에|마들렌/, '🧁'], [/라떼|커피|아메리카노|드립/, '☕'], [/티|차/, '🍵'], [/에이드|주스/, '🥤']]; for (var i = 0; i < E.length; i++) if (E[i][0].test(n)) return E[i][1]; return '🍽️'; }
  function mtBody(k, groups, by) {
    var nm = esc(D.name || '');
    function rows(g) { return by[g].map(function (r) { return '<p><span class="n">' + esc(r[1]) + '</span><span class="v">' + price(r[2]) + '</span></p>'; }).join(''); }
    if (k === 'photo') {
      var g0 = groups[0], first = by[g0].slice(0, 6), rest = by[g0].slice(6);
      return '<div class="mt mt-photo"><small>' + esc(D.kick || D.en || '') + '</small><h3>' + nm + '</h3>' +
        (g0 ? '<div class="ct">' + esc(g0) + '</div>' : '') + '<div class="pg">' + first.map(function (r, i) { return '<div>' + (i < 5 ? fpic(i + 1, 'r') : '<div class="fp r none"><em>' + memo(r[1]) + '</em></div>') + '<b>' + esc(r[1]) + '</b><span>' + won(r[2]) + '</span></div>'; }).join('') + '</div>' +
        '<div class="tl">' + (rest.length ? '<div><div class="ct">' + esc(g0) + '</div>' + rest.map(function (r) { return '<p><span class="n">' + esc(r[1]) + '</span><span class="v">' + price(r[2]) + '</span></p>'; }).join('') + '</div>' : '') +
        groups.slice(1).map(function (g) { return '<div>' + (g ? '<div class="ct">' + esc(g) + '</div>' : '') + rows(g) + '</div>'; }).join('') + '</div></div>';
    }
    if (k === 'classic' || k === 'salon') return '<div class="mt mt-' + k + '">' + (k === 'classic' ? '<small>' + nm + '</small><h3>MENU</h3>' : '<h3>SERVICES</h3>') +
      groups.map(function (g) { return '<div class="gr"><div class="mgl">' + esc(g) + '</div><div class="gi">' + rows(g) + '</div></div>'; }).join('') +
      '<div class="ft">' + (k === 'classic' ? esc(D.en || D.name || '') : '<b>' + nm + '</b><span>' + esc(D.hours || '') + '</span>') + '</div></div>';
    if (k === 'bakery') {
      var all = []; groups.forEach(function (g) { all = all.concat(by[g]); });
      return '<div class="mt mt-bakery"><small>' + esc(D.kick || nm) + '</small><h3>menu</h3><div class="bs">' + nm + '</div><div class="bg">' + all.map(function (r) {
        return '<div><i>' + memo(r[1]) + '</i><b>' + esc(r[1]) + '</b><span>' + won(r[2]) + '</span>' + (r[0] ? '<small>' + esc(r[0]) + '</small>' : '') + '</div>';
      }).join('') + '</div></div>';
    }
    if (k === 'member') {
      var al = []; groups.forEach(function (g) { al = al.concat(by[g]); });
      return '<div class="mt mt-member"><small>' + esc(D.en || 'Membership') + '</small><h3>회원권 안내</h3><div class="mc">' + al.map(function (r) {
        return '<div>' + (r[0] ? '<em>' + esc(r[0]) + '</em>' : '') + '<b>' + esc(r[1]) + '</b><span>' + won(r[2]) + '</span></div>';
      }).join('') + '</div><div class="ft">' + nm + (D.phone ? ' · 예약 ' + esc(D.phone) : '') + '</div></div>';
    }
    return '';
  }
  function fMenu() {
    var m = list('menu');
    if (!m.length && !ED) return '';
    var groups = [], by = {}, k = D.mt || '';
    m.forEach(function (r) { var g = r[0] || ''; if (!by[g]) { by[g] = []; groups.push(g); } by[g].push(r); });
    var body = k && m.length ? '<div class="' + LX('menu').trim() + '"' + LA('menu') + '>' + mtBody(k, groups, by) + '</div>' :
      '<div class="fmenu' + LX('menu') + '"' + LA('menu') + '>' + (m.length ? groups.map(function (g) {
        return (g ? '<div class="ct">' + esc(g) + '</div>' : '') + by[g].map(function (r) { return '<p><span class="n">' + esc(r[1]) + '</span><i></i><span class="v">' + price(r[2]) + '</span></p>'; }).join('');
      }).join('') : '<div class="empty">➕ 메뉴판 넣기</div>') + '</div>';
    var pick = ED ? '<div class="mtpick"><b>📋 메뉴판 모양 고르기</b><div>' + MT.map(function (x) { return '<button data-mt="' + x[0] + '" class="' + (x[0] === k ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' : '';
    var pr = !ED && m.length ? '<button class="mprint" data-hp-print>🖨️ 메뉴판 인쇄하기</button>' : '';
    return '<section class="sec g fmsec' + (k ? ' has-mt' : '') + '" id="hp-menu" data-pg="menu"><div class="wrap"><h2 class="t"><small class="s">MENU</small>메뉴</h2>' + pick + body + pr + '</div></section>';
  }
  function fTimes() {
    var t = list('times');
    if (!t.length && !(ED && D.skin === 'fb')) return '';
    return '<section class="sec ftsec" data-pg="home menu"><div class="wrap"><div class="ftimes' + LX('times') + '"' + LA('times') + '><h4>🕐 오늘 나오는 시간</h4>' +
      (t.length ? t.map(function (r) { return '<p><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></p>'; }).join('') : '<div class="empty">➕ 나오는 시간 넣기</div>') + '</div></div></section>';
  }
  function fHero() {
    var sk = D.skin;
    if (sk === 'fe') return '<div data-pg="home"><section class="hero">' + fpic(0, 'big') + F('vt', 'b', 'vt') + '</section>' +
      '<div class="eband"><a class="f" href="#hp-apply">예약하기</a><a class="o" href="#hp-menu">메뉴 보기</a></div>' +
      '<div class="eintro">' + fpic(5, 's') + '<div>' + F('sub', 'p', '') + '<a class="more" href="#hp-gal">가게 더 알아보기 →</a></div></div>' +
      fOpen() + (photo(4) || ED ? fpic(4, 'wide') : '') + '</div>';
    if (sk === 'fa') return '<div data-pg="home"><section class="hero">' + fpic(0, 'big') + '<div class="hh">' + F('kick', 'small', '') + F('title', 'h1', 'serif') + F('sub', 'p', '') + '</div>' + fOpen() + '</section></div>';
    if (sk === 'fb') return '<div data-pg="home"><section class="hero"><div class="bk">' + F('kick', 'small', '') + F('title', 'h1', '') + F('sub', 'p', '') + fpic(0, 'arch') + '</div>' + fOpen() + '</section></div>';
    if (sk === 'fc') return '<div data-pg="home"><section class="hero">' + fpic(0, 'big') + '<div class="in">' + F('en', 'small', '') + F('title', 'h1', 'serif') + F('sub', 'p', '') + '</div></section>' +
      '<div class="gl"></div><div class="finfo">' + ((D.hours || ED) ? '<b>영업</b>' + F('hours', 'span', '') : '') + ((D.off || ED) ? '<b>휴무</b>' + F('off', 'span', '') : '') +
      ((D.addr || ED) ? '<b>주소</b>' + F('addr', 'span', '') : '') + '</div><div class="gl"></div></div>';
    var q = encodeURIComponent((D.name || '') + ' ' + (D.addr || ''));
    return '<div data-pg="home"><section class="hero">' + fpic(0, 'arch') + F('en', 'small', '') + F('title', 'h1', 'serif') + '<p class="hr">' + esc(D.hours || '') + (D.off ? ' · ' + esc(D.off) + ' 휴무' : '') + '</p></section>' +
      '<div class="fbook"><a href="#hp-apply">🗓️ 예약</a><a href="' + (ED ? '#' : 'https://map.naver.com/p/search/' + q) + '" target="_blank" rel="noopener">🗺️ 네이버 길찾기</a><a href="#hp-menu">📖 메뉴</a></div></div>';
  }
  function fQuick() {
    if (ED) return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick ed"><button><i>🏠</i><b>가게 소개</b><span>›</span></button><button><i>📖</i><b>메뉴</b><span>›</span></button><button><i>🗓️</i><b>예약·문의</b><span>›</span></button><button><i>💬</i><b>자유게시판</b><span>›</span></button></div></div></section>';
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick" data-hpx-quick></div></div></section>';
  }
  function fPay() {
    var P = D.pay || {}, btn = [];
    if (P.book) btn.push('<a class="btn b" href="' + esc(P.book) + '" target="_blank" rel="noopener">🗓️ 예약하기</a>');
    if (P.link) btn.push('<a class="btn w" href="' + esc(P.link) + '" target="_blank" rel="noopener">💳 주문·결제</a>');
    if (P.store) btn.push('<a class="btn w" href="' + esc(P.store) + '" target="_blank" rel="noopener">🛍️ 스토어</a>');
    if (P.bank) btn.push('<button class="btn w" data-copy="' + esc(P.bank) + '">🏦 계좌 복사</button>');
    if (!btn.length && !ED) return '';
    return '<section class="sec" id="hp-pay" data-pg="menu ask"><div class="wrap"><h2 class="t">🗓️ 예약·주문</h2>' +
      (ED ? '<div class="box-ed" data-box="pay">' + (btn.length ? '<div class="btns">' + btn.join('') + '</div><p class="hint">✏️ 눌러서 고치기</p>' : '<b>➕ 예약·주문 링크 넣기</b><p>네이버 예약 · 주문 링크 · 스마트스토어 · 계좌</p>') + '</div>' :
        (P.bank ? '<p class="d">' + esc(P.bank) + '</p>' : '') + '<div class="btns">' + btn.join('') + '</div><p class="note">결제는 ' + esc(D.name) + '(으)로 바로 들어가요.</p>') +
      '</div></section>';
  }
  function htmlFood() {
    var h = topBar() + (D.skin === 'fb' ? ann() : '') + fHero() + (D.skin !== 'fb' ? ann() : '') + (D.skin === 'fb' ? fTimes() : '') + fSig() + fQuick() + apply();
    var tabs = fMenu() + (D.skin !== 'fb' ? fTimes() : '') + fPay() + gallery() + where() + faq() + board();
    return h + tabs + foot() + dock();
  }
  function html(d, edit) {
    D = d; ED = !!edit;
    if (d.ind === 'food') return htmlFood();
    var sk = d.skin, h = '';
    var tabs = subjects() + pay() + boss() + teach() + gallery() + where() + faq() + board();
    if (sk === 'a') h = ann() + topBar() + heroA() + quickMenu() + apply() + band();
    else if (sk === 'b') h = topBar() + heroB() + ann() + quickMenu() + apply() + band();
    else if (sk === 'c') h = topBar() + heroC() + quickMenu() + apply() + band();
    else h = topBar() + heroD() + quickMenu() + apply() + band();
    // 상담 칸(apply)은 처음 화면·상담 예약 탭 둘 다 — 상담 탭에선 자주 묻는 질문이 이어서 나옴
    return h + tabs + foot() + dock();
  }

  function toast(m) {
    var t = document.createElement('div'); t.className = 'hp-toast'; t.textContent = m; document.body.appendChild(t);
    setTimeout(function () { t.classList.add('on'); }, 10); setTimeout(function () { t.classList.remove('on'); setTimeout(function () { t.remove(); }, 400); }, 2200);
  }
  function copy(t, msg) {
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(msg || '복사했어요'); }, function () { prompt('복사해 주세요', t); });
  }

  // 그린 뒤 움직임(넘기는 카드 점·과정 추천·상담 신청·복사)
  function wire(el, d) {
    var sl = el.querySelector('#hp-slides'), ds = el.querySelector('#hp-dots');
    if (sl && ds) sl.addEventListener('scroll', function () { var w = sl.children[0].offsetWidth + 12, i = Math.round(sl.scrollLeft / w); for (var k = 0; k < ds.children.length; k++) ds.children[k].classList.toggle('on', k === i); }, { passive: true });
    var ans = el.querySelector('#hp-answer'), s = d.subj || [];
    function show(i) {
      if (!ans || !s[i]) return;
      ans.innerHTML = '<small>추천 과정' + (s[i][2] ? ' · ' + esc(s[i][2]) : '') + '</small><h3>' + esc(s[i][0]) + '</h3><p>' + esc(s[i][1]) + '</p><button class="btn y" data-hpx-ask data-c="' + esc(s[i][0]) + '">✍️ 이 과정 상담 신청</button>';
    }
    if (ans) { if (s.length) show(0); else ans.hidden = true; }
    el.addEventListener('click', function (e) {
      var g = e.target.closest('.goal');
      if (g && !el.classList.contains('edit')) { el.querySelectorAll('.goal').forEach(function (x) { x.classList.toggle('on', x === g); }); show(+g.dataset.i); return; }
      var eg = e.target.closest('.etabs [data-eg]');
      if (eg && !el.classList.contains('edit')) { var gv = eg.dataset.eg; el.querySelectorAll('.etabs button').forEach(function (x) { x.classList.toggle('on', x === eg); }); el.querySelectorAll('.ecards>div').forEach(function (x) { x.hidden = !!gv && (x.dataset.eg || '').indexOf(gv) < 0; }); return; }
      if (e.target.closest('[data-hp-print]')) { document.body.classList.add('hp-print-menu'); setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('hp-print-menu'); }, 500); }, 50); return; }
      var c = e.target.closest('[data-copy]');
      if (c && !el.classList.contains('edit')) { copy(c.dataset.copy, c.textContent.indexOf('계좌') > -1 ? '계좌번호를 복사했어요' : '주소를 복사했어요'); return; }
    });
  }

  function render(el, d, edit) {
    el.className = 'hp sk-' + d.skin + (edit ? ' edit' : '');
    el.innerHTML = html(d, edit);
    wire(el, d);
  }

  // 공개 화면: 주인(열쇠 가진 폰)에게만 [✏️ 고치기]
  function publicPage(el, d, id) {
    render(el, d, false);
    document.body.classList.add('hp-sk-' + d.skin);
    var KK = 'sava-hp-key-' + id, m = location.search.match(/[?&]edit=([0-9A-Za-z]{20,40})/);
    try { if (m) { localStorage.setItem(KK, m[1]); history.replaceState(null, '', location.pathname); } } catch (e) {}
    var key = ''; try { key = localStorage.getItem(KK) || ''; } catch (e) {}
    if (key) {
      var a = document.createElement('a'); a.className = 'hp-own'; a.href = '/hp/?id=' + encodeURIComponent(id); a.textContent = '✏️ 고치기';
      document.body.appendChild(a);
    }
    if (window.SavaHPX) window.SavaHPX.init({
      root: el, id: id, name: d.name || '', phone: d.phone || '', boss: d.ind === 'food' ? '사장님' : '원장님', keyName: KK,
      askW: d.ind === 'food' ? '예약·문의' : '', cLabel: d.ind === 'food' ? '무엇을' : '',
      courses: d.ind === 'food' ? ['예약', '단체·대관', '포장·주문'] : (d.subj || []).map(function (r) { return r[0]; }).filter(Boolean),
      pages: d.ind === 'food' ? [['home', '처음 화면', '🏠'], ['about', '가게 소개', '🏪'], ['menu', '메뉴', '📖'], ['ask', '예약·문의', '🗓️'], ['board', '자유게시판', '💬']] : [['home', '처음 화면', '🏠'], ['about', '학원 소개', '🏫'], ['course', '과정 안내', '📚'], ['teach', '강사진', '👩‍🏫'], ['ask', '상담 예약', '🎧'], ['board', '자유게시판', '💬']],
      anchors: d.ind === 'food' ? { 'hp-apply': 'ask', 'hp-menu': 'menu', 'hp-sig': 'menu', 'hp-pay': 'menu', 'hp-gal': 'about', 'hp-where': 'about', 'hp-faq': 'ask', 'hp-board': 'board' } : { 'hp-apply': 'ask', 'hp-subj': 'course', 'hp-pay': 'course', 'hp-boss': 'teach', 'hp-teach': 'teach', 'hp-gal': 'about', 'hp-where': 'about', 'hp-faq': 'ask', 'hp-board': 'board' }
    });
  }

  window.SavaHP = { MT: MT, SKINS: SKINS, SKINS_F: SKINS_F, skinsOf: skinsOf, LABELS: LABELS, DEF: DEF, LABEL: LABEL, LISTS: LISTS, fresh: fresh, render: render, html: html, publicPage: publicPage, esc: esc, copy: copy, toast: toast };
})();
