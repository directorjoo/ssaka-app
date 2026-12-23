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
  // 635 (12-15 대표님 ㅇㅋ): 💇 미용실·네일·피부 디자인 4가지 — 벤치마킹 표 docs/designs/hp-beauty/
  var SKINS_B = [
    { k: 'ba', n: 'A 라비 스카이 · 미용실', d: '하늘색 사진 · 명조 두 줄 · 흐르는 이름 띠' },
    { k: 'bb', n: 'B 로즈 살롱 · 네일', d: '사진 가득 · 손님 후기 · 점선 가격표' },
    { k: 'bc', n: 'C 스톤 오가닉 · 피부', d: '돌 질감 사진 · 숫자 세 칸 · 관리 코스' },
    { k: 'bd', n: 'D 모노 바버 · 남성 컷', d: '흑백 사진 · 가는 줄 메뉴 · 디자이너' }
  ];
  // 636 (12-15 대표님 ㅇㅋ): 🛍️ 화장품·액세서리·의류 디자인 4가지 — 벤치마킹 표 docs/designs/hp-shop/
  var SKINS_S = [
    { k: 'sa', n: 'A 파우더 클린 · 화장품', d: '검은 메뉴 띠 · 굵은 두 줄 · 베스트 상품' },
    { k: 'sb', n: 'B 펄 주얼리 · 액세서리', d: '흘림체 로고 · 명조 대문자 · 기획 배너' },
    { k: 'sc', n: 'C 데일리 캐주얼 · 의류', d: '사진 가득 · 할인 % · 단골 세일 띠' },
    { k: 'sd', n: 'D 에디토리얼 셀렉트 · 편집숍', d: '크림 바탕 · 아주 큰 이름 · 세로 사진' }
  ];
  // 663 (12-18 대표님 '애플·나이키 홈페이지 구조를 싸바식으로'): 모든 업종 공통 두 모양 — 벤치마킹 표 docs/designs/hp-xa-xn/
  var SKINS_X = [
    { k: 'xa', b: '애플', t: 'center', n: '✨ 쇼룸 타일 · 큰 글씨', d: '가운데 큰 글씨 · 두 단추 · 회색 타일 (미국 애플 구조)' },
    { k: 'xn', b: '나이키', t: 'full', n: '✨ 풀사진 임팩트 · 굵은 글씨', d: '사진 꽉 차게 · 굵은 글씨 · 세 장 띠 (미국 나이키 구조)' },
    { k: 'xh', b: '에르메스', t: 'caption', n: '🧡 크림 오렌지 · 장인', d: '크림 바탕 · 명조 이름 · 사진 아래 밑줄 한 줄 (프랑스 에르메스 구조)' },
    { k: 'xc', b: '샤넬', t: 'stack', n: '🖤 블랙 앤 화이트 · 모노', d: '흑백만 · 사진 한 장씩 차곡차곡 · 자세히 보기 (프랑스 샤넬 구조)' },
    { k: 'xv', b: '루이비통', t: 'full', n: '🤎 브라운 베이지 · 여행', d: '사진 가득 가운데 글씨 · 갈색 · 얇은 글씨 (프랑스 루이비통 구조)' },
    { k: 'xd', b: '디올', t: 'split', n: '🩶 그레이 쿠튀르 · 두 문', d: '회색 바탕 · 첫 화면 두 칸 사진 문 (프랑스 디올 구조)' },
    { k: 'xg', b: '구찌', t: 'full', n: '💚 딥 그린 버건디 · 클래식', d: '세로 큰 사진 · 명조 제목 · 서비스 칸 (이탈리아 구찌 구조)' },
    { k: 'xp', b: '프라다', t: 'grid', n: '🤍 화이트 미니멀 · 갈래 탭', d: '하양·검정 · 사진 네 칸 첫 화면 · 소식 카드 (이탈리아 프라다 구조)' },
    { k: 'xb', b: '보테가 베네타', t: 'grid', n: '💚 선명 그린 · 사진 바둑판', d: '쨍한 초록 · 큰 사진 가득 · 글씨 최소 (이탈리아 보테가 베네타 구조)' },
    { k: 'xr', b: '버버리', t: 'full', n: '🧥 트렌치 베이지 · 런던', d: '베이지 + 검정 · 굵은 대문자 · 상품 띠 (영국 버버리 구조)' },
    { k: 'xj', b: '조말론', t: 'center', n: '🕯️ 크림 블랙 · 선물 상자', d: '크림 바탕 · 검정 글씨 · 상품 사진 하얀 칸 (영국 조말론 구조)' },
    { k: 'xl', b: '리버티 런던', t: 'caption', n: '🌸 플라워 핑크 · 런던 백화점', d: '꽃분홍 띠 · 명조 · 사진 카드 (영국 리버티 런던 구조)' }
  ];
  var ZT = {}; SKINS_X.forEach(function (x) { ZT[x.k] = x.t; });
  function ZX() { return !!ZT[D.skin]; }
  function ZE(i) { return ({ shop: ['🧴', '💄', '👜', '🧥'], beauty: ['💇‍♀️', '💅', '✨', '🌿'], academy: ['📚', '✏️', '🎓', '🏫'] }[D.ind] || ['🍽️', '🍲', '🥢', '☕'])[i % 4]; }
  function zHero() {
    var w = { food: ['예약하기', '메뉴 보기'], beauty: ['예약하기', '시술 보기'], academy: ['상담 신청', '과정 보기'], shop: ['문의하기', '상품 보기'] }[D.ind] || ['예약하기', '메뉴 보기'];
    var kind = [D.cat, D.kick, D.name, D.en].join(' '); // 같은 업종 안에서도 말 다르게 (카페·빵집·네일·피부·옷·화장품)
    if (D.ind === 'food' && /카페|커피|cafe|coffee|디저트/i.test(kind)) w = ['픽업 주문', '음료·디저트 보기'];
    else if (D.ind === 'food' && /베이커리|빵|bakery/i.test(kind)) w = ['예약 주문', '오늘의 빵 보기'];
    else if (D.ind === 'beauty' && /네일|nail/i.test(kind)) w = ['예약하기', '네일 디자인 보기'];
    else if (D.ind === 'beauty' && /피부|에스테틱|skin|왁싱/i.test(kind)) w = ['상담 예약', '관리 코스 보기'];
    else if (D.ind === 'shop' && /옷|의류|패션|캐주얼|wear/i.test(kind)) w = ['문의하기', '새로 들어온 옷'];
    else if (D.ind === 'shop' && /화장품|코스메틱|스킨케어|cosmetic/i.test(kind)) w = ['문의하기', '베스트 제품 보기'];
    var go = list('items').length ? '#hp-items' : { beauty: '#hp-svc', academy: '#hp-subj', shop: '#hp-goods' }[D.ind] || '#hp-menu';
    var t = ZT[D.skin], sk = D.skin;
    var btn = '<div class="zb"><a class="f" href="#hp-apply">' + w[0] + '</a><a class="o" href="' + go + '">' + w[1] + ' ›</a></div>';
    var txt = '<div class="zt">' + F('kick', 'small', '') + F('title', 'h1', '') + F('sub', 'p', '') + btn + '</div>';
    if (t === 'caption' || t === 'stack') // 사진 꽉 차게 + 아래 가운데 짧은 글·밑줄 링크
      return '<div data-pg="home"><section class="hero zh zcap">' + fpic(0, 'big', ZE(0)) + txt + '</section></div>';
    if (t === 'split') { // 첫 화면 두 칸 사진 = 두 문 (예약 · 메뉴)
      return '<div data-pg="home"><section class="hero zh zsplit">' + txt + '<div class="zdoor"><a href="#hp-apply">' + fpic(0, 's', ZE(0)) + '<b>' + w[0] + '</b></a><a href="' + go + '">' + fpic(1, 's', ZE(1)) + '<b>' + w[1] + '</b></a></div></section></div>';
    }
    if (t === 'grid') // 사진 네 칸 첫 화면
      return '<div data-pg="home"><section class="hero zh zgrid">' + txt + '<div class="zg4">' + fpic(0, 's', ZE(0)) + fpic(1, 's', ZE(1)) + fpic(2, 's', ZE(2)) + fpic(3, 's', ZE(3)) + '</div></section></div>';
    var tri = sk === 'xn' && (photo(1) || photo(2) || photo(3) || ED) ? '<div class="ztri">' + fpic(1, 's', ZE(1)) + fpic(2, 's', ZE(2)) + fpic(3, 's', ZE(3)) + '</div>' : '';
    return '<div data-pg="home"><section class="hero zh' + (t === 'full' ? ' zfull' : '') + '">' + txt + fpic(0, 'big', ZE(0)) + '</section>' + tri + '</div>';
  }
  function skinsOf(ind) { return (ind === 'food' ? SKINS_F : ind === 'beauty' ? SKINS_B : ind === 'shop' ? SKINS_S : SKINS).concat(SKINS_X, SKINS_Y); }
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
      items: [['겨울방학 특강', '개정 TOEFL 4주 완성', '원장 직강 · 4영역 · 주 5회', '모집 중', '선착순', '/img/ex/jok-class.jpg'], ['겨울방학 특강', 'SAT 기초 & 실전', '미국 대학 입시 준비 · 주 3회', '모집 중', '', '/img/ex/jok-books.jpg'],
        ['정규반', 'IELTS', '영국·호주·캐나다 유학·이민', '상담 후 안내', '', ''], ['정규반', '내신 · 수능영어', '중·고등 방학 동안 다지기', '상담 후 안내', '', ''],
        ['1:1 맞춤', '말하기·쓰기 1:1 첨삭', '시험 날짜에 맞춘 개인 수업', '상담 후 안내', '소수정예', '/img/ex/jok-room.jpg']],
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
    // 644 대표님 '메뉴 하나가 하나의 상품' — 사진으로 메뉴 보기 [묶음·이름·설명·가격·딱지·사진]
    items: [['점심 특선', '짱뚱어탕 정식', '순천만 짱뚱어 보양탕에 남도 반찬 일곱 가지', '15,000원', '인기', '/img/ex/suncheon-tang.jpg'],
      ['점심 특선', '굴국밥', '생굴을 듬뿍 넣고 맑게 끓인 국밥', '12,000원', '', '/img/ex/suncheon-gul.jpg'],
      ['점심 특선', '생선구이 정식', '고등어 · 갈치 중 하나, 밥과 국 포함', '13,000원', '', '/img/ex/suncheon-gui.jpg'],
      ['계절 메뉴', '겨울 생굴 보쌈', '12월부터 2월까지만 나와요', '38,000원', '계절 한정', ''],
      ['계절 메뉴', '매생이 굴떡국', '겨울 남도 별미', '13,000원', '신메뉴', ''],
      ['저녁 상차림', '생선조림', '제철 생선을 칼칼하게 (2~3인)', '45,000원', '', '/img/ex/suncheon-jorim.jpg'],
      ['저녁 상차림', '홍어삼합', '국내산 홍어 · 묵은지 · 수육', '시가', '', ''],
      ['포장', '남도 반찬 세트', '반찬 다섯 가지 포장', '20,000원', '포장', '/img/ex/suncheon-banchan.jpg']],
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
      d.items = [['시그니처', '크림 라떼', '부드러운 크림을 얹은 라떼', '6,000원', '인기', ''], ['시그니처', '바닐라 빈 라떼', '마다가스카르 바닐라', '5,500원', '', ''],
        ['계절 메뉴', '겨울 딸기 라떼', '생딸기를 갈아 넣은 겨울 한정', '6,500원', '계절 한정', ''], ['계절 메뉴', '뱅쇼', '과일과 계피로 따뜻하게', '6,000원', '신메뉴', ''],
        ['디저트', '바스크 치즈케이크', '매일 아침 굽는 케이크', '6,500원', '', ''], ['디저트', '휘낭시에 세트', '세 가지 맛 한 상자', '9,000원', '선물', '']];
    } else if (skin === 'fb') {
      d.name = '싸바 베이커리'; d.en = 'SAVA BAKERY'; d.phone = '010-0000-0000'; d.addr = '서울 마포구 연남동'; d.addr2 = '1층'; d.hours = '08:00 – 20:00 (빵 떨어지면 마감)'; d.off = '월요일';
      d.ann = '🎄 크리스마스 케이크 예약 12/20까지'; d.kick = '매일 새벽 4시에 굽는'; d.title = '버터 향 가득한\n우리 동네 빵집'; d.sub = '천연 발효종 · 프랑스산 버터';
      d.sigTitle = '인기 빵'; d.sig = [['버터 크루아상', '', '4,200원'], ['우유 식빵', '품절', '5,800원'], ['소금빵', '', '3,000원'], ['딸기 케이크', '예약 주문', '38,000원']];
      d.times = [['오전 8시', '크루아상 · 소금빵'], ['오전 11시', '식빵 · 바게트'], ['오후 3시', '스콘 · 휘낭시에']];
      d.menu = [['빵', '버터 크루아상', '4,200'], ['빵', '소금빵', '3,000'], ['케이크', '딸기 케이크 (1호)', '38,000'], ['음료', '아메리카노', '3,500']];
      d.faq = [['케이크 예약은 언제까지요?', '받으시기 3일 전까지 해 주세요.'], ['빵은 몇 시에 나와요?', '위 [오늘 나오는 빵] 시간표를 봐 주세요.']];
      d.askSub = '케이크 예약·단체 주문을 남겨 주시면 연락드려요.'; d.photos = none;
      d.items = [['오늘의 빵', '버터 크루아상', '프랑스산 버터 결결이', '4,200원', '인기', ''], ['오늘의 빵', '소금빵', '오전 8시·오후 3시에 나와요', '3,000원', '', ''],
        ['계절 메뉴', '슈톨렌', '크리스마스까지 한정', '28,000원', '계절 한정', ''], ['계절 메뉴', '딸기 생크림 케이크', '겨울 딸기 듬뿍 (1호)', '38,000원', '예약 주문', ''],
        ['선물 세트', '구움과자 선물 상자', '휘낭시에 · 마들렌 8개', '18,000원', '선물', '']];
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
  // 💇 예시 — 디자인마다 어울리는 예시(A SAVA Hair · B SAVA NAIL · C Sava Skin · D 싸바 바버), 디자인을 바꿔도 쓴 내용은 그대로
  var BEAUTY = {
    v: 1, ind: 'beauty', skin: 'ba',
    name: 'SAVA Hair', en: 'Hair & Skin Studio', phone: '010-0000-0000',
    addr: '서울 성동구 성수동', addr2: '2층', way: '', hours: '10:00 – 21:00', off: '화요일',
    ann: '', kick: 'PROMOTION', title: '싸바 시그니처\n볼륨 매직', sub: '머릿결 하나만 바라본\n그간의 시간이 만든 결과',
    lead: '머릿결 하나만 바라본 그간의 여정이 만든 결과',
    stat1n: '12년', stat1t: '시술 경력', stat2n: '8,400+', stat2t: '누적 고객', stat3n: '1:1', stat3t: '전담 디자이너',
    svcTitle: '시술 안내', galTitle: '작품 사진', galSub: '',
    askSub: '원하는 시술과 날짜를 남겨 주시면 예약을 잡아 드려요.',
    svc: [['펌', '볼륨 매직', '뿌리부터 자연스럽게 살아나는 볼륨', '120,000원~'], ['커트', '레이어드 컷', '얼굴형에 맞춘 가벼운 층', '25,000원'],
      ['염색', '뿌리 염색', '자라난 뿌리만 자연스럽게', '60,000원~'], ['클리닉', '수분 클리닉', '상한 머릿결 집중 관리', '50,000원']],
    menu: [['커트', '여성 커트', '25,000'], ['커트', '남성 커트', '18,000'], ['펌', '볼륨 매직', '120,000~'], ['펌', '디지털 펌', '100,000~'], ['염색', '전체 염색', '80,000~'], ['클리닉', '수분 클리닉', '50,000']],
    items: [['이번 달 이벤트', '볼륨 매직 + 수분 클리닉', '처음 오신 분 20% 할인', '150,000원', '20% 할인', ''], ['베스트 시술', '레이어드 컷', '얼굴형에 맞춘 가벼운 층', '25,000원', '인기', ''],
      ['베스트 시술', '뿌리 염색', '자라난 뿌리만 자연스럽게', '60,000원~', '', ''], ['남성', '다운펌 + 커트', '옆머리 차분하게', '45,000원', '', '']],
    staff: [['대표 원장', '경력 15년', '펌 · 매직'], ['실장', '경력 8년', '염색 · 탈색'], ['디자이너', '경력 4년', '커트 · 남성 펌']],
    rv: [['머릿결이 정말 부드러워졌어요. 한 달이 지나도 그대로예요.', '김○○ 님'], ['예약 시간에 딱 맞춰 기다림 없이 받았어요.', '이○○ 님'], ['원하는 느낌을 잘 알아주셔서 다음에도 올게요.', '박○○ 님']],
    faq: [['예약 없이 가도 되나요?', '예약 손님을 먼저 해 드려요. 전화나 [예약·문의]로 먼저 남겨 주세요.'], ['주차할 수 있나요?', '건물 뒤 주차장 1시간 무료예요.']],
    photos: [{ u: '', c: '대표 사진' }, { u: '', c: '시술 사진' }, { u: '', c: '시술 사진' }, { u: '', c: '시술 사진' }, { u: '', c: '작품 사진' }, { u: '', c: '매장' }],
    links: { home: '', youtube: '', blog: '', insta: '', cafe: '', kakao: '' },
    pay: { link: '', store: '', book: '', bank: '' }
  };
  function beautyEx(skin) {
    var d = JSON.parse(JSON.stringify(BEAUTY)); d.skin = skin;
    if (skin === 'bb') {
      d.name = 'SAVA NAIL'; d.en = 'NAIL & LASH'; d.kick = ''; d.title = '손끝까지 예쁜 하루'; d.sub = '젤 · 아트 · 속눈썹 1:1 예약제'; d.off = '일요일';
      d.lead = '하나하나 손으로, 오래가는 예쁨'; d.svcTitle = '시술 안내';
      d.stat1n = '10년'; d.stat1t = '네일 경력'; d.stat3t = '1:1 예약제';
      d.svc = [['핸드', '원컬러 젤', '한 달 가는 기본 젤', '40,000원'], ['핸드', '아트', '손톱 2개 아트', '50,000원~'], ['풋', '풋 젤', '발끝까지 깔끔하게', '50,000원'], ['속눈썹', '속눈썹 연장', '자연스러운 C컬', '60,000원']];
      d.menu = [['핸드', '원컬러 젤', '40,000'], ['핸드', '아트 (2개)', '50,000~'], ['풋', '풋 젤', '50,000'], ['속눈썹', '연장', '60,000'], ['속눈썹', '리터치', '40,000']];
      d.staff = [['원장', '경력 10년', '젤 · 아트'], ['실장', '경력 6년', '속눈썹 연장']];
      d.rv = [['색이 사진보다 예뻐요. 한 달 넘게 안 떨어졌어요.', '김○○ 님'], ['예약 시간에 딱 맞춰 기다림 없이 받았어요.', '이○○ 님'], ['속눈썹이 자연스러워서 다들 물어봐요.', '박○○ 님']];
      d.faq = [['제거만 해도 되나요?', '네. 제거만 하셔도 돼요(10,000원).'], ['아트는 미리 정해 가야 하나요?', '사진을 가져오시거나, 오셔서 같이 골라도 돼요.']];
      d.items = [['이번 달 아트', '겨울 눈꽃 아트', '손톱 2개 + 원컬러', '55,000원', '이달 한정', ''], ['이번 달 아트', '체리 레드 원컬러', '연말 데일리 컬러', '40,000원', '인기', ''], ['속눈썹', 'C컬 연장', '자연스럽게 4주', '60,000원', '', ''], ['풋', '풋 젤 + 각질', '발끝까지 깔끔하게', '60,000원', '', '']];
    } else if (skin === 'bc') {
      d.name = 'Sava Skin'; d.en = 'SKIN CARE'; d.kick = ''; d.title = '오늘도 내일도,\n더 편안한\n나를 위해'; d.sub = '1:1 맞춤 피부관리'; d.off = '일요일';
      d.lead = '피부 결을 먼저 보고, 꼭 필요한 관리만'; d.svcTitle = '관리 코스';
      d.stat1t = '관리 경력'; d.stat3t = '전담 관리';
      d.svc = [['관리', '수분 집중 관리', '70분 · 건조·당김 피부', '90,000원'], ['관리', '진정 리커버리', '60분 · 붉은기·예민 피부', '80,000원'], ['관리', '윤광 리프팅', '90분 · 탄력·광채', '130,000원']];
      d.menu = [['관리', '수분 집중 관리 (70분)', '90,000'], ['관리', '진정 리커버리 (60분)', '80,000'], ['관리', '윤광 리프팅 (90분)', '130,000'], ['회원권', '10회 관리권', '800,000']];
      d.staff = [['원장', '경력 12년', '피부관리사 1급'], ['관리사', '경력 5년', '예민 피부 관리']];
      d.rv = [['관리 받고 나면 얼굴이 한결 편해져요.', '김○○ 님'], ['조용하고 깨끗해서 쉬러 오는 느낌이에요.', '이○○ 님'], ['억지로 권하지 않아서 마음 편히 다녀요.', '박○○ 님']];
      d.faq = [['처음인데 무엇을 받으면 되나요?', '오시면 피부 상태를 먼저 보고 맞는 관리를 알려 드려요.'], ['남자도 받을 수 있나요?', '네. 남성분도 많이 오세요.']];
      d.items = [['겨울 집중 관리', '수분 집중 관리', '70분 · 건조·당김 피부', '90,000원', '계절 추천', ''], ['겨울 집중 관리', '진정 리커버리', '60분 · 붉은기 피부', '80,000원', '', ''], ['회원권', '10회 관리권', '한 번에 1회 더 드려요', '800,000원', '1회 더', '']];
    } else if (skin === 'bd') {
      d.name = '싸바 바버'; d.en = 'SAVA BARBER'; d.kick = ''; d.title = ''; d.sub = '깔끔한 남자 머리,\n예약제로 기다림 없이.'; d.off = '월요일';
      d.lead = '깔끔한 남자 머리'; d.svcTitle = '시술 안내';
      d.stat1t = '바버 경력'; d.stat3t = '예약제';
      d.svc = [['커트', '남성 커트', '두피 샴푸 포함', '22,000원'], ['펌', '다운펌', '옆머리 차분하게', '35,000원'], ['면도', '커트 + 면도', '뜨거운 수건 면도', '30,000원']];
      d.menu = [['커트', '남성 커트', '22,000'], ['커트', '커트 + 면도', '30,000'], ['펌', '다운펌', '35,000'], ['펌', '애즈펌', '60,000~']];
      d.staff = [['대표 원장', '경력 15년', '클래식 컷'], ['실장', '경력 8년', '페이드 컷'], ['디자이너', '경력 4년', '다운펌']];
      d.rv = [['예약 시간에 바로 앉았어요. 깔끔하게 잘 잘라 주세요.', '김○○ 님'], ['다운펌 하고 아침이 편해졌어요.', '이○○ 님'], ['면도까지 받으니 개운해요.', '박○○ 님']];
      d.faq = [['예약 없이 가도 되나요?', '예약제라 먼저 예약해 주시면 기다림 없이 해 드려요.'], ['카드 되나요?', '네. 카드·계좌이체 다 돼요.']];
      d.items = [['베스트', '클래식 컷', '두피 샴푸 · 드라이', '22,000원', '인기', ''], ['베스트', '다운펌 + 커트', '옆머리 차분하게', '50,000원', '', ''], ['면도', '뜨거운 수건 면도', '커트와 같이 하면 5,000원 빼 드려요', '15,000원', '', '']];
    }
    return d;
  }
  // 🛍️ 예시 — 디자인마다 어울리는 예시(A SAVA. 화장품 · B Sava 주얼리 · C SAVA 의류 · D 싸바 셀렉트), 디자인을 바꿔도 쓴 내용은 그대로
  // 사진: 0 대표 · 1~4 상품(앞 4개) · 5 브랜드 소개
  var SHOP = {
    v: 1, ind: 'shop', skin: 'sa',
    name: 'SAVA.', en: 'SKINCARE', phone: '010-0000-0000',
    addr: '서울 성동구 성수동', addr2: '1층 쇼룸', way: '', hours: '11:00 – 20:00', off: '월요일',
    ann: '', kick: '자극 없이 깨끗하게, 싸바 클렌징 라인', title: '순한 성분으로\n가볍게 지워내는 하루.',
    sub: '순한 성분, 맑은 피부.\n싸바가 매일 쓰는 화장품을 만들어요.', lead: 'Hello',
    goodsTitle: 'BEST PRODUCT',
    goods: [['스킨케어', '수분 앰플', '가볍게 스며드는 촉촉함', '22,000원', '', ''], ['메이크업', '립 틴트', '맑게 물드는 데일리 컬러', '18,000원', '', ''],
      ['스킨케어', '클렌징 오일', '메이크업까지 한 번에', '24,000원', '30,000원', ''], ['메이크업', '블러셔', '자연스러운 볼 혈색', '16,000원', '', '']],
    bn: [['NEW', '내추럴 비건 아이섀도', ''], ['GIFT', '연말 선물 세트', '']],
    items: [['시즌 컬렉션', '겨울 보습 크림', '건조한 겨울 피부를 촉촉하게', '28,000원', '신상품', ''], ['시즌 컬렉션', '립 & 치크 세트', '연말 데일리 컬러 두 가지', '32,000원', '한정', ''],
      ['선물 세트', '클렌징 선물 상자', '오일 · 폼 · 리본 포장', '45,000원', '선물', ''], ['베스트', '수분 앰플', '가볍게 스며드는 촉촉함', '22,000원', '인기', ''], ['세일', '선크림 2개 묶음', '여름 재고 30% 세일', '25,200원', '30% 할인', '']],
    rv: [['순해서 예민한 피부에도 잘 맞아요.', '김○○ 님'], ['포장이 예뻐서 선물로 좋았어요.', '이○○ 님']],
    askSub: '상품·단체 주문·입점 문의를 남겨 주시면 연락드려요.',
    faq: [['어디서 살 수 있나요?', '아래 [사러 가기]를 누르면 온라인 스토어로 가요. 쇼룸에서도 살 수 있어요.'], ['교환·반품 되나요?', '받으신 뒤 7일 안에, 뜯지 않은 상품은 돼요.']],
    photos: [{ u: '', c: '대표 사진' }, { u: '', c: '상품 사진' }, { u: '', c: '상품 사진' }, { u: '', c: '상품 사진' }, { u: '', c: '상품 사진' }, { u: '', c: '브랜드 사진' }],
    links: { home: '', youtube: '', blog: '', insta: '', cafe: '', kakao: '' },
    pay: { link: '', store: '', book: '', bank: '' }
  };
  function shopEx(skin) {
    var d = JSON.parse(JSON.stringify(SHOP)); d.skin = skin;
    if (skin === 'sb') {
      d.name = 'Sava'; d.en = 'JEWELRY'; d.kick = '싸바는 나를 빛내는 주얼리를 만들어요.'; d.title = "MAY TODAY'S RADIANCE\nLAST A LITTLE LONGER";
      d.sub = '매일 하기 좋은 가벼운 주얼리.\n선물 포장은 무료예요.'; d.lead = 'ABOUT'; d.goodsTitle = 'BEST PRODUCT';
      d.goods = [['시계', '실버 데일리 시계', '', '97,000원', '', ''], ['반지', '진주 레이어드 반지', '', '70,000원', '', ''], ['목걸이', '꽃잎 목걸이', '', '58,000원', '', ''], ['팔찌', '큐빅 테니스 팔찌', '품절', '117,000원', '', '']];
      d.bn = [['SHOP NOW ›', 'NEW WINTER|collection', ''], ['SHOP NOW ›', 'GIFT FOR|you', ''], ['연말 선물 기획전', 'SEASON|OFF 30%', '']];
      d.rv = [['사진보다 실물이 더 반짝여요.', '김○○ 님'], ['선물 포장이 정말 예뻐요.', '이○○ 님']];
      d.faq = [['선물 포장 되나요?', '네. 모든 상품 무료로 포장해 드려요.'], ['사이즈 조절 되나요?', '반지는 한 번 무료로 조절해 드려요.']];
      d.items = [['시즌 컬렉션', '눈꽃 진주 귀걸이', '겨울 한정 디자인', '48,000원', '신상품', ''], ['선물 세트', '목걸이 + 귀걸이 세트', '선물 상자 무료 포장', '98,000원', '선물', ''], ['베스트', '실버 데일리 반지', '매일 하기 좋은 가는 반지', '39,000원', '인기', '']];
    } else if (skin === 'sc') {
      d.name = 'SAVA'; d.en = 'DAILY CASUAL'; d.kick = '이번 주 단골 할인'; d.title = '겨울 베스트 컬렉션'; d.sub = '단골 손님께 최대 30% 할인 혜택으로 만날 수 있어요.';
      d.lead = '일상에 자연스럽게 스며드는 옷을 골라요. 과한 장식 없이 편안한 매일을 만나 보세요.'; d.goodsTitle = 'Unisex Casual';
      d.goods = [['하의', '와이드 카고 팬츠 베이지', '', '135,200원', '169,000원', ''], ['상의', '오버핏 반팔 티셔츠', '', '39,000원', '', ''], ['아우터', '울 블렌드 코트', '', '189,000원', '239,000원', ''], ['가방', '캔버스 토트백', '품절', '45,000원', '', '']];
      d.bn = [['주말 동안 시크릿 할인을 만나 보세요', '단골 손님에게만, 최대 30% 세일', '']];
      d.rv = [['핏이 예쁘고 편해요. 색 하나 더 샀어요.', '김○○ 님'], ['배송이 빨라서 좋았어요.', '이○○ 님']];
      d.faq = [['사이즈는 어떻게 골라요?', '상품마다 실측 사이즈를 적어 두었어요. 문의 주시면 골라 드려요.'], ['교환·반품 되나요?', '받으신 뒤 7일 안에 돼요.']];
      d.items = [['시즌 컬렉션', '울 블렌드 코트', '겨울 베스트 · 3색', '189,000원', '20% 할인', ''], ['시즌 컬렉션', '기모 맨투맨', '안쪽까지 따뜻하게', '49,000원', '신상품', ''], ['세일', '와이드 카고 팬츠', '단골 손님 20% 세일', '135,200원', '세일', '']];
    } else if (skin === 'sd') {
      d.name = '싸바 셀렉트'; d.en = 'SAVA SELECT'; d.kick = ''; d.title = '오래 입을 옷만 골라 둡니다.'; d.sub = '고르고 고른 옷과 소품, 동네 편집숍';
      d.lead = '매주 금요일 새 물건이 들어와요 · 매장에서도 볼 수 있어요'; d.goodsTitle = '신상품';
      d.goods = [['가방', '가죽 숄더백', '', '89,000원', '', ''], ['소품', '울 니트 머플러', '', '39,000원', '', ''], ['옷', '빈티지 데님 셔츠', '하나뿐', '58,000원', '', ''], ['소품', '은 귀걸이', '', '29,000원', '', '']];
      d.bn = [['이번 주', '겨울 빈티지 입고', ''], ['매장 행사', '금요일 저녁 7시 신상 공개', '']];
      d.rv = [['사진보다 실물이 더 예뻐요. 머플러 색이 딱 좋아요.', '박○○ 님'], ['사장님이 잘 골라 주셔서 믿고 사요.', '이○○ 님']];
      d.faq = [['매장에서도 살 수 있나요?', '네. 온라인에 올린 물건은 매장에도 있어요. 하나뿐인 물건은 먼저 오신 분께 드려요.'], ['택배 되나요?', '네. 3만 원 이상 무료 배송이에요.']];
      d.items = [['이번 주 입고', '빈티지 울 니트', '하나뿐인 물건', '58,000원', '하나뿐', ''], ['이번 주 입고', '가죽 숄더백', '부드러운 소가죽', '89,000원', '', ''], ['선물', '은 귀걸이 선물 상자', '포장 무료', '29,000원', '선물', '']];
    }
    return d;
  }
  // 예시로 남은 칸 이름(처음엔 모두)
  function allEx(d) {
    var ex = [];
    ['name', 'en', 'phone', 'addr', 'addr2', 'way', 'hours', 'ann', 'kick', 'title', 'sub', 'tileBig', 'tileSmall', 'stat1n', 'stat1t', 'stat2n', 'stat2t', 'bossTitle', 'bossSub', 'band', 'bandSub', 'subjTitle', 'galTitle', 'galSub', 'promo', 'askSub', 'boss', 'subj', 'teach', 'faq', 'items'].forEach(function (k) { if (d[k] && (d[k].length || typeof d[k] === 'string')) ex.push(k); });
    for (var i = 0; i < 6; i++) ex.push('p' + i);
    return ex;
  }
  function allExF(d) {
    var ex = ['name', 'en', 'phone', 'addr', 'addr2', 'hours', 'off', 'ann', 'kick', 'title', 'sub', 'sigTitle', 'galTitle', 'askSub', 'sig', 'menu', 'times', 'faq', 'items'];
    ['vt', 'sigSub'].forEach(function (k) { if (d[k]) ex.push(k); });
    for (var i = 0; i < 6; i++) if (d.photos[i] && d.photos[i].u) ex.push('p' + i);
    return ex;
  }
  function allExB(d) {
    var ex = [];
    ['name', 'en', 'phone', 'addr', 'addr2', 'hours', 'off', 'ann', 'kick', 'title', 'sub', 'lead', 'stat1n', 'stat1t', 'stat2n', 'stat2t', 'stat3n', 'stat3t', 'svcTitle', 'galTitle', 'askSub', 'svc', 'menu', 'staff', 'rv', 'faq', 'items'].forEach(function (k) { if (d[k] && (d[k].length || typeof d[k] === 'string')) ex.push(k); });
    return ex;
  }
  function allExS(d) {
    var ex = [];
    ['name', 'en', 'phone', 'addr', 'addr2', 'hours', 'off', 'ann', 'kick', 'title', 'sub', 'lead', 'goodsTitle', 'askSub', 'goods', 'bn', 'rv', 'faq', 'items'].forEach(function (k) { if (d[k] && (d[k].length || typeof d[k] === 'string')) ex.push(k); });
    return ex;
  }
  function fresh(ind, skin) {
    if (ind === 'shop') { var g = shopEx(skin || 'sa'); g.ex = allExS(g); return g; }
    if (ind === 'food') { var f = foodEx(skin || 'fc'); f.ex = allExF(f); return f; }
    if (ind === 'beauty') { var b = beautyEx(skin || 'ba'); b.ex = allExB(b); return b; }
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
  var LABEL_B = {
    name: '가게 이름', en: '영어 이름(디자인 장식용)', phone: '전화번호', addr: '주소', addr2: '건물·층', way: '찾아오는 길', hours: '영업시간', off: '쉬는 날',
    ann: '맨 위 알림 띠', kick: '작은 머리말 (PROMOTION 등)', title: '큰 제목', sub: '소개 한두 줄', lead: '가운데 한 줄 소개',
    stat1n: '숫자 1', stat1t: '숫자 1 설명', stat2n: '숫자 2', stat2t: '숫자 2 설명', stat3n: '숫자 3', stat3t: '숫자 3 설명',
    svcTitle: '시술 칸 제목', galTitle: '사진 칸 제목', galSub: '사진 칸 설명', askSub: '예약·문의 설명'
  };
  var LABEL_S = {
    name: '가게·브랜드 이름', en: '영어 한 줄 (디자인 장식용)', phone: '전화번호', addr: '매장 주소 (없으면 비워 두세요)', addr2: '건물·층', way: '찾아오는 길', hours: '영업시간', off: '쉬는 날',
    ann: '맨 위 알림 띠', kick: '작은 머리말', title: '큰 제목', sub: '브랜드 소개 한두 줄', lead: '소개 칸 작은 제목·한 줄', goodsTitle: '상품 칸 제목', askSub: '문의 설명'
  };
  [LABEL, LABEL_F, LABEL_B, LABEL_S].forEach(function (L) { L.park = '주차·찾아오는 길 자세히'; L.story = '우리 이야기 (길게 써도 돼요)'; L.storyTitle = '우리 이야기 칸 제목'; L.bentoTitle = '찾는 이유 칸 제목'; L.finalT = '맨 아래 예약 띠 한 줄'; }); // 656
  var LABELS = { academy: LABEL, food: LABEL_F, beauty: LABEL_B, shop: LABEL_S };
  // 648 대표님 '미용실인데 우리 학원 주소': 업종마다 쓰는 말 (모든 창·단추가 이것을 씀)
  var WORDS = {
    academy: { biz: '학원', boss: '원장님', item: '강좌', pay: '💳 수강료 결제·예약', payS: '결제는 우리 학원 사업자로 바로 들어가요(싸바를 거치지 않아요). 있는 것만 넣으세요.', links: '🔗 우리 학원 주소' },
    food: { biz: '가게', boss: '사장님', item: '메뉴', pay: '💳 결제·예약·주문', payS: '결제는 우리 가게 사업자로 바로 들어가요(싸바를 거치지 않아요). 있는 것만 넣으세요.', links: '🔗 우리 가게 주소' },
    beauty: { biz: '가게', boss: '원장님', item: '시술', pay: '💳 시술 예약·결제', payS: '결제는 우리 가게 사업자로 바로 들어가요(싸바를 거치지 않아요). 있는 것만 넣으세요.', links: '🔗 우리 가게 주소' },
    shop: { biz: '브랜드', boss: '사장님', item: '상품', pay: '💳 결제·스토어', payS: '결제는 우리 사업자로 바로 들어가요(싸바를 거치지 않아요). 있는 것만 넣으세요.', links: '🔗 우리 브랜드 주소' }
  };
  function W(ind) { return WORDS[ind] || WORDS.food; }
  var ITEMS_BY = {
    food: { n: '사진 메뉴 (메뉴 하나하나 카드)', cols: ['묶음 (점심 특선·계절 메뉴·대표…)', '메뉴 이름', '한 줄 설명', '가격', '딱지 (인기·신메뉴·품절·계절 한정)'] },
    beauty: { n: '사진 시술 (시술 하나하나 카드)', cols: ['묶음 (커트·펌·염색·네일…)', '시술 이름', '한 줄 설명', '가격', '딱지 (인기·신규·이벤트)'] },
    academy: { n: '사진 강좌 (강좌 하나하나 카드)', cols: ['묶음 (방학 특강·정규반…)', '강좌 이름', '한 줄 설명', '수강료', '딱지 (모집 중·선착순·마감)'] },
    shop: { n: '사진 상품 (상품 하나하나 카드)', cols: ['묶음 (스킨케어·반지·상의…)', '상품 이름', '한 줄 설명', '가격', '딱지 (베스트·신상·품절)'] }
  };
  var MENU_BY = { beauty: { n: '가격표', cols: ['갈래 (커트·펌·염색…)', '시술 이름', '가격'] }, academy: { n: '수강료 표', cols: ['갈래 (정규반·특강…)', '과정 이름', '수강료'] }, shop: { n: '가격표', cols: ['갈래', '상품 이름', '가격'] } };
  function listDef(k, ind) { var L = LISTS[k], O = k === 'items' ? ITEMS_BY[ind] : k === 'menu' ? MENU_BY[ind] : null; return L && O ? { n: O.n, cols: O.cols, max: L.max } : L; }
  var LISTS = {
    goods: { n: '상품', cols: ['갈래 (스킨케어·반지·상의…)', '상품 이름', '한 줄 설명 (품절이라고 쓰면 딱지)', '가격', '원래 가격 (쓰면 할인 % 표시)', '사러 가기 링크 (스마트스토어 등)'], max: 20 },
    bn: { n: '기획전 배너', cols: ['작은 글', '큰 글 (| 로 줄 나눔)', '누르면 갈 링크 (없으면 상품으로)'], max: 3 },
    svc: { n: '시술 안내', cols: ['갈래 (커트·펌·네일…)', '시술 이름', '한 줄 설명 (시간·대상)', '가격'], max: 10 },
    staff: { n: '디자이너', cols: ['직함 (대표 원장·실장…)', '경력', '잘하는 것'], max: 6 },
    rv: { n: '손님 후기', cols: ['후기 글', '이름 (김○○ 님)'], max: 12 },
    items: { n: '사진 메뉴 (메뉴 하나하나 상품 카드)', cols: ['묶음 (점심 특선·계절 메뉴·대표…)', '메뉴 이름', '한 줄 설명', '가격', '딱지 (인기·신메뉴·품절·계절 한정)'], max: 30 },
    news: { n: '소식·이벤트', cols: ['제목 (예: 12월 할인, 방학 특강)', '날짜·기간 (예: 12/20까지)', '내용'], max: 10 },
    video: { n: '영상', cols: ['유튜브 주소 (붙여 넣기)', '한 줄 설명'], max: 20 },
    sig: { n: '대표 메뉴', cols: ['이름', '한 줄 설명 (품절이라고 쓰면 빨간 딱지)', '가격'], max: 6 },
    menu: { n: '메뉴판', cols: ['갈래 (커피·점심·케이크…)', '메뉴 이름', '가격'], max: 30 },
    times: { n: '오늘 나오는 시간', cols: ['시각', '나오는 것'], max: 8 },
    boss: { n: '원장 경력', cols: ['항목 (저서·경력·강의…)', '내용'], max: 8 },
    subj: { n: '과목·강좌', cols: ['과목 이름', '한 줄 설명', '표시 (모집 중·선착순…)'], max: 10 },
    teach: { n: '강사진', cols: ['이름', '과목', '한 줄 소개'], max: 10 },
    faq: { n: '자주 묻는 질문', cols: ['질문', '답'], max: 10 },
    // 656: 655 새 칸을 사장님이 직접 고치기
    proof: { n: '믿음 숫자 (큰 숫자)', cols: ['숫자 (예: 4.9 · 1,963)', '설명 (예: 네이버 별점 · 방문자 리뷰)'], max: 4 },
    kw: { n: '손님이 꼽은 좋은 점 (막대)', cols: ['좋은 점 (예: 음식이 맛있어요)', '몇 명 (예: 312)'], max: 6 },
    bento: { n: '찾는 이유 카드 (3개 이상)', cols: ['그림 하나 (예: 🍲)', '제목 (예: 매일 새벽 손질)', '한 줄 설명'], max: 6 },
    steps: { n: '이용 순서 (2~4단계)', cols: ['단계 (예: 예약하기)', '한 줄 설명'], max: 4 },
    pinfo: { n: '이용 정보 한눈에', cols: ['항목 (좌석·편의 시설·지하철·버스·주차·결제…)', '내용 (편의 시설은 · 로 나눠 쓰기)'], max: 10 }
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
    var inner = html != null ? html : (v ? br(v) : '<span class="ph">✏️ ' + esc((LABELS[D.ind] || LABEL)[k] || '') + '</span>');
    return '<' + tag + ' class="' + (cls || '') + (isEx(k) ? ' hp-ex' : '') + '"' + (ED ? ' data-f="' + k + '"' : '') + '>' + inner + '</' + tag + '>';
  }
  function LA(k) { return ED ? ' data-l="' + k + '"' : ''; }
  function LX(k) { return isEx(k) ? ' hp-ex' : ''; }
  function photo(i) { var p = D.photos[i] || {}; return p.u || ''; }
  function PA(i) { return ' data-pi="' + i + '"' + (ED ? ' data-p="' + i + '"' : ''); }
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
    if (D.skin === 'ba') logo = '<div class="logo blg">' + F('name', 'b', '') + F('en', 'small', '') + '</div>';
    if (D.skin === 'bd' && D.en) logo = '<b class="logo">' + esc(D.en) + '</b>'; // 모노 바버: 위엔 영어 이름, 사진 위엔 큰 한글 이름
    if (D.skin === 'bc') logo = '<div class="logo bfl"><i>❀</i>' + F('name', 'b', '') + '</div>';
    if (D.skin === 'fe') logo ='<div class="logo elg"><span class="mk">' + esc((D.vt || D.name || '').trim().charAt(0)) + '</span><span>' + F('name', 'b', '') + F('en', 'small', '') + '</span></div>';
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
    if (!D.promo && (!ED || D.ind !== 'academy')) return '';
    var ls = String(D.promo || '').split('\n'), inner = ls.map(function (l, i) { return i === 1 ? '<em>' + esc(l) + '</em>' : esc(l); }).join('<br>');
    var bg = photo(1) ? ' style="background-image:linear-gradient(100deg,rgba(10,14,28,.78) 0%,rgba(10,14,28,.35) 70%,rgba(10,14,28,.1)),url(' + esc(photo(1)) + ')"' : '';
    return '<div class="xpromo"' + bg + '>' + F('promo', 'h3', '', D.promo ? inner : null) + '</div>';
  }
  // 649 대표님 '아주 중요': 모든 홈페이지에 🟢 네이버 플레이스 연결 탭 — 처음 화면(예약·문의 바로 아래) + ☰ '네이버 플레이스' 탭
  //   플레이스 주소(D.np.url)가 있으면 리뷰·메뉴·사진·지도로 바로, 없으면 가게 이름·주소로 네이버 지도 찾기
  function npSec() {
    var NP = window.SavaNPlace; if (!NP) return '';
    var u = (D.np && D.np.url) || '', item = { beauty: '가격', shop: '상품', academy: '수업' }[D.ind] || '메뉴';
    var book = (D.pay && D.pay.book) || '';
    var L = NP.links(u, D.name, D.addr, item, /^https:\/\//.test(book) && /naver/.test(book) ? book : '');
    if (!L && !ED) return '';
    var hr = function (x) { return ED ? '#' : esc(x); }, T = L ? L.tabs : [];
    var h = '<section class="sec xnp" id="hp-np" data-pg="home naver"><div class="wrap">' +
      '<a class="np-h" href="' + (L ? hr(L.home) : '#') + '" target="_blank" rel="noopener"><i class="np-n">N</i><span><b>네이버 플레이스</b><small>' + (L && L.exact ? '리뷰 · ' + item + ' · 사진 · 지도 바로 보기' : '네이버에서 ' + (W(D.ind).biz === '브랜드' ? '우리 브랜드' : '우리 ' + W(D.ind).biz) + ' 리뷰·사진 보기') + '</small></span><em>›</em></a>' +
      (T.length ? '<div class="np-g">' + T.map(function (t) { return '<a href="' + hr(t[2]) + '" target="_blank" rel="noopener"><i>' + t[1] + '</i><span>' + t[0] + '</span></a>'; }).join('') + '</div>' : '') +
      (ED ? '<div class="box-ed" data-box="np">' + (u ? '<p class="hint">✏️ 눌러서 플레이스 주소 고치기</p>' : '<b>➕ 네이버 플레이스 주소 넣기</b><p class="hint">넣으면 리뷰·' + item + '·사진·지도 탭이 생겨요 (안 넣으면 ' + W(D.ind).biz + ' 이름으로 찾기)</p>') + '</div>' : '') +
      '</div></section>';
    return h;
  }
  function apply() {
    if (!D.phone && !ED) return npSec();
    var lines = String(D.askSub || '').split('\n');
    return '<section class="sec xask" id="hp-apply" data-pg="ask home"><div class="wrap">' + promo() +
      '<button class="xc" data-hpx-ask><small>온라인 ' + (D.ind !== 'academy' && D.ind !== 'shop' ? '예약·문의' : '문의') + '</small><h3>' + (D.ind !== 'academy' && D.ind !== 'shop' ? '예약·문의 남기기' : '문의 남기기') + '</h3>' + F('askSub', 'p', '') + '<i class="ar">↗</i></button>' +
      '<a class="xc" href="' + (ED ? '#' : tel()) + '"><small>' + (D.ind === 'shop' ? '전화 문의' : D.ind !== 'academy' ? '전화 예약' : '전화 상담') + '</small>' + F('phone', 'div', 'big') + F('hours', 'p', '') + '<i class="ar">' +
      '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1z"/></svg></i></a>' +
      '</div></section>' + npSec();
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
    if (ED) return edQuick();
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick" data-hpx-quick></div></div></section>';
  }
  function board() {
    if (ED) return '<section class="sec g" id="hp-board" data-pg="board"><div class="wrap"><h2 class="t">💬 자유게시판</h2><div class="xboard"><div class="none">손님이 궁금한 점을 남기는 곳이에요.<br>완성하면 열려요 · ' + W(D.ind).boss + '은 지우기·답글을 할 수 있어요</div></div></div></section>';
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
      (D.ind !== 'academy' && (D.off || ED) ? '<div class="row"><b>쉬는 날</b>' + F('off', 'span', '') + '</div>' : '') +
      '</div><div class="btns"><a class="btn b" href="' + (ED ? '#' : 'https://map.naver.com/p/search/' + q) + '" target="_blank" rel="noopener">📍 네이버 길찾기</a>' +
      '<button class="btn w" data-copy="' + esc((D.addr || '') + (D.addr2 ? ' ' + D.addr2 : '')) + '">📋 주소 복사</button></div></div></section>';
  }
  function foot() {
    var L = D.links || {}, sns = '';
    for (var k in SNS) if (L[k]) sns += '<a class="' + k + '" href="' + esc(L[k]) + '" target="_blank" rel="noopener" aria-label="' + SNS[k][0] + '">' + SNS[k][1] + '</a>';
    var sbox = ED ? '<div class="box-ed" data-box="links">' + (sns ? '<div class="sns">' + sns + '</div><p class="hint">✏️ 눌러서 고치기</p>' : '<b>➕ 우리 ' + (D.ind !== 'academy' ? '가게' : '학원') + ' 주소 넣기</b><p>홈페이지 · 유튜브 · 블로그 · 인스타 · 카페 · 카톡채널 — 넣은 것만 동그라미 단추로 보여요</p>') + '</div>' : (sns ? '<div class="sns">' + sns + '</div>' : '');
    return '<footer><div class="wrap">' + sbox +
      '<div class="info"><b>' + esc(D.name) + '</b>' + (D.addr ? ' · ' + esc(D.addr) : '') + (D.phone ? ' · ' + esc(D.phone) : '') + '<br>' + (D.ind === 'shop' ? list('goods').map(function (r) { return r[1]; }).slice(0, 6) : list(D.ind === 'food' ? 'sig' : D.ind === 'beauty' ? 'svc' : 'subj').map(function (r) { return r[0]; })).map(esc).join(' · ') + '</div>' +
      '<a class="mk" href="/hp/" target="_blank">🍒 싸바 홈페이지로 만들었어요 · sava.kr</a></div></footer>';
  }
  function dock() {
    if (ED || !D.phone) return '';
    if (D.skin === 'ba') return '<div class="bfloat"><a href="#hp-svc">🎉 이벤트</a><button data-hpx-ask>📞 비용상담</button></div>'; // 635 A: 오른쪽 아래 떠 있는 단추
    if (D.ind === 'shop') return '<div class="dock"><div class="in"><button class="btn d" data-hpx-ask>💬 문의</button><a class="btn b" href="' + esc(storeUrl() || '#hp-goods') + '"' + (storeUrl() ? ' target="_blank" rel="noopener"' : '') + '>🛒 사러 가기</a></div></div>';
    if (D.ind === 'beauty') return '<div class="dock"><div class="in"><a class="btn d" href="' + tel() + '">📞 전화</a><button class="btn b" data-hpx-ask>🗓️ 예약하기</button></div></div>';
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
      }).join('') : '<div class="empty">➕ ' + mpWord() + ' 넣기</div>') + '</div>';
    var pick = ED ? '<div class="mtpick"><b>📋 ' + mpWord() + ' 모양 고르기</b><div>' + MT.map(function (x) { return '<button data-mt="' + x[0] + '" class="' + (x[0] === k ? 'on' : '') + '">' + (D.ind === 'food' ? x[1] : x[1].replace('메뉴판', '가격표')) + '</button>'; }).join('') + '</div></div>' : '';
    var bt = D.ind === 'beauty', pr = !ED && m.length ? '<button class="mprint" data-hp-print>🖨️ ' + mpWord() + ' 인쇄하기</button>' : '';
    var pg = bt && (D.skin === 'bb' || D.skin === 'bd') ? 'home menu' : 'menu';
    return '<section class="sec g fmsec' + (k ? ' has-mt' : '') + '" data-msz="1" id="hp-menu" data-pg="' + pg + '"><div class="wrap"><h2 class="t"><small class="s">' + (bt ? 'PRICE' : 'MENU') + '</small>' + (bt ? '가격표' : '메뉴') + '</h2>' + pick + (m.length ? '<div class="msz"><span>글씨</span><button data-msz="0">가 작게</button><button data-msz="1">가 보통</button><button data-msz="2">가 크게</button><button data-mzoom>🔍 한 화면 크게</button></div>' : '') + '<div class="mbody">' + body + '</div>' + pr + '</div></section>';
  }
  function fTimes() {
    var t = list('times');
    if (!t.length && !(ED && D.skin === 'fb')) return '';
    return '<section class="sec ftsec" data-pg="home menu"><div class="wrap"><div class="ftimes' + LX('times') + '"' + LA('times') + '><h4>🕐 오늘 나오는 시간</h4>' +
      (t.length ? t.map(function (r) { return '<p><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></p>'; }).join('') : '<div class="empty">➕ 나오는 시간 넣기</div>') + '</div></div></section>';
  }
  function fHero() {
    var sk = D.skin;
    if (ZX()) return zHero();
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
    if (ED) return edQuick();
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick" data-hpx-quick></div></div></section>';
  }
  function fPay() {
    var P = D.pay || {}, btn = [];
    if (P.book) btn.push('<a class="btn b" href="' + esc(P.book) + '" target="_blank" rel="noopener">🗓️ 예약하기</a>');
    if (P.link) btn.push('<a class="btn w" href="' + esc(P.link) + '" target="_blank" rel="noopener">💳 주문·결제</a>');
    if (P.store) btn.push('<a class="btn w" href="' + esc(P.store) + '" target="_blank" rel="noopener">🛍️ 스토어</a>');
    if (P.bank) btn.push('<button class="btn w" data-copy="' + esc(P.bank) + '">🏦 계좌 복사</button>');
    if (!btn.length && !ED) return '';
    return '<section class="sec" id="hp-pay" data-pg="menu ask"><div class="wrap"><h2 class="t">' + (D.ind === 'beauty' ? '🗓️ 예약·결제' : D.ind === 'shop' ? '🛒 온라인 스토어' : '🗓️ 예약·주문') + '</h2>' +
      (ED ? '<div class="box-ed" data-box="pay">' + (btn.length ? '<div class="btns">' + btn.join('') + '</div><p class="hint">✏️ 눌러서 고치기</p>' : (D.ind === 'shop' ? '<b>➕ 스토어 링크 넣기</b><p>스마트스토어 · 쿠팡 · 자사몰 주소 · 계좌 — 아래 [🛒 사러 가기]가 여기로 가요</p>' : '<b>➕ 예약·주문 링크 넣기</b><p>네이버 예약 · 주문 링크 · 스마트스토어 · 계좌</p>')) + '</div>' :
        (P.bank ? '<p class="d">' + esc(P.bank) + '</p>' : '') + '<div class="btns">' + btn.join('') + '</div><p class="note">결제는 ' + esc(D.name) + '(으)로 바로 들어가요.</p>') +
      '</div></section>';
  }
  function htmlFood() {
    var h = topBar() + (D.skin === 'fb' ? ann() : '') + fHero() + (D.skin !== 'fb' ? ann() : '') + (D.skin === 'fb' ? fTimes() : '') + fSig() + fQuick() + apply();
    var tabs = fMenu() + (D.skin !== 'fb' ? fTimes() : '') + fPay() + gallery() + where() + faq() + board();
    return h + tabs + more() + foot() + dock();
  }
  // ===== 💇 미용실·네일·피부 그리기 (635, 12-15 대표님 ㅇㅋ — ba 라비 스카이 · bb 로즈 살롱 · bc 스톤 오가닉 · bd 모노 바버) =====
  // 사진: 0 대표 · 1~3 시술 카드 · 4~5 작품 · 모두 '작품 사진' 칸에도. 칸: 시술(svc) · 가격표(menu, 📋 메뉴판 모양) · 디자이너(staff) · 손님 후기(rv)
  var BEMO = { ba: '💇‍♀️', bb: '💅', bc: '🫙', bd: '💈' }, SEMO = ['✨', '💧', '🌙', '🌿', '✂️', '🎀'];
  function bpic(i, cls, emo) { return fpic(i, cls, emo || BEMO[D.skin]); }
  function bHero() {
    var sk = D.skin;
    if (ZX()) return zHero();
    if (sk === 'ba') return '<div data-pg="home"><section class="hero"><b class="bgn" aria-hidden="true">' + esc((D.name || D.en || '').split(/[\s&]/)[0] || D.name) + '</b>' +
      '<div class="tx">' + F('kick', 'small', '') + F('title', 'h1', 'serif') + F('sub', 'p', '') + '</div>' + bpic(0, 'fig') + '</section>' +
      '<div class="bmq" aria-hidden="true"><span>' + Array(6).join(esc(D.name || '') + (D.en ? ' ' + esc(D.en) : '') + ' · ') + '</span></div></div>';
    if (sk === 'bd') {
      var L = D.links || {}, sns = ''; for (var k in SNS) if (L[k]) sns += '<a href="' + esc(L[k]) + '" target="_blank" rel="noopener" aria-label="' + SNS[k][0] + '">' + SNS[k][1] + '</a>';
      return '<div data-pg="home"><section class="hero">' + bpic(0, 'big') + F('name', 'h1', 'nm serif') +
        '<div class="lt">' + (sns ? '<div class="sns">' + sns + '</div>' : '') + F('sub', 'p', '') + '<p class="hr">' + esc(D.hours || '') + (D.off ? ' · ' + esc(D.off) + ' 휴무' : '') + '</p></div>' +
        '<nav class="mnu"><a href="#hp-staff">디자이너</a><a href="#hp-menu">가격</a><a href="#hp-gal">작품 사진</a><a href="#hp-apply">예약</a><a href="#hp-where">오시는 길</a></nav></section></div>';
    }
    var btn = sk === 'bc' ? '관리 예약하기' : '예약하기 →';
    return '<div data-pg="home"><section class="hero">' + bpic(0, 'big') + '<div class="tx">' + F('title', 'h1', 'serif') + F('sub', 'p', '') +
      '<a class="ob" href="#hp-apply">' + btn + '</a></div></section></div>';
  }
  function bLead() { return (D.lead || ED) ? '<section class="sec blead" data-pg="home"><div class="wrap">' + F('lead', 'p', '') + '</div></section>' : ''; }
  function bStats() {
    if (!(D.stat1n || D.stat2n || D.stat3n || ED)) return '';
    return '<section class="sec bstat" data-pg="home about"><div class="wrap"><div class="st">' + [1, 2, 3].map(function (n) {
      return (D['stat' + n + 'n'] || ED) ? '<div>' + F('stat' + n + 'n', 'b', 'serif') + F('stat' + n + 't', 'span', '') + '</div>' : '';
    }).join('') + '</div></div></section>';
  }
  function bSvc() {
    var s = list('svc'), sk = D.skin;
    if (!s.length && !ED) return '';
    var pg = sk === 'ba' || sk === 'bc' ? 'home menu' : 'menu', t = F('svcTitle', 'span', '') || '시술 안내', body;
    var head = '<h2 class="t"><small class="s">' + (sk === 'bc' ? 'CARE PROGRAM' : 'SERVICE') + '</small>' + t + '</h2>';
    if (sk === 'ba') {
      var gs = []; s.forEach(function (r) { if (r[0] && gs.indexOf(r[0]) < 0) gs.push(r[0]); });
      body = (gs.length > 1 ? '<div class="bchips"><button class="on" data-bg="">전체 보기</button>' + gs.map(function (g) { return '<button data-bg="' + esc(g) + '">' + esc(g) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="bcards' + LX('svc') + '"' + LA('svc') + '>' + s.map(function (r, i) {
          return '<div data-bg="' + esc(r[0] || '') + '">' + (i < 3 ? bpic(i + 1, 'c', SEMO[i]) : '<div class="fp c none"><em>' + SEMO[i % SEMO.length] + '</em></div>') +
            '<div class="b"><h4>' + esc(r[1]) + '</h4>' + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') + (r[3] ? '<span class="pr">' + esc(r[3]) + '</span>' : '') +
            '<button class="vm" data-hpx-ask data-c="' + esc(r[1]) + '">VIEW MORE →</button></div></div>';
        }).join('') + '</div>';
    } else if (sk === 'bc') {
      body = '<div class="bco' + LX('svc') + '"' + LA('svc') + '>' + s.map(function (r, i) {
        return '<div class="r">' + (i < 3 ? bpic(i + 1, 'a', SEMO[i + 1]) : '<div class="fp a none"><em>' + SEMO[(i + 1) % SEMO.length] + '</em></div>') +
          '<div><b>' + esc(r[1]) + '</b>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + (r[3] ? '<i>' + esc(r[3]) + '</i>' : '') + '</div></div>';
      }).join('') + '</div>';
    } else if (sk === 'bb') {
      body = '<div class="bgrid' + LX('svc') + '"' + LA('svc') + '>' + s.map(function (r, i) {
        return '<div>' + (i < 3 ? bpic(i + 1, 's', '💅') : '<div class="fp s none"><em>' + SEMO[i % SEMO.length] + '</em></div>') +
          (r[0] ? '<small>' + esc(r[0]) + '</small>' : '') + '<b>' + esc(r[1]) + '</b>' + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') + (r[3] ? '<span>' + esc(r[3]) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    } else {
      body = '<div class="brow' + LX('svc') + '"' + LA('svc') + '>' + s.map(function (r) {
        return '<div><div><b>' + esc(r[1]) + '</b>' + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') + '</div>' + (r[3] ? '<span>' + esc(r[3]) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    }
    if (ED && !s.length) body = '<div class="empty"' + LA('svc') + '>➕ 시술 넣기</div>';
    return '<section class="sec bsvc" id="hp-svc" data-pg="' + pg + '"><div class="wrap">' + head + body + '</div></section>';
  }
  function bStaff() {
    var t = list('staff');
    if (!t.length && !ED) return '';
    var pg = D.skin === 'bd' ? 'home staff' : 'staff', FACE = ['🧑‍🎨', '👩', '🧑', '👨', '👱', '🧔'];
    return '<section class="sec g bstaff" id="hp-staff" data-pg="' + pg + '"><div class="wrap"><h2 class="t"><small class="s">DESIGNER</small>디자이너</h2>' +
      '<div class="bdz' + LX('staff') + '"' + LA('staff') + '>' + (t.length ? t.map(function (r, i) {
        return '<div><i class="pf">' + (D.skin === 'bd' ? ['🧔', '👨', '🧑'][i % 3] : FACE[i % FACE.length]) + '</i><b>' + esc(r[0]) + '</b>' + (r[1] ? '<span>' + esc(r[1]) + '</span>' : '') + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') + '</div>';
      }).join('') : '<div class="empty">➕ 디자이너 넣기</div>') + '</div></div></section>';
  }
  function bRv() {
    var r = list('rv');
    if (!r.length && !ED) return '';
    var pg = (D.skin === 'bb' ? 'home about' : 'about') + ' review';
    return '<section class="sec brv" id="hp-rv" data-pg="' + pg + '"><div class="wrap"><h2 class="t serif"><small class="s">REVIEW</small>손님 후기</h2>' +
      '<div class="rv' + LX('rv') + '"' + LA('rv') + '>' + (r.length ? r.map(function (x) { return '<div><p>' + esc(x[0]) + '</p>' + (x[1] ? '<b>' + esc(x[1]) + '</b>' : '') + '</div>'; }).join('') : '<div class="empty">➕ 손님 후기 넣기</div>') +
      '</div></div></section>';
  }
  function bQuick() {
    if (ED) return edQuick();
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick" data-hpx-quick></div></div></section>';
  }
  function htmlBeauty() {
    var sk = D.skin, h = topBar() + bHero() + ann(), tabs;
    if (sk === 'bb') { h += bRv() + fMenu() + bQuick() + apply(); tabs = bSvc() + bStaff() + gallery(); }
    else if (sk === 'bc') { h += bStats() + bSvc() + bQuick() + apply(); tabs = fMenu() + bStaff() + bRv() + gallery(); }
    else if (sk === 'bd') { h += bStaff() + fMenu() + bQuick() + apply(); tabs = bSvc() + bRv() + gallery(); }
    else { h += bLead() + bSvc() + bQuick() + apply(); tabs = fMenu() + bStaff() + bRv() + gallery(); }
    return h + tabs + fPay() + where() + faq() + board() + more() + foot() + dock();
  }

  // ===== 🛍️ 화장품·액세서리·의류 그리기 (636, 12-15 대표님 ㅇㅋ — sa 파우더 클린 · sb 펄 주얼리 · sc 데일리 캐주얼 · sd 에디토리얼 셀렉트) =====
  // 칸: 상품(goods: 갈래·이름·설명·가격·원래 가격·링크) · 기획전 배너(bn: 작은 글·큰 글·링크) · 브랜드 소개(lead·sub·사진 5) · 손님 후기(rv)
  var SEMO_S = { sa: ['🧴', '💄', '🫧', '🌸', '🧼', '✨'], sb: ['⌚', '💍', '📿', '💎', '🎀', '✨'], sc: ['👖', '👕', '🧥', '👜', '🧢', '👟'], sd: ['👜', '🧶', '👔', '💫', '🧣', '🕶️'] };
  function sUrl(u) { u = String(u || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u : ''; }
  function storeUrl() { var P = D.pay || {}; return sUrl(P.store) || sUrl(P.link); }
  function semo(i) { var E = SEMO_S[D.skin] || SEMO_S.sa; return E[i % E.length]; }
  function spic(i, cls, emo) { return fpic(i, cls, emo || semo(i)); }
  function num(p) { var n = String(p || '').replace(/[^0-9]/g, ''); return n ? +n : 0; }
  function gsOf() { var gs = []; list('goods').forEach(function (r) { if (r[0] && gs.indexOf(r[0]) < 0) gs.push(r[0]); }); return gs; }
  function sTopBar() {
    var sk = D.skin, bag = '<a class="bag" href="#hp-goods" aria-label="상품">🛍</a>';
    var logo = sk === 'sd' && D.en ? '<b class="logo">' + esc(D.en) + '</b>' : F('name', 'b', 'logo'); // 에디토리얼: 위엔 영어, 아래 아주 큰 한글 이름
    var h = '<header class="top hx"><div class="wrap"><button class="mn" data-hpx-menu aria-label="메뉴"><i></i><i></i><i></i></button>' + logo + bag + '</div></header>';
    var tp = function (sep) { return '<div class="stp"><a href="#hp-apply">문의</a><em>' + sep + '</em><a href="#hp-board">게시판</a><em>' + sep + '</em><a href="#hp-where">오시는 길</a></div>'; };
    if (sk === 'sa') return tp('/') + h + '<nav class="snav"><a href="#hp-brand">브랜드</a><a href="#hp-goods">전체 상품</a><a href="#hp-bn">기획전</a><a href="#hp-rv">후기</a><a href="#hp-apply">문의</a></nav>';
    if (sk === 'sb') return tp('|') + h + '<nav class="snav"><a href="#hp-goods">MD PICK</a><a href="#hp-goods">SHOP</a><a href="#hp-bn">COLLECTION</a><a href="#hp-rv">REVIEW</a></nav>';
    if (sk === 'sc') return h + ((D.kick || ED) ? '<div class="soff"><i>%</i>' + F('kick', 'span', '') + '</div>' : '') +
      '<nav class="snav"><a class="on" href="#hp-goods">전체</a>' + gsOf().slice(0, 4).map(function (g) { return '<a href="#hp-goods">' + esc(g) + '</a>'; }).join('') + '</nav>';
    return h;
  }
  function sHero() {
    var sk = D.skin;
    if (ZX()) return zHero();
    if (sk === 'sa') return '<section class="hero" data-pg="home"><div class="tx">' + F('kick', 'small', '') + F('title', 'h1', '') + '<a class="sn" href="#hp-goods">SHOP NOW ›</a></div>' + spic(0, 'big', '🧴') + '</section>';
    if (sk === 'sb') return '<section class="hero" data-pg="home">' + spic(0, 'big', '💍') + '<div class="tx">' + F('kick', 'small', '') + F('title', 'h1', 'serif') + '</div><a class="sn" href="#hp-goods">SHOP NOW ›</a></section>';
    if (sk === 'sc') return '<section class="hero" data-pg="home">' + spic(0, 'big', '🧥') + '<div class="tx">' + F('title', 'h1', '') + F('sub', 'p', '') + '<div class="bar"><i></i><span>‹ ›</span></div></div></section>';
    return '<section class="hero" data-pg="home">' + F('name', 'h1', 'nm') + spic(0, 'big', '🧣') + F('sub', 'p', 'sub') +
      '<div class="mo"><a href="#hp-goods">' + esc(D.goodsTitle || '신상품') + ' ⌄</a><a href="#hp-where">오시는 길 ⌄</a></div></section>';
  }
  function sItem(r, i) {
    var so = /품절/.test(r[2] || ''), p = num(r[3]), o = num(r[4]), pct = o > p && p ? Math.round((1 - p / o) * 100) : 0, u = sUrl(r[5]);
    var pic = i < 4 ? spic(i + 1, 'g') : '<div class="fp g none"><em>' + semo(i) + '</em></div>';
    var tag = so ? '<em class="so">품절</em>' : r[2] && D.skin === 'sd' ? '<em class="tg">' + esc(r[2]) + '</em>' : '';
    var inner = '<div class="pw">' + pic + tag + (D.skin === 'sb' || D.skin === 'sc' ? '<span class="ic">♡</span>' : '') + '</div>' +
      '<b class="nm">' + esc(r[1]) + '</b>' + (r[2] && !so && D.skin !== 'sd' ? '<small>' + esc(r[2]) + '</small>' : '') +
      '<p class="pr">' + (pct ? '<em>' + pct + '%</em>' : '') + '<span>' + esc(r[3] || '') + '</span>' + (pct ? '<s>' + esc(r[4]) + '</s>' : '') + '</p>';
    if (ED) return '<div class="gi" data-sg="' + esc(r[0] || '') + '">' + inner + '</div>';
    return u ? '<a class="gi" data-sg="' + esc(r[0] || '') + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + inner + '</a>' :
      '<button class="gi" data-sg="' + esc(r[0] || '') + '" data-hpx-ask data-c="' + esc(r[1] || '') + '">' + inner + '</button>';
  }
  function sBest() { // 처음 화면: 앞 4개(C는 2개)만 + [전체 상품 보기]
    var g = list('goods'), sk = D.skin;
    if (!g.length && !ED) return '';
    var n = sk === 'sc' ? 2 : 4;
    var body = g.length ? '<div class="sg' + (sk === 'sc' ? ' one' : '') + LX('goods') + '"' + LA('goods') + '>' + g.slice(0, n).map(sItem).join('') + '</div>' : '<div class="empty"' + LA('goods') + '>➕ 상품 넣기</div>';
    return '<section class="sec sbest" data-pg="home"><div class="wrap">' +
      (sk === 'sc' ? '<div class="cu">' + F('lead', 'p', '') + '<a href="#hp-goods">컬렉션 살펴보기 ›</a></div>' : '<h2 class="t">' + (F('goodsTitle', 'span', '') || '베스트') + '</h2>') + body +
      (sk === 'sa' || sk === 'sb' ? '<a class="va" href="#hp-goods">전체 상품 보기</a>' : '') + (sk === 'sc' && (D.goodsTitle || ED) ? F('goodsTitle', 'h3', 'gt') : '') + '</div></section>';
  }
  function sGoods() { // 상품 탭: 갈래 칩 + 전체
    var g = list('goods'), gs = gsOf();
    if (!g.length && !ED) return '';
    return '<section class="sec sgoods" id="hp-goods" data-pg="goods"><div class="wrap"><h2 class="t"><small class="s">SHOP</small>전체 상품</h2>' +
      (gs.length > 1 ? '<div class="schips"><button class="on" data-sg="">전체</button>' + gs.map(function (x) { return '<button data-sg="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' : '') +
      (g.length ? '<div class="sg' + LX('goods') + '"' + LA('goods') + '>' + g.map(sItem).join('') + '</div>' : '<div class="empty"' + LA('goods') + '>➕ 상품 넣기</div>') +
      (!ED && storeUrl() ? '<a class="va" href="' + esc(storeUrl()) + '" target="_blank" rel="noopener">🛒 온라인 스토어 가기</a>' : '') + '</div></section>';
  }
  function sBn() {
    var b = list('bn'), sk = D.skin;
    if (!b.length && !ED) return '';
    var BE = { sa: ['🎨', '🎁', '🌿'], sb: ['💎', '📿', '🎀'], sc: ['🧥', '🧣', '👟'], sd: ['🧺', '🕯️', '🪞'] }[sk] || ['🎁', '✨', '🌿'];
    var body = b.length ? '<div class="sbn' + LX('bn') + '"' + LA('bn') + '>' + b.map(function (r, i) {
      var big = String(r[1] || '').split('|'), u = sUrl(r[2]), tg = ED ? 'div' : 'a', at = ED ? '' : ' href="' + esc(u || '#hp-goods') + '"' + (u ? ' target="_blank" rel="noopener"' : '');
      return '<' + tg + ' class="bn b' + i + '"' + at + '><i class="e">' + BE[i % 3] + '</i><span class="tx">' + (r[0] ? '<small>' + esc(r[0]) + '</small>' : '') +
        '<b>' + esc(big[0] || '') + (big[1] ? '<br><i>' + esc(big[1]) + '</i>' : '') + '</b>' + (sk === 'sb' && i === 2 ? '<s>SHOP NOW ›</s>' : '') + '</span></' + tg + '>';
    }).join('') + '</div>' : '<div class="empty"' + LA('bn') + '>➕ 기획전 배너 넣기</div>';
    return '<section class="sec sbnsec" id="hp-bn" data-pg="home event"><div class="wrap">' + (sk === 'sd' ? '<h2 class="t">이번 소식</h2>' : '') + body + '</div></section>';
  }
  function sBrand() {
    if (!D.sub && !D.lead && !photo(5) && !ED) return '';
    var sk = D.skin, pg = sk === 'sa' ? 'home about' : 'about';
    return '<section class="sec sbrand" id="hp-brand" data-pg="' + pg + '"><div class="wrap">' + spic(5, 'w', sk === 'sb' ? '💎' : sk === 'sc' ? '🏷️' : sk === 'sd' ? '🪡' : '🧴') +
      '<div class="in">' + (sk === 'sc' ? '<u class="hl">ABOUT</u>' : F('lead', 'u', 'hl')) + F('sub', 'p', 'tx') + '<hr></div></div></section>';
  }
  function sQuote() { // D 에디토리얼: 처음 화면에 큰 한 문장
    if (D.skin !== 'sd' || (!D.title && !D.lead && !ED)) return '';
    return '<section class="sec squote" data-pg="home"><div class="wrap">' + F('title', 'h3', '') + F('lead', 'p', '') + '</div></section>';
  }
  function sTags() { // D 에디토리얼: 갈래 칩 (누르면 상품 탭)
    if (D.skin !== 'sd') return '';
    var gs = gsOf();
    return gs.length ? '<div class="stags" data-pg="home"><a class="on" href="#hp-goods">전체</a>' + gs.map(function (g) { return '<a href="#hp-goods">' + esc(g) + '</a>'; }).join('') + '</div>' : '';
  }
  function sQuick() {
    if (ED) return edQuick();
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick" data-hpx-quick></div></div></section>';
  }
  function sRv() { return bRv().replace('data-pg="about review"', 'data-pg="' + (D.skin === 'sd' ? 'home about review' : 'about review') + '"'); }
  function htmlShop() {
    var sk = D.skin, h = sTopBar() + ann() + sHero();
    if (sk === 'sa') h += sBest() + sBn() + sBrand();
    else if (sk === 'sb') h += sBn() + sBest() + sBrand();
    else if (sk === 'sc') h += sBest() + sBn() + sBrand();
    else h += sTags() + sBest() + sQuote() + sRv() + sBn() + sBrand();
    return h + sQuick() + apply() + sGoods() + fPay() + (sk === 'sd' || ZX() ? '' : sRv()) + where() + faq() + board() + more() + foot() + dock();
  }

  // ===== 644 (12-15 대표님 '다시 설계'): 모든 업종 공통 새 칸 — 비어 있으면 홈페이지에 안 보이고, ☰ 탭도 저절로 빠짐 =====
  // 사진첩(album 40장) · 메뉴판 사진(mpic 6장, 크게·줄이기) · 소식·이벤트(news) · 손님 후기(rv) · 영상(video) · 이용 안내(amen·park) · 우리 이야기(story)
  var AMEN = [['park', '🅿️ 주차'], ['wifi', '📶 와이파이'], ['group', '👥 단체석'], ['room', '🚪 룸'], ['takeout', '🥡 포장'], ['deliv', '🛵 배달'], ['resv', '📅 예약'], ['pet', '🐶 반려동물'],
    ['kids', '🧒 아이 환영'], ['wheel', '♿ 휠체어'], ['card', '💳 카드'], ['zero', '📲 제로페이'], ['gift', '🎁 지역화폐'], ['shuttle', '🚐 차량 운행'], ['study', '📚 자습실'], ['lounge', '🛋️ 라운지']];
  var MORE_PG = [['photo', '사진첩', '📷'], ['news', '소식·이벤트', '📢'], ['review', '손님 후기', '⭐'], ['video', '영상', '🎬'], ['info', '이용 안내', '🅿️'], ['story', '우리 이야기', '📖']];
  function mpWord() { return D.ind === 'academy' ? '시간표·안내문' : D.ind === 'beauty' ? '가격표' : D.ind === 'shop' ? '상품 안내' : '메뉴판'; }
  function mpPg() { return D.ind === 'academy' ? 'course' : D.ind === 'shop' ? 'goods' : 'menu'; }
  function arr(k) { return Array.isArray(D[k]) ? D[k] : []; }
  // 667 대표님 '새 사진 메뉴·더한 사진은 사진첩에 저절로': 사진첩 = 넣은 사진 + 메뉴 사진 + 대표 사진 (빼기 한 것 albNo 제외, 100장까지)
  function albAll(d) { d = d || D; var out = [], seen = {}, no = {}; (Array.isArray(d.albNo) ? d.albNo : []).forEach(function (u) { no[u] = 1; });
    function add(p, auto) { if (!p || !p.u || (auto && (seen[p.u] || no[p.u] || out.length >= 100))) return; seen[p.u] = 1; out.push(auto ? { u: p.u, c: p.c || '', f: p.f, p: p.p, z: p.z, auto: 1 } : p); }
    (Array.isArray(d.album) ? d.album : []).forEach(function (p) { add(p); });
    (Array.isArray(d.items) ? d.items : []).forEach(function (r) { if (r && r[5]) { var m = String(r[6] || '').split('|'); add({ u: r[5], c: r[1] || '', f: m[0], p: m[1], z: m[2] }, 1); } });
    (Array.isArray(d.photos) ? d.photos : []).forEach(function (p) { if (p && p.u) add({ u: p.u, c: '', f: p.f, p: p.p, z: p.z }, 1); });
    return out; }
  function xAlbum() {
    var a = albAll(), own = 0;
    if (!a.length && !ED) return '';
    var body = a.map(function (p, i) {
      var ed = ED ? (p.auto ? ' data-aauto="' + esc(p.u) + '"' : ' data-ap="' + (own++) + '"') : '';
      return '<figure data-lb="album" data-i="' + i + '"' + ed + '><img src="' + esc(p.u) + '" alt="" loading="lazy">' + (ED && p.auto ? '<em class="xauto">🔄 자동</em>' : '') + (p.c ? '<figcaption>' + esc(p.c) + '</figcaption>' : '') + '</figure>';
    }).join('');
    if (ED && a.length < 100) body += '<button class="xadd" data-album-add>📷 사진 여러 장<br>한꺼번에 넣기<small>' + a.length + ' / 100장</small></button>';
    return '<section class="sec xalbum" id="hp-album" data-pg="photo"><div class="wrap"><h2 class="t"><small class="s">GALLERY</small>사진첩</h2>' +
      (a.length ? '<p class="d">사진 ' + a.length + '장 · 누르면 크게 봐요</p>' : '<p class="d">사진을 100장까지 넣을 수 있어요 · 여러 장 한꺼번에 골라도 돼요</p>') + '<div class="xgrid">' + body + '</div></div></section>';
  }
  function xAlbumMini() { // 처음 화면: 사진첩 앞 6장 띠
    var a = albAll();
    if (a.length < 2) return '';
    return '<section class="sec xalmini" data-pg="home"><div class="wrap"><div class="xmh"><b>📷 사진첩</b><a href="#hp-album">' + a.length + '장 모두 보기 ›</a></div><div class="xstrip">' +
      a.slice(0, 8).map(function (p, i) { return '<i data-lb="album" data-i="' + i + '" style="background-image:url(' + esc(p.u) + ')"></i>'; }).join('') + '</div></div></section>';
  }
  function xMpic() {
    var a = arr('mpic').filter(function (p) { return p && p.u; });
    if (!a.length && !ED) return '';
    var w = mpWord();
    return '<section class="sec xmpic" id="hp-mpic" data-pg="' + mpPg() + '"><div class="wrap"><h2 class="t"><small class="s">' + (D.ind === 'academy' ? 'NOTICE' : 'MENU BOARD') + '</small>' + w + ' 사진</h2>' +
      (a.length ? '<p class="d">👆 누르면 크게 · 두 손가락으로 늘리고 줄여요</p>' : '<p class="d">종이 ' + w + '을 찍어 올리면 그대로 크게 보여요</p>') +
      a.map(function (p, i) { return '<figure data-lb="mpic" data-i="' + i + '"' + (ED ? ' data-mp="' + i + '"' : '') + '><img src="' + esc(p.u) + '" alt="' + esc(w) + '" loading="lazy"><span class="zm">🔍 크게 보기</span></figure>'; }).join('') +
      (ED && a.length < 6 ? '<button class="xadd wide" data-mpic-add>📋 ' + w + ' 사진 넣기 <small>' + a.length + ' / 6장</small></button>' : '') + '</div></section>';
  }
  function xNews() {
    var n = arr('news');
    if (!n.length && !ED) return '';
    return '<section class="sec g xnews" id="hp-news" data-pg="news"><div class="wrap' + LX('news') + '"' + LA('news') + '><h2 class="t"><small class="s">NEWS</small>소식 · 이벤트</h2>' +
      (n.length ? n.map(function (r, i) { return '<details' + (i ? '' : ' open') + '><summary><b>' + esc(r[0]) + '</b>' + (r[1] ? '<small>' + esc(r[1]) + '</small>' : '') + '</summary>' + (r[2] ? '<p>' + br(r[2]) + '</p>' : '') + '</details>'; }).join('') :
        '<div class="empty">➕ 소식·이벤트 넣기 (할인·방학 특강·신메뉴…)</div>') + '</div></section>';
  }
  function xNewsMini() {
    var n = arr('news'); if (!n.length) return '';
    return '<a class="xnewsbar" data-pg="home" href="#hp-news"><em>📢 새 소식</em><b>' + esc(n[0][0]) + '</b><i>›</i></a>';
  }
  function xRv() { // 학원·먹는 곳 손님 후기 (미용실·파는 곳은 원래 칸에 'review' 탭만 더함)
    var r = list('rv');
    if (!r.length && !ED) return '';
    return '<section class="sec brv" id="hp-rv" data-pg="review"><div class="wrap"><h2 class="t"><small class="s">REVIEW</small>' + (D.ind === 'academy' ? '수강 후기' : '손님 후기') + '</h2>' +
      '<div class="rv' + LX('rv') + '"' + LA('rv') + '>' + (r.length ? r.map(function (x) { return '<div><p>' + esc(x[0]) + '</p>' + (x[1] ? '<b>' + esc(x[1]) + '</b>' : '') + '</div>'; }).join('') : '<div class="empty">➕ ' + (D.ind === 'academy' ? '수강 후기' : '손님 후기') + ' 넣기</div>') +
      '</div></div></section>';
  }
  function ytId(u) { var m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/.exec(String(u || '')); return m ? m[1] : ''; }
  function upV(u) { return /^(blob:|\/api\/hp\/[a-z0-9-]+\/v\/)/.test(String(u || '')); }
  function xVideo() {
    var v = arr('video').filter(function (r) { return ytId(r[0]) || upV(r[0]); });
    if (!v.length && !ED) return '';
    return '<section class="sec xvideo" id="hp-video" data-pg="video"><div class="wrap' + LX('video') + '"' + LA('video') + '><h2 class="t"><small class="s">VIDEO</small>영상</h2>' +
      (v.length ? v.map(function (r) {
        var id = ytId(r[0]);
        if (!id) return '<div class="xv"><div class="yt"><video src="' + esc(r[0]) + (ED ? '' : '#t=0.1') + '" controls playsinline preload="metadata"></video></div>' + (r[1] ? '<p>' + esc(r[1]) + '</p>' : '') + '</div>';
        return '<div class="xv">' + (ED ? '<div class="yt" style="background-image:url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)"><i>▶</i></div>' :
          '<div class="yt"><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="영상" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>') + (r[1] ? '<p>' + esc(r[1]) + '</p>' : '') + '</div>';
      }).join('') : '<div class="empty">➕ 영상 넣기 — 내 폰 영상 올리기 · 유튜브 주소 (20개까지)</div>') + (ED && v.length ? '<p class="d">✏️ 눌러서 영상 더하기·빼기 (' + v.length + ' / 20)</p>' : '') + '</div></section>';
  }
  function xInfo() {
    var am = arr('amen'), has = AMEN.filter(function (x) { return am.indexOf(x[0]) > -1; });
    if (!has.length && !D.park && !ED) return '';
    return '<section class="sec g xinfo" id="hp-info" data-pg="info"><div class="wrap"><h2 class="t"><small class="s">INFORMATION</small>이용 안내</h2>' +
      '<div class="xam' + (ED ? '' : '') + '"' + (ED ? ' data-amen' : '') + '>' + (has.length ? has.map(function (x) { return '<span>' + x[1] + '</span>'; }).join('') : (ED ? '<div class="empty">➕ 주차·와이파이·단체석… 눌러서 고르기</div>' : '')) + '</div>' +
      ((D.park || ED) ? '<div class="xpark">' + F('park', 'p', '', D.park ? br(D.park) : '<span class="ph">✏️ 주차·찾아오는 길 자세히 (예: 건물 뒤 주차장 1시간 무료)</span>') + '</div>' : '') + '</div></section>';
  }
  function xStory() {
    var a = arr('album').filter(function (p) { return p && p.u; });
    if (!D.story && !ED) return '';
    return '<section class="sec xstory" id="hp-story" data-pg="story"><div class="wrap"><h2 class="t"><small class="s">OUR STORY</small>' + (F('storyTitle', 'span', '') || '우리 이야기') + '</h2>' +
      F('story', 'div', 'tx', D.story ? br(D.story) : '<span class="ph">✏️ 처음 문을 연 이야기, 지키는 약속, 손님께 드리는 말 — 길게 써도 돼요</span>') + '</div></section>';
  }

  // ===== 644 대표님 '사진으로 메뉴 보기 · 계절 메뉴 · 점심 특선 · 메뉴 하나가 하나의 상품' (싸바비앙 명인 작품 카드 참고: 1:1 사진 + 왼쪽 위 딱지 + 굵은 이름 + 두 줄 설명 + 알약) =====
  var IGRAD = ['#F6C9A8,#EFA77F', '#BFE3C9,#8FCBA2', '#F7D774,#EFB93A', '#C9D8F5,#94B2EA', '#F4B8C8,#E98AA6', '#D9C7F2,#B79BE6', '#F2D4B0,#E2B07A', '#B8E6E3,#7FCFC9'];
  var IEMO = { food: ['🍲', '🍚', '🐟', '🥘', '🍜', '🥗', '🍱', '🍵'], beauty: ['💇‍♀️', '✂️', '🎨', '💆', '💅', '✨', '🧴', '💈'], academy: ['📘', '🎓', '✏️', '🗣️', '📚', '🏆', '🧮', '🌏'], shop: ['🧴', '💍', '👜', '🧥', '🎁', '✨', '👟', '🕶️'] };
  function iWord() { return { beauty: '시술', academy: '강좌', shop: '상품' }[D.ind] || '메뉴'; }
  function iGroups() { var g = []; list('items').forEach(function (r) { var x = r[0] || '기타'; if (g.indexOf(x) < 0) g.push(x); }); return g; }
  function iCard(r, i) {
    var u = r[5] || '', E = IEMO[D.ind] || IEMO.food, so = /품절/.test(r[4] || '');
    var sq = '<div class="isq' + (u ? '' : ' none') + '"' + (ED ? ' data-ip="' + i + '"' : ' data-ii="' + i + '"') + ' style="' + (u ? 'background-image:url(' + esc(u) + ')' : 'background:linear-gradient(150deg,' + IGRAD[i % IGRAD.length] + ')') + '">' +
      (r[4] ? '<span class="tg' + (so ? ' so' : /할인|계절|한정/.test(r[4]) ? ' hot' : '') + '">' + esc(r[4]) + '</span>' : '') + (u ? '' : '<i>' + E[i % E.length] + '</i>' + (ED ? '<span class="ps">📷 사진 넣기</span>' : '')) + '</div>';
    return '<div class="ic" data-ig="' + esc(r[0] || '기타') + '">' + sq + '<b>' + esc(r[1]) + '</b>' + (r[3] ? '<em>' + esc(r[3]) + '</em>' : '') + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') +
      (ED ? '' : '<button class="io" data-hpx-ask data-c="' + esc(r[1]) + '">' + ({ beauty: '예약하기 ›', academy: '상담 신청 ›', shop: '문의하기 ›' }[D.ind] || '예약·주문 ›') + '</button>') + '</div>';
  }
  function xItems() {
    var it = list('items');
    if (!it.length && !ED) return '';
    var gs = iGroups(), GE = { '점심 특선': '🍱', '계절 메뉴': '🍂', '대표': '⭐', '시그니처': '⭐', '디저트': '🍰', '포장': '🥡', '저녁 상차림': '🌙', '오늘의 빵': '🥐', '선물 세트': '🎁', '이번 달 이벤트': '🎉', '베스트 시술': '⭐', '남성': '💈', '겨울방학 특강': '❄️', '정규반': '📘', '1:1 맞춤': '🎯', '시즌 컬렉션': '❄️', '베스트': '⭐', '세일': '🏷️' };
    var body = it.length ? (gs.length > 1 ? '<div class="ichips"><button class="on" data-igc="">전체 ' + it.length + '</button>' + gs.map(function (g) { return '<button data-igc="' + esc(g) + '">' + (GE[g] || '•') + ' ' + esc(g) + '</button>'; }).join('') + '</div>' : '') +
      gs.map(function (g) { return '<div class="igrp" data-ig="' + esc(g) + '"><h3>' + (GE[g] || '•') + ' ' + esc(g) + '</h3><div class="igrid' + LX('items') + '">' + it.map(function (r, i) { return (r[0] || '기타') === g ? iCard(r, i) : ''; }).join('') + '</div></div>'; }).join('') :
      '<div class="empty">➕ 사진 ' + iWord() + ' 넣기 — 점심 특선 · 계절 메뉴처럼 묶어서</div>';
    return '<section class="sec xitems" id="hp-items" data-pg="pmenu"><div class="wrap"><h2 class="t"><small class="s">PHOTO MENU</small>사진으로 ' + iWord() + ' 보기</h2>' +
      (ED ? '<button class="iedit"' + LA('items') + '>✏️ ' + iWord() + ' 이름·가격·묶음 고치기 · 더하기</button>' : '<p class="d">👆 사진을 누르면 크게 봐요</p>') + body + '</div></section>';
  }
  function xItemsMini() { // 처음 화면: 추천 4개 (싸바비앙처럼 두 개씩)
    var it = list('items'); if (!it.length) return '';
    return '<section class="sec xitmini" data-pg="home"><div class="wrap"><div class="xmh"><b>📸 ' + (D.ind === 'beauty' ? '추천 시술' : '오늘의 추천 메뉴') + '</b><a href="#hp-items">' + it.length + '가지 모두 보기 ›</a></div><div class="igrid">' + it.slice(0, 4).map(iCard).join('') + '</div></div></section>';
  }
  function iDetail(d, i) { // 공개 화면: 카드 누르면 크게
    var r = (d.items || [])[i]; if (!r) return;
    var u = r[5] || '', w = document.createElement('div'); w.className = 'hpz hpzm hpi';
    w.innerHTML = '<div class="tb"><span class="n">' + esc(r[0] || '') + '</span><button class="x">✕</button></div><div class="mz">' + (u ? '<img src="' + esc(u) + '" alt="" data-z' + (/^w/.test(r[6] || '') ? ' style="object-fit:contain;background:#1d1d1f"' : '') + '>' : '') +
      '<div class="ib">' + (r[4] ? '<span class="tg">' + esc(r[4]) + '</span>' : '') + '<h3>' + esc(r[1]) + '</h3>' + (r[3] ? '<em>' + esc(r[3]) + '</em>' : '') + (r[2] ? '<p>' + esc(r[2]) + '</p>' : '') +
      '<div class="ibt">' + (d.phone ? '<a href="tel:' + digits(d.phone) + '">📞 전화</a>' : '') + '<button data-go>' + ({ beauty: '🗓️ 이 시술 예약', academy: '✍️ 이 강좌 상담 신청', shop: '💬 이 상품 문의' }[d.ind] || '🗓️ 예약·주문') + '</button></div></div></div>';
    document.body.appendChild(w); document.body.classList.add('hpx-lock');
    function close() { w.remove(); document.body.classList.remove('hpx-lock'); }
    w.querySelector('.x').onclick = close;
    var z = w.querySelector('[data-z]'); if (z) z.onclick = function () { lightbox([{ u: u, c: r[1] }], 0); };
    w.querySelector('[data-go]').onclick = function () { close(); if (window.SavaHPX && SavaHPX.ask) SavaHPX.ask(r[1]); };
  }
  // ===== 12-16 대표님 '최신 트렌드 구성' (원페이지 · 신뢰 숫자 · 벤토 카드 · 이용 순서 · 마지막 행동 유도) — 손님 화면에서 내용 있을 때만 =====
  function edEmpty(id, pg, t) { return ED ? '<section class="sec" id="hp-' + id + '" data-pg="' + pg + '"><div class="wrap"><div class="empty">➕ ' + t + '</div></div></section>' : ''; } // 680 고치기 화면: 비어 있는 챕터 자리
  function xProof() { // 소셜 프루프: 큰 숫자 + 손님이 꼽은 좋은 점 막대
    var P = list('proof').filter(function (r) { return r[0]; }), K = list('kw').filter(function (r) { return r[0]; });
    if (!P.length && !K.length) return edEmpty('proof', 'home', '별점 · 리뷰 수 · 좋은 점 넣기');
    var mx = Math.max.apply(null, K.map(function (r) { return +String(r[1]).replace(/[^0-9]/g, '') || 0; }).concat([1]));
    return '<section class="sec xproof" id="hp-proof" data-pg="home"><div class="wrap">' +
      (P.length ? '<div class="pn n' + P.length + LX('proof') + '"' + LA('proof') + '>' + P.map(function (r) { return '<div><b data-cnt="' + esc(r[0]) + '">' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div>'; }).join('') + '</div>' : '') +
      (K.length ? '<div class="kw' + LX('kw') + '"' + LA('kw') + '><h3>손님이 꼽은 좋은 점</h3>' + K.map(function (r) { var n = +String(r[1]).replace(/[^0-9]/g, '') || 0; return '<p><span class="t">' + esc(r[0]) + '</span><span class="bar"><i style="--w:' + Math.max(8, Math.round(n / mx * 100)) + '%"></i></span><span class="c">' + esc(r[1]) + '</span></p>'; }).join('') +
        ((D.np && D.np.url) ? '<a class="src" href="' + esc(D.np.url) + '" target="_blank" rel="noopener">네이버 방문자 리뷰 기준 · 리뷰 모두 보기 ›</a>' : '') + '</div>' : '') +
      '</div></section>';
  }
  function xBento() { // 벤토 그리드: 크기가 다른 강점 카드 (첫 칸 크게, 사진 깔기)
    var B = list('bento').filter(function (r) { return r[1]; });
    if (B.length < 3) return edEmpty('bento', 'home about', '찾는 이유 카드 넣기 (3개부터 보여요 · 지금 ' + B.length + '개)');
    var ph = arr('photos'), bg = (ph[4] && ph[4].u) || (ph[0] && ph[0].u) || '';
    return '<section class="sec xbento" id="hp-bento" data-pg="home about"><div class="wrap"><h2 class="t"' + (ED ? ' data-f="bentoTitle"' : '') + '><small class="s">WHY US</small>' + esc(D.bentoTitle || (D.name ? D.name + '을 찾는 이유' : '찾는 이유')) + '</h2><div class="bg' + B.length + LX('bento') + '"' + LA('bento') + '>' +
      B.map(function (r, i) { return '<div class="c c' + i + '"' + (i === 0 && bg ? ' style="background-image:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.72)),url(' + esc(bg) + ')"' : '') + '><i>' + esc(r[0]) + '</i><b>' + esc(r[1]) + '</b>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</div>'; }).join('') + '</div></div></section>';
  }
  function xSteps() { // 이용 순서 3~4단계
    var S = list('steps').filter(function (r) { return r[0]; });
    if (S.length < 2) return edEmpty('steps', 'ask', '이용 순서 넣기 (2단계부터 보여요 · 지금 ' + S.length + '개)');
    return '<section class="sec xsteps" id="hp-steps" data-pg="ask"><div class="wrap"><h2 class="t"><small class="s">HOW IT WORKS</small>' + (D.ind === 'academy' ? '수업은 이렇게 시작해요' : D.ind === 'beauty' ? '예약은 이렇게 해요' : '이렇게 이용하세요') + '</h2><ol' + LA('steps') + (isEx('steps') ? ' class="hp-ex"' : '') + '>' +
      S.map(function (r, i) { return '<li><em>' + (i + 1) + '</em><div><b>' + esc(r[0]) + '</b>' + (r[1] ? '<span>' + esc(r[1]) + '</span>' : '') + '</div></li>'; }).join('') + '</ol></div></section>';
  }
  function xFinal() { // 페이지 끝 마지막 행동 유도 띠
    if (!D.phone) return '';
    var bk = (D.pay && D.pay.book) || '';
    return '<section class="xfinal" id="hp-final" data-pg="home"><div class="wrap"><small>' + esc(D.name || '') + '</small><h2' + (ED ? ' data-f="finalT"' : '') + '>' + esc(D.finalT || (D.ind === 'academy' ? '지금 상담하면, 시작이 빨라집니다' : D.ind === 'beauty' ? '오늘, 나에게 맞는 스타일을' : '오늘 저녁, 여기서 만나요')) + '</h2>' +
      '<div class="b">' + (bk ? '<a class="m" href="' + esc(bk) + '" target="_blank" rel="noopener">🗓️ ' + (D.ind === 'academy' ? '상담 예약' : '예약하기') + '</a>' : '<button class="m" data-hpx-ask>✍️ ' + (D.ind === 'academy' ? '상담 신청' : '예약·문의') + '</button>') + '<a class="s" href="' + tel() + '">📞 ' + esc(D.phone) + '</a></div></div></section>';
  }
  function xPinfo() { // 플레이스 '정보' 탭 내용 한눈에 (좌석·편의 시설·지하철·버스·주차·콜키지·결제)
    var R = list('pinfo').filter(function (r) { return r[0] && r[1]; });
    if (!R.length) return edEmpty('pinfo', 'info about', '좌석 · 지하철 · 주차 · 결제 넣기');
    var IC = { '좌석': '🪑', '편의 시설': '✅', '지하철': '🚇', '버스': '🚌', '주차': '🅿️', '콜키지': '🍷', '반려동물': '🐶', '결제': '💳' };
    return '<section class="sec xpinfo" id="hp-pinfo" data-pg="info about"><div class="wrap"><h2 class="t"><small class="s">INFORMATION</small>이용 정보 한눈에</h2><dl' + LA('pinfo') + (isEx('pinfo') ? ' class="hp-ex"' : '') + '>' +
      R.map(function (r) { return '<div><dt><i>' + (IC[r[0]] || '•') + '</i>' + esc(r[0]) + '</dt><dd>' + (r[0] === '편의 시설' ? r[1].split(' · ').map(function (x) { return '<span class="ch">' + esc(x) + '</span>'; }).join('') : esc(r[1])) + '</dd></div>'; }).join('') + '</dl></div></section>';
  }
  function more() { return xProof() + xBento() + xSteps() + xPinfo() + xFinal() + xItemsMini() + xItems() + xAlbumMini() + xNewsMini() + xMpic() + xAlbum() + xNews() + (D.ind === 'academy' || D.ind === 'food' ? xRv() : '') + xVideo() + xInfo() + xStory(); }

  // 탭·주소 설정 (공개 화면과 고치기 화면이 같이 씀)
  function cfgOf(d) {
    var base, anchors, c = {};
    if (d.ind === 'shop') {
      c = { talk: '문의', nameP: '이름', msgP: '궁금한 상품, 사이즈·색상 등', boss: '사장님', askW: '문의', cLabel: '상품', courses: (d.goods || []).map(function (r) { return r[1]; }).filter(Boolean).slice(0, 12) };
      base = [['home', '처음 화면', '🏠'], ['about', '브랜드 소개', '🏷️'], ['goods', '상품', '🛍️'], ['event', '기획전', '🎁'], ['ask', '문의', '💬'], ['board', '자유게시판', '📝']];
      anchors = { 'hp-apply': 'ask', 'hp-goods': 'goods', 'hp-pay': 'goods', 'hp-bn': 'event', 'hp-brand': 'about', 'hp-where': 'about', 'hp-faq': 'ask', 'hp-board': 'board' };
    } else if (d.ind === 'beauty') {
      c = { talk: '예약 문의', nameP: '이름', msgP: '원하는 시술, 날짜·시간 등', boss: '원장님', askW: '예약·문의', cLabel: '시술', courses: (d.svc || []).map(function (r) { return r[1]; }).filter(Boolean) };
      base = [['home', '처음 화면', '🏠'], ['about', '가게 소개', '💇'], ['menu', '시술·가격', '✂️'], ['staff', '디자이너', '💇‍♀️'], ['ask', '예약·문의', '🗓️'], ['board', '자유게시판', '💬']];
      anchors = { 'hp-apply': 'ask', 'hp-svc': 'menu', 'hp-menu': 'menu', 'hp-pay': 'menu', 'hp-staff': 'staff', 'hp-gal': 'about', 'hp-where': 'about', 'hp-faq': 'ask', 'hp-board': 'board' };
    } else if (d.ind === 'food') {
      c = { talk: '문의', nameP: '이름', msgP: '날짜·시간, 인원, 단체·포장 등', boss: '사장님', askW: '예약·문의', cLabel: '무엇을', courses: ['예약', '단체·대관', '포장·주문'] };
      base = [['home', '처음 화면', '🏠'], ['about', '가게 소개', '🏪'], ['menu', '메뉴', '📖'], ['ask', '예약·문의', '🗓️'], ['board', '자유게시판', '💬']];
      anchors = { 'hp-apply': 'ask', 'hp-menu': 'menu', 'hp-sig': 'menu', 'hp-pay': 'menu', 'hp-gal': 'about', 'hp-where': 'about', 'hp-faq': 'ask', 'hp-board': 'board' };
    } else {
      c = { talk: '상담', nameP: '학생 또는 학부모 이름', msgP: '학년, 목표, 시작하고 싶은 때 등', boss: '원장님', askW: '', cLabel: '', courses: (d.subj || []).map(function (r) { return r[0]; }).filter(Boolean) };
      base = [['home', '처음 화면', '🏠'], ['about', '학원 소개', '🏫'], ['course', '과정 안내', '📚'], ['teach', '강사진', '👩‍🏫'], ['ask', '상담 예약', '🎧'], ['board', '자유게시판', '💬']];
      anchors = { 'hp-apply': 'ask', 'hp-subj': 'course', 'hp-pay': 'course', 'hp-boss': 'teach', 'hp-teach': 'teach', 'hp-gal': 'about', 'hp-where': 'about', 'hp-faq': 'ask', 'hp-board': 'board' };
    }
    var mi = base.map(function (p) { return p[0]; }).indexOf(d.ind === 'academy' ? 'course' : d.ind === 'shop' ? 'goods' : 'menu'); // 644: 모든 업종 '사진으로 ○○ 보기'
    base.splice(mi + 1, 0, ['pmenu', '사진으로 ' + ({ beauty: '시술', academy: '강좌', shop: '상품' }[d.ind] || '메뉴') + ' 보기', '📸']); anchors['hp-items'] = 'pmenu';
    var at = base.length - 2; // 예약·문의 · 게시판 앞에 새 탭
    base.splice(at, 0, ['naver', '네이버 플레이스', '🟢']); anchors['hp-np'] = 'naver'; at++; // 649
    var more2 = MORE_PG.map(function (p) { return p[0] === 'review' && d.ind === 'academy' ? ['review', '수강 후기', '⭐'] : p; });
    c.pages = base.slice(0, at).concat(more2, base.slice(at));
    anchors['hp-album'] = 'photo'; anchors['hp-news'] = 'news'; anchors['hp-rv'] = 'review'; anchors['hp-video'] = 'video'; anchors['hp-info'] = 'info'; anchors['hp-story'] = 'story'; anchors['hp-mpic'] = c.pages.some(function (p) { return p[0] === 'menu'; }) ? 'menu' : d.ind === 'shop' ? 'goods' : 'course';
    c.anchors = anchors;
    return c;
  }
  // 고치기 화면 바로가기 칸 — 탭 이름 그대로(누르면 그 탭으로)
  function edQuick() {
    var c = cfgOf(D);
    return '<section class="sec xq" data-pg="home"><div class="wrap"><div class="xquick">' + c.pages.filter(function (p) { return p[0] !== 'home'; }).map(function (p) { return '<button data-hpx-go="' + p[0] + '"><i>' + p[2] + '</i><b>' + esc(p[1]) + '</b><span>›</span></button>'; }).join('') + '</div></div></section>';
  }

  // ---- 크게 보기 (사진첩·메뉴판 사진: 넘기기 · ＋/− · 두 손가락 늘리기 · 두 번 톡) ----
  function lightbox(list, i0) {
    var w = document.createElement('div'); w.className = 'hpz';
    w.innerHTML = '<div class="tb"><span class="n"></span><button class="mi" aria-label="작게">−</button><button class="pl" aria-label="크게">＋</button><button class="x" aria-label="닫기">✕</button></div><div class="st"><img alt=""></div><p class="cp"></p>' +
      (list.length > 1 ? '<button class="pv" aria-label="이전 사진">‹</button><button class="nx" aria-label="다음 사진">›</button>' : '');
    document.body.appendChild(w); document.body.classList.add('hpx-lock');
    var img = w.querySelector('img'), i = i0, s = 1, x = 0, y = 0;
    function ap() { img.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + s + ')'; }
    function sh(k) { i = (k + list.length) % list.length; s = 1; x = y = 0; ap(); img.src = list[i].u; w.querySelector('.n').textContent = (i + 1) + ' / ' + list.length; w.querySelector('.cp').textContent = list[i].c || ''; }
    function zoom(f) { s = Math.max(1, Math.min(5, s * f)); if (s === 1) { x = y = 0; } ap(); }
    function close() { w.remove(); document.body.classList.remove('hpx-lock'); }
    w.querySelector('.x').onclick = close; w.querySelector('.pl').onclick = function () { zoom(1.5); }; w.querySelector('.mi').onclick = function () { zoom(1 / 1.5); };
    if (w.querySelector('.pv')) { w.querySelector('.pv').onclick = function () { sh(i - 1); }; w.querySelector('.nx').onclick = function () { sh(i + 1); }; }
    var st = w.querySelector('.st'), P = {}, d0 = 0, s0 = 1, sx = 0, sy = 0, x0 = 0, y0 = 0, tap = 0, moved = false;
    st.addEventListener('pointerdown', function (e) { st.setPointerCapture(e.pointerId); P[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(P); moved = false;
      if (k.length === 2) { var a = P[k[0]], b = P[k[1]]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); s0 = s; } else { sx = e.clientX; sy = e.clientY; x0 = x; y0 = y; } });
    st.addEventListener('pointermove', function (e) { if (!P[e.pointerId]) return; P[e.pointerId] = [e.clientX, e.clientY]; var k = Object.keys(P);
      if (k.length === 2) { var a = P[k[0]], b = P[k[1]], dd = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) { s = Math.max(1, Math.min(5, s0 * dd / d0)); ap(); moved = true; } }
      else if (k.length === 1) { var dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) + Math.abs(dy) > 8) moved = true; if (s > 1) { x = x0 + dx; y = y0 + dy; ap(); } } });
    function up(e) { var k = Object.keys(P), dx = e.clientX - sx; delete P[e.pointerId];
      if (k.length === 1 && s === 1 && Math.abs(dx) > 60 && list.length > 1) { sh(i + (dx < 0 ? 1 : -1)); return; }
      if (k.length === 1 && !moved) { var t = Date.now(); if (t - tap < 320) { s > 1 ? (s = 1, x = y = 0, ap()) : zoom(2.2); tap = 0; } else tap = t; } }
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', function (e) { delete P[e.pointerId]; });
    st.addEventListener('wheel', function (e) { e.preventDefault(); zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
    sh(i0);
    return w;
  }
  // 메뉴판 글씨 크게·작게 (손님 폰에 기억)
  function msz(el, n) { try { if (n == null) n = +localStorage.getItem('sava-hp-msz') || 1; else localStorage.setItem('sava-hp-msz', n); } catch (e) { n = n || 1; } el.querySelectorAll('.fmsec').forEach(function (s) { s.setAttribute('data-msz', n); }); return n; }

  // ===== 665 (12-18 대표님 '구조 자체를 명품 홈페이지처럼, 순서·구성 모두'): 브랜드 홈페이지 전체 짜임 그대로 12가지 =====
  // 손님 화면만 브랜드 짜임으로 그림. 고치기 화면은 같은 색의 짝 모양(x?)으로 보여 줘서 모든 칸을 그대로 고칠 수 있게.
  // 벤치마킹 표 docs/designs/hp-y12/README.md (원본 칸 순서 → 싸바 칸 순서)
  var SKINS_Y = [
    { k: 'ya', x: 'xa', b: '애플', n: '🔲 쇼룸 전체 구성', d: '제품 타일을 한 장씩 → 두 칸 타일 → 옆으로 넘기는 사진 → 촘촘한 바닥글' },
    { k: 'yn', x: 'xn', b: '나이키', n: '👟 스포츠 전체 구성', d: '알림 띠 → 꽉 찬 사진 → 세 장 + 큰 제목 → 분류 밀기 → 지금 인기 네 칸 → 이름 모음 → 이야기 카드' },
    { k: 'yh', x: 'xh', b: '에르메스', n: '🧡 장인 전체 구성', d: '가운데 이름·분류 줄 → 사진 + 밑줄 한 줄 → 가운데 크게 넘기는 사진 → 네 칸 상품 → 큰 사진 되풀이' },
    { k: 'yc', x: 'xc', b: '샤넬', n: '🖤 모노 전체 구성', d: '큰 첫 화면 없이 분류마다 사진 한 장 + 제목 + 자세히 보기를 차곡차곡 → 마지막 선물 띠' },
    { k: 'yv', x: 'xv', b: '루이비통', n: '🤎 여행 전체 구성', d: '꽉 찬 사진 가운데 글 → 선물 아이디어 밀기 → 큰 사진 → 분류별 두 칸 → 서비스 세 칸' },
    { k: 'yd', x: 'xd', b: '디올', n: '🩶 두 문 전체 구성', d: '첫 화면 두 갈래 문 → 사진 이야기 → 대표 줄 → 부티크(매장) 안내' },
    { k: 'yg', x: 'xg', b: '구찌', n: '💚 클래식 전체 구성', d: '위 작은 안내 줄 → 세로 큰 사진 + 두 갈래 링크 → 세로 분류 칸 → 특별 서비스 번갈아 → 소식 받기' },
    { k: 'yp', x: 'xp', b: '프라다', n: '🤍 갈래 탭 전체 구성', d: '알림 띠 → 특별 안내 → 갈래 바꾸기 탭 + 사진 칸 → 분류 칸 → 이야기 → 두 번째 탭 → 소식 카드 → 소식 받기' },
    { k: 'yb', x: 'xb', b: '보테가 베네타', n: '💚 사진 모자이크 전체 구성', d: '큰 사진 한 장 → 두 장 → 한 장… 글씨 거의 없는 사진 모자이크 → 초록 이야기 칸' },
    { k: 'yr', x: 'xr', b: '버버리', n: '🧥 런던 전체 구성', d: '꽉 찬 사진 + 굵은 제목 → 새로 나온 것 밀기 → 두 칸 캠페인 → 큰 사진 → 큰 글씨 분류 목록' },
    { k: 'yj', x: 'xj', b: '조말론', n: '🕯️ 선물 상자 전체 구성', d: '검은 알림 띠 → 사진 + 글 상자 → 베스트셀러 밀기 → 선물 고르기 동그라미 → 이야기 → 서비스 줄' },
    { k: 'yl', x: 'xl', b: '리버티 런던', n: '🌸 백화점 전체 구성', d: '분홍 알림 띠 → 사진 + 한 줄 → 동그라미 분류 → 테두리 상품 카드 → 이야기 → 서비스' }
  ];
  var ZY = {}; SKINS_Y.forEach(function (y) { y.d += ' · 고치는 화면은 칸 입력용이고, 손님 화면에서 전체 구성으로 보여요'; ZY[y.k] = y.x; ZT[y.k] = ZT[y.x]; });
  function zWords() {
    var w = { food: ['예약하기', '메뉴 보기'], beauty: ['예약하기', '시술 보기'], academy: ['상담 신청', '과정 보기'], shop: ['문의하기', '상품 보기'] }[D.ind] || ['예약하기', '메뉴 보기'];
    var kind = [D.cat, D.kick, D.name, D.en].join(' ');
    if (D.ind === 'food' && /카페|커피|cafe|coffee|디저트/i.test(kind)) w = ['픽업 주문', '음료·디저트 보기'];
    else if (D.ind === 'food' && /베이커리|빵|bakery/i.test(kind)) w = ['예약 주문', '오늘의 빵 보기'];
    else if (D.ind === 'beauty' && /네일|nail/i.test(kind)) w = ['예약하기', '네일 디자인 보기'];
    else if (D.ind === 'beauty' && /피부|에스테틱|skin|왁싱/i.test(kind)) w = ['상담 예약', '관리 코스 보기'];
    else if (D.ind === 'shop' && /옷|의류|패션|캐주얼|wear/i.test(kind)) w = ['문의하기', '새로 들어온 옷'];
    else if (D.ind === 'shop' && /화장품|코스메틱|스킨케어|cosmetic/i.test(kind)) w = ['문의하기', '베스트 제품 보기'];
    return w;
  }
  // 업종별 말: 칸 이름 (메뉴·시술·강좌·상품)
  function yW(k) {
    var T = {
      food: { item: '메뉴', items: '메뉴', best: '지금 많이 찾는 메뉴', newer: '이번 철 메뉴', cat: '메뉴 둘러보기', gift: '함께 나누기 좋은 메뉴', shop: '이곳의 대표 메뉴', store: '가게 안내', svc: '이용 안내', more: '메뉴 모두 보기', unit: '가지', ask: '예약·문의' },
      beauty: { item: '시술', items: '시술', best: '지금 많이 찾는 시술', newer: '이번 시즌 스타일', cat: '시술 둘러보기', gift: '처음 오시는 분께 권하는 시술', shop: '대표 시술', store: '살롱 안내', svc: '살롱 서비스', more: '시술 모두 보기', unit: '가지', ask: '예약' },
      academy: { item: '강좌', items: '강좌', best: '지금 많이 찾는 강좌', newer: '이번 학기 강좌', cat: '과정 둘러보기', gift: '처음 시작하는 분께 권하는 과정', shop: '대표 과정', store: '학원 안내', svc: '상담·등록 안내', more: '강좌 모두 보기', unit: '과정', ask: '상담 신청' },
      shop: { item: '상품', items: '상품', best: '베스트셀러', newer: '새로 들어온 상품', cat: '카테고리', gift: '선물하기 좋은 상품', shop: '대표 상품', store: '매장 안내', svc: '쇼핑 서비스', more: '상품 모두 보기', unit: '개', ask: '문의' }
    };
    return (T[D.ind] || T.food)[k];
  }
  function yIt() { // 사진 메뉴(items)를 기본으로, 없으면 대표 메뉴·시술·강좌·상품을 같은 모양으로
    var ph = arr('photos').map(function (p) { return p && p.u; });
    var it = list('items').filter(function (r) { return r && r[1]; }).map(function (r) { return { g: r[0] || '', n: r[1], d: r[2] || '', p: r[3] || '', t: r[4] || '', u: r[5] || '' }; });
    if (it.length) return it;
    var k = { beauty: 'svc', academy: 'subj', shop: 'goods' }[D.ind] || 'sig', L = list(k);
    return L.map(function (r, i) {
      if (k === 'sig') return { g: '', n: r[0], d: r[1] || '', p: r[2] || '', t: '', u: ph[i + 1] || '' };
      if (k === 'subj') return { g: '', n: r[0], d: r[1] || '', p: '', t: r[2] || '', u: ph[i + 1] || '' };
      return { g: r[0] || '', n: r[1], d: r[2] || '', p: r[3] || '', t: '', u: ph[i + 1] || '' };
    }).filter(function (x) { return x.n; });
  }
  function yItF() { var a = yIt(); return a.filter(function (x) { return x.u; }).concat(a.filter(function (x) { return !x.u; })); } // 크게 보이는 칸은 사진 있는 것 먼저
  function yPics() { // 가게 사진 전부 (대표 사진 → 사진첩 → 메뉴 사진), 겹치지 않게
    var seen = {}, out = [];
    function add(u, c) { if (u && !seen[u] && !/^(data|blob):/.test(u)) { seen[u] = 1; out.push({ u: u, c: c || '' }); } }
    arr('photos').forEach(function (p) { if (p) add(p.u); });
    arr('album').forEach(function (p) { if (p) add(p.u, p.c); });
    yIt().forEach(function (x) { add(x.u, x.n); });
    return out;
  }
  function yGroups() {
    var G = [], at = {};
    yIt().forEach(function (x) { var g = x.g || yW('shop'); if (at[g] == null) { at[g] = G.length; G.push({ g: g, u: '', n: [] }); } var o = G[at[g]]; o.n.push(x); if (!o.u && x.u) o.u = x.u; });
    return G;
  }
  function yP(u, cls, i, alt) { // 사진 한 칸 (없으면 색 바탕 + 그림)
    return '<div class="yp ' + (cls || '') + (u ? '' : ' none') + '"' + (u ? ' style="background-image:url(' + esc(u) + ')" role="img" aria-label="' + esc(alt || '') + '"' : '') + '>' + (u ? '' : '<i>' + ZE(i || 0) + '</i>') + '</div>';
  }
  function yGo() { return list('items').length ? '#hp-items' : { beauty: '#hp-svc', academy: '#hp-subj', shop: '#hp-goods' }[D.ind] || '#hp-menu'; }
  function yQ() { return encodeURIComponent((D.name || '') + ' ' + (D.addr || '')); }
  function yMap() { return 'https://map.naver.com/p/search/' + yQ(); }
  function yBtn(t, cls, ask, href) { return ask ? '<button class="yb ' + (cls || '') + '" data-hpx-ask>' + esc(t) + '</button>' : '<a class="yb ' + (cls || '') + '" href="' + esc(href || yGo()) + '">' + esc(t) + '</a>'; }
  function yTop(kind) { // 머리: c 가운데 이름 / l 왼쪽 이름
    return '<header class="top hx ytop ytop-' + kind + '"><div class="wrap"><button class="mn" data-hpx-menu aria-label="메뉴"><i></i><i></i><i></i></button><b class="logo">' + esc(D.name || '') + '</b><a class="hs" href="tel:' + esc(String(D.phone || '').replace(/[^0-9+]/g, '')) + '" aria-label="전화">☎</a></div></header>';
  }
  function yAnn(cls, more) { return D.ann ? '<a class="yann ' + (cls || '') + '" href="#hp-apply" data-hpx-ask><span>' + br(D.ann) + '</span>' + (more ? '<u>' + more + '</u>' : '') + '</a>' : ''; }
  function yCard(x, i, cls, btn) { // 상품·메뉴 카드
    return '<div class="yc ' + (cls || '') + '">' + yP(x.u, 'cp', i, x.n) + (x.t ? '<span class="tg">' + esc(x.t) + '</span>' : '') +
      '<div class="ct">' + (x.g && cls && /lab/.test(cls) ? '<small>' + esc(x.g) + '</small>' : '') + '<b>' + esc(x.n) + '</b>' + (x.p ? '<em>' + esc(x.p) + '</em>' : '') + (x.d && cls && /desc/.test(cls) ? '<p>' + esc(x.d) + '</p>' : '') +
      (btn ? '<button class="yb s" data-hpx-ask data-c="' + esc(x.n) + '">' + esc(btn) + '</button>' : '') + '</div></div>';
  }
  function yRail(L, cls, btn) { return '<div class="yrail">' + L.map(function (x, i) { return yCard(x, i, cls, btn); }).join('') + '</div>'; }
  function yH(t, s, cls) { return '<div class="yh ' + (cls || '') + '">' + (s ? '<small>' + esc(s) + '</small>' : '') + '<h2>' + esc(t) + '</h2></div>'; }
  function yStoryTxt(n) { var s = String(D.story || D.sub || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n).replace(/[^\s]*$/, '') + '…' : s; }
  function yInfo(cls) { // 매장 안내 (모든 모양 공통: 시간·주소·전화·네이버 길찾기)
    if (!D.addr && !D.phone && !D.hours) return '';
    return '<section class="ysec yinfo ' + (cls || '') + '" id="hp-where" data-pg="about"><div class="wrap">' + yH(yW('store'), 'STORE') +
      '<dl>' + (D.hours ? '<dt>시간</dt><dd>' + br(D.hours) + (D.off ? '<br>쉬는 날 ' + esc(D.off) : '') + '</dd>' : '') + (D.addr ? '<dt>주소</dt><dd>' + esc(D.addr) + (D.addr2 ? ' ' + esc(D.addr2) : '') + '</dd>' : '') + (D.way ? '<dt>오는 길</dt><dd>' + br(D.way) + '</dd>' : '') + (D.phone ? '<dt>전화</dt><dd><a href="tel:' + esc(String(D.phone).replace(/[^0-9+]/g, '')) + '">' + esc(D.phone) + '</a></dd>' : '') + '</dl>' +
      '<div class="yrow">' + (D.addr ? '<a class="yb f" href="' + yMap() + '" target="_blank" rel="noopener">📍 네이버 길찾기</a>' : '') + '<button class="yb o" data-hpx-ask>' + esc(yW('ask')) + '</button>' + ((D.np && D.np.url) ? '<a class="yb o" href="' + esc(D.np.url) + '" target="_blank" rel="noopener">네이버 플레이스</a>' : '') + '</div></div></section>';
  }
  function yFaq() { var f = list('faq').filter(function (r) { return r[0]; }); if (!f.length) return ''; return '<section class="ysec yfaq" id="hp-faq" data-pg="ask"><div class="wrap">' + yH('자주 묻는 질문', 'FAQ') + f.map(function (r) { return '<details><summary>' + esc(r[0]) + '</summary><p>' + br(r[1] || '') + '</p></details>'; }).join('') + '</div></section>'; }
  function yFoot(cls) { // 촘촘한 바닥글: 분류 · 안내 · 가게 정보
    var G = yGroups().slice(0, 8);
    return '<footer class="yfoot ' + (cls || '') + '"><div class="wrap"><div class="cols">' +
      (G.length ? '<div><b>' + esc(yW('items')) + '</b>' + G.map(function (g) { return '<a href="' + yGo() + '">' + esc(g.g) + '</a>'; }).join('') + '</div>' : '') +
      '<div><b>' + esc(yW('store')) + '</b>' + (D.addr ? '<a href="' + yMap() + '" target="_blank" rel="noopener">네이버 길찾기</a>' : '') + (D.phone ? '<a href="tel:' + esc(String(D.phone).replace(/[^0-9+]/g, '')) + '">전화 ' + esc(D.phone) + '</a>' : '') + '<a href="#hp-apply" data-hpx-ask>' + esc(yW('ask')) + '</a></div>' +
      '<div><b>더 보기</b>' + (list('faq').length ? '<a href="#hp-faq">자주 묻는 질문</a>' : '') + ((D.np && D.np.url) ? '<a href="' + esc(D.np.url) + '" target="_blank" rel="noopener">네이버 플레이스</a>' : '') + (D.story ? '<a href="#hp-story">' + esc(D.storyTitle || '우리 이야기') + '</a>' : '') + '</div></div>' +
      '<p class="legal"><b>' + esc(D.name || '') + '</b>' + (D.addr ? ' · ' + esc(D.addr) : '') + (D.phone ? ' · ' + esc(D.phone) : '') + '</p><a class="mk" href="/hp/" target="_blank">🍒 싸바 홈페이지로 만들었어요 · sava.kr</a></div></footer>';
  }
  function yStory(cls, pic) { if (!D.story) return ''; return '<section class="ysec ystory ' + (cls || '') + '" id="hp-story" data-pg="story"><div class="wrap">' + (pic ? yP(pic, 'sp', 2) : '') + '<div class="st">' + yH(D.storyTitle || '우리 이야기', 'OUR STORY') + '<div class="tx">' + br(D.story) + '</div></div></div></section>'; }
  function yNews(cls, lab) { // 소식 카드 (없으면 손님 후기)
    var n = list('news').filter(function (r) { return r[0]; }).map(function (r) { return { a: r[1] || lab || '소식', b: r[0], c: r[2] || '' }; });
    if (!n.length) n = list('rv').filter(function (r) { return r[0]; }).slice(0, 6).map(function (r) { return { a: '손님 후기', b: String(r[0]).slice(0, 60), c: r[1] || '' }; });
    if (!n.length) return '';
    var P = yPics();
    return '<section class="ysec ynews ' + (cls || '') + '" id="hp-news" data-pg="news"><div class="wrap">' + yH(D.ind === 'academy' ? '학원 소식' : '새 소식', 'NEWS') + '<div class="yrail">' +
      n.map(function (x, i) { return '<article>' + yP((P[(i + 3) % Math.max(1, P.length)] || {}).u, 'np', i) + '<small>' + esc(x.a) + '</small><b>' + esc(x.b) + '</b>' + (x.c ? '<p>' + esc(String(x.c).slice(0, 80)) + '</p>' : '') + '</article>'; }).join('') + '</div></div></section>';
  }
  function yAll(cls, btn) { // 메뉴·시술·강좌·상품 모두 (분류 줄 + 카드)
    var G = yGroups(); if (!G.length) return '';
    return '<section class="ysec yall ' + (cls || '') + '" id="hp-items" data-pg="menu"><div class="wrap">' + yH(yW('more').replace(' 모두 보기', '') + ' ' + yIt().length + yW('unit'), yW('items').toUpperCase ? 'ALL' : '') +
      G.map(function (g, gi) { return '<div class="yg"><h3>' + esc(g.g) + '</h3><div class="ygrid">' + g.n.map(function (x, i) { return yCard(x, gi * 10 + i, 'desc', btn); }).join('') + '</div></div>'; }).join('') + '</div></section>';
  }

  // ── 1 애플: 알림 한 줄 → 큰 타일(대표 3개 한 장씩) → 두 칸 타일 → 옆으로 넘기는 사진(갤러리) → 매장 → 촘촘한 바닥글
  function yApple() {
    var it = yItF(), P = yPics(), W = zWords(), big = it.slice(0, 3), two = it.slice(3, 9);
    var tile = function (x, i, dark) { return '<section class="ysec ytile' + (dark ? ' dk' : '') + '"><div class="tt">' + (x.g ? '<small>' + esc(x.g) + '</small>' : '') + '<h2>' + esc(x.n) + '</h2>' + (x.d ? '<p>' + esc(x.d) + '</p>' : '') + (x.p ? '<p class="pr">' + esc(x.p) + '</p>' : '') + '<div class="yrow c">' + yBtn(W[0], 'f', 1) + yBtn(W[1], 'o', 0) + '</div></div>' + yP(x.u, 'tp', i, x.n) + '</section>'; };
    return yTop('c') + (D.ann ? '<a class="yann" href="#hp-apply" data-hpx-ask>' + br(D.ann) + ' <u>›</u></a>' : '') +
      '<div data-pg="home"><section class="hero ysec ytile yhero"><div class="tt">' + (D.kick ? '<small>' + esc(D.kick) + '</small>' : '') + '<h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '<div class="yrow c">' + yBtn(W[0], 'f', 1) + yBtn(W[1], 'o', 0) + '</div></div>' + yP((P[0] || {}).u, 'tp', 0) + '</section>' +
      big.map(function (x, i) { return tile(x, i + 1, i === 1); }).join('') +
      (two.length ? '<div class="ytwo">' + two.map(function (x, i) { return tile(x, i + 4, i % 3 === 1); }).join('') + '</div>' : '') +
      (P.length > 3 ? '<section class="ysec ygal"><div class="wrap">' + yH('사진으로 둘러보기', '') + '</div><div class="yrail big">' + P.slice(0, 14).map(function (p, i) { return '<figure>' + yP(p.u, 'gp', i) + (p.c ? '<figcaption>' + esc(p.c) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div></section>' : '') +
      '</div>' + yAll('', W[0] === '예약하기' ? '예약하기 ›' : W[0] + ' ›') + yStory() + yFaq() + yInfo() + yFoot('dense');
  }
  // ── 2 나이키: 위 작은 줄 → 이름 왼쪽 → 회색 알림 띠 → 꽉 찬 사진 → 세 장 + 큰 제목 → 분류 밀기(검은 알약) → 지금 인기 네 칸 → 이름 모음 → 이야기 카드 → 검은 바닥글
  function yNike() {
    var it = yItF(), P = yPics(), W = zWords(), G = yGroups(), u = function (i) { return (P[i] || {}).u; };
    var trend = it.filter(function (x) { return x.u; }).slice(0, 4); if (trend.length < 4) trend = it.slice(0, 4);
    return '<div class="yutil"><a href="' + yMap() + '" target="_blank" rel="noopener">매장 찾기</a><a href="tel:' + esc(String(D.phone || '').replace(/[^0-9+]/g, '')) + '">전화</a><a href="#hp-apply" data-hpx-ask>' + esc(yW('ask')) + '</a></div>' + yTop('l') + yAnn('g', '자세히 보기') +
      '<div data-pg="home"><section class="hero ysec yfull">' + yP(u(0), 'fp0', 0) + '<div class="ov"><h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '<div class="yrow">' + yBtn(W[0], 'w', 1) + yBtn(W[1], 'g', 0) + '</div></div></section>' +
      '<section class="ysec ytri"><div class="three">' + yP(u(1), '', 1) + yP(u(2), '', 2) + yP(u(3), '', 3) + '</div><div class="wrap c"><h2>' + esc(D.bentoTitle || (D.name + '의 ' + yW('shop'))) + '</h2>' + (yStoryTxt(90) ? '<p>' + esc(yStoryTxt(90)) + '</p>' : '') + yBtn(W[1].replace(' ›', ''), 'k', 0) + '</div></section>' +
      (G.length > 1 ? '<section class="ysec ycat"><div class="wrap">' + yH(yW('cat'), '') + '</div><div class="yrail">' + G.map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u, 'cp', i, g.g) + '<span>' + esc(g.g) + '</span></a>'; }).join('') + '</div></section>' : '') +
      '<section class="ysec ytrend"><div class="wrap">' + yH('지금 인기', 'TRENDING NOW') + '</div><div class="four">' + trend.map(function (x, i) { return '<div class="tl">' + yP(x.u, '', i, x.n) + '<div class="ov"><small>' + esc(x.g || yW('item')) + '</small><b>' + esc(x.n) + '</b><button class="yb w s" data-hpx-ask data-c="' + esc(x.n) + '">' + esc(W[0]) + '</button></div></div>'; }).join('') + '</div></section>' +
      '<section class="ysec yspot"><div class="wrap">' + yH('SPOTLIGHT', '') + '<p class="c">' + esc(yStoryTxt(70) || (D.name + '에서 많이 찾는 ' + yW('items'))) + '</p><div class="chips">' + it.slice(0, 16).map(function (x, i) { return '<a href="' + yGo() + '">' + yP(x.u, 'dot', i) + '<span>' + esc(x.n) + '</span></a>'; }).join('') + '</div></div></section></div>' +
      yNews('', '이야기') + yAll('', W[0]) + yFaq() + yInfo() + yFoot('dark');
  }
  // ── 3 에르메스: 가운데 이름 + 분류 줄 → 안내 상자 → 사진 + 밑줄 한 줄 → 가운데 크게 넘기는 사진(흰 이름표) → 네 칸 상품 → 큰 사진 + 밑줄 → (분류마다 되풀이) → 크림 바닥글
  function yHermes() {
    var P = yPics(), W = zWords(), G = yGroups(), u = function (i) { return (P[i] || {}).u; };
    return yTop('c') + (G.length > 1 ? '<nav class="ycnav">' + G.map(function (g) { return '<a href="' + yGo() + '">' + esc(g.g) + '</a>'; }).join('') + '</nav>' : '') +
      (D.ann ? '<div class="yinfo-box"><b>INFORMATION</b><p>' + br(D.ann) + '</p></div>' : '') +
      '<div data-pg="home"><section class="hero ysec yfullcap">' + yP(u(0), 'fp0', 0) + '<a class="cap" href="#hp-story">' + esc(D.title ? String(D.title).replace(/\n/g, ' ') : D.name) + '</a></section>' +
      (G.length ? '<section class="ysec ypeek"><div class="yrail peek">' + G.map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u, 'pp', i, g.g) + '<span>' + esc(g.g) + '</span></a>'; }).join('') + '</div></section>' : '') +
      G.slice(0, 4).map(function (g, gi) { return '<section class="ysec ygrid4"><div class="wrap">' + '<div class="g4">' + g.n.slice(0, 4).map(function (x, i) { return yCard(x, gi * 4 + i, ''); }).join('') + '</div></div></section>' +
        (u(gi + 4) ? '<section class="ysec yfullcap">' + yP(u(gi + 4), 'fp1', gi + 4) + '<a class="cap" href="' + yGo() + '">' + esc(g.g) + ' ' + esc(yW('items')) + '을 만나 보세요</a></section>' : ''); }).join('') +
      '</div>' + yStory() + yAll('', W[0]) + yFaq() + yInfo() + yFoot('cream');
  }
  // ── 4 샤넬: 큰 첫 화면 없이 분류마다 '사진 한 장 + 제목 + 자세히 보기' 차곡차곡 → 마지막 선물 띠 → 검은 바닥글(연락 방법)
  function yChanel() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF();
    var mods = G.length > 1 ? G : it.slice(0, 8).map(function (x) { return { g: x.n, u: x.u, n: [x] }; });
    return yTop('c') + (G.length > 1 ? '<nav class="ycnav up">' + G.map(function (g) { return '<a href="' + yGo() + '">' + esc(g.g) + '</a>'; }).join('') + '</nav>' : '') +
      '<div data-pg="home"><section class="hero ysec ymod first"><a href="#hp-items">' + yP((P[0] || {}).u, 'mp', 0) + '</a><div class="wrap c">' + (D.kick ? '<small>' + esc(D.kick) + '</small>' : '') + '<h1>' + br(D.title || D.name) + '</h1><a class="ul" href="' + yGo() + '">자세히 보기</a></div></section>' +
      mods.map(function (g, i) { return '<section class="ysec ymod"><a href="' + yGo() + '">' + yP(g.u || (P[i + 1] || {}).u, 'mp', i + 1, g.g) + '</a><div class="wrap c"><h2>' + esc(g.g) + '</h2><p>' + esc(g.n.slice(0, 3).map(function (x) { return x.n; }).join(' · ')) + '</p>' +
        '<details><summary class="ul">자세히 보기</summary><div class="ml">' + g.n.map(function (x) { return '<div><span>' + esc(x.n) + '</span><em>' + esc(x.p || '') + '</em></div>'; }).join('') + '</div></details></div></section>'; }).join('') +
      '<section class="ysec ygiftband"><div class="wrap c"><h2>' + esc(D.finalT || (D.name + '에서 만나요')) + '</h2><div class="yrow c">' + yBtn(W[0], 'w', 1) + '</div></div></section></div>' +
      yStory() + yFaq() + yInfo() + yFoot('dark');
  }
  // ── 5 루이비통: 꽉 찬 사진 가운데 글 → 선물 아이디어(옆으로) → 큰 사진 + 글 → 분류별 두 칸 → 서비스 세 칸 → 바닥글
  function yLV() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF(), u = function (i) { return (P[i] || {}).u; };
    return yTop('c') + '<div data-pg="home"><section class="hero ysec yfull mid">' + yP(u(0), 'fp0', 0) + '<div class="ov c">' + (D.kick ? '<small>' + esc(D.kick) + '</small>' : '') + '<h1>' + br(D.title || D.name) + '</h1><a class="ul" href="' + yGo() + '">자세히 보기</a></div></section>' +
      '<section class="ysec ygift"><div class="wrap">' + yH(yW('gift'), '') + '</div>' + yRail(it.slice(0, 10), 'beige', '') + '</section>' +
      (u(1) ? '<section class="ysec yfull mid short">' + yP(u(1), 'fp1', 1) + '<div class="ov c"><h2>' + esc(D.storyTitle || yW('shop')) + '</h2><a class="ul" href="#hp-story">이야기 보기</a></div></section>' : '') +
      (G.length > 1 ? '<section class="ysec ycat2"><div class="wrap">' + yH(yW('cat'), '') + '<div class="g2">' + G.map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u, 'cp', i, g.g) + '<span>' + esc(g.g) + '</span></a>'; }).join('') + '</div></div></section>' : '') +
      '<section class="ysec ysvc3"><div class="wrap">' + yH(yW('svc'), 'SERVICES') + '<div class="g3"><button data-hpx-ask><b>' + esc(W[0]) + '</b><span>원하는 날짜와 시간을 남겨 주세요</span></button><a href="tel:' + esc(String(D.phone || '').replace(/[^0-9+]/g, '')) + '"><b>전화 상담</b><span>' + esc(D.phone || '') + '</span></a><a href="' + yMap() + '" target="_blank" rel="noopener"><b>오시는 길</b><span>네이버 지도로 길찾기</span></a></div></div></section></div>' +
      yStory() + yAll('', W[0]) + yFaq() + yInfo() + yFoot('light');
  }
  // ── 6 디올: 두 갈래 문 → 사진 이야기(작은 글·제목·링크) 되풀이 → 대표 줄 → 부티크(매장) 안내 → 바닥글
  function yDior() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF(), u = function (i) { return (P[i] || {}).u; };
    var d1 = G[0] ? G[0].g : yW('items'), d2 = G[1] ? G[1].g : yW('store');
    return yTop('c') + '<div data-pg="home"><section class="hero ysec ydoors"><a href="' + yGo() + '">' + yP((G[0] && G[0].u) || u(0), '', 0, d1) + '<span><b>' + esc(d1) + '</b><u>자세히 보기</u></span></a><a href="' + (G[1] ? yGo() : '#hp-where') + '">' + yP((G[1] && G[1].u) || u(1), '', 1, d2) + '<span><b>' + esc(d2) + '</b><u>자세히 보기</u></span></a></section>' +
      '<section class="ysec yintro"><div class="wrap c">' + (D.kick ? '<small>' + esc(D.kick) + '</small>' : '') + '<h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '</div></section>' +
      it.slice(0, 3).map(function (x, i) { return '<section class="ysec ypush">' + yP(x.u || u(i + 2), 'pp', i + 2, x.n) + '<div class="wrap c"><small>' + esc(x.g || yW('item')) + '</small><h2>' + esc(x.n) + '</h2>' + (x.d ? '<p>' + esc(x.d) + '</p>' : '') + '<a class="ul" href="' + yGo() + '">자세히 보기</a></div></section>'; }).join('') +
      '<section class="ysec yline"><div class="wrap">' + yH(yW('best'), '') + '</div>' + yRail(it.slice(3, 13), 'lab', '') + '</section></div>' +
      yStory('', u(5)) + yAll('', W[0]) + yFaq() + yInfo('boutique') + yFoot('grey');
  }
  // ── 7 구찌: 위 작은 안내 줄 → 메뉴 + 가운데 이름 → 세로 큰 사진 + 제목 + 두 갈래 링크 + 스크롤 안내 → 세로 분류 칸(마지막 크게) → 특별 서비스 번갈아 → 소식 받기 → 바닥글
  function yGucci() {
    var P = yPics(), W = zWords(), G = yGroups(), u = function (i) { return (P[i] || {}).u; };
    var g2 = G.slice(0, 2);
    var svc = [[W[0], '원하는 날짜·시간·인원을 남기면 ' + (D.ind === 'academy' ? '원장님이' : '가게에서') + ' 바로 연락드려요', 1, u(5)], ['전화 상담', (D.phone || '') + (D.hours ? ' · ' + String(D.hours).split('\n')[0] : ''), 0, u(6)], ['오시는 길', (D.addr || '') + (D.way ? ' · ' + String(D.way).split('\n')[0] : ''), 2, u(7)]];
    return '<div class="yutil c"><a href="tel:' + esc(String(D.phone || '').replace(/[^0-9+]/g, '')) + '">전화</a><a href="' + yMap() + '" target="_blank" rel="noopener">매장 찾기</a><a href="#hp-apply" data-hpx-ask>' + esc(yW('ask')) + '</a></div>' + yTop('c') +
      '<div data-pg="home"><section class="hero ysec yfull tall">' + yP(u(0), 'fp0', 0) + '<div class="ov c"><h1>' + br(D.title || D.name) + '</h1><div class="yrow c">' + (g2.length === 2 ? g2.map(function (g) { return '<a class="ul" href="' + yGo() + '">' + esc(g.g) + '</a>'; }).join('') : '<a class="ul" href="' + yGo() + '">' + esc(W[1]) + '</a><a class="ul" href="#hp-apply" data-hpx-ask>' + esc(W[0]) + '</a>') + '</div><small class="scr">스크롤해서 더 보기 ↓</small></div></section>' +
      (G.length ? '<section class="ysec yport"><div class="wrap"><div class="g2">' + G.map(function (g, i) { return '<a href="' + yGo() + '"' + (i === G.length - 1 && G.length % 2 ? ' class="wide"' : '') + '>' + yP(g.u, 'cp', i, g.g) + '<span>' + esc(g.g) + '</span></a>'; }).join('') + '</div><div class="c"><a class="ul" href="' + yGo() + '">자세히 보기</a></div></div></section>' : '') +
      '<section class="ysec yspecial"><div class="wrap">' + yH('특별 서비스', '') + svc.map(function (s, i) { return '<div class="alt' + (i % 2 ? ' r' : '') + '">' + yP(s[3], 'sp', i + 5) + '<div><h3>' + esc(s[0]) + '</h3><p>' + esc(s[1]) + '</p>' + (s[2] === 1 ? '<button class="ul" data-hpx-ask>' + esc(s[0]) + '</button>' : s[2] === 2 ? '<a class="ul" href="' + yMap() + '" target="_blank" rel="noopener">네이버 길찾기</a>' : '<a class="ul" href="tel:' + esc(String(D.phone || '').replace(/[^0-9+]/g, '')) + '">전화하기</a>') + '</div></div>'; }).join('') + '</div></section>' +
      '<section class="ysec ynl"><div class="wrap c"><h2>새 소식 받기</h2><p>할인·새 ' + esc(yW('items')) + ' 소식을 먼저 알려 드려요</p><button class="yb k" data-hpx-ask>소식 받기 신청</button></div></section></div>' +
      yStory() + yAll('', W[0]) + yFaq() + yInfo() + yFoot('dark');
  }
  // ── 8 프라다: 알림 띠 → 특별 안내 줄 → 갈래 바꾸기 탭 + 사진 칸 → 분류 칸 → 이야기(캠페인) → 두 번째 탭 묶음 → 소식 카드 → 소식 받기 → 바닥글
  function yPrada() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF(), u = function (i) { return (P[i] || {}).u; };
    var tabs = function (id, gs) { if (!gs.length) return ''; return '<div class="ytabs" data-yt="' + id + '">' + gs.map(function (g, i) { return '<button' + (i ? '' : ' class="on"') + ' data-yti="' + i + '">' + esc(g.g) + '</button>'; }).join('') + '</div>' +
      gs.map(function (g, i) { return '<div class="ytp"' + (i ? ' hidden' : '') + ' data-ytp="' + id + i + '"><div class="g2">' + g.n.slice(0, 6).map(function (x, j) { return yCard(x, i * 6 + j, 'lab', ''); }).join('') + '</div></div>'; }).join(''); };
    var A = G.slice(0, 3), B = G.slice(3, 6);
    return yAnn('k', '') + yTop('c') + '<div data-pg="home"><section class="hero ysec yspecialbar"><div class="wrap"><small>' + esc(D.kick || D.name) + '</small><b>' + esc(String(D.title || '').replace(/\n/g, ' ')) + '</b><a class="ul" href="#hp-apply" data-hpx-ask>' + esc(W[0]) + '</a></div></section>' +
      yP(u(0), 'fp0 yband', 0) +
      '<section class="ysec yedit"><div class="wrap">' + yH(yW('gift'), '') + tabs('a', A.length ? A : [{ g: yW('items'), n: it }]) + '</div></section>' +
      (G.length > 1 ? '<section class="ysec ycat4"><div class="wrap"><div class="g2">' + G.map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u, 'cp', i, g.g) + '<b>' + esc(g.g) + '</b><u>둘러보기</u></a>'; }).join('') + '</div></div></section>' : '') +
      (u(1) ? '<section class="ysec ycamp">' + yP(u(1), 'fp1', 1) + '<div class="wrap"><small>STORY</small><h2>' + esc(D.storyTitle || D.name) + '</h2><a class="yb k" href="#hp-story">' + esc('이야기 보기').toUpperCase() + '</a></div></section>' : '') +
      (B.length ? '<section class="ysec yedit"><div class="wrap">' + yH(yW('newer'), '') + tabs('b', B) + '</div></section>' : '') + '</div>' +
      yNews('cards', 'NEWS') + '<section class="ysec ynl"><div class="wrap"><h2>소식 받기</h2><p>새 ' + esc(yW('items')) + '와 혜택을 먼저 알려 드려요</p><button class="yb k" data-hpx-ask>신청하기</button></div></section>' +
      yStory() + yAll('', W[0]) + yFaq() + yInfo() + yFoot('light');
  }
  // ── 9 보테가 베네타: 큰 사진 한 장 → 두 장 → 한 장 … 글씨 거의 없는 사진 모자이크 → 초록 이야기 칸 → 초록 바닥글
  function yBottega() {
    var P = yPics(), W = zWords(), it = yItF(), out = '', i = 0, row = 0;
    while (i < Math.min(P.length, 13)) {
      if (row % 2 === 0) { out += '<section class="ysec ymos one">' + yP(P[i].u, '', i) + '<a class="lab" href="' + yGo() + '">' + esc(P[i].c || (row === 0 ? (D.title ? String(D.title).split('\n')[0] : D.name) : yW('items'))) + '</a></section>'; i++; }
      else { out += '<section class="ysec ymos two">' + P.slice(i, i + 2).map(function (p, j) { return '<a href="' + yGo() + '">' + yP(p.u, '', i + j) + '<span>' + esc(p.c || '') + '</span></a>'; }).join('') + '</section>'; i += 2; }
      row++;
    }
    if (!P.length) out = '<section class="ysec ymos one">' + yP('', '', 0) + '</section>';
    return yTop('c') + '<div data-pg="home"><div class="hero ybhero">' + out.replace('<section class="ysec ymos one">', '<section class="ysec ymos one first">') + '</div>' +
      '<section class="ysec ygreen"><div class="wrap"><h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '<div class="yrow">' + yBtn(W[0], 'w', 1) + yBtn(W[1], 'gw', 0) + '</div></div></section></div>' +
      yAll('', W[0]) + yStory() + yFaq() + yInfo() + yFoot('green');
  }
  // ── 10 버버리: 검은 알림 띠 → 이름 가운데 → 꽉 찬 사진 + 굵은 제목 → 새로 나온 것(옆으로) → 두 칸 캠페인 → 큰 사진 → 큰 글씨 분류 목록 → 바닥글
  function yBurberry() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF(), u = function (i) { return (P[i] || {}).u; };
    return yAnn('k', '') + yTop('c') + '<div data-pg="home"><section class="hero ysec yfull">' + yP(u(0), 'fp0', 0) + '<div class="ov box"><h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '<div class="yrow">' + yBtn(W[1], 'k', 0) + '</div></div></section>' +
      '<section class="ysec ynew"><div class="wrap">' + yH(yW('newer'), '') + '</div>' + yRail(it.slice(0, 10), 'lab', '') + '</section>' +
      (G.length > 1 ? '<section class="ysec ytwoup">' + G.slice(0, 2).map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u || u(i + 1), '', i + 1, g.g) + '<b>' + esc(g.g) + '</b></a>'; }).join('') + '</section>' : '') +
      (u(2) ? '<section class="ysec yfull short">' + yP(u(2), 'fp1', 2) + '<div class="ov"><h2>' + esc(D.storyTitle || D.name) + '</h2><a class="yb w" href="#hp-story">더 알아보기</a></div></section>' : '') +
      (G.length ? '<section class="ysec ybiglist"><div class="wrap">' + G.map(function (g) { return '<a href="' + yGo() + '">' + esc(g.g) + '<i>' + g.n.length + '</i></a>'; }).join('') + '</div></section>' : '') + '</div>' +
      yAll('', W[0]) + yStory() + yFaq() + yInfo() + yFoot('dark');
  }
  // ── 11 조말론 런던: 검은 알림 띠 → 이름 가운데 → 사진 + 크림 글 상자 → 베스트셀러(옆으로, 단추) → 선물 고르기 동그라미 → 이야기(사진 왼쪽) → 서비스 줄 → 바닥글
  function yJoMalone() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF(), u = function (i) { return (P[i] || {}).u; };
    var B = list('bento').filter(function (r) { return r[1]; }).slice(0, 4);
    return yAnn('k', '') + yTop('c') + '<div data-pg="home"><section class="hero ysec ysplit">' + yP(u(0), 'fp0', 0) + '<div class="bx">' + (D.kick ? '<small>' + esc(D.kick) + '</small>' : '') + '<h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '<div class="yrow">' + yBtn(W[0], 'k', 1) + yBtn(W[1], 'o', 0) + '</div></div></section>' +
      '<section class="ysec ybest"><div class="wrap">' + yH(yW('best'), '') + '</div>' + yRail(it.slice(0, 10), 'white', W[0]) + '</section>' +
      (G.length > 1 ? '<section class="ysec ycirc"><div class="wrap">' + yH(yW('cat'), '') + '<div class="circ">' + G.map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u, 'cc', i, g.g) + '<span>' + esc(g.g) + '</span></a>'; }).join('') + '</div></div></section>' : '') +
      yStory('side', u(3)) +
      (B.length ? '<section class="ysec ysvcrow"><div class="wrap"><div class="row">' + B.map(function (r) { return '<div><i>' + esc(r[0]) + '</i><b>' + esc(r[1]) + '</b>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</div>'; }).join('') + '</div></div></section>' : '') + '</div>' +
      yAll('', W[0]) + yFaq() + yInfo() + yFoot('cream');
  }
  // ── 12 리버티 런던: 분홍 알림 띠 → 이름 가운데 → 사진 + 한 줄 → 동그라미 분류 → 테두리 상품 카드 → 이야기 → 서비스 → 바닥글
  function yLiberty() {
    var P = yPics(), W = zWords(), G = yGroups(), it = yItF(), u = function (i) { return (P[i] || {}).u; };
    var B = list('bento').filter(function (r) { return r[1]; }).slice(0, 4);
    return yAnn('p', '') + yTop('c') + '<div data-pg="home"><section class="hero ysec yfullcap">' + yP(u(0), 'fp0', 0) + '<div class="wrap c"><h1>' + br(D.title || D.name) + '</h1>' + (D.sub ? '<p>' + br(D.sub) + '</p>' : '') + '<div class="yrow c">' + yBtn(W[0], 'k', 1) + yBtn(W[1], 'o', 0) + '</div></div></section>' +
      (G.length > 1 ? '<section class="ysec ycirc"><div class="wrap">' + yH(yW('cat'), '') + '<div class="circ">' + G.map(function (g, i) { return '<a href="' + yGo() + '">' + yP(g.u, 'cc', i, g.g) + '<span>' + esc(g.g) + '</span></a>'; }).join('') + '</div></div></section>' : '') +
      '<section class="ysec ypicks"><div class="wrap">' + yH(yW('best'), '') + '<div class="g2">' + it.slice(0, 8).map(function (x, i) { return yCard(x, i, 'bord', W[0]); }).join('') + '</div></div></section>' +
      yStory('', u(2)) +
      (B.length ? '<section class="ysec ysvcrow"><div class="wrap"><div class="row">' + B.map(function (r) { return '<div><i>' + esc(r[0]) + '</i><b>' + esc(r[1]) + '</b>' + (r[2] ? '<span>' + esc(r[2]) + '</span>' : '') + '</div>'; }).join('') + '</div></div></section>' : '') + '</div>' +
      yAll('', W[0]) + yFaq() + yInfo() + yFoot('pink');
  }
  function htmlY() {
    var f = { ya: yApple, yn: yNike, yh: yHermes, yc: yChanel, yv: yLV, yd: yDior, yg: yGucci, yp: yPrada, yb: yBottega, yr: yBurberry, yj: yJoMalone, yl: yLiberty }[D.skin];
    return f() + dock();
  }
  function html(d, edit) {
    D = d; ED = !!edit;
    if (ZY[d.skin]) { if (!edit) return htmlY(); var real = d.skin; d.skin = ZY[real]; try { return html(d, edit); } finally { d.skin = real; D = d; } } // 666: 고치기 화면은 짝 모양으로
    if (d.ind === 'shop') return htmlShop();
    if (d.ind === 'food') return htmlFood();
    if (d.ind === 'beauty') return htmlBeauty();
    var sk = d.skin, h = '';
    var tabs = subjects() + pay() + boss() + teach() + gallery() + where() + faq() + board();
    if (sk === 'a') h = ann() + topBar() + heroA() + quickMenu() + apply() + band();
    else if (sk === 'b') h = topBar() + heroB() + ann() + quickMenu() + apply() + band();
    else if (sk === 'c') h = topBar() + heroC() + quickMenu() + apply() + band();
    else if (ZX()) h = topBar() + zHero() + quickMenu() + apply() + band();
    else h = topBar() + heroD() + quickMenu() + apply() + band();
    // 상담 칸(apply)은 처음 화면·상담 예약 탭 둘 다 — 상담 탭에선 자주 묻는 질문이 이어서 나옴
    return h + tabs + more() + foot() + dock();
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
    el._hpD = d; msz(el);
    var sl = el.querySelector('#hp-slides'), ds = el.querySelector('#hp-dots');
    if (sl && ds) sl.addEventListener('scroll', function () { var w = sl.children[0].offsetWidth + 12, i = Math.round(sl.scrollLeft / w); for (var k = 0; k < ds.children.length; k++) ds.children[k].classList.toggle('on', k === i); }, { passive: true });
    var ans = el.querySelector('#hp-answer'), s = d.subj || [];
    function show(i) {
      ans = el.querySelector('#hp-answer'); s = el._hpD.subj || [];
      if (!ans || !s[i]) return;
      ans.innerHTML = '<small>추천 과정' + (s[i][2] ? ' · ' + esc(s[i][2]) : '') + '</small><h3>' + esc(s[i][0]) + '</h3><p>' + esc(s[i][1]) + '</p><button class="btn y" data-hpx-ask data-c="' + esc(s[i][0]) + '">✍️ 이 과정 상담 신청</button>';
    }
    if (ans) { if (s.length) show(0); else ans.hidden = true; }
    if (el._hpWired) return; el._hpWired = 1; // 고칠 때마다 다시 그려도 손잡이는 한 번만
    el.addEventListener('click', function (e) {
      d = el._hpD; s = d.subj || [];
      var lb = e.target.closest('[data-lb]');
      if (lb && !el.classList.contains('edit')) { var L = lb.dataset.lb === 'album' ? albAll(d) : (d[lb.dataset.lb] || []).filter(function (p) { return p && p.u; }); if (L.length) lightbox(L, +lb.dataset.i || 0); return; }
      var igc = e.target.closest('.ichips [data-igc]'); if (igc) { var gv2 = igc.dataset.igc; el.querySelectorAll('.ichips button').forEach(function (x) { x.classList.toggle('on', x === igc); }); el.querySelectorAll('.xitems .igrp').forEach(function (x) { x.hidden = !!gv2 && x.dataset.ig !== gv2; }); return; }
      var ii = e.target.closest('[data-ii]'); if (ii && !el.classList.contains('edit')) { iDetail(d, +ii.dataset.ii); return; }
      var mz = e.target.closest('.msz [data-msz]'); if (mz) { msz(el, +mz.dataset.msz); return; }
      if (e.target.closest('[data-mzoom]')) { var sec = e.target.closest('.fmsec'), w = document.createElement('div'); w.className = 'hpz hpzm'; w.innerHTML = '<div class="tb"><span class="n">' + esc(d.name || '') + ' ' + ({ academy: '시간표', beauty: '가격표', shop: '상품 안내' }[d.ind] || '메뉴판') + '</span><button class="mi">−</button><button class="pl">＋</button><button class="x">✕</button></div><div class="mz hp sk-' + d.skin + '"><div class="mzi">' + sec.querySelector('.mbody').innerHTML + '</div></div>'; document.body.appendChild(w); document.body.classList.add('hpx-lock'); var zz = 1.25, mzi = w.querySelector('.mzi'); mzi.style.zoom = zz; w.querySelector('.pl').onclick = function () { zz = Math.min(3, zz + .25); mzi.style.zoom = zz; }; w.querySelector('.mi').onclick = function () { zz = Math.max(.75, zz - .25); mzi.style.zoom = zz; }; w.querySelector('.x').onclick = function () { w.remove(); document.body.classList.remove('hpx-lock'); }; return; }
      var g = e.target.closest('.goal');
      if (g && !el.classList.contains('edit')) { el.querySelectorAll('.goal').forEach(function (x) { x.classList.toggle('on', x === g); }); show(+g.dataset.i); return; }
      var bg = e.target.closest('.bchips [data-bg]'); // 635 미용실 A: 시술 갈래 칩
      if (bg) { var bv = bg.dataset.bg; el.querySelectorAll('.bchips button').forEach(function (x) { x.classList.toggle('on', x === bg); }); el.querySelectorAll('.bcards>div').forEach(function (x) { x.hidden = !!bv && x.dataset.bg !== bv; }); return; }
      var sgc = e.target.closest('.schips [data-sg]'); // 636 🛍️ 상품 갈래 칩
      if (sgc) { var sv = sgc.dataset.sg; el.querySelectorAll('.schips button').forEach(function (x) { x.classList.toggle('on', x === sgc); }); el.querySelectorAll('.sgoods .gi').forEach(function (x) { x.hidden = !!sv && x.dataset.sg !== sv; }); return; }
      var eg = e.target.closest('.etabs [data-eg]');
      if (eg) { var gv = eg.dataset.eg; el.querySelectorAll('.etabs button').forEach(function (x) { x.classList.toggle('on', x === eg); }); el.querySelectorAll('.ecards>div').forEach(function (x) { x.hidden = !!gv && (x.dataset.eg || '').indexOf(gv) < 0; }); return; }
      if (e.target.closest('[data-hp-print]')) { document.body.classList.add('hp-print-menu'); setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('hp-print-menu'); }, 500); }, 50); return; }
      var c = e.target.closest('[data-copy]');
      if (c && !el.classList.contains('edit')) { copy(c.dataset.copy, c.textContent.indexOf('계좌') > -1 ? '계좌번호를 복사했어요' : '주소를 복사했어요'); return; }
    });
  }

  // 644 대표님 '간판 사진 글씨가 잘리면 안 되잖아': 사진마다 맞춤 — f 'w' = 사진 전체 보이기(남는 곳은 같은 사진을 어둡게 깔아 채움), p 'x y' = 가득 채울 때 보일 자리(%)
  var NAT = {}, RO = window.ResizeObserver ? new ResizeObserver(function (es) { es.forEach(function (e) { if (e.target._fit) paintFit(e.target); }); }) : null;
  function paintFit(el) { // 확대·축소: 크기를 알아야 해서 보일 때 그림 (숨은 탭은 열릴 때)
    var o = el._fit, n = NAT[o.u], W = el.clientWidth, H = el.clientHeight; if (!n || !W || !H) return;
    var sc = Math.max(W / n[0], H / n[1]) * o.z / 100, bw = Math.round(n[0] * sc), bh = Math.round(n[1] * sc), q = 'url("' + String(o.u).replace(/"/g, '%22') + '")';
    var gap = bw < W - 1 || bh < H - 1;
    el.style.backgroundImage = q + (gap ? ',linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.78)),' + q : '');
    el.style.backgroundSize = bw + 'px ' + bh + 'px' + (gap ? ',cover,cover' : '');
    el.style.backgroundPosition = o.pos + (gap ? ',center,center' : ''); el.style.backgroundRepeat = 'no-repeat';
  }
  function fitOne(el, u, f, p, z) {
    if (!el || !u) return;
    var pos = /^\d{1,3} \d{1,3}$/.test(p || '') ? p.split(' ').join('% ') + '%' : '50% 50%';
    z = +z || 100;
    if (el.tagName === 'FIGURE') el = el.querySelector('img') || el;
    if (el.tagName === 'IMG') {
      el.style.objectPosition = pos;
      if (f === 'w' || z < 100) { el.style.objectFit = 'contain'; el.style.background = '#1d1d1f'; el.style.transform = ''; }
      else { el.style.objectFit = 'cover'; el.style.background = ''; el.style.transform = z > 100 ? 'scale(' + z / 100 + ')' : ''; el.style.transformOrigin = pos; if (el.parentNode) el.parentNode.style.overflow = 'hidden'; }
      return;
    }
    var q = 'url("' + String(u).replace(/"/g, '%22') + '")';
    if (f === 'w') { el.style.backgroundImage = q + ',linear-gradient(rgba(0,0,0,.78),rgba(0,0,0,.78)),' + q; el.style.backgroundSize = 'contain,cover,cover'; el.style.backgroundPosition = 'center,center,center'; el.style.backgroundRepeat = 'no-repeat'; return; }
    el.style.backgroundPosition = pos;
    if (z !== 100) {
      el._fit = { u: u, z: z, pos: pos };
      if (NAT[u]) paintFit(el); else { var im = new Image(); im.onload = function () { NAT[u] = [im.naturalWidth, im.naturalHeight]; paintFit(el); }; im.src = u; }
      if (RO) RO.observe(el);
    }
  }
  function fitPass(el, d) {
    el.querySelectorAll('[data-pi]').forEach(function (x) { var ph = (d.photos || [])[+x.getAttribute('data-pi')]; if (ph) fitOne(x.tagName === 'IMG' || /background-image/.test(x.getAttribute('style') || '') ? x : x.querySelector('img') || x, ph.u, ph.f, ph.p, ph.z); });
    var al = albAll(d);
    el.querySelectorAll('[data-lb="album"]').forEach(function (x) { var ph = al[+x.getAttribute('data-i')]; if (ph) fitOne(x, ph.u, ph.f, ph.p, ph.z); });
    el.querySelectorAll('.isq').forEach(function (x) { var r = (d.items || [])[+(x.getAttribute('data-ii') || x.getAttribute('data-ip'))]; if (r && r[5]) { var m = String(r[6] || '').split('|'); fitOne(x, r[5], m[0], m[1], m[2]); } });
  }
  // ===== 680 (12-23 대표님 '현재 페이지에 수정 버튼을 두고 그 챕터만 고치거나 빼게'): 챕터 = 화면에 보이는 칸 하나 =====
  // 뺀 챕터는 d.hide 에 이름만 적어 둠 (내용은 그대로 남아 언제든 다시 넣기). 첫 화면·가게 이름·맨 아래는 못 뺌.
  var CH_FIX = ['top', 'hero', 'foot'];
  function chKey(e) {
    var id = e.id || ''; if (/^hp-/.test(id) && id !== 'hp-slides') return id.slice(3);
    var c = e.classList; if (!c) return '';
    if (e.tagName === 'FOOTER') return 'foot';
    if (e.tagName === 'HEADER') return 'top';
    if (c.contains('hero') || e.querySelector('.hero,.slides')) return 'hero';
    var M = { ann: 'ann', yann: 'ann', 'yinfo-box': 'ann', band: 'band', bstat: 'stat', blead: 'lead', ftsec: 'times', sbest: 'best', squote: 'quote', stags: 'tags', xbm: 'board' };
    for (var k in M) if (c.contains(k)) return M[k];
    return '';
  }
  function chName(k, d) {
    var i = d.ind, a = i === 'academy', b = i === 'beauty', s = i === 'shop', iw = { beauty: '시술', academy: '강좌', shop: '상품' }[i] || '메뉴', mw = a ? '시간표·안내문' : b ? '가격표' : s ? '상품 안내' : '메뉴판';
    return { top: '🏷️ ' + W(i).biz + ' 이름 · 전화', hero: '🏠 첫 화면', ann: '📣 알림 띠', proof: '⭐ 믿음 숫자', story: '📖 우리 이야기', bento: '👍 찾는 이유', sig: '🍽️ 대표 메뉴', subj: '📚 과정 안내', svc: '✂️ 시술 안내', items: '📸 사진 ' + iw,
      staff: '💇 디자이너', boss: '🎓 원장 소개', teach: '👩‍🏫 강사진', album: '📷 사진첩', gal: '🖼️ 둘러보기 사진', menu: '📋 ' + (a ? '수강료 표' : b || s ? '가격표' : '메뉴판'), mpic: '🧾 ' + mw + ' 사진', pay: '💳 예약 · 결제', rv: '💬 ' + (a ? '수강 후기' : '손님 후기'),
      news: '📢 소식 · 이벤트', video: '🎬 영상', steps: '👣 이용 순서', faq: '❓ 자주 묻는 질문', info: '🅿️ 이용 안내', pinfo: 'ℹ️ 이용 정보', where: '📍 오시는 길 · 시간', np: '🟢 네이버 플레이스', final: '🔔 맨 아래 예약 띠', apply: '🗓️ ' + (a ? '상담 신청' : s ? '문의' : '예약 · 문의'),
      board: '✍️ 자유게시판', foot: '🔗 맨 아래 · SNS 주소', band: '📌 모집 띠', stat: '🏅 자랑 숫자', times: '🕐 나오는 시간', lead: '💡 한 줄 소개', best: '⭐ 베스트 상품', goods: '🛍️ 전체 상품', bn: '🎁 기획전 배너', brand: '🏷️ 브랜드 소개', quote: '💡 큰 한 문장', tags: '🔖 상품 갈래' }[k] || '';
  }
  function dropHidden(el, d) { // 손님 화면에서 뺀 챕터 지우기
    var h = Array.isArray(d.hide) ? d.hide : []; if (!h.length) return;
    [].slice.call(el.querySelectorAll('[id^="hp-"],.ann,.yann,.yinfo-box,.band,.bstat,.blead,.ftsec,.sbest,.squote,.stags,.xbm')).forEach(function (e) { var k = chKey(e); if (k && CH_FIX.indexOf(k) < 0 && h.indexOf(k) > -1) e.remove(); });
    [['items', '.xitmini'], ['album', '.xalmini'], ['news', '.xnewsbar']].forEach(function (x) { if (h.indexOf(x[0]) > -1) el.querySelectorAll(x[1]).forEach(function (e) { e.remove(); }); });
  }
  function render(el, d, edit) {
    el.className = 'hp sk-' + (ZY[d.skin] ? (edit ? ZY[d.skin] : d.skin + ' sk-' + ZY[d.skin] + ' yfullpage') : d.skin) + (edit ? ' edit' : ''); // 666 고치기 화면은 짝 모양
    el.innerHTML = html(d, edit);
    if (!edit) dropHidden(el, d);
    if (/^x[nrbp]$/.test(d.skin)) { var an = el.querySelector(':scope > .ann'), tp = el.querySelector(':scope > .top'); if (an && tp) el.insertBefore(an, tp); } // 풀사진: 알림 띠는 맨 위 얇게
    fitPass(el, d);
    wire(el, d);
    if (ZY[d.skin] && !edit && !el._yt) { el._yt = 1; el.addEventListener('click', function (e) { var b = e.target.closest('[data-yti]'); if (!b) return; var bar = b.closest('[data-yt]'), id = bar.getAttribute('data-yt'), i = b.getAttribute('data-yti'); // 666 프라다식 탭
      bar.querySelectorAll('[data-yti]').forEach(function (x) { x.classList.toggle('on', x === b); }); el.querySelectorAll('[data-ytp^="' + id + '"]').forEach(function (p) { p.hidden = p.getAttribute('data-ytp') !== id + i; }); }); }
  }

  function toHere(a) { // 680 손님 화면에서 보고 있던 챕터가 고치기 화면에서도 바로 나오게
    a.addEventListener('click', function () {
      var best = '', r = document.querySelector('.hp'); if (!r) return;
      [].forEach.call(r.children, function (e) { if (e.hidden) return; var b = e.getBoundingClientRect(), k = chKey(e); if (k && k !== 'top' && b.height && b.top < innerHeight * 0.45) best = k; });
      if (best) a.href = a.href.replace(/&ch=.*$/, '') + '&ch=' + best;
    });
  }
  // 공개 화면: 주인(열쇠 가진 폰)에게만 [✏️ 고치기]
  function publicPage(el, d, id) {
    render(el, d, false);
    if (d.qs && d.qs.length) { var ql = document.createElement('p'); ql.className = 'hp-qline'; ql.textContent = '🔎 ' + d.qs.join(' · '); var dk = el.querySelector(':scope > .dock'); el.insertBefore(ql, dk || null); } // 668 손님이 찾는 말
    document.body.classList.add('hp-sk-' + d.skin); if (ZY[d.skin]) document.body.classList.add('hp-sk-' + ZY[d.skin]);
    var KK = 'sava-hp-key-' + id, m = location.search.match(/[?&]edit=([0-9A-Za-z]{20,40})/);
    try { if (m) { localStorage.setItem(KK, m[1]); history.replaceState(null, '', location.pathname); } } catch (e) {}
    var key = ''; try { key = localStorage.getItem(KK) || ''; } catch (e) {}
    if (key) {
      var a = document.createElement('a'); a.className = 'hp-own'; a.href = '/hp/?id=' + encodeURIComponent(id); a.textContent = '✏️ 고치기'; toHere(a);
      document.body.appendChild(a);
    }
    else { // 657 대표님 폰(관리인 탭을 열어 본 폰)이면 [✏️ 대표 고치기] — 저장은 관리인 탭 보관함으로
      var full = ''; try { full = localStorage.getItem('sava-full') || ''; } catch (e) {}
      if (full === '1' && window.fetch) fetch('/api/admin?me=1', { credentials: 'same-origin', cache: 'no-store', headers: (function () { var h = {}; try { var k = sessionStorage.getItem('sava-adm'); if (k) h['x-admin-key'] = k; } catch (e) {} return h; })() }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j || !j.ok) return;
        var b = document.createElement('a'); b.className = 'hp-own'; b.href = '/hp/?id=' + encodeURIComponent(id); b.textContent = '✏️ 대표 고치기'; toHere(b);
        document.body.appendChild(b);
      }).catch(function () {});
    }
    var c = cfgOf(d); // 644: 업종마다 탭 + 새 탭(사진첩·소식·후기·영상·이용 안내·우리 이야기) — 비어 있는 탭은 hpx가 뺌
    if (window.SavaHPX) window.SavaHPX.init({ root: el, id: id, name: d.name || '', phone: d.phone || '', boss: c.boss, keyName: KK, askW: c.askW, talk: c.talk, nameP: c.nameP, msgP: c.msgP, cLabel: c.cLabel, courses: c.courses, pages: c.pages, anchors: c.anchors, one: true });
  }

  window.SavaHP = { W: W, listDef: listDef, fitOne: fitOne, cfgOf: cfgOf, AMEN: AMEN, ytId: ytId, lightbox: lightbox, MT: MT, SKINS: SKINS, SKINS_F: SKINS_F, SKINS_B: SKINS_B, SKINS_S: SKINS_S, skinsOf: skinsOf, albAll: albAll, chKey: chKey, chName: chName, CH_FIX: CH_FIX, isY: function (k) { return !!ZY[k]; }, SKINS_Y: SKINS_Y, LABELS: LABELS, DEF: DEF, LABEL: LABEL, LISTS: LISTS, fresh: fresh, render: render, html: html, publicPage: publicPage, esc: esc, copy: copy, toast: toast };
})();
