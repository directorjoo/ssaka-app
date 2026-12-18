/* 12-18 싸바 공식 인스타 홍보카드 10개 (넥스텝식 노트 카드, js/promocard.js)
   지어낸 숫자·후기 없음. 기능은 지금 sava.kr에 있는 것만. */
var IMGS = ['app', 'news', 'reel', 'sajang', 'make', 'survey', 'hp', 'eodiya', 'news-card', 'place-frame'];
var I = {}; IMGS.forEach(function (n, i) { I[n] = i; });
var CTA = { type: 'cta', title: ['지금 바로', '{무료로} 시작하세요'], body: ['사장님 폰 하나면 충분해요'], btn: 'sava.kr 에서 시작', emoji: '🍒' };
var TAGS = '#싸바 #sava #소상공인 #자영업자 #사장님 #가게홍보 #매출올리기';
var POSTS = [
  { id: 'hp', slides: [
    { type: 'cover', sub: '가게 사장님 필독', title: ['가게 홈페이지', '{아직도 돈 주고}', '만드세요?'], img: I.hp, imgKind: 'phone', bubble: '1분이면 무료로 끝!', punch: '싸바로 1분 만에 끝내세요 !!' },
    { type: 'point', n: 1, title: ['업종만 {고르세요}'], body: ['카페·식당·미용·학원…', '업종에 맞는 디자인이 나와요'], img: I.hp, imgKind: 'phone' },
    { type: 'point', n: 2, title: ['사진·메뉴만 {넣으면 끝}'], body: ['가격표·오시는 길까지', '알아서 채워져요'], emoji: '📸' },
    { type: 'point', n: 3, title: ['주소 하나로 {카톡 공유}'], body: ['sava.kr/가게이름', '손님에게 링크만 보내세요'], emoji: '💬' }, CTA],
    cap: '가게 홈페이지, 아직도 돈 주고 만드세요? 🏠\n업종 고르고 사진·메뉴만 넣으면 1분 만에 우리 가게 홈페이지가 생겨요.\nsava.kr/가게이름 주소 하나로 카톡·인스타에 바로 공유!\n\n👉 프로필 링크에서 무료로 시작하세요', tags: '#가게홈페이지 #무료홈페이지 #홈페이지만들기' },
  { id: 'news', slides: [
    { type: 'cover', title: ['인스타 카드뉴스', '{디자이너 없이}', '6장 뚝딱'], img: I['news-card'], punch: '글·해시태그까지 자동으로 써 드려요 !!' },
    { type: 'point', n: 1, title: ['카드·홈페이지 내용 {그대로}'], body: ['다시 쓸 필요 없어요'], img: I.news, imgKind: 'phone' },
    { type: 'point', n: 2, title: ['색은 {세 가지} 중에'], body: ['체리 · 황금 · 흰 종이'], emoji: '🎨' },
    { type: 'point', n: 3, title: ['{한 번에} 인스타로'], body: ['6장 + 글 복사까지 단추 하나'], emoji: '📤' }, CTA],
    cap: '인스타 카드뉴스, 디자이너 없이 6장 뚝딱 📰\n싸바카드·홈페이지에 쓴 내용이 그대로 카드뉴스가 되고, 인스타 글과 해시태그도 알아서 써 드려요.\n단추 하나로 6장이 한 번에 인스타로!\n\n👉 프로필 링크에서 무료로 만들어 보세요', tags: '#카드뉴스 #인스타카드뉴스 #카드뉴스만들기' },
  { id: 'reel', slides: [
    { type: 'cover', title: ['릴스 만들기', '{아직도} 어려우세요?'], img: I.reel, imgKind: 'phone', bubble: '사진만 넣으면 30초 영상!', punch: '편집 몰라도 괜찮아요 !!' },
    { type: 'point', n: 1, title: ['{15·30·60초} 골라요'], body: ['사진·메뉴가 많으면 길게'], emoji: '⏱️' },
    { type: 'point', n: 2, title: ['음악 {208곡} 무료'], body: ['저작권 걱정 없는 싸바 음악'], emoji: '🎵' },
    { type: 'point', n: 3, title: ['끊김 없이 {구워서} 완성'], body: ['녹화 말고 한 장씩 구워요'], emoji: '🍞' }, CTA],
    cap: '릴스 만들기, 아직도 어려우세요? 🎬\n사진과 메뉴만 넣으면 15·30·60초 세로 영상이 자동으로 나와요.\n저작권 걱정 없는 음악 208곡, 장면 넘김·자막까지 알아서!\n\n👉 프로필 링크에서 무료로 만들어 보세요', tags: '#릴스 #릴스만들기 #쇼츠 #가게영상' },
  { id: 'place', slides: [
    { type: 'cover', title: ['플레이스 주소 {하나로}', '30초 영상 완성'], img: I['place-frame'], punch: '사진이 적어도 괜찮아요 !!' },
    { type: 'point', n: 1, title: ['네이버 지도에서 {공유}'], body: ['우리 가게 화면에서', '[공유] → 주소 복사'], emoji: '🟢' },
    { type: 'point', n: 2, title: ['싸바에 {붙여 넣기}'], body: ['숏츠 만들기 → 플레이스 주소'], emoji: '📋' },
    { type: 'point', n: 3, title: ['사장님 사진으로 {자동 영상}'], body: ['손님 리뷰 사진은 쓰지 않아요'], emoji: '🎬' }, CTA],
    cap: '네이버 플레이스 주소 하나로 30초 가게 영상 완성 🟢\n우리 가게 플레이스 주소만 붙여 넣으면 사장님이 올린 사진·메뉴·영업시간으로 영상이 자동으로 만들어져요.\n(손님 리뷰 사진은 쓰지 않아요)\n\n👉 프로필 링크에서 무료로 만들어 보세요', tags: '#네이버플레이스 #가게영상 #릴스만들기' },
  { id: 'sajang', slides: [
    { type: 'cover', title: ['사장님 매출 도우미', '{14가지} 한곳에'], img: I.sajang, imgKind: 'phone', punch: '오늘 하나만 해도 손님이 달라져요 !!' },
    { type: 'point', n: 1, title: ['손님 부르기 {SNS 7가지}'], body: ['카톡·채널·인스타·당근', '블로그·릴스·카드뉴스'], emoji: '📣' },
    { type: 'point', n: 2, title: ['단골 만들기 {스탬프}'], body: ['종이 쿠폰 대신 폰으로'], emoji: '🎟️' },
    { type: 'point', n: 3, title: ['{장사 달력}으로 미리미리'], body: ['달마다 할 일을 알려 줘요'], emoji: '🗓️' }, CTA],
    cap: '사장님 매출 도우미 14가지, 한곳에 모았어요 💰\n손님 부르기 SNS 7가지부터 단골 스탬프, 장사 달력까지.\n오늘 하나만 해도 손님이 달라져요.\n\n👉 프로필 링크에서 무료로 시작하세요', tags: '#매출올리기 #단골만들기 #스탬프쿠폰' },
  { id: 'kakao', slides: [
    { type: 'cover', title: ['단골에게 카톡 한 통', '{이렇게} 보내면', '다시 와요'], img: I.make, imgKind: 'phone', bubble: '글만 쓰면 예쁜 카드로!', punch: '오늘의 메뉴, 카드로 보내세요 !!' },
    { type: 'point', n: 1, title: ['오늘의 메뉴를 {카드로}'], body: ['사진 한 장 + 글 한 줄'], emoji: '🍲' },
    { type: 'point', n: 2, title: ['{카톡 전달} 한 번이면 끝'], body: ['단골 대화방에 그대로'], emoji: '💬' },
    { type: 'point', n: 3, title: ['전화·지도까지 {카드 안에}'], body: ['누르면 바로 전화·네이버지도'], emoji: '📍' }, CTA],
    cap: '단골에게 카톡 한 통, 이렇게 보내면 다시 와요 💌\n오늘의 메뉴 사진 한 장과 글 한 줄이면 예쁜 싸바카드가 돼요.\n카드 안에서 전화·네이버지도까지 바로!\n\n👉 프로필 링크에서 무료로 만들어 보세요', tags: '#단골관리 #카톡홍보 #싸바카드' },
  { id: 'blog', slides: [
    { type: 'cover', title: ['네이버 블로그 글', '{AI가} 써 드려요'], img: I.survey, imgKind: 'phone', punch: '물음에 답만 하면 글이 완성돼요 !!' },
    { type: 'point', n: 1, title: ['{물음}에 짧게 답하고'], body: ['아는 대로 짧게 써도 돼요'], emoji: '✍️' },
    { type: 'point', n: 2, title: ['AI가 {가게 글}로 정리'], body: ['읽기 좋은 블로그 글로'], emoji: '🤖' },
    { type: 'point', n: 3, title: ['복사해서 {블로그에}'], body: ['붙여 넣기만 하면 끝'], emoji: '🟢' }, CTA],
    cap: '네이버 블로그 글, AI가 써 드려요 📝\n몇 가지 물음에 짧게 답하면 AI가 우리 가게 블로그 글로 정리해 드려요.\n복사해서 붙여 넣기만 하면 끝!\n\n👉 프로필 링크에서 무료로 써 보세요', tags: '#네이버블로그 #블로그마케팅 #AI글쓰기' },
  { id: 'meet', slides: [
    { type: 'cover', sub: '모임 총무 필수템', title: ['회비·참석', '{한 번에} 받는 법'], bubble: '카드 한 장이면 끝!', punch: '단톡방에 카드 하나만 올리세요 !!' },
    { type: 'point', n: 1, title: ['일시·장소·회비 {한 장에}'], body: ['송년회·동창회·산악회 모두'], emoji: '🥂' },
    { type: 'point', n: 2, title: ['[참석] 누르면 {명단}'], body: ['누가 오는지 한눈에'], emoji: '🙋' },
    { type: 'point', n: 3, title: ['{D-day}가 카드에'], body: ['모임 날까지 남은 날이 떠요'], emoji: '⏳' }, CTA],
    cap: '모임 총무님 필수템! 회비·참석 한 번에 받는 법 🥂\n일시·장소·회비를 카드 한 장에 담아 단톡방에 올리면 끝.\n[참석]을 누르면 명단이 모이고, 모임 날까지 D-day도 떠요.\n\n👉 프로필 링크에서 무료로 만들어 보세요', tags: '#모임공지 #송년회 #동창회 #총무' },
  { id: 'eodiya', slides: [
    { type: 'cover', title: ['보고 싶은 사람', '{한마디로} 부르세요'], img: I.eodiya, imgKind: 'phone', punch: '싸바 어디야로 마음을 전해요 !!' },
    { type: 'point', n: 1, title: ['{싸바?} 안부 전하기'], body: ['짧은 한마디도 카드로'], emoji: '🍒' },
    { type: 'point', n: 2, title: ['{여기야!} 위치 보내기'], body: ['지금 있는 곳을 네이버지도로'], emoji: '📍' },
    { type: 'point', n: 3, title: ['{놀자!} 친구 부르기'], body: ['단톡방에 바로 보내요'], emoji: '🎉' }, CTA],
    cap: '보고 싶은 사람, 한마디로 부르세요 🍒\n싸바? 안부 전하기 · 여기야! 위치 보내기 · 놀자! 친구 부르기\n카톡으로 바로 보내는 싸바 어디야.\n\n👉 프로필 링크에서 써 보세요', tags: '#싸바어디야 #안부 #위치공유' },
  { id: 'daehaeng', slides: [
    { type: 'cover', title: ['직접 만들 시간', '{없으시죠?}'], bubble: '싸바가 다 만들어 드려요!', punch: '홈페이지·카드·영상까지 !!' },
    { type: 'point', n: 1, title: ['{홈페이지}도'], body: ['사진·메뉴만 보내 주세요'], emoji: '🏠' },
    { type: 'point', n: 2, title: ['{카드뉴스·릴스}도'], body: ['가게에 맞게 만들어 드려요'], emoji: '🎬' },
    { type: 'point', n: 3, title: ['사장님은 {확인만}'], body: ['마음에 들면 그대로 올려요'], emoji: '👍' },
    { type: 'cta', title: ['바쁜 사장님은', '{DM} 주세요'], body: ['무엇이 필요하신지만 알려 주세요'], btn: 'DM 으로 문의하기', emoji: '📩', punch: '편하게 물어보세요 🙂' }],
    cap: '직접 만들 시간 없으시죠? 싸바가 만들어 드려요 🙌\n홈페이지·카드뉴스·릴스까지, 사진과 메뉴만 보내 주시면 가게에 맞게 만들어 드려요.\n사장님은 확인만 하세요.\n\n📩 DM으로 편하게 문의해 주세요', tags: '#홍보대행 #가게홍보 #소상공인마케팅' }
];
