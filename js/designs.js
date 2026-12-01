/* 싸카 디자인 템플릿 v2
 *
 * 스타일(STYLES) = 화면 구조 자체가 다른 디자인 계열 (시네마·포스터·글래스·매거진·스티커·티켓·안심)
 * 업종(INDUSTRIES)마다 어울리는 스타일 3개 × 색 4벌 = 12개 디자인을 자동으로 만듭니다.
 * 글자색은 바탕 밝기를 계산해 읽기 쉬운 색으로 자동 보정합니다.
 *
 * 나중에 디자이너 유료 템플릿은 같은 형식(style + colors)으로 register() 하면 갤러리에 섞여 나옵니다.
 */
(function (global) {
  var FONTS = {
    sys:    { stack: '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", sans-serif' },
    dohyeon:{ stack: '"Do Hyeon", "Apple SD Gothic Neo", sans-serif', family: 'Do+Hyeon' },
    black:  { stack: '"Black Han Sans", "Apple SD Gothic Neo", sans-serif', family: 'Black+Han+Sans' },
    myeong: { stack: '"Nanum Myeongjo", "AppleMyungjo", serif', family: 'Nanum+Myeongjo:wght@400;800' },
    batang: { stack: '"Gowun Batang", "AppleMyungjo", serif', family: 'Gowun+Batang:wght@400;700' },
    jua:    { stack: '"Jua", "Apple SD Gothic Neo", sans-serif', family: 'Jua' },
    sanskr: { stack: '"Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif', family: 'Noto+Sans+KR:wght@300;500;700;900' },
    serifkr:{ stack: '"Noto Serif KR", "Noto Serif CJK KR", "AppleMyungjo", serif', family: 'Noto+Serif+KR:wght@400;600;700;900' },
    lora:   { stack: '"Lora", "Noto Serif KR", "Noto Serif CJK KR", serif', family: 'Lora:ital,wght@0,500;1,500;1,600' },
    // 11-30 대표님 ㅇㅋ: 캔바 벤치마킹 템플릿 8~10 — 한글 글꼴 + 장식 필기체(Great Vibes)를 한 번에 불러옴 (모두 무료 글꼴)
    myvibes:  { stack: '"Nanum Myeongjo", "AppleMyungjo", serif', family: 'Nanum+Myeongjo:wght@400;700;800&family=Great+Vibes' },
    batvibes: { stack: '"Gowun Batang", "AppleMyungjo", serif', family: 'Gowun+Batang:wght@400;700&family=Nanum+Myeongjo:wght@400;700&family=Great+Vibes' },
    penvibes: { stack: '"Nanum Pen Script", "Apple SD Gothic Neo", cursive', family: 'Nanum+Pen+Script&family=Great+Vibes&family=Cormorant+Garamond:wght@500' }
  };

  // 스타일별 제목 글꼴과 색 묶음 (bg 바탕, paper 패널, ink 글자, accent 강조, c1~c3 보조)
  var STYLES = {
    cinema: { label: '시네마', title: 'dohyeon', palettes: [
      { bg: '#0f1a2e', paper: '#18263f', ink: '#f2ede4', accent: '#d4ad5a' },
      { bg: '#2a0f16', paper: '#3a1620', ink: '#f5e9e1', accent: '#ee9b5b' },
      { bg: '#0d211a', paper: '#163328', ink: '#e9f1e8', accent: '#9ad1a5' },
      { bg: '#1a1d24', paper: '#262a33', ink: '#eceff4', accent: '#86a8ff' },
      { bg: '#1e1326', paper: '#2c1c37', ink: '#f3eaf6', accent: '#e19ee0' },
      { bg: '#f1f0ec', paper: '#ffffff', ink: '#16161a', accent: '#c4302b' },
      { bg: '#211812', paper: '#30241c', ink: '#f4ebe1', accent: '#f2a65a' },
      { bg: '#e7e9ee', paper: '#ffffff', ink: '#15171c', accent: '#2a4bd7' }
    ] },
    poster: { label: '포스터', title: 'black', palettes: [
      { bg: '#ff5b3a', paper: '#fff8ea', ink: '#141414', accent: '#ffd23f' },
      { bg: '#7ce8bd', paper: '#ffffff', ink: '#101a16', accent: '#ff4d8d' },
      { bg: '#3d63ff', paper: '#ffffff', ink: '#0e0e1a', accent: '#ffe14d' },
      { bg: '#ffe14d', paper: '#ffffff', ink: '#1a1300', accent: '#ff3d7f' },
      { bg: '#bba8ff', paper: '#ffffff', ink: '#160c33', accent: '#00c2a8' },
      { bg: '#ff9a1f', paper: '#fff8ef', ink: '#1b0c00', accent: '#1f8fff' },
      { bg: '#ff86ba', paper: '#ffffff', ink: '#26000f', accent: '#2bd9a0' },
      { bg: '#c9f53a', paper: '#ffffff', ink: '#0f1500', accent: '#7a3cff' }
    ] },
    glass: { label: '글래스', title: 'sys', palettes: [
      { bg: '#fde7dd', paper: '#ffffff', ink: '#2a1a24', accent: '#e8558a', c1: '#ffb59c', c2: '#d7b8ff', c3: '#a8dcff' },
      { bg: '#e3f7ef', paper: '#ffffff', ink: '#13302a', accent: '#0f9f7a', c1: '#a6f0d2', c2: '#fff2a6', c3: '#9fe2ff' },
      { bg: '#fdecef', paper: '#ffffff', ink: '#3a1420', accent: '#d6336c', c1: '#ffb3c6', c2: '#ffd8a8', c3: '#f8c8ff' },
      { bg: '#15122e', paper: '#2a2550', ink: '#f4f1ff', accent: '#ff8fd0', c1: '#6b4dff', c2: '#ff5fa8', c3: '#3fa9ff' },
      { bg: '#eef0ff', paper: '#ffffff', ink: '#1b1d3a', accent: '#5b5bd6', c1: '#c3c6ff', c2: '#ffd6f1', c3: '#b9f3ff' },
      { bg: '#fff4e2', paper: '#ffffff', ink: '#33230e', accent: '#e8590c', c1: '#ffd29a', c2: '#ffb4a8', c3: '#fff0a0' },
      { bg: '#e8f4ea', paper: '#ffffff', ink: '#1c2e20', accent: '#3f8f52', c1: '#bfe8c6', c2: '#e6f59a', c3: '#c8e6ff' },
      { bg: '#0f1d24', paper: '#1d3540', ink: '#ecf8fb', accent: '#5fd3c4', c1: '#1aa39a', c2: '#3f6bff', c3: '#9b5cff' }
    ] },
    magazine: { label: '매거진', title: 'myeong', palettes: [
      { bg: '#eceff1', paper: '#ffffff', ink: '#151a1f', accent: '#1f4e79' },
      { bg: '#e5eee8', paper: '#f6faf7', ink: '#14231b', accent: '#2f6b4f' },
      { bg: '#f5e8ea', paper: '#fdf6f7', ink: '#2a1518', accent: '#9c2f43' },
      { bg: '#e6eef8', paper: '#f7fafe', ink: '#0f1f33', accent: '#2b59c3' },
      { bg: '#e4e4df', paper: '#f4f4f0', ink: '#1c1c1a', accent: '#5b4fd6' },
      { bg: '#17191e', paper: '#22252c', ink: '#ebe7df', accent: '#c8a96a' },
      { bg: '#eaeadc', paper: '#f7f7ee', ink: '#22231a', accent: '#5f6e1f' },
      { bg: '#eeebf6', paper: '#fbfaff', ink: '#1e1a2e', accent: '#6a4fc4' }
    ] },
    sticker: { label: '스티커', title: 'jua', palettes: [
      { bg: '#ffd6e8', paper: '#ffffff', ink: '#3a0d2b', accent: '#ff4f9a', c1: '#7c5cff', c2: '#16b88a', c3: '#ffb000' },
      { bg: '#d6ecff', paper: '#ffffff', ink: '#0b2540', accent: '#1f7aff', c1: '#ff6b6b', c2: '#ffc93c', c3: '#22b07d' },
      { bg: '#d3f8e2', paper: '#ffffff', ink: '#0e3320', accent: '#12a150', c1: '#ff7a59', c2: '#6c5ce7', c3: '#f7b801' },
      { bg: '#fff3b0', paper: '#ffffff', ink: '#3d2e00', accent: '#ff7a00', c1: '#e8336f', c2: '#3a86ff', c3: '#2a9d8f' },
      { bg: '#e9ddff', paper: '#ffffff', ink: '#24104f', accent: '#7a3cff', c1: '#ff5fa2', c2: '#00b4a6', c3: '#ff9f1c' },
      { bg: '#ffe0cc', paper: '#ffffff', ink: '#3b1a07', accent: '#ff5d2a', c1: '#2d9cdb', c2: '#9b51e0', c3: '#27ae60' },
      { bg: '#c9f4f4', paper: '#ffffff', ink: '#06363a', accent: '#008c95', c1: '#ff5e78', c2: '#ffb703', c3: '#5e60ce' },
      { bg: '#1e1b3a', paper: '#2c2853', ink: '#ffffff', accent: '#ffcc33', c1: '#ff5fa2', c2: '#4cd3c2', c3: '#8c7bff' }
    ] },
    ticket: { label: '티켓', title: 'batang', palettes: [
      { bg: '#1d2b53', paper: '#fff6e5', ink: '#1d2b53', accent: '#e8484a' },
      { bg: '#2d6a4f', paper: '#f1faee', ink: '#1b4332', accent: '#d68c45' },
      { bg: '#b5121b', paper: '#fdf0d5', ink: '#4a0a0e', accent: '#b5121b' },
      { bg: '#5a189a', paper: '#ffffff', ink: '#2a0a4a', accent: '#ff7b00' },
      { bg: '#006d77', paper: '#edf6f9', ink: '#003c42', accent: '#e29578' },
      { bg: '#232323', paper: '#ffd166', ink: '#232323', accent: '#232323' },
      { bg: '#f77f00', paper: '#fffaf2', ink: '#3a1d00', accent: '#d62828' },
      { bg: '#48cae4', paper: '#ffffff', ink: '#03045e', accent: '#0077b6' }
    ] },
    safe: { label: '안심', title: 'sys', palettes: [
      { bg: '#000000', paper: '#1a1a1a', ink: '#ffff00', accent: '#ff2d2d' },
      { bg: '#ffffff', paper: '#f1f3f5', ink: '#000000', accent: '#c92a2a' },
      { bg: '#0a1f44', paper: '#13306a', ink: '#ffffff', accent: '#ff3b30' },
      { bg: '#fff4d6', paper: '#ffffff', ink: '#1b1b1f', accent: '#e8410b' },
      { bg: '#e8f6ff', paper: '#ffffff', ink: '#0b2540', accent: '#1864ab' },
      { bg: '#000000', paper: '#141414', ink: '#ffffff', accent: '#2b8a3e' }
    ] }
  };

  // ---------- 디자인 가족 v3 (은은함·모던·화려함·세계) — 가족마다 색 3벌 ----------
  var MOODS = [
    { id: 'calm', label: '은은하게' }, { id: 'modern', label: '모던하게' },
    { id: 'bold', label: '화려하게' }, { id: 'world', label: '세계 여행' }
  ];
  var W = function (k, label, mood, title, palettes) { STYLES[k] = { label: label, title: title, mood: mood, palettes: palettes }; return k; };
  var FAMILIES = [
    W('minimal', '미니멀', 'calm', 'sanskr', [
      { bg: '#ffffff', paper: '#f5f5f3', ink: '#111111', accent: '#111111' },
      { bg: '#efe6d8', paper: '#f8f2e8', ink: '#2a2118', accent: '#9a5a2e' },
      { bg: '#23332e', paper: '#2c3f39', ink: '#eef2ec', accent: '#c9b37e' }]),
    W('pastel', '파스텔', 'calm', 'sanskr', [
      { bg: '#fff4f6', paper: '#ffffff', ink: '#3a2030', accent: '#ef6f93', c1: '#ffd0dc', c2: '#d9ccff', c3: '#ffe3b8' },
      { bg: '#eef8ff', paper: '#ffffff', ink: '#142a3c', accent: '#4a8fe0', c1: '#c9e6ff', c2: '#d6f5e8', c3: '#fff1b8' },
      { bg: '#f3fbf1', paper: '#ffffff', ink: '#1d3320', accent: '#4caf6e', c1: '#d3f2c9', c2: '#fff0c2', c3: '#ffd9cf' }]),
    W('hanji', '한지·먹', 'calm', 'serifkr', [
      { bg: '#efe6d4', paper: '#f8f2e6', ink: '#1d1a16', accent: '#b3261e' },
      { bg: '#e7e2d6', paper: '#f4f1ea', ink: '#1a1d22', accent: '#2c4a73' },
      { bg: '#2a2622', paper: '#36312c', ink: '#efe6d4', accent: '#c9493b' }]),
    W('mdark', '모던 다크', 'modern', 'sanskr', [
      { bg: '#0c0c0e', paper: '#1b1b1f', ink: '#f2f2f2', accent: '#ff5a36' },
      { bg: '#0e1214', paper: '#1a2125', ink: '#eef3f2', accent: '#3ddc97' },
      { bg: '#111018', paper: '#1f1d2b', ink: '#f1effa', accent: '#8b7bff' }]),
    W('gold', '럭셔리 골드', 'modern', 'serifkr', [
      { bg: '#0f2a22', paper: '#16382e', ink: '#f3ead3', accent: '#d4b26a' },
      { bg: '#0e1424', paper: '#18213a', ink: '#f1ead8', accent: '#d9b56b' },
      { bg: '#131313', paper: '#1f1f1f', ink: '#f2ead6', accent: '#cfae6a' }]),
    'glass',
    W('retro', '레트로 팝', 'bold', 'black', [
      { bg: '#fff3dc', paper: '#fffaf0', ink: '#1b1410', accent: '#e8402b', c1: '#2a9d8f' },
      { bg: '#d9f1ee', paper: '#ffffff', ink: '#12201e', accent: '#ff6b9d', c1: '#ffc93c' },
      { bg: '#ffe8a3', paper: '#fffbe9', ink: '#1a1300', accent: '#1f5fd6', c1: '#e8402b' }]),
    W('neon', '네온 나이트', 'bold', 'sanskr', [
      { bg: '#0a0714', paper: '#140f24', ink: '#ffffff', accent: '#ff2e9a', c1: '#28e7ff', c2: '#b6ff3b' },
      { bg: '#05110f', paper: '#0c1d1a', ink: '#ffffff', accent: '#2bff9e', c1: '#ff5edb', c2: '#ffe14d' },
      { bg: '#0b0a18', paper: '#15132b', ink: '#ffffff', accent: '#ffb22e', c1: '#7a6bff', c2: '#4df0ff' }]),
    W('wafu', '일본 와풍', 'world', 'serifkr', [
      { bg: '#f5f0e6', paper: '#fffaf2', ink: '#1c2236', accent: '#26387a', c1: '#c8352d' },
      { bg: '#fbeff1', paper: '#ffffff', ink: '#3a1d26', accent: '#c2557a', c1: '#e77d95' },
      { bg: '#eef1e4', paper: '#fafbf4', ink: '#1e2618', accent: '#5a7a3a', c1: '#c8352d' }]),
    W('hongjin', '중국 홍금', 'world', 'serifkr', [
      { bg: '#a8121c', paper: '#fff3dc', ink: '#5a0a10', accent: '#f2cd6b' },
      { bg: '#7a0d14', paper: '#fff5e1', ink: '#4a070c', accent: '#e9c46a' },
      { bg: '#101820', paper: '#fff3dc', ink: '#7a0d14', accent: '#d9b25e' }]),
    W('paris', '유럽 빈티지', 'world', 'lora', [
      { bg: '#f6efe2', paper: '#fffaf1', ink: '#2a1f1a', accent: '#b3261e' },
      { bg: '#eef2ee', paper: '#ffffff', ink: '#1d2a24', accent: '#1f5a45' },
      { bg: '#f3eef4', paper: '#ffffff', ink: '#251c2e', accent: '#2b3a7a' }]),
    W('nordic', '북유럽', 'world', 'sanskr', [
      { bg: '#f1ebe1', paper: '#fbf8f3', ink: '#2b2620', accent: '#7a8f6a', c1: '#d8c3a5', c2: '#a9b89a', c3: '#e3b59a' },
      { bg: '#eaeef0', paper: '#f8fafb', ink: '#1f2a30', accent: '#4a6b7c', c1: '#c9d6dc', c2: '#e2d3bf', c3: '#9fb7c2' },
      { bg: '#f4ece6', paper: '#fffaf6', ink: '#33241d', accent: '#b5704f', c1: '#e8c9b5', c2: '#cfd6c4', c3: '#d9a88c' }])
  ];
  // 순천만 시안 2종 (음식점 맨 앞에 색 3벌씩) — 시안 A 순천만 노을 · 시안 B 인스타 매거진
  W('sunset', '순천만 노을', 'calm', 'myeong', [
    { bg: '#1b2a41', paper: '#2c3c63', ink: '#fff4dc', accent: '#e9a23b', c1: '#c9a86a', c2: '#3a3150' },
    { bg: '#2a1b33', paper: '#4a2e50', ink: '#fbebdd', accent: '#f08a5d', c1: '#d8b07a', c2: '#5e3a5c' },
    { bg: '#f6ebd7', paper: '#fff8ec', ink: '#2a2016', accent: '#b5661e', c1: '#a8875a', c2: '#e8d3b0' }]);
  W('insta', '인스타 매거진', 'bold', 'sanskr', [
    { bg: '#faf6ef', paper: '#ffffff', ink: '#2a1a1c', accent: '#b3132b' },
    { bg: '#f3f5ee', paper: '#ffffff', ink: '#1c2a20', accent: '#2f6b4f' },
    { bg: '#14161b', paper: '#1f2229', ink: '#f3efe8', accent: '#e8b04a' }]);
  // 투데이 카드 (11-22, DESIGN.md 원칙 2·3·4): 앱스토어 투데이식 — 큰 사진 → 아래가 바탕색으로 번짐 → 머리말 · 두 줄 제목 · 설명 → 유리 판 → 단추
  // 바탕은 표준 12색 그라데이션(g: 위→아래 색 멈춤, band: 아래 띠). bg = 사진이 번져 드는 맨 위 색
  W('today', '투데이 카드', 'modern', 'sanskr', [
    { bg: '#832823', paper: '#ffffff', ink: '#2a1412', accent: '#B3132B', g: ['#832823', '#913A37', '#9E4945', '#AF5C59'], band: ['#7B2D29', '#AF5C58'] },   // 8 와인 장미
    { bg: '#EFE5DA', paper: '#ffffff', ink: '#2a1d12', accent: '#8A4B1F', g: ['#EFE5DA', '#F1DECB', '#E5D3C1'], band: ['#E8DED4', '#D9C2AA'], calm: 1 },     // 3 살구 크림
    { bg: '#3B6C88', paper: '#ffffff', ink: '#13243a', accent: '#253B66', g: ['#3B6C88', '#356389', '#2A4373'], band: ['#2F587A', '#253B66'], calm: 1 },     // 10 바다 남색
    // 11-22 늘림: 표준 12색 나머지 9벌 (on = 제목 색, sub = 머리말·설명 색 — 기준표 그대로)
    { bg: '#E8E78D', paper: '#ffffff', ink: '#1A1A1A', accent: '#575319', g: ['#E8E78D', '#ECE7BF', '#C8D7DA'], band: ['#D3CC78', '#B2BEC0'], on: '#1A1A1A', sub: '#575319' },             // 1 레몬 안개
    { bg: '#C3D7F1', paper: '#ffffff', ink: '#1A1A1A', accent: '#1E3A55', g: ['#C3D7F1', '#D5DEE9', '#93B976'], band: ['#96B17D', '#C6CAAC'], on: '#1A1A1A', sub: '#1E3A55' },             // 2 하늘 풀밭
    { bg: '#ACCEAC', paper: '#ffffff', ink: '#1A1A1A', accent: '#284927', g: ['#ACCEAC', '#99BD99', '#8FB58F'], band: ['#80A780', '#8FB58F'], on: '#1A1A1A', sub: '#284927' },             // 4 빛 민트
    { bg: '#AF92BA', paper: '#ffffff', ink: '#1A1A1A', accent: '#3F2C3C', g: ['#AF92BA', '#B2A6B6', '#B1ACB0'], band: ['#A090B4', '#9FA19A'], on: '#1A1A1A', sub: '#3F2C3C', calm: 1 },   // 5 라벤더 안개
    { bg: '#A7A29B', paper: '#ffffff', ink: '#1A1A1A', accent: '#3B2B1C', g: ['#A7A29B', '#B7A088', '#C8AD8F'], band: ['#837664', '#AF977D'], on: '#1A1A1A', sub: '#3B2B1C', calm: 1 },   // 6 회색 캐러멜
    { bg: '#DD8C7C', paper: '#ffffff', ink: '#2a1412', accent: '#9F4946', g: ['#DD8C7C', '#CE7C6A', '#9F4946'], band: ['#92403F', '#BB4A4A'], on: '#FFFFFF', sub: '#FDF1ED' },             // 7 코랄 노을
    { bg: '#B4AB47', paper: '#ffffff', ink: '#1c2a14', accent: '#3E6B33', g: ['#B4AB47', '#74A569', '#69985E'], band: ['#6B9C5E', '#6E975D'], on: '#FFFFFF', sub: '#F4FBE8' },             // 9 햇살 초록
    { bg: '#E73924', paper: '#ffffff', ink: '#2a1008', accent: '#9D2515', g: ['#E73924', '#E03121', '#9D2515', '#5C1408'], band: ['#5C1408', '#7A1C0E'], on: '#FFFFFF', sub: '#FFE3DD' },  // 11 세일 레드
    { bg: '#CA4138', paper: '#ffffff', ink: '#2a1210', accent: '#B83A36', g: ['#CA4138', '#C03F3C', '#B83A36'], band: ['#B83A36', '#D0463C'], on: '#FFFFFF', sub: '#FFE6E2' }]);           // 12 크리에이터 레드
  // 🌳 체리나무 (11-22 21:40 대표님): 홈 싸바 브리핑의 '황금체리나무' 바탕을 카드 디자인으로 — 투데이 카드 모양 + 제목 뒤 단풍 체리나무(img/today-tree-autumn.png)
  // 색: 1번 황금(홈 그대로) + 표준 12색 전부 (투데이와 같은 값)
  W('tree', '체리나무', 'modern', 'sanskr', [
    { bg: '#FFE58A', paper: '#ffffff', ink: '#1A1A1A', accent: '#9A6408', g: ['#FFE58A', '#F7CF4E', '#EDB52E'], band: ['#C98A12', '#9A6408'], on: '#1A1A1A', sub: '#4A3104' }  // 황금
  ].concat(STYLES.today.palettes));
  // 투데이 카드는 업종 사진에 어울리는 색부터 보여 줌 (위 목록 순서 번호, 0부터) — 없으면 업종마다 돌려서
  var TODAY_FIRST = { restaurant: 0, product: 10, cafe: 1, beauty: 6, fitness: 9, flower: 8, stay: 2,
    toefl: 4, bigacademy: 2, academy: 3, entrance: 5, tutor: 1, arts: 9,
    insurance: 2, newcar: 7, usedcar: 7, realty: 4, sales: 2, freelancer: 3, actor: 11, director: 0,
    club: 9, alumni: 7, party: 0, greeting: 11, event: 8, wedding: 1, funeral: 6, news: 2 };
  var SC_FAMS = ['sunset', 'insta'];
  STYLES.glass.mood = 'modern';
  var GLASS_PICK = [0, 3, 7];

  // 압구정 순천만 계절 메뉴 (예시) — 3~5월 봄, 6~8월 여름, 9~10월 가을, 11~2월 겨울
  var SC_M = new Date().getMonth() + 1;
  var SC = SC_M >= 3 && SC_M <= 5 ? { line: '봄 한정: 도다리쑥국 (시세)', menu: '\n도다리쑥국 (시세)' }
    : SC_M >= 6 && SC_M <= 8 ? { line: '여름 한정: 민어탕', menu: '\n민어탕·지리 (2인) 17000' }
    : SC_M >= 9 && SC_M <= 10 ? { line: '가을 한정: 전어구이 · 전어무침 (시세)', menu: '\n전어구이 (시세)\n전어무침 (시세)' }
    : { line: '겨울 한정: 벌교꼬막 · 생굴무침', menu: '\n벌교꼬막 (겨울 한정) 30000\n생굴무침 (겨울 한정) 30000' };
  var INDUSTRIES = [
    { id: 'actor', label: '배우·모델', emoji: '🎬', type: 'profile', styles: ['cinema', 'magazine', 'glass'], gallery: true,
      L: { body: '출연작 · 필모그래피 (한 줄에 하나씩)' },
      ex: { title: '배우 김싸바', subtitle: '신인 배우 · 178cm · 서울', name: '김싸바', body: '단편 「바다의 문」 주연 (2026)\n웹드라마 「식탁」 조연 (2025)\n광고 「여수 밤바다」 (2024)', copyLabel: '인스타그램', copyValue: 'https://instagram.com/' } },
    { id: 'director', label: '감독·크리에이터', emoji: '🎥', type: 'profile', styles: ['cinema', 'poster', 'magazine'], gallery: true,
      ex: { title: '감독 김싸바', subtitle: '영화감독 · 유튜브 크리에이터', name: '김싸바', body: '장편 「여수 밤바다」 연출 (2025)\n단편 「식탁」 각본·연출 (2024)', copyLabel: '유튜브 채널', copyValue: 'https://youtube.com/' } },
    { id: 'freelancer', label: '강사·프리랜서', emoji: '🎤', type: 'profile', styles: ['magazine', 'glass', 'poster'],
      ex: { title: '김싸바 강사', subtitle: '스피치 · 커뮤니케이션 강의', name: '김싸바', body: '기업 강의 300회\n저서 「말 한마디의 힘」', copyLabel: '강의 문의 메일', copyValue: 'hello@example.com' } },
    { id: 'insurance', label: '보험설계사', emoji: '🛡️', type: 'profile', styles: ['glass', 'magazine', 'cinema'], biz: true,
      L: { title: '이름 · 직함', subtitle: '소속 · 경력 한 줄', org: '소속 보험사 · 지점', body: '상담 분야 · 자격 · 상담 가능 시간 (한 줄에 하나씩)' },
      ex: { title: '김싸바 팀장', subtitle: '보장 분석 · 재무 상담 15년', name: '김싸바 팀장', org: '싸바생명 여수지점', body: '보장 분석 · 보험금 청구 도움\n자녀 · 부모님 보험 상담\n평일 저녁 · 주말 상담 가능', copyLabel: '카톡 상담', copyValue: 'https://open.kakao.com/' } },
    { id: 'newcar', label: '자동차 영업', emoji: '🚘', type: 'profile', styles: ['cinema', 'poster', 'magazine'], biz: true,
      L: { title: '이름 · 직함', subtitle: '브랜드 · 지점', org: '소속 대리점 · 지점', body: '취급 차종 · 이달의 혜택 · 상담 시간 (한 줄에 하나씩)' },
      ex: { title: '이싸바 과장', subtitle: '신차 · 리스 · 장기렌트 상담', name: '이싸바 과장', org: '싸바모터스 순천지점', body: '세단 · SUV · 전기차 전 차종\n이달 출고 혜택 상담\n시승 예약 가능', copyLabel: '견적 문의', copyValue: 'https://open.kakao.com/' } },
    { id: 'usedcar', label: '중고차', emoji: '🚙', type: 'profile', styles: ['poster', 'sticker', 'glass'], biz: true,
      L: { title: '이름 · 상사', subtitle: '단지 · 경력 한 줄', org: '상사 · 단지', body: '보유 차량 · 매입 · 할부 상담 (한 줄에 하나씩)' },
      ex: { title: '박싸바 실장', subtitle: '중고차 매매 12년 · 성능점검 기록 공개', name: '박싸바 실장', org: '싸바모터스 광주 매매단지', body: '내 차 팔기 · 시세 조회\n할부 · 리스 승계 상담\n전국 탁송 가능', copyLabel: '보유 차량 보기', copyValue: 'https://example.com' } },
    { id: 'sales', label: '영업·금융', emoji: '💼', type: 'profile', styles: ['magazine', 'cinema', 'glass'], biz: true,
      L: { org: '회사 · 부서' },
      ex: { title: '최싸바 대리', subtitle: '대출 · 금융 상품 상담', name: '최싸바 대리', body: '상담은 언제든 편하게 연락주세요\n주말 상담 가능', copyLabel: '상담 신청 링크', copyValue: 'https://example.com' } },
    { id: 'realty', label: '부동산', emoji: '🏠', type: 'shop', styles: ['magazine', 'poster', 'glass'],
      L: { body: '추천 매물 · 소식 (한 줄에 하나씩)', menu: '관심 매물 종류 (한 줄에 하나, 선택)', menuHint: '매물 종류를 적으면 상담 예약 때 손님이 고를 수 있어요.', resv: '손님이 카드에서 바로 방문 상담을 예약할 수 있게 하기' },
      res: { label: '방문 상담 예약', word: '매물', people: false, deposit: false },
      ex: { title: '싸바공인중개사', subtitle: '아파트 · 상가 · 원룸 매매·전월세', name: '싸바공인중개사', body: '이번 주 추천 매물: 역세권 30평대\n상담 예약 환영', copyLabel: '매물 목록', copyValue: 'https://example.com', place: '여수 웅천동' } },
    { id: 'restaurant', label: '음식점', emoji: '🍲', type: 'shop', styles: ['poster', 'sticker', 'cinema'], world: true,
      ex: { title: '압구정 순천만', subtitle: '11:30 – 22:00 (15–17시 쉬는 시간) · 일·공휴일 휴무', name: '압구정 순천만', phone: '02-541-2125', body: SC.line + '\n인기: 짱뚱어탕 · 홍어삼합 · 생선찜\n점심: 짱뚱어탕 15,000원 · 굴국밥 · 매생이 굴떡국 12,000원\n점심 생선구이: 고등어 · 갈치 13,000원\n배달은 하지 않아요', copyLabel: '주소 복사', copyValue: '서울 강남구 신사동 609-1 지하1층', place: '압구정 순천만', menu: '짱뚱어탕 15000\n갑오징어 무침 40000\n서대회 40000\n홍어삼합 60000\n생선찜 (서대·양태·민어) 50000\n모둠구이 (서대·양태·능성어) 45000\n고등어조림 35000\n굴국밥 12000\n매생이 굴떡국 12000\n고등어 구이 13000\n갈치 구이 13000' + SC.menu, account: 'OO은행 000-0000-0000 압구정 순천만', lkNv: 'https://m.place.naver.com/restaurant/11888959/home', image: 'https://sava.kr/img/ex/suncheon-kkomak.jpg', galUrls: 'https://sava.kr/img/ex/suncheon-muchim.jpg\nhttps://sava.kr/img/ex/suncheon-gul.jpg\nhttps://sava.kr/img/ex/suncheon-tang.jpg\nhttps://sava.kr/img/ex/suncheon-gui.jpg\nhttps://sava.kr/img/ex/suncheon-jorim.jpg\nhttps://sava.kr/img/ex/suncheon-jeon.jpg\nhttps://sava.kr/img/ex/suncheon-jeoneo.jpg\nhttps://sava.kr/img/ex/suncheon-banchan.jpg\nhttps://sava.kr/img/ex/suncheon-menu-a6.jpg\nhttps://sava.kr/img/ex/suncheon-menu-b6.jpg' } },
    { id: 'product', label: '상품 홍보', emoji: '🛍️', type: 'shop', styles: ['magazine', 'poster', 'glass'],
      L: { title: '상품 이름', subtitle: '가격 · 한 줄 소개', contact: '주문 연락처', name: '파는 곳 (가게·이름)', phone: '주문 전화번호', body: '특징 · 구성 · 배송 안내 (한 줄에 하나씩)' },
      form: { hide: ['resv', 'find'], gal: true,
        copy: ['💳 입금 계좌 (선택)', '누르면 은행·계좌번호·이름이 한 번에 복사돼요.', '입금 계좌', '은행 · 계좌번호 · 이름', '예: 국민은행 123456-01-123456 홍길동'] },
      ex: { title: '여수 돌산 갓김치 3kg', subtitle: '35,000원 · 산지 직송', name: '싸바 상회', body: '돌산 갓으로 담근 햇김치\n3kg · 5kg 두 가지\n주문 다음 날 택배 출발 (제주 제외)\n10장 사진으로 담그는 과정을 보여 드려요', copyLabel: '입금 계좌', copyValue: 'OO은행 000-0000-0000 싸바상회' } },
    { id: 'cafe', label: '카페·베이커리', emoji: '☕', type: 'shop', styles: ['sticker', 'glass', 'magazine'], world: true,
      ex: { title: '카페 싸바', subtitle: '매일 10:00 – 21:00', name: '카페 싸바', body: '오늘 갓 구운 소금빵\n아메리카노 2+1 (오후 3시까지)', copyLabel: '주소 복사', copyValue: '여수시 (예시)', place: '여수 낭만포차', menu: '아메리카노 4500\n카페라떼 5000\n소금빵 3500\n홀케이크 (예약) 32000', account: 'OO은행 000-0000-0000 카페 싸바' } },
    { id: 'beauty', label: '미용·네일', emoji: '💅', type: 'shop', styles: ['glass', 'magazine', 'cinema'],
      L: { body: '이달의 이벤트 · 시술 소식 (한 줄에 하나씩)', menu: '시술 항목과 가격 (한 줄에 하나, 선택)', menuHint: '"시술 이름 가격" 순서로 적으면 손님이 시술을 고르고 예상 금액이 계산돼요.', resv: '손님이 카드에서 바로 시술 예약할 수 있게 하기' },
      res: { label: '시술 예약', word: '시술', people: false },
      ex: { title: '비온비 성수점', subtitle: '사전 예약제 · 21:00까지 (마지막 예약 20시)', name: '비온비 성수점', phone: '0507-1385-2004', image: 'https://sava.kr/img/ex/bonb-lounge.jpg', galUrls: 'https://sava.kr/img/ex/bonb-room.jpg', body: '알림받기 고객: 시술 시 클리닉 50% 할인\n레이어드컷 · 레이어드펌 · 히피펌 · 애쉬브라운 염색\n뚝섬역 1번 출구 430m · 유료 주차 가능\nEnglish · 日本語 · 中文 OK\n기장 추가: 어깨 아래·가슴 아래 각 33,000원', copyLabel: '주소 복사', copyValue: '서울 성동구 왕십리로16가길 24 JC빌딩 2층', place: '비온비 성수점', lkNv: 'https://m.place.naver.com/hairshop/1450549875/home', menu: '커트 38000\n다운펌 33000\n펌 165000\n매직 187000\n세팅펌 220000\n염색 140000\n뿌리염색 99000\n아윤채클리닉 100000' } },
    { id: 'toefl', label: '토플·어학원', emoji: '🌍', type: 'shop', styles: ['magazine', 'cinema', 'glass'], world: true,
      L: { body: '강사 이력 · 성과 · 특강 소식 (한 줄에 하나씩)', menu: '강좌와 수강료 (한 줄에 하나, 선택)', menuHint: '"강좌 이름 수강료" 순서로 적으면 상담 예약 때 관심 강좌를 고를 수 있어요.', resv: '학생·학부모가 카드에서 바로 상담 예약할 수 있게 하기' },
      res: { label: '상담 예약', word: '강좌', people: false, deposit: false },
      ex: { title: '족집게어학원', subtitle: 'TOEFL · SAT · IELTS · 듀오링고 전문', name: '족집게어학원', phone: '0507-1469-0583', image: 'https://sava.kr/img/ex/jok-building.jpg', galUrls: 'https://sava.kr/img/ex/jok-logo.jpg\nhttps://sava.kr/img/ex/jok-class.jpg\nhttps://sava.kr/img/ex/jok-books.jpg\nhttps://sava.kr/img/ex/jok-lounge.jpg\nhttps://sava.kr/img/ex/jok-room.jpg\nhttps://sava.kr/img/ex/jok-sign.jpg', body: '소수정예 선착순 모집: 가을특강\nEBS 저자 · 메가스터디 강사 직강\n2026 개정 TOEFL 맞춤 리딩 · 리스닝 · 스피킹 · 라이팅\n1관 4층 · 2관 5층 · 선릉역 1번 출구 483m · 22:00까지', copyLabel: '주소 복사', copyValue: '서울 강남구 역삼로63길 6 4층', place: '족집게어학원', menu: '개정 TOEFL (신토플)\nSAT 기초 & 실전\nIELTS\n듀오링고\n기초 토익\n중고등 내신·수능영어' } },
    { id: 'bigacademy', label: '대형 어학원', emoji: '🏫', type: 'shop', styles: ['poster', 'magazine', 'glass'],
      L: { body: '레벨 · 셔틀 · 이번 학기 소식 (한 줄에 하나씩)', menu: '과정 (한 줄에 하나, 선택)', menuHint: '과정 이름을 적으면 상담 예약 때 고를 수 있어요.', resv: '학부모가 카드에서 바로 레벨 테스트·상담을 예약할 수 있게 하기' },
      res: { label: '레벨 테스트 예약', word: '과정', people: false, deposit: false },
      ex: { title: '싸바 어학원 여수캠퍼스', subtitle: '초등 · 중등 영어 정규 과정', name: '싸바 어학원', body: '겨울학기 신규생 모집\n무료 레벨 테스트\n아파트 단지 셔틀 운행', copyLabel: '상담 신청', copyValue: 'https://example.com', place: '여수 웅천동', menu: '초등 파닉스반\n초등 리딩반\n중등 내신 대비반' } },
    { id: 'academy', label: '보습·내신학원', emoji: '📚', type: 'shop', styles: ['sticker', 'poster', 'magazine'],
      L: { body: '학교별 시험 대비 · 특강 소식 (한 줄에 하나씩)', menu: '반과 수강료 (한 줄에 하나, 선택)', menuHint: '"반 이름 수강료" 순서로 적으면 상담 예약 때 관심 반을 고를 수 있어요.', resv: '학부모가 카드에서 바로 상담 예약할 수 있게 하기' },
      res: { label: '상담 예약', word: '반', people: false, deposit: false },
      ex: { title: '싸바 수학·영어 학원', subtitle: '중·고 내신 전문 · 소수 정예', name: '싸바학원', body: '겨울방학 특강 모집 중\n학교별 기말 대비반\n무료 레벨 테스트', copyLabel: '상담 신청', copyValue: 'https://example.com', place: '여수 문수동', menu: '중등 수학 내신반\n고등 영어 내신반\n겨울방학 특강' } },
    { id: 'entrance', label: '입시·수능', emoji: '🎯', type: 'shop', styles: ['poster', 'cinema', 'magazine'],
      L: { body: '합격 실적 · 수업 소개 (한 줄에 하나씩)', menu: '반과 수강료 (한 줄에 하나, 선택)', menuHint: '"반 이름 수강료" 순서로 적으면 상담 예약 때 관심 반을 고를 수 있어요.', resv: '학생·학부모가 카드에서 바로 입시 상담을 예약할 수 있게 하기' },
      res: { label: '입시 상담 예약', word: '반', people: false, deposit: false },
      ex: { title: '싸바 입시학원', subtitle: '수능 · 논술 · 면접', name: '싸바 입시학원', body: '2028 수능 대비 겨울 윈터스쿨\n1:1 입시 컨설팅\n재수 종합반 모집', copyLabel: '상담 신청', copyValue: 'https://example.com', place: '광주 봉선동', menu: '윈터스쿨 (4주)\n논술 집중반\n재수 종합반' } },
    { id: 'tutor', label: '과외 선생님', emoji: '✏️', type: 'profile', styles: ['glass', 'magazine', 'sticker'],
      L: { title: '이름 · 과목', subtitle: '학교 · 경력 한 줄', body: '수업 방식 · 가능한 시간 · 성과 (한 줄에 하나씩)' },
      ex: { title: '수학 과외 김싸바', subtitle: '서울대 수학교육과 · 과외 8년', name: '김싸바 선생님', body: '중·고등 수학 1:1 / 2:1\n평일 저녁 · 주말 오전 가능\n첫 수업 상담 무료', copyLabel: '카톡 오픈채팅', copyValue: 'https://open.kakao.com/' } },
    { id: 'arts', label: '예체능·코딩', emoji: '🎨', type: 'shop', styles: ['sticker', 'glass', 'poster'],
      L: { body: '수업 소개 · 작품 · 공연 소식 (한 줄에 하나씩)', menu: '수업과 수강료 (한 줄에 하나, 선택)', menuHint: '"수업 이름 수강료" 순서로 적으면 체험 예약 때 고를 수 있어요.', resv: '학부모가 카드에서 바로 체험 수업을 예약할 수 있게 하기' },
      res: { label: '체험 수업 예약', word: '수업', people: false, deposit: false },
      ex: { title: '싸바 미술·코딩 교실', subtitle: '초등 미술 · 블록 코딩 · 피아노', name: '싸바 교실', body: '겨울방학 특강: 로봇 코딩\n작품 전시회 12월 셋째 주\n체험 수업 1회 무료', copyLabel: '상담 신청', copyValue: 'https://example.com', place: '순천 연향동', menu: '초등 미술 (주 2회)\n블록 코딩 (주 1회)\n피아노 개인 레슨' } },
    { id: 'fitness', label: '헬스·필라테스', emoji: '💪', type: 'shop', styles: ['poster', 'cinema', 'glass'],
      L: { body: '프로그램 · 이벤트 소식 (한 줄에 하나씩)', menu: '프로그램과 가격 (한 줄에 하나, 선택)', menuHint: '"프로그램 이름 가격" 순서로 적으면 체험·상담 예약 때 고를 수 있어요.', resv: '회원이 카드에서 바로 체험·상담을 예약할 수 있게 하기' },
      res: { label: '체험·상담 예약', word: '프로그램', people: false, deposit: false },
      ex: { title: '싸바 피트니스', subtitle: '06:00 – 24:00 · 연중무휴', name: '싸바 피트니스', body: 'PT 첫 달 30% 할인\n필라테스 그룹 수업 신설', copyLabel: '상담 신청', copyValue: 'https://example.com', place: '여수 여서동', menu: 'PT 1회 체험 30000\n필라테스 그룹 1회 25000', account: 'OO은행 000-0000-0000 싸바 피트니스' } },
    { id: 'flower', label: '꽃집·공방', emoji: '💐', type: 'shop', styles: ['magazine', 'glass', 'sticker'],
      L: { body: '이번 주 꽃 · 클래스 소식 (한 줄에 하나씩)', menu: '상품·클래스와 가격 (한 줄에 하나, 선택)', menuHint: '"상품 이름 가격" 순서로 적으면 주문·예약 때 고를 수 있어요.', resv: '손님이 카드에서 바로 주문·클래스 예약할 수 있게 하기' },
      res: { label: '주문·예약', word: '상품', people: false },
      ex: { title: '꽃집 싸바', subtitle: '꽃다발 · 화환 · 원데이 클래스', name: '꽃집 싸바', body: '축하 화환 당일 배송\n주말 꽃꽂이 클래스', copyLabel: '주문 계좌', copyValue: 'OO은행 000-0000-0000' } },
    { id: 'stay', label: '숙박·펜션', emoji: '🏝️', type: 'shop', styles: ['glass', 'magazine', 'ticket'],
      L: { body: '객실 · 시설 · 이벤트 (한 줄에 하나씩)', menu: '객실과 1박 요금 (한 줄에 하나, 선택)', menuHint: '"객실 이름 요금" 순서로 적으면 손님이 객실을 고르고 예상 금액이 계산돼요.', resv: '손님이 카드에서 바로 객실 예약할 수 있게 하기' },
      res: { label: '객실 예약', word: '객실' },
      ex: { title: '오션뷰 펜션 싸바', subtitle: '체크인 15:00 · 체크아웃 11:00', name: '펜션 싸바', body: '전 객실 바다 전망\n바비큐 · 개별 스파', copyLabel: '예약 링크', copyValue: 'https://example.com', place: '여수 돌산', menu: '오션 스탠다드 (1박) 120000\n오션 스위트 (1박) 180000\n바비큐 세트 30000', account: 'OO은행 000-0000-0000 펜션 싸바' } },
    // form: 입력 화면에 그 모임에 필요한 칸만 나오게 — hide(감출 칸) · gisu(기수 받기 기본) · kick(맨 위 한마디 고르기) · copy(복사 단추 안내) · roster(명단 안내)
    { id: 'club', legacy: true, label: '산악회·동호회', emoji: '⛰️', type: 'club', styles: ['ticket', 'poster', 'sticker'],
      form: { hide: ['find'], gisu: true, kick: ['정기산행', '함께 가요', '모십니다', '없음'],
        roster: ['🙋 참석 명단 받기', '받는 사람이 이름·기수·탑승지·동반 인원을 고르면 "01.홍길동28 교대"처럼 번호가 붙은 명단이 카드에 보여요. 명단은 카톡방에 붙여넣게 한 번에 복사돼요.'] },
      ex: { title: '재경순천중·고 동문산악회 제229차 오대산 선재길', subtitle: '11월 14일(토) 오전 7시 출발', name: '산악회 총무', body: '코스: A 선재길 트레킹 / B 전나무숲길·동피골 (편도 약 9km, 3시간 30분)\n차량: 뉴그랜드관광 (월정사 주차장 하차)\n점심: 선재길 식당\n회비: 5만원 (가족 3만원)', copyLabel: '회비 계좌', copyValue: 'OO은행 000-0000-0000 산악회', place: '당산역 8번 출구', stops: '07:00 당산역 8번 출구\n07:20 교대역 14번 출구' } },
    { id: 'alumni', legacy: true, label: '동문회·향우회', emoji: '🎓', type: 'club', styles: ['ticket', 'magazine', 'cinema'],
      form: { hide: ['find', 'stops'], gisu: true, kick: ['모십니다', '반가운 얼굴', '함께해요', '없음'],
        roster: ['🙋 참석 명단 받기', '받는 사람이 이름·기수·동반 인원을 적으면 "01.홍길동28"처럼 번호가 붙은 명단이 카드에 보여요. 명단은 카톡방에 붙여넣게 한 번에 복사돼요.'] },
      ex: { title: '순천중고 동창회 송년회', subtitle: '12월 20일(토) 저녁 7시', name: '이정민', body: '회비 3만원 (현장 납부 가능)\n2차 노래방 예정', copyLabel: '회비 계좌', copyValue: 'OO은행 000-0000-0000 순천중고동창회', place: '압구정 순천만', phone: '02-541-2125' } },
    { id: 'party', legacy: true, label: '송년회·신년회', emoji: '🥂', type: 'club', styles: ['ticket', 'glass', 'cinema'], season: 'yearend',
      form: { hide: ['find', 'stops', 'gisu'], kick: ['함께해요', '모십니다', '초대합니다', '없음'],
        roster: ['🙋 참석 명단 받기', '받는 사람이 이름·동반 인원을 적으면 번호가 붙은 명단이 카드에 보여요. 명단은 카톡방에 붙여넣게 한 번에 복사돼요.'] },
      L: { title: '모임 이름', subtitle: '날짜 · 시간', body: '회비 · 순서 · 드레스코드 (한 줄에 하나씩)' },
      ex: { title: '2026 우리 송년회', subtitle: '12월 19일(토) 저녁 6시 30분', name: '김민지', body: '회비 3만원 (현장 납부 가능)\n1부 식사 · 2부 한 해 돌아보기\n드레스코드: 빨간 포인트 하나', copyLabel: '회비 계좌', copyValue: 'OO은행 000-0000-0000 송년회', place: '여수 이순신광장' } },
    { id: 'greeting', label: '연말·새해 인사', emoji: '❄️', type: 'greet', styles: ['glass', 'magazine', 'sticker'], season: 'snow',
      form: { kick: ['고마워요', '새해 복 많이 받으세요', '안부 전해요', '없음'],
        copy: ['🔗 함께 보낼 것 (선택)', '누르면 적은 내용이 그대로 복사돼요. 연락처나 링크를 넣어 두세요.', '내 연락처', '복사될 내용', '예: 010-0000-0000'] },
      ex: { title: '올 한 해 고마웠어요', subtitle: '2026년 겨울, 김싸바 드림', name: '김싸바', body: '함께여서 든든한 한 해였어요\n새해에도 건강하고 웃는 일만 가득하길\n싸바? 우리 곧 만나요!', copyLabel: '내 연락처', copyValue: '010-0000-0000' } },
    { id: 'wedding', label: '청첩장', emoji: '💍', type: 'club', styles: ['glass', 'magazine', 'ticket'], gallery: true,
      L: { title: '신랑 ♥ 신부', subtitle: '날짜 · 시간', contact: '보내는 사람', name: '보내는 사람 (혼주·신랑·신부)', phone: '연락받을 전화번호', body: '인사말 · 식사 · 주차 안내 (한 줄에 하나씩)' },
      form: { hide: ['find', 'dues', 'stops', 'gisu', 'pre', 'season'], kick: ['결혼합니다', '저희 결혼해요', '모십니다', '없음'],
        copy: ['💝 마음 전하실 곳 (선택)', '누르면 은행·계좌번호·이름이 한 번에 복사돼요. 신랑 측·신부 측은 카드를 따로 만드셔도 돼요.', '마음 전하실 곳', '은행 · 계좌번호 · 이름', '예: 국민은행 123456-01-123456 홍길동'],
        roster: ['💌 참석 여부 받기', '받는 사람이 이름·동반 인원을 적고 참석·불참을 고르면, 식사 준비에 쓸 인원이 정리돼요.'], pub: 1 },
      ex: { title: '김싸바 ♥ 이체리', subtitle: '2027년 4월 17일(토) 낮 12시 30분', name: '김싸바', body: '서로의 기쁨이 되겠습니다\n오셔서 축복해 주시면 감사하겠습니다\n식사: 1층 연회장 뷔페\n주차: 지하 2시간 무료', copyLabel: '마음 전하실 곳', copyValue: 'OO은행 000-0000-0000 김싸바', place: '여수 엑스포 컨벤션 웨딩홀' } },
    { id: 'funeral', label: '부고', emoji: '🕯️', type: 'club', styles: ['magazine', 'ticket', 'glass'], calm: true,
      L: { title: '故 고인 이름', subtitle: '별세 날짜 · 향년', contact: '알리는 사람', name: '상주 (알리는 사람)', phone: '연락받을 전화번호', body: '빈소 · 발인 · 장지 · 상주 (한 줄에 하나씩)' },
      form: { hide: ['find', 'dues', 'roster', 'season', 'motion'], noRsvp: true, sound: '', kick: ['부고', '삼가 알려 드립니다', '없음'],
        copy: ['🤍 부의금 전하실 곳 (선택)', '누르면 은행·계좌번호·이름이 한 번에 복사돼요.', '부의금 계좌', '은행 · 계좌번호 · 이름', '예: 국민은행 123456-01-123456 홍길동'] },
      ex: { title: '故 김싸바', subtitle: '2026년 11월 19일 별세 · 향년 88세', name: '상주 김체리', body: '빈소: 여수 성심병원 장례식장 2호실\n발인: 11월 21일(토) 오전 7시\n장지: 여수 시립공원묘지\n상주: 김체리 · 김바다', copyLabel: '부의금 계좌', copyValue: 'OO은행 000-0000-0000 김체리', place: '여수 성심병원 장례식장' } },
    { id: 'news', label: '뉴스·소식지', emoji: '📰', type: 'greet', styles: ['magazine', 'glass', 'ticket'], gallery: true,
      L: { title: '소식 제목', subtitle: '날짜 · 몇 호', contact: '보내는 사람', name: '보내는 곳 (모임·가게·이름)', phone: '전화번호 (선택)', body: '소식 내용 — 길게 써도 다 들어가요 (한 줄에 하나씩)' },
      form: { gal: true, kick: ['이번 주 소식', '이달의 소식', '알려 드려요', '없음'],
        copy: ['🔗 자세히 보기 링크 (선택)', '누르면 적은 링크가 복사돼요. 원문 기사·블로그 주소를 넣어 두세요.', '원문 보기', '링크', 'https://…'] },
      ex: { title: '순천중고 동창회 11월 소식', subtitle: '2026년 11월 · 제12호', name: '순천중고 동창회', body: '■ 송년회: 12월 20일(토) 저녁 7시, 압구정 순천만\n■ 산악회 229차 오대산 선재길 잘 다녀왔어요 (42명)\n■ 회원 소식: 28회 박싸바 동문 장남 결혼\n■ 회비 납부 현황은 총무에게 물어보세요', copyLabel: '원문 보기', copyValue: 'https://sava.kr' } },
    { id: 'event', legacy: true, label: '행사·초대', emoji: '🎉', type: 'club', styles: ['ticket', 'glass', 'sticker'],
      form: { hide: ['find', 'stops', 'gisu'], kick: ['초대합니다', '모십니다', "You're Invited", '없음'],
        copy: ['💰 마음 전하실 곳 (선택)', '누르면 은행·계좌번호·이름이 한 번에 복사돼요.', '마음 전하실 곳', '은행 · 계좌번호 · 이름', '예: 국민은행 123456-01-123456 홍길동'],
        roster: ['🙋 참석 여부 받기', '받는 사람이 이름·동반 인원을 적고 참석·불참을 고르면 명단이 만들어져요.'] },
      ex: { title: '첫 돌잔치에 초대합니다', subtitle: '12월 7일(토) 낮 12시', name: '싸바 아빠', body: '귀한 걸음 해주시면 감사하겠습니다\n주차 2시간 무료', copyLabel: '마음 전하실 곳', copyValue: 'OO은행 000-0000-0000', place: '여수 엑스포 컨벤션' } },
    { id: 'kid', label: '어린이 안심', emoji: '🐥', type: 'safe', styles: ['safe'], count: 6, offset: 3,
      ex: { title: '엄마! 나 지금 여기야!', subtitle: '버튼을 누르면 엄마에게 바로 연결돼요', name: '엄마', phone: '010-0000-0000', body: '집 주소: ○○시 ○○동', sosLabel: '엄마한테 전화', locMsg: '나 지금 여기야!' } },
    { id: 'senior', label: '어르신 안심', emoji: '👵', type: 'safe', styles: ['safe'], count: 6,
      ex: { title: '어르신 안심 카드', subtitle: '도움이 필요하면 큰 버튼을 누르세요', name: '아들', phone: '010-0000-0000', body: '주소: ○○시 ○○동 ○○아파트\n복용 약: 가방 앞주머니', sosLabel: '아들에게 전화', locMsg: '아버지 지금 여기 계세요' } },
    // 11-27 대표님: 신년회·송년회·동문회·산악회·골프 등 모든 모임 = '모임 공지' 카드 하나 (산악회·동문회·송년회·행사는 예전 카드 고치기용으로만 남김 — legacy)
    //   칸: 제목·인사말·📅 일시·📍 장소·💰 회비·🎒 준비물·📢 특별당부 — 안 적은 칸은 카드에 아예 안 나옴. 기수·탑승지는 '더 넣기'에 접어 둠
    { id: 'meet', label: '모임 공지', emoji: '🥂', type: 'club', styles: ['ticket', 'glass', 'poster'], gallery: true,
      form: { hide: ['find'], gisu: false, more: true, kick: ['함께해요', '모십니다', '초대합니다', '정기 모임', '없음'],
        roster: ['🙋 참석 명단 받기', '받는 사람이 이름·동반 인원을 적으면 번호가 붙은 명단이 카드에 바로 이어져 보여요. 기수·탑승지가 필요하면 아래 ‘더 넣기’를 누르세요.'] },
      L: { title: '모임 이름', subtitle: '📅 일시 (날짜 · 시간)', contact: '모임 연 사람', name: '이름 (회장·총무)', phone: '연락받을 전화번호', body: '그 밖에 알릴 말 (선택 · 한 줄에 하나씩)' },
      ex: { title: '순천중고 동창회 송년회', subtitle: '12월 20일(토) 저녁 7시', name: '총무 이싸바', greet: '한 해 동안 고마웠습니다.\n올해를 함께 마무리하는 자리에 꼭 오세요.', mFee: '3만원 (현장 납부 가능)', mBring: '', mNote: '2차 노래방 예정이에요', copyLabel: '회비 계좌', copyValue: 'OO은행 000-0000-0000 순천중고동창회', place: '압구정 순천만' } }
  ];

  // ---------- 색 계산 (WCAG 대비) ----------
  function hex(c) { c = String(c).replace('#', ''); if (c.length === 3) c = c.replace(/./g, '$&$&'); return [0, 2, 4].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function toHex(rgb) { return '#' + rgb.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function lum(c) {
    return hex(c).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce(function (s, v, i) { return s + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { var x = hex(a), y = hex(b); return toHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function readableOn(bg) { return contrast('#ffffff', bg) >= contrast('#111111', bg) ? '#ffffff' : '#111111'; }
  function ensure(fg, bg, min) {
    var to = readableOn(bg), c = fg, t = 0;
    while (contrast(c, bg) < min && t < 1) { t += 0.1; c = mix(fg, to, t); }
    return c;
  }
  // 버튼 바탕색: 위에 올릴 글자(흰/검)가 4.5 이상 보이도록 살짝 조정
  function solid(c) {
    for (var k = 0; k < 12 && contrast(readableOn(c), c) < 4.5; k++) c = mix(c, readableOn(c) === '#ffffff' ? '#000000' : '#ffffff', 0.08);
    return c;
  }

  function colorsFor(styleKey, p) {
    var onBg = ensure(p.ink, p.bg, 7);
    if (contrast(onBg, p.bg) < 7) onBg = readableOn(p.bg);
    if (p.on) onBg = p.on; // 기준표에서 정한 제목 색 (아래로 진해지는 그라데이션은 맨 위 색만 보고 고르면 틀림)
    var ink = ensure(p.ink, p.paper, 7);
    var accent = solid(p.accent);
    var c1 = solid(p.c1 || p.accent), c2 = solid(p.c2 || p.accent), c3 = solid(p.c3 || p.accent);
    return {
      bg: p.bg, paper: p.paper,
      ink: ink, sub: ensure(mix(ink, p.paper, 0.38), p.paper, 4.5),
      onBg: onBg, subBg: p.sub || ensure(mix(onBg, p.bg, 0.38), p.bg, 4.5),
      accent: accent, onAccent: readableOn(accent),
      // 바탕 위에서 보이는 강조색 (선·작은 장식용)
      accentLine: ensure(p.accent, p.bg, 3),
      c1: c1, onC1: readableOn(c1), c2: c2, onC2: readableOn(c2), c3: c3, onC3: readableOn(c3),
      blob1: p.c1 || p.accent, blob2: p.c2 || p.paper, blob3: p.c3 || p.bg,
      g: p.g || null, band: p.band || null
    };
  }


  // ---------- 사진 색으로 만드는 디자인 (대표 사진에서 뽑은 색 → 3가지 느낌) ----------
  // pal = { bg, paper, ink, accent, c1, c2, c3 } (카드 링크에 같이 저장되어 받는 사람 화면에서도 똑같이 나옴)
  var PHOTO = {
    'ph-calm':  { style: 'minimal', name: '사진 색 · 은은하게' },
    'ph-dark':  { style: 'mdark',   name: '사진 색 · 고급스럽게' },
    'ph-vivid': { style: 'glass',   name: '사진 색 · 화사하게' }
  };
  function isHex(x) { return /^#[0-9a-f]{6}$/i.test(String(x || '')); }
  function photoPalettes(cols) {
    // cols: { dom, viv, more: [..] } (hex)
    var dom = cols.dom, viv = cols.viv, m = (cols.more || []).concat([viv, dom]);
    var light = function (c, t) { return mix(c, '#ffffff', t); }, dark = function (c, t) { return mix(c, '#000000', t); };
    var vivOnDark = lum(viv) < 0.12 ? light(viv, 0.35) : viv;
    return {
      'ph-calm':  { bg: light(dom, 0.88), paper: '#ffffff', ink: dark(dom, 0.82), accent: viv },
      'ph-dark':  { bg: dark(dom, 0.86), paper: dark(dom, 0.74), ink: light(dom, 0.9), accent: vivOnDark },
      'ph-vivid': { bg: light(viv, 0.86), paper: '#ffffff', ink: dark(viv, 0.8), accent: viv, c1: light(m[0], 0.3), c2: light(m[1], 0.3), c3: light(m[2], 0.3) }
    };
  }
  function photoDesign(id, pal) {
    var P = PHOTO[id]; if (!P || !pal || !isHex(pal.bg) || !isHex(pal.ink) || !isHex(pal.accent)) return null;
    var clean = {}; ['bg', 'paper', 'ink', 'accent', 'c1', 'c2', 'c3'].forEach(function (k) { if (isHex(pal[k])) clean[k] = pal[k]; });
    if (!clean.paper) clean.paper = '#ffffff';
    var st = STYLES[P.style];
    return { id: id, name: P.name, style: P.style, font: st.title, mood: st.mood || 'modern', photo: true, pal: clean, colors: colorsFor(P.style, clean) };
  }

  // ---------- 디자인 v4 (2026-11-19): 모든 업종 똑같이 "모양이 서로 다른 12가지 디자인" ----------
  // 12가지는 화면 구조부터 다르고(색만 바꾼 반복 없음), 디자인마다 색 3벌을 따로 고를 수 있어요.
  // 같은 12가지가 SNS 이미지(인스타·카톡 채널·네이버·당근·블로그·유튜브…)에도 똑같은 모양으로 나옵니다 (js/export.js).
  // 예전 1~12번 · -w1~36 · 순천만 시안 번호는 쓰지 않아요. 예전 링크는 그 업종의 1번 디자인으로 보여 줍니다.
  var TWELVE = ['today', 'tree', 'sunset', 'insta', 'minimal', 'hanji', 'pastel', 'gold', 'mdark', 'glass', 'retro', 'neon', 'paris', 'nordic'];
  var CALM = ['minimal', 'hanji', 'nordic', 'gold', 'today']; // 부고: 가게 차양(paris)·네온 같은 들뜬 모양은 빼고 차분한 것만
  var COLOR_NAMES = {
    tree: ['황금', '와인 장미', '살구 크림', '바다 남색', '레몬 안개', '하늘 풀밭', '빛 민트', '라벤더 안개', '회색 캐러멜', '코랄 노을', '햇살 초록', '세일 레드', '크리에이터 레드'],
    today: ['와인 장미', '살구 크림', '바다 남색', '레몬 안개', '하늘 풀밭', '빛 민트', '라벤더 안개', '회색 캐러멜', '코랄 노을', '햇살 초록', '세일 레드', '크리에이터 레드'],
    sunset: ['남색 노을', '보랏빛 저녁', '아침 금빛'], insta: ['체리 레드', '초록', '검정·금색'],
    minimal: ['흰색', '베이지', '숲 초록'], hanji: ['한지·주홍', '한지·남색', '먹·주홍'],
    pastel: ['분홍', '하늘', '연두'], gold: ['진녹·금', '남색·금', '검정·금'],
    mdark: ['검정·주황', '검정·민트', '검정·보라'], glass: ['복숭아', '밤하늘', '청록 밤'],
    retro: ['크림·빨강', '민트·분홍', '노랑·파랑'], neon: ['분홍 네온', '초록 네온', '주황 네온'],
    paris: ['미색·빨강', '연녹·초록', '연보라·남색'], nordic: ['모래·올리브', '안개·청회색', '살구·테라코타']
  };
  // 인스타 매거진 머리띠 동그라미 글씨 (업종마다)
  var BADGE = { restaurant: '오늘의\n맛', cafe: '오늘의\n디저트', beauty: '이달의\n스타일', fitness: '오늘도\n운동', flower: '오늘의\n꽃', stay: '오늘의\n바다',
    realty: '추천\n매물', toefl: '이번 달\n특강', bigacademy: '신규생\n모집', academy: '시험\n대비', entrance: '합격\n전략', tutor: '첫 수업\n상담', arts: '체험\n수업',
    actor: 'NEW\nFACE', director: 'NEW\nWORK', freelancer: '강의\n문의', insurance: '무료\n상담', newcar: '이달\n혜택', usedcar: '오늘의\n차', sales: '상담\n환영',
    meet: '함께\n해요', club: '함께\n가요', alumni: '반가운\n얼굴', party: '함께\n해요', greeting: '고마운\n마음', event: '초대\n합니다', wedding: '결혼\n합니다', funeral: '', news: '이번\n소식', product: '추천\n상품' };
  var BY_ID = {}, BY_INDUSTRY = {}, FAMILY_OF = {};
  INDUSTRIES.forEach(function (ind, n) {
    var list = BY_INDUSTRY[ind.id] = [];
    if (ind.type === 'safe') { // 어린이·어르신 안심은 큰 글씨 안심 디자인만 (6가지)
      for (var i = 0; i < (ind.count || 6); i++) {
        var sp = STYLES.safe.palettes[(i + (ind.offset || 0)) % STYLES.safe.palettes.length];
        var sd = { id: ind.id + '-' + (i + 1), industry: ind.id, name: '안심 ' + (i + 1), style: 'safe', font: 'sys', mood: 'classic', colors: colorsFor('safe', sp) };
        BY_ID[sd.id] = sd; list.push(sd);
      }
      return;
    }
    TWELVE.forEach(function (fk, fi) {
      if (ind.calm && CALM.indexOf(fk) < 0) return; // 부고는 차분한 모양만
      var st = STYLES[fk], ids = [];
      var pals = fk === 'glass' ? GLASS_PICK.map(function (k) { return st.palettes[k]; }) : st.palettes;
      var first = ind.id === 'restaurant' ? 0 : (n + fi) % 3; // 업종마다 처음 보이는 색을 돌려서 같은 디자인도 업종별로 다르게
      var firstId = null;
      if (fk === 'tree') first = 0; // 체리나무는 모든 업종 황금부터
      if (fk === 'today') first = TODAY_FIRST[ind.id] != null ? TODAY_FIRST[ind.id] : (n + fi) % pals.length;
      for (var pi = 0; pi < pals.length; pi++) {
        if (ind.calm && fk === 'today' && !pals[pi].calm) continue; // 부고엔 차분한 색만 (살구 크림·바다 남색·라벤더 안개·회색 캐러멜)
        var d = { id: ind.id + '-' + fk + '-' + (pi + 1), industry: ind.id, no: fi + 1, name: st.label, colorName: COLOR_NAMES[fk][pi], c: ids.length + 1,
          style: fk, font: st.title, mood: st.mood || 'modern', badge: BADGE[ind.id] || '', pal: pals[pi], colors: colorsFor(fk, pals[pi]) };
        BY_ID[d.id] = d; ids.push(d.id);
        if (pi === first) firstId = d.id;
      }
      FAMILY_OF[ind.id + '-' + fk] = ids;
      list.push(BY_ID[firstId || ids[0]]);
    });
  });
  // 11-29 대표님: 모임 공지 템플릿 6가지 (캔바처럼 고르면 그 카드가 바로 내 카드) — 모양·색이 다 다름. 갤러리(TWELVE)엔 안 섞이고 모임 공지 템플릿 고르기에서만
  var TPL = [
    { n: 1, style: 'tgala', name: '와인 장미', sub: '갈라 디너', font: 'serifkr', img: '/img/ex/party-cheers.jpg',
      pal: { bg: '#832823', paper: '#ffffff', ink: '#2a1412', accent: '#D9B77A', on: '#FFFFFF', sub: '#FBE3E1', g: ['#832823', '#913A37', '#9E4945', '#AF5C59'] } },
    { n: 2, style: 'tgold', name: '가을황금체리나무', sub: '싸바 황금빛', font: 'sanskr', img: '/img/ex/maehwa-village.jpg',
      pal: { bg: '#FFE58A', paper: '#ffffff', ink: '#1A1A1A', accent: '#9A6408', on: '#1A1A1A', sub: '#4A3104', g: ['#FFE58A', '#F7CF4E', '#EDB52E'] } },
    { n: 3, style: 'tarch', name: '하늘 풀밭', sub: '산악회·야외', font: 'sanskr', img: '/img/ex/wetland-path.jpg',
      pal: { bg: '#C3D7F1', paper: '#ffffff', ink: '#16283a', accent: '#3E6B33', on: '#1A1A1A', sub: '#1E3A55', g: ['#C3D7F1', '#D5DEE9', '#93B976'] } },
    { n: 4, style: 'tinvite', name: '살구 크림', sub: '초대장', font: 'serifkr', img: '/img/ex/suncheon-garden.jpg',
      pal: { bg: '#EFE5DA', paper: '#ffffff', ink: '#2a1d12', accent: '#8A5A2E', on: '#2a1d12', sub: '#573619', g: ['#EFE5DA', '#F1DECB', '#E5D3C1'] } },
    { n: 5, style: 'tticket', name: '바다 남색', sub: '모던 티켓', font: 'sanskr', img: '/img/ex/suncheon-bay.jpg',
      pal: { bg: '#3B6C88', paper: '#ffffff', ink: '#13243a', accent: '#B3132B', on: '#FFFFFF', sub: '#D1FDFE', g: ['#3B6C88', '#356389', '#2A4373'] } },
    { n: 6, style: 'tred', name: '체리나무', sub: '크리에이터 레드', font: 'sanskr', img: '/img/ex/party-table.jpg',
      pal: { bg: '#CA4138', paper: '#ffffff', ink: '#1a1a1a', accent: '#B3132B', on: '#FFFFFF', sub: '#FFE6E2', g: ['#CA4138', '#C03F3C', '#B83A36'] } },
    // 11-30 대표님 ㅇㅋ: 자료 벤치마킹한 왕실 초청장 (사진 없이 월계수 문장 — 사진 넣으면 금 테 사진)
    { n: 7, style: 'troyal', name: '왕실 초청장', sub: '상아·금 두 줄 테', font: 'serifkr', img: '', exGreet: '순천중고 동창회 회장은\n한 해를 마무리하는 자리에\n귀하를 정중히 초대합니다',
      pal: { bg: '#EFE9DD', paper: '#FBF8F1', ink: '#2A2418', accent: '#2A2418', on: '#F6EEDC', sub: '#6B5A3A', g: ['#EFE9DD', '#E7E0D2'] } },
    // 11-30 대표님 ㅇㅋ: 캔바 템플릿 벤치마킹 3장 (docs/designs/benchmark-canva3) — 그림은 모두 직접 그린 것
    { n: 8, style: 'tribbon', name: '금빛 리본', sub: '금 글리터·리본', font: 'myvibes', img: '',
      pal: { bg: '#C8962F', paper: '#F2DA98', ink: '#7A5A22', accent: '#8A6418', on: '#FFF6DC', sub: '#9C7A3C', g: ['#B9862A', '#E9C766', '#C8962F', '#F3D983', '#A97A22'] } },
    { n: 9, style: 'tline', name: '붉은 선화', sub: '말·장미 덩굴', font: 'batvibes', img: '',
      pal: { bg: '#FFFCF7', paper: '#FFFCF7', ink: '#2A2420', accent: '#C3262C', on: '#FFFFFF', sub: '#C3262C', g: ['#FFFCF7', '#FFFCF7'] } },
    { n: 10, style: 'tenvel', name: '봉투 초대장', sub: '밀랍 도장·폴라로이드', font: 'penvibes', img: '/img/ex/party-cheers.jpg',
      pal: { bg: '#2B2623', paper: '#F8EEE5', ink: '#2A2420', accent: '#C3262C', on: '#FFFFFF', sub: '#3A2E28', g: ['#2B2623', '#241F1C'] } }
  ];
  // 12-01 대표님 ㅇㅋ(603): 용도별 10장 — 시안 docs/designs/meet70 (gen.py·build.py로 만듦). 모양 10가지(lay) × 용도별 색·장식
  var TPL_USES = [{"k": "ye", "label": "🥂 송년·신년", "list": [1, 7, 8, 9, 10, 11, 12, 13, 14, 15], "ex": {"title": "순천중고 동창회 2026 송년의 밤", "greet": "한 해 동안 고마웠습니다\n따뜻한 저녁 함께해요", "subtitle": "12월 19일 (토) 오후 6시", "place": "압구정 순천만", "mFee": "5만 원"}}, {"k": "al", "label": "🎓 동창회", "list": [5, 16, 17, 18, 19, 20, 21, 22, 23, 24], "ex": {"title": "순천중고 32회 동창회", "greet": "보고 싶은 얼굴들\n오랜만에 다 같이 모입시다", "subtitle": "12월 12일 (토) 오후 5시", "place": "순천 연향동 싸바홀", "mFee": "3만 원"}}, {"k": "mt", "label": "⛰️ 산악회", "list": [3, 25, 26, 27, 28, 29, 30, 31, 32, 33], "ex": {"title": "재경순천중·고 동문산악회 12월 정기산행", "greet": "겨울 북한산, 천천히 함께 걸어요", "subtitle": "12월 13일 (일) 오전 8시 30분", "place": "구파발역 2번 출구", "mFee": "2만 원 (점심 포함)"}}, {"k": "gf", "label": "⛳ 골프", "list": [34, 35, 36, 37, 38, 39, 40, 41, 42, 43], "ex": {"title": "순천중고 골프회 12월 정기 라운딩", "greet": "한 해 마무리 라운딩입니다\n시상·만찬도 준비했어요", "subtitle": "12월 6일 (일) 오전 7시 티업", "place": "싸바 컨트리클럽", "mFee": "그린피 각자 · 만찬 3만 원"}}, {"k": "fr", "label": "🤝 친목·향우회", "list": [4, 44, 45, 46, 47, 48, 49, 50, 51, 52], "ex": {"title": "순천 향우회 송년 친목 모임", "greet": "고향 친구들과 정 나누는 자리\n편하게 오세요", "subtitle": "12월 20일 (일) 오후 12시", "place": "싸바 한정식", "mFee": "3만 원"}}, {"k": "rg", "label": "📅 정기 모임", "list": [2, 53, 54, 55, 56, 57, 58, 59, 60, 61], "ex": {"title": "싸바 독서회 12월 월례 모임", "greet": "이달의 책 · 한 해 돌아보기", "subtitle": "매월 셋째 주 목요일 오후 7시", "place": "카페 싸바 2층", "mFee": "1만 원"}}, {"k": "ws", "label": "🎤 워크숍·총회", "list": [6, 62, 63, 64, 65, 66, 67, 68, 69, 70], "ex": {"title": "2026 정기총회 & 신년 워크숍", "greet": "한 해 사업 보고와 임원 선출\n꼭 참석 부탁드립니다", "subtitle": "1월 10일 (토) 오후 2시", "place": "싸바 컨벤션 3층", "mFee": "무료 (식사 제공)"}}];
  var TPL_OLD_USE = {"1": "ye", "7": "ye", "8": "ye", "9": "ye", "10": "ye", "5": "al", "3": "mt", "4": "fr", "2": "rg", "6": "ws"};
  TPL.forEach(function (t) { t.use = TPL_OLD_USE[t.n]; });
  [
    {"n": 11, "style": "tx", "lay": "dark", "use": "ye", "name": "별빛 밤", "sub": "연말 갈라 포스터(남색+금 별)", "font": "serifkr", "img": "", "hd": "YEAR-END PARTY", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M14 12l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%221%22/%3E%3Cpath d=%22M84 6l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%220.8%22/%3E%3Cpath d=%22M70 34l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%220.6%22/%3E%3Cpath d=%22M26 56l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%220.7%22/%3E%3Cpath d=%22M90 68l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%220.9%22/%3E%3Cpath d=%22M50 2l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%220.5%22/%3E%3Cpath d=%22M8 82l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23D9B77A%22 opacity=%220.6%22/%3E%3C/svg%3E", "tx": {"bg": "#14213D", "ink": "#F6EEDC", "acc": "#D9B77A", "sub": "#C9D3E6", "paper": "#fff", "on": "#14213D"}, "pal": {"bg": "#14213D", "paper": "#14213D", "ink": "#F6EEDC", "accent": "#D9B77A", "on": "#F6EEDC", "sub": "#C9D3E6", "g": ["#14213D", "#14213D"]}},
    {"n": 12, "style": "tx", "lay": "date", "use": "ye", "name": "새해 해돋이", "sub": "신년 달력형 카드(날짜 크게)", "font": "sanskr", "img": "", "hd": "HAPPY NEW YEAR", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2270%22 r=%2226%22 fill=%22%23E2582B%22/%3E%3Cg stroke=%22%23E2582B%22 stroke-width=%222%22%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%226.0%22 y2=%2270.0%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%229.3%22 y2=%2253.2%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2218.9%22 y2=%2238.9%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2233.2%22 y2=%2229.3%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2250.0%22 y2=%2226.0%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2266.8%22 y2=%2229.3%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2281.1%22 y2=%2238.9%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2290.7%22 y2=%2253.2%22 opacity=%22.45%22/%3E%3Cline x1=%2250%22 y1=%2270%22 x2=%2294.0%22 y2=%2270.0%22 opacity=%22.45%22/%3E%3C/g%3E%3Crect x=%220%22 y=%2270%22 width=%22100%22 height=%2230%22 fill=%22%23FFF4E6%22/%3E%3C/svg%3E", "tx": {"bg": "#FFF4E6", "ink": "#3A1E08", "acc": "#E2582B", "sub": "#8A4A1E", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFF4E6", "paper": "#FFF4E6", "ink": "#3A1E08", "accent": "#E2582B", "on": "#3A1E08", "sub": "#8A4A1E", "g": ["#FFF4E6", "#FFF4E6"]}},
    {"n": 13, "style": "tx", "lay": "frame", "use": "ye", "name": "한지 송죽", "sub": "전통 한지 연하장(붓·소나무)", "font": "serifkr", "img": "", "hd": "謹賀新年", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%232F5D50%22 stroke-width=%221.6%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M20 95 C24 70 30 50 46 30%22/%3E%3Cpath d=%22M46 30 c-10 2-18 0-24-6 M40 40 c-10 2-18 1-25-4 M34 52 c-9 3-17 3-23-1 M46 30 c8-6 18-8 28-6 M41 42 c9-4 18-5 27-2%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#F4EFE3", "ink": "#2B2B2B", "acc": "#2F5D50", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F4EFE3", "paper": "#F4EFE3", "ink": "#2B2B2B", "accent": "#2F5D50", "on": "#2B2B2B", "sub": "#555", "g": ["#F4EFE3", "#F4EFE3"]}},
    {"n": 14, "style": "tx", "lay": "poster", "use": "ye", "name": "샴페인 건배", "sub": "샴페인 파티 포스터(검정·금)", "font": "black", "img": "", "hd": "CHEERS 2026", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%23E9C766%22 stroke-width=%222%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M30 20h18l-2 22a7 7 0 0 1-14 0z%22/%3E%3Cpath d=%22M39 49v26M31 76h16%22/%3E%3Cpath d=%22M58 22h18l-2 22a7 7 0 0 1-14 0z%22 transform=%22rotate(14 67 40)%22/%3E%3Cpath d=%22M67 51v26M59 78h16%22 transform=%22rotate(14 67 60)%22/%3E%3C/g%3E%3Cg fill=%22%23E9C766%22%3E%3Ccircle cx=%2254%22 cy=%2212%22 r=%222%22/%3E%3Ccircle cx=%2248%22 cy=%226%22 r=%221.4%22/%3E%3Ccircle cx=%2260%22 cy=%226%22 r=%221.2%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#111", "ink": "#fff", "acc": "#E9C766", "sub": "#ccc", "paper": "#fff", "on": "#1a1a1a"}, "pal": {"bg": "#111", "paper": "#ffffff", "ink": "#1a1a1a", "accent": "#E9C766", "on": "#fff", "sub": "#ccc", "g": ["#111", "#111"]}},
    {"n": 15, "style": "tx", "lay": "arch", "use": "ye", "name": "눈꽃 연말", "sub": "겨울 아치 초대장(눈꽃·하늘색)", "font": "serifkr", "img": "", "hd": "WINTER GATHERING", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22translate(15 20) scale(1)%22 stroke=%22%237FA7C9%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(80 15) scale(0.8)%22 stroke=%22%237FA7C9%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(60 45) scale(0.6)%22 stroke=%22%237FA7C9%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(30 70) scale(0.9)%22 stroke=%22%237FA7C9%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(88 80) scale(1.1)%22 stroke=%22%237FA7C9%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(48 10) scale(0.5)%22 stroke=%22%237FA7C9%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#E8EFF5", "ink": "#1E3A55", "acc": "#7FA7C9", "sub": "#3D5A73", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#E8EFF5", "paper": "#E8EFF5", "ink": "#1E3A55", "accent": "#7FA7C9", "on": "#1E3A55", "sub": "#3D5A73", "g": ["#E8EFF5", "#E8EFF5"]}},
    {"n": 16, "style": "tx", "lay": "formal", "use": "al", "name": "학교 문장", "sub": "대학 동문회 초청장(학교 문장)", "font": "serifkr", "img": "", "hd": "", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%231F2A44%22 stroke-width=%222%22%3E%3Cpath d=%22M50 8 L84 20 V48 C84 70 68 84 50 92 C32 84 16 70 16 48 V20 Z%22/%3E%3Cpath d=%22M50 16 L76 25 V48 C76 65 64 76 50 83 C36 76 24 65 24 48 V25 Z%22 stroke-width=%221%22/%3E%3C/g%3E%3Ctext x=%2250%22 y=%2258%22 text-anchor=%22middle%22 font-size=%2224%22 font-weight=%22700%22 fill=%22%231F2A44%22 font-family=%22Noto Serif CJK KR%22%3E%E9%A0%86%3C/text%3E%3C/svg%3E", "tx": {"bg": "#F3F0E8", "ink": "#1F2A44", "acc": "#1F2A44", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F3F0E8", "paper": "#F3F0E8", "ink": "#1F2A44", "accent": "#1F2A44", "on": "#1F2A44", "sub": "#4A5670", "g": ["#F3F0E8", "#F3F0E8"]}},
    {"n": 17, "style": "tx", "lay": "dark", "use": "al", "name": "칠판 분필", "sub": "교실 칠판 손글씨 공지", "font": "penvibes", "img": "", "hd": "반가운 얼굴들", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%23F7E27A%22 stroke-width=%221.5%22 stroke-linecap=%22round%22 opacity=%22.8%22%3E%3Cpath d=%22M10 80 q20-10 40 0 t40 0%22/%3E%3Cpath d=%22M70 15 l8 8 -22 22 -10 2 2-10z%22/%3E%3Ccircle cx=%2222%22 cy=%2224%22 r=%228%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#2F4A3A", "ink": "#F2F2EA", "acc": "#F7E27A", "sub": "#DDE6DC", "paper": "#fff", "on": "#2F4A3A"}, "pal": {"bg": "#2F4A3A", "paper": "#2F4A3A", "ink": "#F2F2EA", "accent": "#F7E27A", "on": "#F2F2EA", "sub": "#DDE6DC", "g": ["#2F4A3A", "#2F4A3A"]}},
    {"n": 18, "style": "tx", "lay": "paper", "use": "al", "name": "졸업 앨범", "sub": "졸업 앨범 흑백 사진틀", "font": "serifkr", "img": "/img/ex/party-table.jpg", "hd": "추억의 앨범", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22rotate(-35 50 50)%22%3E%3Crect x=%2210%22 y=%2244%22 width=%2262%22 height=%2212%22 fill=%22%238A6A3C%22/%3E%3Cpath d=%22M72 44l16 6-16 6z%22 fill=%22%23E8C9A0%22/%3E%3Cpath d=%22M84 48.5l4 1.5-4 1.5z%22 fill=%22%23333%22/%3E%3Crect x=%224%22 y=%2244%22 width=%228%22 height=%2212%22 fill=%22%23E79%22 /%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#EFE8DA", "ink": "#3A2E20", "acc": "#8A6A3C", "sub": "#6B5A44", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#EFE8DA", "paper": "#EFE8DA", "ink": "#3A2E20", "accent": "#8A6A3C", "on": "#3A2E20", "sub": "#6B5A44", "g": ["#EFE8DA", "#EFE8DA"]}},
    {"n": 19, "style": "tx", "lay": "poster", "use": "al", "name": "교복 단추", "sub": "교복(남색·금단추) 모던 포스터", "font": "sanskr", "img": "", "hd": "ALUMNI REUNION", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22translate(50 18)%22%3E%3Ccircle r=%229%22 fill=%22none%22 stroke=%22%23C9A44C%22 stroke-width=%222%22/%3E%3Ccircle cx=%22-3%22 cy=%22-3%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%223%22 cy=%22-3%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%22-3%22 cy=%223%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%223%22 cy=%223%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3C/g%3E%3Cg transform=%22translate(50 50)%22%3E%3Ccircle r=%229%22 fill=%22none%22 stroke=%22%23C9A44C%22 stroke-width=%222%22/%3E%3Ccircle cx=%22-3%22 cy=%22-3%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%223%22 cy=%22-3%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%22-3%22 cy=%223%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%223%22 cy=%223%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3C/g%3E%3Cg transform=%22translate(50 82)%22%3E%3Ccircle r=%229%22 fill=%22none%22 stroke=%22%23C9A44C%22 stroke-width=%222%22/%3E%3Ccircle cx=%22-3%22 cy=%22-3%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%223%22 cy=%22-3%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%22-3%22 cy=%223%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%223%22 cy=%223%22 r=%221.5%22 fill=%22%23C9A44C%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#1F2A44", "ink": "#fff", "acc": "#C9A44C", "sub": "#C9D3E6", "paper": "#fff", "on": "#1a1a1a"}, "pal": {"bg": "#1F2A44", "paper": "#ffffff", "ink": "#1a1a1a", "accent": "#C9A44C", "on": "#fff", "sub": "#C9D3E6", "g": ["#1F2A44", "#1F2A44"]}},
    {"n": 20, "style": "tx", "lay": "ticket", "use": "al", "name": "기수 티켓", "sub": "옛날 기차표·입장권", "font": "sanskr", "img": "", "hd": "32회 동창회", "orn": "", "tx": {"bg": "#F6E7C8", "ink": "#2A1D12", "acc": "#B3132B", "sub": "#6B4A2A", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F6E7C8", "paper": "#F6E7C8", "ink": "#2A1D12", "accent": "#B3132B", "on": "#2A1D12", "sub": "#6B4A2A", "g": ["#F6E7C8", "#F6E7C8"]}},
    {"n": 21, "style": "tx", "lay": "notice", "use": "al", "name": "연필 노트", "sub": "공책 줄노트 공지문", "font": "sanskr", "img": "", "hd": "동창회 알림", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22rotate(-35 50 50)%22%3E%3Crect x=%2210%22 y=%2244%22 width=%2262%22 height=%2212%22 fill=%22%23ffffff%22/%3E%3Cpath d=%22M72 44l16 6-16 6z%22 fill=%22%23E8C9A0%22/%3E%3Cpath d=%22M84 48.5l4 1.5-4 1.5z%22 fill=%22%23333%22/%3E%3Crect x=%224%22 y=%2244%22 width=%228%22 height=%2212%22 fill=%22%23E79%22 /%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#FFFDF5", "ink": "#222", "acc": "#2F6FB0", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFDF5", "paper": "#FFFDF5", "ink": "#222", "accent": "#2F6FB0", "on": "#222", "sub": "#555", "g": ["#FFFDF5", "#FFFDF5"]}},
    {"n": 22, "style": "tx", "lay": "banner", "use": "al", "name": "교정 사진", "sub": "모바일 청첩장형 사진 배너", "font": "serifkr", "img": "/img/ex/hall-sunset.jpg", "hd": "HOMECOMING", "orn": "", "tx": {"bg": "#FAF7F2", "ink": "#2A2A2A", "acc": "#7A1F2B", "sub": "#6A5A50", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FAF7F2", "paper": "#FAF7F2", "ink": "#2A2A2A", "accent": "#7A1F2B", "on": "#2A2A2A", "sub": "#6A5A50", "g": ["#FAF7F2", "#FAF7F2"]}},
    {"n": 23, "style": "tx", "lay": "date", "use": "al", "name": "그때 그 시절", "sub": "레트로 7080 포스터", "font": "black", "img": "", "hd": "RETRO REUNION", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M14 12l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%221%22/%3E%3Cpath d=%22M84 6l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%220.8%22/%3E%3Cpath d=%22M70 34l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%220.6%22/%3E%3Cpath d=%22M26 56l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%220.7%22/%3E%3Cpath d=%22M90 68l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%220.9%22/%3E%3Cpath d=%22M50 2l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%220.5%22/%3E%3Cpath d=%22M8 82l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z%22 fill=%22%23C3262C%22 opacity=%220.6%22/%3E%3C/svg%3E", "tx": {"bg": "#F2D3A6", "ink": "#3A1E08", "acc": "#C3262C", "sub": "#6B3A1E", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F2D3A6", "paper": "#F2D3A6", "ink": "#3A1E08", "accent": "#C3262C", "on": "#3A1E08", "sub": "#6B3A1E", "g": ["#F2D3A6", "#F2D3A6"]}},
    {"n": 24, "style": "tx", "lay": "arch", "use": "al", "name": "벚꽃 교정", "sub": "봄 교정 아치 초대장", "font": "serifkr", "img": "", "hd": "다시 만나는 날", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22translate(18 22) scale(1)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(82 30) scale(0.8)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(30 80) scale(0.7)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(78 82) scale(1.1)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#FCEFF1", "ink": "#4A2A30", "acc": "#D98B9B", "sub": "#7A5A60", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FCEFF1", "paper": "#FCEFF1", "ink": "#4A2A30", "accent": "#D98B9B", "on": "#4A2A30", "sub": "#7A5A60", "g": ["#FCEFF1", "#FCEFF1"]}},
    {"n": 25, "style": "tx", "lay": "poster", "use": "mt", "name": "능선 실루엣", "sub": "아웃도어 브랜드 산행 포스터", "font": "black", "img": "", "hd": "정기산행", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M0 80 L18 52 L28 62 L46 30 L60 50 L70 40 L100 78 V100 H0Z%22 fill=%22%23E8C35A%22 opacity=%22.9%22/%3E%3Cpath d=%22M0 88 L22 66 L40 78 L62 56 L80 70 L100 60 V100 H0Z%22 fill=%22%23E8C35A%22 opacity=%22.5%22/%3E%3Cpath d=%22M46 30 L52 39 L48 38 L44 41Z%22 fill=%22%23fff%22/%3E%3C/svg%3E", "tx": {"bg": "#2E4A3D", "ink": "#fff", "acc": "#E8C35A", "sub": "#D4E2D8", "paper": "#fff", "on": "#1a1a1a"}, "pal": {"bg": "#2E4A3D", "paper": "#ffffff", "ink": "#1a1a1a", "accent": "#E8C35A", "on": "#fff", "sub": "#D4E2D8", "g": ["#2E4A3D", "#2E4A3D"]}},
    {"n": 26, "style": "tx", "lay": "frame", "use": "mt", "name": "등고선 지도", "sub": "등산 지도·등고선 무늬", "font": "sanskr", "img": "", "hd": "TRAIL MAP", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cellipse cx=%2258%22 cy=%2248.0%22 rx=%228%22 ry=%225%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%221.0%22 transform=%22rotate(-18 58 48)%22/%3E%3Cellipse cx=%2259%22 cy=%2247.5%22 rx=%2215%22 ry=%2210%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%220.89%22 transform=%22rotate(-18 58 48)%22/%3E%3Cellipse cx=%2260%22 cy=%2247.0%22 rx=%2222%22 ry=%2215%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%220.78%22 transform=%22rotate(-18 58 48)%22/%3E%3Cellipse cx=%2261%22 cy=%2246.5%22 rx=%2229%22 ry=%2220%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%220.6699999999999999%22 transform=%22rotate(-18 58 48)%22/%3E%3Cellipse cx=%2262%22 cy=%2246.0%22 rx=%2236%22 ry=%2225%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%220.56%22 transform=%22rotate(-18 58 48)%22/%3E%3Cellipse cx=%2263%22 cy=%2245.5%22 rx=%2243%22 ry=%2230%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%220.44999999999999996%22 transform=%22rotate(-18 58 48)%22/%3E%3Cellipse cx=%2264%22 cy=%2245.0%22 rx=%2250%22 ry=%2235%22 fill=%22none%22 stroke=%22%236B8F5E%22 stroke-width=%22.9%22 opacity=%220.33999999999999997%22 transform=%22rotate(-18 58 48)%22/%3E%3C/svg%3E", "tx": {"bg": "#F4F1E6", "ink": "#2E3A2E", "acc": "#6B8F5E", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F4F1E6", "paper": "#F4F1E6", "ink": "#2E3A2E", "accent": "#6B8F5E", "on": "#2E3A2E", "sub": "#4A5A48", "g": ["#F4F1E6", "#F4F1E6"]}},
    {"n": 27, "style": "tx", "lay": "dark", "use": "mt", "name": "겨울 눈꽃", "sub": "겨울 산행 공지(남색+눈꽃)", "font": "sanskr", "img": "", "hd": "WINTER HIKING", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22translate(15 20) scale(1)%22 stroke=%22%23BFD9F0%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(80 15) scale(0.8)%22 stroke=%22%23BFD9F0%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(60 45) scale(0.6)%22 stroke=%22%23BFD9F0%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(30 70) scale(0.9)%22 stroke=%22%23BFD9F0%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(88 80) scale(1.1)%22 stroke=%22%23BFD9F0%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3Cg transform=%22translate(48 10) scale(0.5)%22 stroke=%22%23BFD9F0%22 stroke-width=%221.4%22 stroke-linecap=%22round%22%3E%3Cpath d=%22M0-8V8M-7-4L7 4M-7 4L7-4%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#1E3A55", "ink": "#F4F8FC", "acc": "#BFD9F0", "sub": "#C9D8E6", "paper": "#fff", "on": "#1E3A55"}, "pal": {"bg": "#1E3A55", "paper": "#1E3A55", "ink": "#F4F8FC", "accent": "#BFD9F0", "on": "#F4F8FC", "sub": "#C9D8E6", "g": ["#1E3A55", "#1E3A55"]}},
    {"n": 28, "style": "tx", "lay": "banner", "use": "mt", "name": "산행 사진", "sub": "산악회 단톡방 사진형 공지", "font": "sanskr", "img": "/img/ex/wetland-path.jpg", "hd": "함께 걸어요", "orn": "", "tx": {"bg": "#FFFFFF", "ink": "#1E2A20", "acc": "#3E6B33", "sub": "#55634F", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1E2A20", "accent": "#3E6B33", "on": "#1E2A20", "sub": "#55634F", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 29, "style": "tx", "lay": "formal", "use": "mt", "name": "나침반", "sub": "탐험대 초청장(나침반 문장)", "font": "serifkr", "img": "", "hd": "", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2234%22 fill=%22none%22 stroke=%22%233E6B33%22 stroke-width=%221.5%22/%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2228%22 fill=%22none%22 stroke=%22%233E6B33%22 stroke-width=%22.7%22/%3E%3Cpath d=%22M50 18 L56 50 L50 82 L44 50Z%22 fill=%22%233E6B33%22/%3E%3Cpath d=%22M50 18 L56 50 L44 50Z%22 fill=%22%23C3262C%22/%3E%3Ctext x=%2250%22 y=%2213%22 text-anchor=%22middle%22 font-size=%229%22 fill=%22%233E6B33%22%3EN%3C/text%3E%3C/svg%3E", "tx": {"bg": "#F6F2E7", "ink": "#2E3A2E", "acc": "#3E6B33", "sub": "#5A6A55", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F6F2E7", "paper": "#F6F2E7", "ink": "#2E3A2E", "accent": "#3E6B33", "on": "#2E3A2E", "sub": "#5A6A55", "g": ["#F6F2E7", "#F6F2E7"]}},
    {"n": 30, "style": "tx", "lay": "paper", "use": "mt", "name": "소나무 숲", "sub": "손그림 숲 일러스트 노트", "font": "penvibes", "img": "", "hd": "산행 안내", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M20 40 l-7 22 h14z M20 49.9 l-8.4 22 h16.8z%22 fill=%22%233E6B33%22 opacity=%221%22/%3E%3Cpath d=%22M36 50 l-6 18 h12z M36 58.1 l-7.199999999999999 18 h14.399999999999999z%22 fill=%22%233E6B33%22 opacity=%220.75%22/%3E%3Cpath d=%22M78 34 l-8 26 h16z M78 45.7 l-9.6 26 h19.2z%22 fill=%22%233E6B33%22 opacity=%221%22/%3E%3Cpath d=%22M62 52 l-5 16 h10z M62 59.2 l-6.0 16 h12.0z%22 fill=%22%233E6B33%22 opacity=%220.6%22/%3E%3C/svg%3E", "tx": {"bg": "#F1EDE0", "ink": "#2E3A2E", "acc": "#3E6B33", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F1EDE0", "paper": "#F1EDE0", "ink": "#2E3A2E", "accent": "#3E6B33", "on": "#2E3A2E", "sub": "#4A5A48", "g": ["#F1EDE0", "#F1EDE0"]}},
    {"n": 31, "style": "tx", "lay": "ticket", "use": "mt", "name": "봉우리 티켓", "sub": "국립공원 입장권", "font": "sanskr", "img": "", "hd": "북한산 백운대", "orn": "", "tx": {"bg": "#DDE8D5", "ink": "#1E2A20", "acc": "#C3262C", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#DDE8D5", "paper": "#DDE8D5", "ink": "#1E2A20", "accent": "#C3262C", "on": "#1E2A20", "sub": "#4A5A48", "g": ["#DDE8D5", "#DDE8D5"]}},
    {"n": 32, "style": "tx", "lay": "notice", "use": "mt", "name": "산행 일정표", "sub": "산악회 공지문(집결지·코스)", "font": "sanskr", "img": "", "hd": "정기산행 안내", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M10 85 L42 25 L56 50 L66 38 L92 85Z%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-width=%222%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M42 25 L50 40 L44 38 L38 44 L35 38Z%22 fill=%22%23ffffff%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFFFF", "ink": "#1E2A20", "acc": "#3E6B33", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1E2A20", "accent": "#3E6B33", "on": "#1E2A20", "sub": "#555", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 33, "style": "tx", "lay": "date", "use": "mt", "name": "정상 날짜", "sub": "달력형 산행 공지", "font": "sanskr", "img": "", "hd": "DEC HIKING", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M10 85 L42 25 L56 50 L66 38 L92 85Z%22 fill=%22none%22 stroke=%22%233E6B33%22 stroke-width=%222%22 stroke-linejoin=%22round%22/%3E%3Cpath d=%22M42 25 L50 40 L44 38 L38 44 L35 38Z%22 fill=%22%233E6B33%22/%3E%3C/svg%3E", "tx": {"bg": "#EAF2E3", "ink": "#1E2A20", "acc": "#3E6B33", "sub": "#55634F", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#EAF2E3", "paper": "#EAF2E3", "ink": "#1E2A20", "accent": "#3E6B33", "on": "#1E2A20", "sub": "#55634F", "g": ["#EAF2E3", "#EAF2E3"]}},
    {"n": 34, "style": "tx", "lay": "poster", "use": "gf", "name": "잔디 깃발", "sub": "골프장 클래식 포스터(초록+흰 깃발)", "font": "black", "img": "", "hd": "GOLF MEETING", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%2230%22 ry=%226%22 fill=%22%23F2F2F2%22 opacity=%22.25%22/%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%226%22 ry=%222%22 fill=%22%23222%22/%3E%3Cline x1=%2250%22 y1=%2286%22 x2=%2250%22 y2=%2214%22 stroke=%22%23F2F2F2%22 stroke-width=%222%22/%3E%3Cpath d=%22M50 14 L80 24 L50 34Z%22 fill=%22%23D7263D%22/%3E%3Ccircle cx=%2236%22 cy=%2282%22 r=%223.5%22 fill=%22%23fff%22 stroke=%22%23999%22 stroke-width=%22.6%22/%3E%3C/svg%3E", "tx": {"bg": "#1F5E3B", "ink": "#fff", "acc": "#F2F2F2", "sub": "#D6EAD9", "paper": "#fff", "on": "#1a1a1a"}, "pal": {"bg": "#1F5E3B", "paper": "#ffffff", "ink": "#1a1a1a", "accent": "#F2F2F2", "on": "#fff", "sub": "#D6EAD9", "g": ["#1F5E3B", "#1F5E3B"]}},
    {"n": 35, "style": "tx", "lay": "notice", "use": "gf", "name": "스코어카드", "sub": "실제 골프 스코어카드", "font": "sanskr", "img": "", "hd": "SCORE CARD", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%2230%22 ry=%226%22 fill=%22%23ffffff%22 opacity=%22.25%22/%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%226%22 ry=%222%22 fill=%22%23222%22/%3E%3Cline x1=%2250%22 y1=%2286%22 x2=%2250%22 y2=%2214%22 stroke=%22%23ffffff%22 stroke-width=%222%22/%3E%3Cpath d=%22M50 14 L80 24 L50 34Z%22 fill=%22%23D7263D%22/%3E%3Ccircle cx=%2236%22 cy=%2282%22 r=%223.5%22 fill=%22%23fff%22 stroke=%22%23999%22 stroke-width=%22.6%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFFFF", "ink": "#1A2E22", "acc": "#1F5E3B", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1A2E22", "accent": "#1F5E3B", "on": "#1A2E22", "sub": "#555", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 36, "style": "tx", "lay": "banner", "use": "gf", "name": "라운딩 사진", "sub": "골프 모임 사진형 공지", "font": "sanskr", "img": "/img/ex/golf-front.jpg", "hd": "12월 정기 라운딩", "orn": "", "tx": {"bg": "#FFFFFF", "ink": "#1A2E22", "acc": "#1F5E3B", "sub": "#55634F", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1A2E22", "accent": "#1F5E3B", "on": "#1A2E22", "sub": "#55634F", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 37, "style": "tx", "lay": "date", "use": "gf", "name": "골프공 딤플", "sub": "티타임 안내 카드", "font": "sanskr", "img": "", "hd": "TEE TIME", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2240%22 fill=%22%23fff%22 stroke=%22%231F5E3B%22 stroke-width=%221%22/%3E%3Ccircle cx=%2250.0%22 cy=%2250.0%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2262.0%22 cy=%2250.0%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2244.00064193434594%22 cy=%2260.392675439946714%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2243.99871619998807%22 cy=%2239.60843646260514%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2274.0%22 cy=%2250.0%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2262.00064191717687%22 cy=%2270.78423906655468%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2238.001283868691885%22 cy=%2270.78535087989343%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2226.00000010301625%22 cy=%2250.00222368615185%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2237.997432399976134%22 cy=%2229.216872925210282%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2261.99679024243413%22 cy=%2229.213537485203567%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2284.0%22 cy=%2250.0%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2274.04218743973686%22 cy=%2274.04107366804901%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2250.00157511102592%22 cy=%2283.99999996351508%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2225.96004015523512%22 cy=%2274.04330115982603%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2216.000000145939687%22 cy=%2250.003150222048454%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2225.955585171685847%22 cy=%2225.961154030113125%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2249.99527466693576%22 cy=%2216.000000328364308%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3Ccircle cx=%2274.03773204341736%22 cy=%2225.954471554801167%22 r=%223%22 fill=%22%231F5E3B%22 opacity=%22.18%22/%3E%3C/svg%3E", "tx": {"bg": "#F3F7F2", "ink": "#1A2E22", "acc": "#1F5E3B", "sub": "#55634F", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F3F7F2", "paper": "#F3F7F2", "ink": "#1A2E22", "accent": "#1F5E3B", "on": "#1A2E22", "sub": "#55634F", "g": ["#F3F7F2", "#F3F7F2"]}},
    {"n": 38, "style": "tx", "lay": "formal", "use": "gf", "name": "컨트리클럽", "sub": "컨트리클럽 초청장", "font": "serifkr", "img": "", "hd": "", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%2230%22 ry=%226%22 fill=%22%231F5E3B%22 opacity=%22.25%22/%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%226%22 ry=%222%22 fill=%22%23222%22/%3E%3Cline x1=%2250%22 y1=%2286%22 x2=%2250%22 y2=%2214%22 stroke=%22%231F5E3B%22 stroke-width=%222%22/%3E%3Cpath d=%22M50 14 L80 24 L50 34Z%22 fill=%22%23D7263D%22/%3E%3Ccircle cx=%2236%22 cy=%2282%22 r=%223.5%22 fill=%22%23fff%22 stroke=%22%23999%22 stroke-width=%22.6%22/%3E%3C/svg%3E", "tx": {"bg": "#F6F3EA", "ink": "#1A2E22", "acc": "#1F5E3B", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F6F3EA", "paper": "#F6F3EA", "ink": "#1A2E22", "accent": "#1F5E3B", "on": "#1A2E22", "sub": "#4A5A48", "g": ["#F6F3EA", "#F6F3EA"]}},
    {"n": 39, "style": "tx", "lay": "frame", "use": "gf", "name": "페어웨이 줄", "sub": "잔디 깎은 줄무늬", "font": "sanskr", "img": "", "hd": "FAIRWAY", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Crect x=%220%22 y=%220%22 width=%2210%22 height=%22100%22 fill=%22%232F7A4A%22 opacity=%22.12%22/%3E%3Crect x=%2220%22 y=%220%22 width=%2210%22 height=%22100%22 fill=%22%232F7A4A%22 opacity=%22.12%22/%3E%3Crect x=%2240%22 y=%220%22 width=%2210%22 height=%22100%22 fill=%22%232F7A4A%22 opacity=%22.12%22/%3E%3Crect x=%2260%22 y=%220%22 width=%2210%22 height=%22100%22 fill=%22%232F7A4A%22 opacity=%22.12%22/%3E%3Crect x=%2280%22 y=%220%22 width=%2210%22 height=%22100%22 fill=%22%232F7A4A%22 opacity=%22.12%22/%3E%3C/svg%3E", "tx": {"bg": "#E7F1E3", "ink": "#1A2E22", "acc": "#2F7A4A", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#E7F1E3", "paper": "#E7F1E3", "ink": "#1A2E22", "accent": "#2F7A4A", "on": "#1A2E22", "sub": "#4A5A48", "g": ["#E7F1E3", "#E7F1E3"]}},
    {"n": 40, "style": "tx", "lay": "ticket", "use": "gf", "name": "라운딩 티켓", "sub": "골프장 라운딩 쿠폰", "font": "sanskr", "img": "", "hd": "ROUND No.12", "orn": "", "tx": {"bg": "#E9F2E6", "ink": "#1A2E22", "acc": "#D7263D", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#E9F2E6", "paper": "#E9F2E6", "ink": "#1A2E22", "accent": "#D7263D", "on": "#1A2E22", "sub": "#4A5A48", "g": ["#E9F2E6", "#E9F2E6"]}},
    {"n": 41, "style": "tx", "lay": "dark", "use": "gf", "name": "네이비 클래식", "sub": "골프 대회 초청장(남색·금)", "font": "serifkr", "img": "", "hd": "CHAMPIONSHIP", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M44 40h12l-3 6v40h-6V46z%22 fill=%22%23C9A44C%22/%3E%3Ccircle cx=%2250%22 cy=%2230%22 r=%2212%22 fill=%22%23fff%22 stroke=%22%23C9A44C%22 stroke-width=%221%22/%3E%3C/svg%3E", "tx": {"bg": "#16233A", "ink": "#F4F1E8", "acc": "#C9A44C", "sub": "#C9D3E6", "paper": "#fff", "on": "#16233A"}, "pal": {"bg": "#16233A", "paper": "#16233A", "ink": "#F4F1E8", "accent": "#C9A44C", "on": "#F4F1E8", "sub": "#C9D3E6", "g": ["#16233A", "#16233A"]}},
    {"n": 42, "style": "tx", "lay": "paper", "use": "gf", "name": "시상 만찬", "sub": "시상식 폴라로이드 카드", "font": "serifkr", "img": "/img/ex/golf-swing.jpg", "hd": "AWARDS NIGHT", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%2230%22 ry=%226%22 fill=%22%238A6A3C%22 opacity=%22.25%22/%3E%3Cellipse cx=%2250%22 cy=%2286%22 rx=%226%22 ry=%222%22 fill=%22%23222%22/%3E%3Cline x1=%2250%22 y1=%2286%22 x2=%2250%22 y2=%2214%22 stroke=%22%238A6A3C%22 stroke-width=%222%22/%3E%3Cpath d=%22M50 14 L80 24 L50 34Z%22 fill=%22%23D7263D%22/%3E%3Ccircle cx=%2236%22 cy=%2282%22 r=%223.5%22 fill=%22%23fff%22 stroke=%22%23999%22 stroke-width=%22.6%22/%3E%3C/svg%3E", "tx": {"bg": "#F5EFE3", "ink": "#2A2418", "acc": "#8A6A3C", "sub": "#6B5A44", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F5EFE3", "paper": "#F5EFE3", "ink": "#2A2418", "accent": "#8A6A3C", "on": "#2A2418", "sub": "#6B5A44", "g": ["#F5EFE3", "#F5EFE3"]}},
    {"n": 43, "style": "tx", "lay": "arch", "use": "gf", "name": "그린 아치", "sub": "아치형 사진 카드", "font": "sanskr", "img": "/img/ex/golf-swing.jpg", "hd": "한 해 마무리 라운딩", "orn": "", "tx": {"bg": "#EEF5EC", "ink": "#1A2E22", "acc": "#2F7A4A", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#EEF5EC", "paper": "#EEF5EC", "ink": "#1A2E22", "accent": "#2F7A4A", "on": "#1A2E22", "sub": "#4A5A48", "g": ["#EEF5EC", "#EEF5EC"]}},
    {"n": 44, "style": "tx", "lay": "frame", "use": "fr", "name": "둥근 원탁", "sub": "아기자기 원탁 일러스트", "font": "sanskr", "img": "", "hd": "우리 모임", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2222%22 fill=%22none%22 stroke=%22%23E28A4C%22 stroke-width=%222%22/%3E%3Ccircle cx=%2286.0%22 cy=%2250.0%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2275.46597769001919%22 cy=%2275.44570651979318%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2250.0286677615864%22 cy=%2285.99998858554605%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2224.574580786479814%22 cy=%2275.48623271134356%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2214.000045657808577%22 cy=%2250.057335504993524%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2224.49352842907818%22 cy=%2224.594884215934837%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2249.91399678795786%22 cy=%2214.000102730042151%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3Ccircle cx=%2275.38479624430322%22 cy=%2224.473305744080196%22 r=%227%22 fill=%22%23E28A4C%22 opacity=%22.85%22/%3E%3C/svg%3E", "tx": {"bg": "#FFF6EC", "ink": "#3A2A1E", "acc": "#E28A4C", "sub": "#6B4A2A", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFF6EC", "paper": "#FFF6EC", "ink": "#3A2A1E", "accent": "#E28A4C", "on": "#3A2A1E", "sub": "#6B4A2A", "g": ["#FFF6EC", "#FFF6EC"]}},
    {"n": 45, "style": "tx", "lay": "banner", "use": "fr", "name": "고향 마을", "sub": "향우회 고향 풍경 사진형", "font": "serifkr", "img": "/img/ex/nagan-village.jpg", "hd": "고향 생각", "orn": "", "tx": {"bg": "#FAF6EE", "ink": "#2A2A2A", "acc": "#5A7A4A", "sub": "#5A5A50", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FAF6EE", "paper": "#FAF6EE", "ink": "#2A2A2A", "accent": "#5A7A4A", "on": "#2A2A2A", "sub": "#5A5A50", "g": ["#FAF6EE", "#FAF6EE"]}},
    {"n": 46, "style": "tx", "lay": "arch", "use": "fr", "name": "꽃 수채화", "sub": "수채화 꽃 초대장", "font": "serifkr", "img": "", "hd": "반가운 자리", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22translate(18 22) scale(1)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(82 30) scale(0.8)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(30 80) scale(0.7)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(78 82) scale(1.1)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23D98B9B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#FDF3F4", "ink": "#4A2A30", "acc": "#D98B9B", "sub": "#7A5A60", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FDF3F4", "paper": "#FDF3F4", "ink": "#4A2A30", "accent": "#D98B9B", "on": "#4A2A30", "sub": "#7A5A60", "g": ["#FDF3F4", "#FDF3F4"]}},
    {"n": 47, "style": "tx", "lay": "paper", "use": "fr", "name": "찻잔 수다", "sub": "카페 손그림 메모", "font": "penvibes", "img": "", "hd": "수다 한 판", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%23B8692A%22 stroke-width=%222%22%3E%3Cpath d=%22M26 44h36v14a18 18 0 0 1-36 0z%22/%3E%3Cpath d=%22M62 48h6a6 6 0 0 1 0 12h-6%22/%3E%3Cpath d=%22M20 80h50%22/%3E%3Cpath d=%22M36 36c-3-5 3-7 0-12M46 36c-3-5 3-7 0-12%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#F7EFE2", "ink": "#3A2A1E", "acc": "#B8692A", "sub": "#6B4A2A", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F7EFE2", "paper": "#F7EFE2", "ink": "#3A2A1E", "accent": "#B8692A", "on": "#3A2A1E", "sub": "#6B4A2A", "g": ["#F7EFE2", "#F7EFE2"]}},
    {"n": 48, "style": "tx", "lay": "notice", "use": "fr", "name": "계모임 공지", "sub": "계모임 공지문", "font": "sanskr", "img": "", "hd": "계모임 안내", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2222%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-width=%222%22/%3E%3Ccircle cx=%2286.0%22 cy=%2250.0%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2275.46597769001919%22 cy=%2275.44570651979318%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2250.0286677615864%22 cy=%2285.99998858554605%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2224.574580786479814%22 cy=%2275.48623271134356%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2214.000045657808577%22 cy=%2250.057335504993524%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2224.49352842907818%22 cy=%2224.594884215934837%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2249.91399678795786%22 cy=%2214.000102730042151%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3Ccircle cx=%2275.38479624430322%22 cy=%2224.473305744080196%22 r=%227%22 fill=%22%23ffffff%22 opacity=%22.85%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFFFF", "ink": "#222", "acc": "#E28A4C", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#222", "accent": "#E28A4C", "on": "#222", "sub": "#555", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 49, "style": "tx", "lay": "frame", "use": "fr", "name": "고향 마을 그림", "sub": "고향 마을 선화", "font": "serifkr", "img": "", "hd": "향우회", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M0 70 Q25 50 50 62 T100 55 V100 H0Z%22 fill=%22%235A7A4A%22 opacity=%22.35%22/%3E%3Cg fill=%22%235A7A4A%22%3E%3Cpath d=%22M20 70 l10-9 10 9v14H20z%22/%3E%3Cpath d=%22M50 72 l12-10 12 10v14H50z%22/%3E%3Cpath d=%22M16 71 q14-12 28 0%22 fill=%22none%22 stroke=%22%235A7A4A%22 stroke-width=%222%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#F3F0E6", "ink": "#2E3A2E", "acc": "#5A7A4A", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F3F0E6", "paper": "#F3F0E6", "ink": "#2E3A2E", "accent": "#5A7A4A", "on": "#2E3A2E", "sub": "#4A5A48", "g": ["#F3F0E6", "#F3F0E6"]}},
    {"n": 50, "style": "tx", "lay": "date", "use": "fr", "name": "반가운 날짜", "sub": "날짜 강조 카드", "font": "sanskr", "img": "", "hd": "SAVE THE DATE", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg transform=%22translate(18 22) scale(1)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(82 30) scale(0.8)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(30 80) scale(0.7)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3Cg transform=%22translate(78 82) scale(1.1)%22%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(0)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(72)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(144)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(216)%22/%3E%3Cellipse cx=%220%22 cy=%22-9%22 rx=%226%22 ry=%229%22 fill=%22%23E2582B%22 opacity=%22.55%22 transform=%22rotate(288)%22/%3E%3Ccircle r=%224%22 fill=%22%23F2C14E%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#FFF1E6", "ink": "#3A1E08", "acc": "#E2582B", "sub": "#8A4A1E", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFF1E6", "paper": "#FFF1E6", "ink": "#3A1E08", "accent": "#E2582B", "on": "#3A1E08", "sub": "#8A4A1E", "g": ["#FFF1E6", "#FFF1E6"]}},
    {"n": 51, "style": "tx", "lay": "dark", "use": "fr", "name": "정다운 저녁", "sub": "따뜻한 저녁 초대장(밤색·금)", "font": "serifkr", "img": "", "hd": "함께하는 저녁", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%23E9B872%22 stroke-width=%222%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M30 20h18l-2 22a7 7 0 0 1-14 0z%22/%3E%3Cpath d=%22M39 49v26M31 76h16%22/%3E%3Cpath d=%22M58 22h18l-2 22a7 7 0 0 1-14 0z%22 transform=%22rotate(14 67 40)%22/%3E%3Cpath d=%22M67 51v26M59 78h16%22 transform=%22rotate(14 67 60)%22/%3E%3C/g%3E%3Cg fill=%22%23E9B872%22%3E%3Ccircle cx=%2254%22 cy=%2212%22 r=%222%22/%3E%3Ccircle cx=%2248%22 cy=%226%22 r=%221.4%22/%3E%3Ccircle cx=%2260%22 cy=%226%22 r=%221.2%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#3A2418", "ink": "#F8EEE5", "acc": "#E9B872", "sub": "#E8D6C4", "paper": "#fff", "on": "#3A2418"}, "pal": {"bg": "#3A2418", "paper": "#3A2418", "ink": "#F8EEE5", "accent": "#E9B872", "on": "#F8EEE5", "sub": "#E8D6C4", "g": ["#3A2418", "#3A2418"]}},
    {"n": 52, "style": "tx", "lay": "ticket", "use": "fr", "name": "친목 티켓", "sub": "옛 극장표", "font": "sanskr", "img": "", "hd": "친목의 날", "orn": "", "tx": {"bg": "#FCE9D8", "ink": "#3A2A1E", "acc": "#C3262C", "sub": "#6B4A2A", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FCE9D8", "paper": "#FCE9D8", "ink": "#3A2A1E", "accent": "#C3262C", "on": "#3A2A1E", "sub": "#6B4A2A", "g": ["#FCE9D8", "#FCE9D8"]}},
    {"n": 53, "style": "tx", "lay": "date", "use": "rg", "name": "달력", "sub": "월간 달력 공지", "font": "sanskr", "img": "", "hd": "이달의 모임", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Crect x=%2216%22 y=%2222%22 width=%2268%22 height=%2262%22 rx=%226%22 fill=%22none%22 stroke=%22%23C3262C%22 stroke-width=%222%22/%3E%3Crect x=%2216%22 y=%2222%22 width=%2268%22 height=%2214%22 rx=%226%22 fill=%22%23C3262C%22/%3E%3Cg fill=%22%23C3262C%22 opacity=%22.5%22%3E%3Crect x=%2222%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2234%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2246%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2258%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2270%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2222%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2234%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2246%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2258%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2270%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2222%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2234%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2246%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2258%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2270%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3C/g%3E%3Crect x=%2258%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22 fill=%22%23C3262C%22/%3E%3Cline x1=%2232%22 y1=%2216%22 x2=%2232%22 y2=%2228%22 stroke=%22%23C3262C%22 stroke-width=%223%22/%3E%3Cline x1=%2268%22 y1=%2216%22 x2=%2268%22 y2=%2228%22 stroke=%22%23C3262C%22 stroke-width=%223%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFFFF", "ink": "#1A1A1A", "acc": "#C3262C", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1A1A1A", "accent": "#C3262C", "on": "#1A1A1A", "sub": "#555", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 54, "style": "tx", "lay": "notice", "use": "rg", "name": "심플 공지문", "sub": "회사 공문형 공지", "font": "sanskr", "img": "", "hd": "월례회 안내", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2234%22 fill=%22%23ffffff%22 opacity=%22.15%22/%3E%3Cpath d=%22M32 52l12 12 24-26%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-width=%226%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFFFF", "ink": "#1A1A1A", "acc": "#C3262C", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1A1A1A", "accent": "#C3262C", "on": "#1A1A1A", "sub": "#555", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 55, "style": "tx", "lay": "poster", "use": "rg", "name": "시계", "sub": "모던 일정 포스터", "font": "black", "img": "", "hd": "EVERY MONTH", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2234%22 fill=%22none%22 stroke=%22%23F2C14E%22 stroke-width=%222.5%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(0 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(30 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(60 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(90 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(120 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(150 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(180 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(210 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(240 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(270 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(300 50 50)%22/%3E%3Cline x1=%2250%22 y1=%2220%22 x2=%2250%22 y2=%2225%22 stroke=%22%23F2C14E%22 stroke-width=%222%22 transform=%22rotate(330 50 50)%22/%3E%3Cpath d=%22M50 50V30M50 50l14 8%22 stroke=%22%23F2C14E%22 stroke-width=%223%22 stroke-linecap=%22round%22/%3E%3C/svg%3E", "tx": {"bg": "#1A1A1A", "ink": "#fff", "acc": "#F2C14E", "sub": "#ccc", "paper": "#fff", "on": "#1a1a1a"}, "pal": {"bg": "#1A1A1A", "paper": "#ffffff", "ink": "#1a1a1a", "accent": "#F2C14E", "on": "#fff", "sub": "#ccc", "g": ["#1A1A1A", "#1A1A1A"]}},
    {"n": 56, "style": "tx", "lay": "frame", "use": "rg", "name": "나뭇잎", "sub": "계절 잎사귀 카드", "font": "serifkr", "img": "", "hd": "12월 모임", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cpath d=%22M0 0 C10 -14 26 -14 34 0 C26 14 10 14 0 0Z M0 0 H30%22 fill=%22%236B8F5E%22 opacity=%220.9%22 stroke=%22%236B8F5E%22 stroke-width=%22.6%22 transform=%22translate(10 20) rotate(20)%22/%3E%3Cpath d=%22M0 0 C10 -14 26 -14 34 0 C26 14 10 14 0 0Z M0 0 H30%22 fill=%22%236B8F5E%22 opacity=%220.6%22 stroke=%22%236B8F5E%22 stroke-width=%22.6%22 transform=%22translate(60 10) rotate(60)%22/%3E%3Cpath d=%22M0 0 C10 -14 26 -14 34 0 C26 14 10 14 0 0Z M0 0 H30%22 fill=%22%236B8F5E%22 opacity=%220.7%22 stroke=%22%236B8F5E%22 stroke-width=%22.6%22 transform=%22translate(14 70) rotate(-30)%22/%3E%3Cpath d=%22M0 0 C10 -14 26 -14 34 0 C26 14 10 14 0 0Z M0 0 H30%22 fill=%22%236B8F5E%22 opacity=%220.85%22 stroke=%22%236B8F5E%22 stroke-width=%22.6%22 transform=%22translate(62 74) rotate(-60)%22/%3E%3C/svg%3E", "tx": {"bg": "#F4F1E6", "ink": "#2E3A2E", "acc": "#6B8F5E", "sub": "#4A5A48", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F4F1E6", "paper": "#F4F1E6", "ink": "#2E3A2E", "accent": "#6B8F5E", "on": "#2E3A2E", "sub": "#4A5A48", "g": ["#F4F1E6", "#F4F1E6"]}},
    {"n": 57, "style": "tx", "lay": "paper", "use": "rg", "name": "출석 체크", "sub": "다이어리 메모", "font": "penvibes", "img": "", "hd": "오늘 출석!", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2250%22 cy=%2250%22 r=%2234%22 fill=%22%232F6FB0%22 opacity=%22.15%22/%3E%3Cpath d=%22M32 52l12 12 24-26%22 fill=%22none%22 stroke=%22%232F6FB0%22 stroke-width=%226%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFDF2", "ink": "#222", "acc": "#2F6FB0", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFDF2", "paper": "#FFFDF2", "ink": "#222", "accent": "#2F6FB0", "on": "#222", "sub": "#555", "g": ["#FFFDF2", "#FFFDF2"]}},
    {"n": 58, "style": "tx", "lay": "banner", "use": "rg", "name": "모임 사진", "sub": "사진형 공지", "font": "sanskr", "img": "/img/ex/party-table.jpg", "hd": "12월 월례회", "orn": "", "tx": {"bg": "#FFFFFF", "ink": "#1A1A1A", "acc": "#C3262C", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#1A1A1A", "accent": "#C3262C", "on": "#1A1A1A", "sub": "#555", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 59, "style": "tx", "lay": "ticket", "use": "rg", "name": "정기 티켓", "sub": "정기권 티켓", "font": "sanskr", "img": "", "hd": "MONTHLY No.12", "orn": "", "tx": {"bg": "#EFEFEF", "ink": "#1A1A1A", "acc": "#C3262C", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#EFEFEF", "paper": "#EFEFEF", "ink": "#1A1A1A", "accent": "#C3262C", "on": "#1A1A1A", "sub": "#555", "g": ["#EFEFEF", "#EFEFEF"]}},
    {"n": 60, "style": "tx", "lay": "formal", "use": "rg", "name": "초청장", "sub": "정중한 초청장", "font": "serifkr", "img": "", "hd": "", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%238A6A3C%22 stroke-width=%221.4%22%3E%3Cpath d=%22M50 88 C28 82 16 64 18 40%22/%3E%3Cpath d=%22M50 88 C72 82 84 64 82 40%22/%3E%3C/g%3E%3Cg fill=%22%238A6A3C%22%3E%3Cellipse cx=%2219%22 cy=%2244%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-20 19 44)%22/%3E%3Cellipse cx=%2222%22 cy=%2257%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-40 22 57)%22/%3E%3Cellipse cx=%2230%22 cy=%2269%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-60 30 69)%22/%3E%3Cellipse cx=%2240%22 cy=%2279%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-75 40 79)%22/%3E%3Cellipse cx=%2281%22 cy=%2244%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(20 81 44)%22/%3E%3Cellipse cx=%2278%22 cy=%2257%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(40 78 57)%22/%3E%3Cellipse cx=%2270%22 cy=%2269%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(60 70 69)%22/%3E%3Cellipse cx=%2260%22 cy=%2279%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(75 60 79)%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#F7F4EC", "ink": "#2A2418", "acc": "#8A6A3C", "sub": "#6B5A3A", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F7F4EC", "paper": "#F7F4EC", "ink": "#2A2418", "accent": "#8A6A3C", "on": "#2A2418", "sub": "#6B5A3A", "g": ["#F7F4EC", "#F7F4EC"]}},
    {"n": 61, "style": "tx", "lay": "dark", "use": "rg", "name": "남색 정기", "sub": "남색 모던 카드", "font": "sanskr", "img": "", "hd": "REGULAR MEETING", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Crect x=%2216%22 y=%2222%22 width=%2268%22 height=%2262%22 rx=%226%22 fill=%22none%22 stroke=%22%237FA7C9%22 stroke-width=%222%22/%3E%3Crect x=%2216%22 y=%2222%22 width=%2268%22 height=%2214%22 rx=%226%22 fill=%22%237FA7C9%22/%3E%3Cg fill=%22%237FA7C9%22 opacity=%22.5%22%3E%3Crect x=%2222%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2234%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2246%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2258%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2270%22 y=%2242%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2222%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2234%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2246%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2258%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2270%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2222%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2234%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2246%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2258%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3Crect x=%2270%22 y=%2266%22 width=%228%22 height=%227%22 rx=%221.5%22/%3E%3C/g%3E%3Crect x=%2258%22 y=%2254%22 width=%228%22 height=%227%22 rx=%221.5%22 fill=%22%23C3262C%22/%3E%3Cline x1=%2232%22 y1=%2216%22 x2=%2232%22 y2=%2228%22 stroke=%22%237FA7C9%22 stroke-width=%223%22/%3E%3Cline x1=%2268%22 y1=%2216%22 x2=%2268%22 y2=%2228%22 stroke=%22%237FA7C9%22 stroke-width=%223%22/%3E%3C/svg%3E", "tx": {"bg": "#1E2A44", "ink": "#F4F6FA", "acc": "#7FA7C9", "sub": "#C9D3E6", "paper": "#fff", "on": "#1E2A44"}, "pal": {"bg": "#1E2A44", "paper": "#1E2A44", "ink": "#F4F6FA", "accent": "#7FA7C9", "on": "#F4F6FA", "sub": "#C9D3E6", "g": ["#1E2A44", "#1E2A44"]}},
    {"n": 62, "style": "tx", "lay": "notice", "use": "ws", "name": "블루 안내문", "sub": "기업 행사 안내문(파랑)", "font": "sanskr", "img": "", "hd": "정기총회 안내", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Crect x=%2240%22 y=%2214%22 width=%2220%22 height=%2240%22 rx=%2210%22 fill=%22%23ffffff%22/%3E%3Cpath d=%22M30 44a20 20 0 0 0 40 0%22 fill=%22none%22 stroke=%22%23ffffff%22 stroke-width=%223%22/%3E%3Cpath d=%22M50 64v16M38 82h24%22 stroke=%22%23ffffff%22 stroke-width=%223%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFFFF", "ink": "#13243a", "acc": "#2A62B8", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#13243a", "accent": "#2A62B8", "on": "#13243a", "sub": "#4A5670", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 63, "style": "tx", "lay": "frame", "use": "ws", "name": "진행 순서표", "sub": "세미나 프로그램표", "font": "sanskr", "img": "", "hd": "PROGRAM", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cline x1=%220%22 y1=%220%22 x2=%220%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%220%22 x2=%22100%22 y2=%220%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2210%22 y1=%220%22 x2=%2210%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2210%22 x2=%22100%22 y2=%2210%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2220%22 y1=%220%22 x2=%2220%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2220%22 x2=%22100%22 y2=%2220%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2230%22 y1=%220%22 x2=%2230%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2230%22 x2=%22100%22 y2=%2230%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2240%22 y1=%220%22 x2=%2240%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2240%22 x2=%22100%22 y2=%2240%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2250%22 y1=%220%22 x2=%2250%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2250%22 x2=%22100%22 y2=%2250%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2260%22 y1=%220%22 x2=%2260%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2260%22 x2=%22100%22 y2=%2260%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2270%22 y1=%220%22 x2=%2270%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2270%22 x2=%22100%22 y2=%2270%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2280%22 y1=%220%22 x2=%2280%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2280%22 x2=%22100%22 y2=%2280%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2290%22 y1=%220%22 x2=%2290%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2290%22 x2=%22100%22 y2=%2290%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%22100%22 y1=%220%22 x2=%22100%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%22100%22 x2=%22100%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3C/svg%3E", "tx": {"bg": "#F4F7FB", "ink": "#13243a", "acc": "#2A62B8", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F4F7FB", "paper": "#F4F7FB", "ink": "#13243a", "accent": "#2A62B8", "on": "#13243a", "sub": "#4A5670", "g": ["#F4F7FB", "#F4F7FB"]}},
    {"n": 64, "style": "tx", "lay": "poster", "use": "ws", "name": "기하 도형", "sub": "스위스 스타일 포스터", "font": "black", "img": "", "hd": "WORKSHOP 2026", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Ccircle cx=%2228%22 cy=%2230%22 r=%2220%22 fill=%22%23F2C14E%22 opacity=%22.9%22/%3E%3Crect x=%2250%22 y=%2246%22 width=%2240%22 height=%2240%22 fill=%22%23F2C14E%22 opacity=%22.45%22/%3E%3Cpath d=%22M14 90 L36 56 L58 90Z%22 fill=%22%23F2C14E%22 opacity=%22.65%22/%3E%3C/svg%3E", "tx": {"bg": "#2A62B8", "ink": "#fff", "acc": "#F2C14E", "sub": "#D6E2F5", "paper": "#fff", "on": "#1a1a1a"}, "pal": {"bg": "#2A62B8", "paper": "#ffffff", "ink": "#1a1a1a", "accent": "#F2C14E", "on": "#fff", "sub": "#D6E2F5", "g": ["#2A62B8", "#2A62B8"]}},
    {"n": 65, "style": "tx", "lay": "banner", "use": "ws", "name": "연단 사진", "sub": "세미나 연사 사진형", "font": "sanskr", "img": "/img/ex/person-speaker.jpg", "hd": "신년 워크숍", "orn": "", "tx": {"bg": "#FFFFFF", "ink": "#13243a", "acc": "#2A62B8", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFFFF", "paper": "#FFFFFF", "ink": "#13243a", "accent": "#2A62B8", "on": "#13243a", "sub": "#4A5670", "g": ["#FFFFFF", "#FFFFFF"]}},
    {"n": 66, "style": "tx", "lay": "ticket", "use": "ws", "name": "컨퍼런스 티켓", "sub": "컨퍼런스 입장권", "font": "sanskr", "img": "", "hd": "CONFERENCE PASS", "orn": "", "tx": {"bg": "#E6EEF8", "ink": "#13243a", "acc": "#B3132B", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#E6EEF8", "paper": "#E6EEF8", "ink": "#13243a", "accent": "#B3132B", "on": "#13243a", "sub": "#4A5670", "g": ["#E6EEF8", "#E6EEF8"]}},
    {"n": 67, "style": "tx", "lay": "formal", "use": "ws", "name": "총회 초청장", "sub": "공식 총회 초청장", "font": "serifkr", "img": "", "hd": "", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 stroke=%22%231F2A44%22 stroke-width=%221.4%22%3E%3Cpath d=%22M50 88 C28 82 16 64 18 40%22/%3E%3Cpath d=%22M50 88 C72 82 84 64 82 40%22/%3E%3C/g%3E%3Cg fill=%22%231F2A44%22%3E%3Cellipse cx=%2219%22 cy=%2244%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-20 19 44)%22/%3E%3Cellipse cx=%2222%22 cy=%2257%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-40 22 57)%22/%3E%3Cellipse cx=%2230%22 cy=%2269%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-60 30 69)%22/%3E%3Cellipse cx=%2240%22 cy=%2279%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(-75 40 79)%22/%3E%3Cellipse cx=%2281%22 cy=%2244%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(20 81 44)%22/%3E%3Cellipse cx=%2278%22 cy=%2257%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(40 78 57)%22/%3E%3Cellipse cx=%2270%22 cy=%2269%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(60 70 69)%22/%3E%3Cellipse cx=%2260%22 cy=%2279%22 rx=%222.6%22 ry=%225.5%22 transform=%22rotate(75 60 79)%22/%3E%3C/g%3E%3C/svg%3E", "tx": {"bg": "#F5F5F2", "ink": "#1F2A44", "acc": "#1F2A44", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F5F5F2", "paper": "#F5F5F2", "ink": "#1F2A44", "accent": "#1F2A44", "on": "#1F2A44", "sub": "#4A5670", "g": ["#F5F5F2", "#F5F5F2"]}},
    {"n": 68, "style": "tx", "lay": "date", "use": "ws", "name": "신년 날짜", "sub": "날짜 강조 행사 카드", "font": "sanskr", "img": "", "hd": "ANNUAL MEETING", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cline x1=%220%22 y1=%220%22 x2=%220%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%220%22 x2=%22100%22 y2=%220%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2210%22 y1=%220%22 x2=%2210%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2210%22 x2=%22100%22 y2=%2210%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2220%22 y1=%220%22 x2=%2220%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2220%22 x2=%22100%22 y2=%2220%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2230%22 y1=%220%22 x2=%2230%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2230%22 x2=%22100%22 y2=%2230%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2240%22 y1=%220%22 x2=%2240%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2240%22 x2=%22100%22 y2=%2240%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2250%22 y1=%220%22 x2=%2250%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2250%22 x2=%22100%22 y2=%2250%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2260%22 y1=%220%22 x2=%2260%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2260%22 x2=%22100%22 y2=%2260%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2270%22 y1=%220%22 x2=%2270%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2270%22 x2=%22100%22 y2=%2270%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2280%22 y1=%220%22 x2=%2280%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2280%22 x2=%22100%22 y2=%2280%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2290%22 y1=%220%22 x2=%2290%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2290%22 x2=%22100%22 y2=%2290%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%22100%22 y1=%220%22 x2=%22100%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%22100%22 x2=%22100%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3C/svg%3E", "tx": {"bg": "#F4F7FB", "ink": "#13243a", "acc": "#2A62B8", "sub": "#4A5670", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#F4F7FB", "paper": "#F4F7FB", "ink": "#13243a", "accent": "#2A62B8", "on": "#13243a", "sub": "#4A5670", "g": ["#F4F7FB", "#F4F7FB"]}},
    {"n": 69, "style": "tx", "lay": "dark", "use": "ws", "name": "다크 키노트", "sub": "IT 키노트 포스터(검정+청록)", "font": "sanskr", "img": "", "hd": "KEYNOTE", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Crect x=%2240%22 y=%2214%22 width=%2220%22 height=%2240%22 rx=%2210%22 fill=%22%235BC0EB%22/%3E%3Cpath d=%22M30 44a20 20 0 0 0 40 0%22 fill=%22none%22 stroke=%22%235BC0EB%22 stroke-width=%223%22/%3E%3Cpath d=%22M50 64v16M38 82h24%22 stroke=%22%235BC0EB%22 stroke-width=%223%22/%3E%3C/svg%3E", "tx": {"bg": "#0F1626", "ink": "#F4F6FA", "acc": "#5BC0EB", "sub": "#AFC3D9", "paper": "#fff", "on": "#0F1626"}, "pal": {"bg": "#0F1626", "paper": "#0F1626", "ink": "#F4F6FA", "accent": "#5BC0EB", "on": "#F4F6FA", "sub": "#AFC3D9", "g": ["#0F1626", "#0F1626"]}},
    {"n": 70, "style": "tx", "lay": "paper", "use": "ws", "name": "메모 워크숍", "sub": "포스트잇 워크숍 메모", "font": "penvibes", "img": "", "hd": "함께 생각해요", "orn": "data:image/svg+xml,%3Csvg viewBox=%220 0 100 100%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cline x1=%220%22 y1=%220%22 x2=%220%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%220%22 x2=%22100%22 y2=%220%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2210%22 y1=%220%22 x2=%2210%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2210%22 x2=%22100%22 y2=%2210%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2220%22 y1=%220%22 x2=%2220%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2220%22 x2=%22100%22 y2=%2220%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2230%22 y1=%220%22 x2=%2230%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2230%22 x2=%22100%22 y2=%2230%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2240%22 y1=%220%22 x2=%2240%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2240%22 x2=%22100%22 y2=%2240%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2250%22 y1=%220%22 x2=%2250%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2250%22 x2=%22100%22 y2=%2250%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2260%22 y1=%220%22 x2=%2260%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2260%22 x2=%22100%22 y2=%2260%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2270%22 y1=%220%22 x2=%2270%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2270%22 x2=%22100%22 y2=%2270%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2280%22 y1=%220%22 x2=%2280%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2280%22 x2=%22100%22 y2=%2280%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%2290%22 y1=%220%22 x2=%2290%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%2290%22 x2=%22100%22 y2=%2290%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%22100%22 y1=%220%22 x2=%22100%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3Cline x1=%220%22 y1=%22100%22 x2=%22100%22 y2=%22100%22 stroke=%22%232A62B8%22 stroke-width=%22.4%22 opacity=%22.35%22/%3E%3C/svg%3E", "tx": {"bg": "#FFFDF2", "ink": "#222", "acc": "#2A62B8", "sub": "#555", "paper": "#fff", "on": "#ffffff"}, "pal": {"bg": "#FFFDF2", "paper": "#FFFDF2", "ink": "#222", "accent": "#2A62B8", "on": "#222", "sub": "#555", "g": ["#FFFDF2", "#FFFDF2"]}}
  ].forEach(function (t) { TPL.push(t); });
  TPL.forEach(function (t) {
    t.id = 'meet-tpl-' + t.n; t.thumb = '/img/tpl/meet-' + t.n + '.jpg';
    STYLES[t.style] = { label: t.name, title: t.font, mood: 'modern', palettes: [t.pal] };
    BY_ID[t.id] = { id: t.id, industry: 'meet', name: t.name, colorName: t.sub, style: t.style, font: t.font, mood: 'modern', badge: '', pal: t.pal, colors: colorsFor(t.style, t.pal), tpl: t.n, use: t.use, lay: t.lay || '', orn: t.orn || '', hd: t.hd || '', tx: t.tx || null };
  });

  // 11-29 대표님: 영업장 홍보카드 템플릿 6가지 (모임 공지와 같은 방식) — 업종 상관없이 고름(industry ''). 갤러리엔 안 섞임
  //   ex: 고르기 그림용 예시 가게 (고르면 칸엔 내 업종 예시 글이 들어감)
  var SHOP_TPL = [
    { n: 1, style: 'sfine', name: '와인 바닥', sub: '고급 음식점', font: 'serifkr', img: '/img/ex/suncheon-jeoneo.jpg', ex: 'restaurant',
      pal: { bg: '#7B2D29', paper: '#ffffff', ink: '#2a1412', accent: '#D9B77A', on: '#FFFFFF', sub: '#FBE3E1', g: ['#7B2D29', '#903733', '#9D4845', '#AF5C58'] } },
    { n: 2, style: 'sbake', name: '살구 과자', sub: '카페·베이커리', font: 'sanskr', img: '/img/ex/suncheon-banchan.jpg', ex: 'cafe',
      pal: { bg: '#F0C080', paper: '#ffffff', ink: '#2a1a0c', accent: '#B8692A', on: '#3A1E08', sub: '#573619', g: ['#F0C080', '#F0B476', '#E5A26D', '#CB9E63'] } },
    { n: 3, style: 'smint', name: '빛 민트', sub: '미용·네일·꽃집·공방', font: 'sanskr', img: '/img/ex/suncheon-mums.jpg', ex: 'flower',
      pal: { bg: '#90B691', paper: '#ffffff', ink: '#16301a', accent: '#2F6B3A', on: '#FFFFFF', sub: '#F4FBF2', g: ['#90B691', '#9BBF9B', '#68976D'] } },
    { n: 4, style: 'snavy', name: '바다 남색', sub: '학원·과외', font: 'sanskr', img: '/img/ex/jok-class.jpg', ex: 'toefl',
      pal: { bg: '#3B6C88', paper: '#ffffff', ink: '#13243a', accent: '#2A4373', on: '#FFFFFF', sub: '#D1FDFE', g: ['#3B6C88', '#356389', '#2A4373'] } },
    { n: 5, style: 'slemon', name: '레몬 안개', sub: '숙박·라운지·매장', font: 'sanskr', img: '/img/ex/bonb-lounge.jpg', ex: 'beauty',
      pal: { bg: '#E8E78D', paper: '#ffffff', ink: '#1A1A1A', accent: '#575319', on: '#1A1A1A', sub: '#575319', g: ['#E8E78D', '#ECE7BF', '#C8D7DA'] } },
    { n: 6, style: 'ssale', name: '세일 레드', sub: '이벤트·할인', font: 'sanskr', img: '/img/gatkimchi-gloss.jpg', ex: 'product',
      pal: { bg: '#E73924', paper: '#ffffff', ink: '#1a1a1a', accent: '#E03121', on: '#FFFFFF', sub: '#FFE3DD', g: ['#E73924', '#E03121', '#9D2515', '#5C1408'] } }
  ];
  SHOP_TPL.forEach(function (t) {
    t.id = 'shop-tpl-' + t.n; t.thumb = '/img/tpl/shop-' + t.n + '.jpg';
    STYLES[t.style] = { label: t.name, title: t.font, mood: 'modern', palettes: [t.pal] };
    BY_ID[t.id] = { id: t.id, industry: '', name: t.name, colorName: t.sub, style: t.style, font: t.font, mood: 'modern', badge: '', pal: t.pal, colors: colorsFor(t.style, t.pal), tpl: t.n, shopTpl: 1 };
  });

  // 예전 디자인 번호 → 같은 업종 1번 (지난 링크가 깨지지 않게만)
  function legacy(id) {
    var m = String(id || '').match(/^([a-z]+)-/);
    var l = m && BY_INDUSTRY[m[1]];
    return l && (l.filter(function (d) { return d.style !== 'today'; })[0] || l[0]) || null; // 예전 링크는 예전 1번 모양 그대로
  }
  function colorsOf(id) { var d = BY_ID[id]; return d ? (FAMILY_OF[d.industry + '-' + d.style] || [id]).map(function (k) { return BY_ID[k]; }) : []; }

  function register(design) { if (design && design.id && design.style) BY_ID[design.id] = design; }

  var loadedFonts = {};
  function loadFont(key) {
    var f = FONTS[key];
    if (!f || !f.family || loadedFonts[key] || typeof document === 'undefined') return;
    loadedFonts[key] = true;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + f.family + '&display=swap';
    document.head.appendChild(l);
  }

  // .sk 요소에 디자인 색·글꼴을 CSS 변수로 입힘
  function apply(el, d) {
    if (!d) return;
    var c = d.colors, s = el.style;
    var map = {
      '--bg': c.bg, '--paper': c.paper, '--ink': c.ink, '--sub': c.sub, '--on-bg': c.onBg, '--sub-bg': c.subBg,
      '--accent': c.accent, '--on-accent': c.onAccent, '--accent-line': c.accentLine,
      '--c1': c.c1, '--on-c1': c.onC1, '--c2': c.c2, '--on-c2': c.onC2, '--c3': c.c3, '--on-c3': c.onC3,
      '--blob1': c.blob1, '--blob2': c.blob2, '--blob3': c.blob3
    };
    Object.keys(map).forEach(function (k) { s.setProperty(k, map[k]); });
    if (c.g) { s.setProperty('--grad', 'linear-gradient(180deg,' + c.g.join(',') + ')'); s.setProperty('--band', 'linear-gradient(90deg,' + (c.band || c.g).join(',') + ')'); }
    else { s.removeProperty('--grad'); s.removeProperty('--band'); }
    if (c.g && /^#f{6}$/i.test(c.onBg)) s.setProperty('--tsh', '0 2px 12px rgba(0,0,0,.38)'); else s.removeProperty('--tsh'); // 흰 글씨엔 검은 그림자 (코랄 노을·햇살 초록처럼 위가 밝은 바탕)
    s.setProperty('--f-title', (FONTS[d.font] || FONTS.sys).stack);
    s.setProperty('--f-body', FONTS.sys.stack);
    el.setAttribute('data-style', d.style);
    if (d.badge) { el.setAttribute('data-badge', '1'); s.setProperty('--badge', '"' + d.badge.replace(/\n/g, '\\A ') + '"'); } else { el.removeAttribute('data-badge'); s.removeProperty('--badge'); }
    // 같은 가족 안에서도 1·2·3번이 모양부터 다르게 (사진 자리·제목 자리)
    if (d.v) el.setAttribute('data-v', String(d.v)); else el.removeAttribute('data-v');
    // 603: 용도별 템플릿(tx) — 모양(lay)·장식 그림(orn)·머리말(hd)·색(tx)
    if (d.lay && d.tx) {
      el.setAttribute('data-lay', d.lay);
      s.setProperty('--orn', d.orn ? 'url("' + d.orn + '")' : 'none');
      s.setProperty('--hd', JSON.stringify(d.hd || ''));
      Object.keys(d.tx).forEach(function (k) { s.setProperty('--tx-' + k, d.tx[k]); });
    } else { el.removeAttribute('data-lay'); ['--orn', '--hd', '--tx-bg', '--tx-ink', '--tx-acc', '--tx-sub', '--tx-paper', '--tx-on'].forEach(function (k) { s.removeProperty(k); }); }
    loadFont(d.font);
  }

  // 예전 카드(디자인 없이 만든 것)용 기본 디자인
  function fallback(card) {
    if (card && card.sos) return BY_ID['senior-1'];
    var byTpl = { profile: 'actor', club: 'club', shop: 'restaurant', safe: 'senior', greet: 'greeting' };
    if (card && card.theme === 'dark') return BY_ID['actor-mdark-1'];
    var fl = BY_INDUSTRY[byTpl[card && card.template] || 'actor'] || [];
    return fl.filter(function (d) { return d.style !== 'today'; })[0] || fl[0];
  }

  // 업종 묶음 (11-22 대표님: 성격·종류별로 더 잘게 나눠 알아보기 쉽게) — 홈·만들기 화면에서 묶어서 보여줌
  var GROUPS = [
    { id: 'meet', label: '모임', emoji: '🥂', ids: ['meet'] },
    { id: 'life', label: '경조사·인사', emoji: '💌', ids: ['wedding', 'funeral', 'greeting'] },
    { id: 'care', label: '소식', emoji: '📰', ids: ['news', 'kid', 'senior'] },
    { id: 'food', label: '음식·카페', emoji: '🍽️', ids: ['restaurant', 'cafe'] },
    { id: 'shop', label: '매장·서비스', emoji: '🛍️', ids: ['product', 'beauty', 'fitness', 'flower', 'stay'] },
    { id: 'edu', label: '학원', emoji: '📚', ids: ['toefl', 'bigacademy', 'academy', 'entrance'] },
    { id: 'tutor', label: '과외·예체능', emoji: '✏️', ids: ['tutor', 'arts'] },
    { id: 'sales', label: '영업·상담', emoji: '🤝', ids: ['insurance', 'newcar', 'usedcar', 'realty', 'sales'] },
    { id: 'pro', label: '프로필·창작', emoji: '🎬', ids: ['actor', 'director', 'freelancer'] }
  ];
  // ── 1차 공개: 모임·행사·안부 + 음식점만 보여 줌 (사업자 등록 전 안전하게) ──
  // 감독님 폰에서 전부 보기: 주소 뒤에 ?all=1 (한 번이면 기억) / 다시 1차만: ?all=0
  var OPEN = ['restaurant', 'product', 'actor', 'meet', 'party', 'club', 'alumni', 'event', 'wedding', 'funeral', 'news', 'greeting'];
  // 11-21 대표님: 싸바에서 하기로 한 업종은 모두 보여 줌 (1차 공개 제한 풂). 1차만 보려면 ?all=0 (한 번이면 기억) / 되돌리기 ?all=1
  var showAll = true;
  try {
    var qa = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('all') : null;
    if (qa === '0') localStorage.setItem('sava-all', '0');
    if (qa === '1') localStorage.removeItem('sava-all');
    showAll = localStorage.getItem('sava-all') !== '0';
  } catch (e) {}
  function isOpen(id) { return showAll || OPEN.indexOf(id) >= 0; }
  // 11-29 대표님: 어린이·어르신 안심은 카드 만들기 필요 없음 → 어디야 '여기야!' 안심 보내기로. 고르는 곳에서만 빼고, 예전 안심 카드는 그대로 열림
  var NOPICK = ['kid', 'senior', 'wedding', 'funeral']; // 12-01 대표님: 청첩장·부고도 고르는 곳에서 뺌 (예전 카드는 그대로 열림)
  var FULL_GROUPS = GROUPS;
  var ALL_GROUPS = GROUPS.map(function (g) { return { id: g.id, label: g.label, emoji: g.emoji, ids: g.ids.filter(function (id) { return NOPICK.indexOf(id) < 0; }) }; });
  GROUPS = ALL_GROUPS.map(function (g) { return { id: g.id, label: g.label, emoji: g.emoji, ids: g.ids.filter(isOpen) }; }).filter(function (g) { return g.ids.length; });
  // 순서: 모임 → 경조사 → 소식 → 음식·카페 → 매장 → 학원 → 과외 → 영업 → 프로필 (연말 모임 철이라 모임 먼저)
  var G_ORDER = ['meet', 'life', 'care', 'food', 'shop', 'edu', 'tutor', 'sales', 'pro'];
  GROUPS.sort(function (a, b) { return G_ORDER.indexOf(a.id) - G_ORDER.indexOf(b.id); });
  function groupOf(id) {
    var g = GROUPS.filter(function (g) { return g.ids.indexOf(id) >= 0; })[0];
    if (!g) { var f = FULL_GROUPS.filter(function (x) { return x.ids.indexOf(id) >= 0; })[0]; g = f && GROUPS.filter(function (x) { return x.id === f.id; })[0]; }
    return g || GROUPS[0];
  }
  var api = {
    FONTS: FONTS, STYLES: STYLES, INDUSTRIES: INDUSTRIES, GROUPS: GROUPS, ALL_GROUPS: ALL_GROUPS, NOPICK: NOPICK, groupOf: groupOf, MOODS: MOODS,
    isOpen: isOpen, OPEN: OPEN, showAll: showAll,
    get: function (id) { return BY_ID[id] || null; },
    colorsOf: colorsOf, TWELVE: TWELVE, TPL: TPL, TPL_USES: TPL_USES, SHOP_TPL: SHOP_TPL,
    list: function (industryId) { return BY_INDUSTRY[industryId] || []; },
    industry: function (id) { return INDUSTRIES.filter(function (x) { return x.id === id; })[0] || null; },
    all: function () { return Object.keys(BY_ID).map(function (k) { return BY_ID[k]; }); },
    apply: apply, register: register, fallback: fallback, contrast: contrast,
    PHOTO_IDS: Object.keys(PHOTO), photoPalettes: photoPalettes, photoDesign: photoDesign,
    // 카드에 담긴 디자인 찾기: 보통 디자인 → 사진 색 디자인 → 기본
    forCard: function (card) { return BY_ID[card && card.design] || (card && photoDesign(card.design, card.pal)) || (card && legacy(card.design)) || fallback(card); }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.SsakaDesigns = api;
})(typeof window !== 'undefined' ? window : globalThis);
