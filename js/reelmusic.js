/* 싸바 무료 음악 200곡 (12-15 대표님 '100개, 가능하면 200개')
 * 파일이 없는 곡: 폰 안에서 악기 소리를 직접 만들어 연주한다. 남의 음원을 쓰지 않으므로 저작권 걱정이 없다.
 * 같은 곡은 언제 틀어도 같은 소리(곡마다 정해진 씨앗 숫자로 멜로디를 만든다).
 * SavaMusic.CATS / TRACKS / get(id) / bpm(id) / play(ac, id, dur, outs, vol) → 마스터 GainNode
 */
(function () {
  'use strict';
  var SC = [0, 2, 4, 5, 7, 9, 11];
  function deg(d) { return 12 * Math.floor(d / 7) + SC[((d % 7) + 7) % 7]; }
  function chordOf(d, sev) { var c = [deg(d), deg(d + 2), deg(d + 4)]; if (sev) c.push(deg(d + 6)); return c; }
  function rng(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var PROGS = [[0, 4, 5, 3], [5, 3, 0, 4], [0, 5, 3, 4], [3, 4, 2, 5], [1, 4, 0, 5], [0, 3, 0, 4], [3, 0, 4, 5], [0, 2, 3, 4], [0, 3, 5, 4], [5, 1, 3, 4], [5, 3, 4, 5], [0, 3, 4, 0]];

  // 분위기 묶음
  var CATS = [
    { id: 'pick', n: '⭐ 추천' }, { id: 'bright', n: '☀️ 밝고 신나게' }, { id: 'cafe', n: '☕ 카페·가게' }, { id: 'calm', n: '🌙 잔잔·감성' },
    { id: 'trend', n: '🔥 요즘 느낌' }, { id: 'korea', n: '🇰🇷 한국풍' }, { id: 'event', n: '🎉 행사·계절' }, { id: 'retro', n: '🕹️ 레트로·재미' }
  ];

  // 장르 20가지 × 10곡 = 200곡
  // dr: 16칸 북 패턴 k=쿵 s=탁 c=박수 h=찰랑 o=열린 찰랑 r=딱(테두리) z=쉐이커 j=장구 덩
  var G = [
    { id: 'pop', e: '☀️', n: '밝은 팝', cat: 'bright', bpm: [108, 124], progs: [0, 2, 8, 6], bass: 'eighth', comp: 'stab', leads: ['pluck', 'bell', 'saw'], dens: 0.7,
      dr: { k: 'x.....x.x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      t: ['햇살 가득 오픈', '오늘도 맑음', '기분 좋은 월요일', '반짝반짝 새 메뉴', '웃음 한 스푼', '산뜻한 아침', '손님 맞이 준비 끝', '팡팡 터지는 하루', '설레는 첫 방문', '해피 아워'] },
    { id: 'aco', e: '🎸', n: '어쿠스틱 기타', cat: 'cafe', bpm: [92, 110], progs: [0, 6, 8, 2], bass: 'root2', comp: 'strum', leads: ['whistle', 'pluck', 'flute'], dens: 0.55,
      dr: { k: 'x.......x.x.....', r: '....x.......x...', z: 'xxxxxxxxxxxxxxxx' },
      t: ['동네 산책길', '나무 테이블', '골목 끝 작은 가게', '주말 브런치', '창가 자리', '따뜻한 손편지', '바람 부는 테라스', '자전거 타고 가요', '포근한 오후', '시골 장날'] },
    { id: 'uke', e: '🌼', n: '우쿨렐레', cat: 'bright', bpm: [100, 120], progs: [0, 6, 2, 5], bass: 'root2', comp: 'uke', leads: ['whistle', 'bell', 'marimba'], dens: 0.65,
      dr: { k: 'x.......x.......', c: '....x.......x...', z: 'x.x.x.x.x.x.x.x.' },
      t: ['소풍 가는 날', '꼬마 손님 환영', '룰루랄라', '노란 우산', '간식 시간', '병아리 산책', '알록달록 풍선', '콧노래 한 소절', '방긋방긋', '토닥토닥'] },
    { id: 'lofi', e: '☕', n: '로파이', cat: 'cafe', bpm: [72, 86], progs: [3, 4, 1, 9], bass: 'lofi', comp: 'epiano', leads: ['epiano', 'flute', 'bell'], dens: 0.45, sev: 1, sw: 0.12, lp: 1300,
      dr: { k: 'x......x..x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      t: ['비 오는 오후', '라떼 한 잔', '공부하는 밤', '빈티지 라디오', '창밖 빗소리', '느린 일요일', '책장 넘기는 소리', '새벽 세 시', '따뜻한 머그컵', '하루 끝 휴식'] },
    { id: 'jazz', e: '🎷', n: '재즈 카페', cat: 'cafe', bpm: [104, 130], progs: [4, 3, 9, 1], bass: 'walk', comp: 'jazz', leads: ['sax', 'epiano', 'vibe'], dens: 0.55, sev: 1, sw: 0.33,
      dr: { h: 'x..xx..xx..xx..x', k: 'x.......x.......', r: '....x.......x...' },
      t: ['와인 바의 밤', '스윙 스윙', '골목 재즈 바', '디저트 타임', '선셋 칵테일', '그랜드 오픈 파티', '모던 다이닝', '뉴욕 한 조각', '부드러운 저녁', '치즈 플래터'] },
    { id: 'bossa', e: '🌴', n: '보사노바', cat: 'cafe', bpm: [118, 136], progs: [4, 3, 0, 9], bass: 'bossa', comp: 'bossa', leads: ['flute', 'epiano', 'vibe'], dens: 0.45, sev: 1,
      dr: { r: 'x..x..x...x..x..', k: 'x..x....x..x....', z: 'xxxxxxxxxxxxxxxx' },
      t: ['해변 카페', '레몬 에이드', '오후 세 시 햇살', '여름 샐러드', '살랑살랑', '파라솔 아래', '브라질 원두', '휴가 계획', '시원한 바람', '느긋한 점심'] },
    { id: 'city', e: '🌃', n: '시티팝', cat: 'trend', bpm: [100, 116], progs: [3, 4, 1, 9], bass: 'eighth', comp: 'stab', leads: ['saw', 'epiano', 'brass'], dens: 0.6, sev: 1,
      dr: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      t: ['한강 드라이브', '네온 사인', '금요일 밤', '도시의 불빛', '퇴근길 플레이리스트', '레트로 감성', '야경 맛집', '1988 여름', '루프탑 바', '밤 산책'] },
    { id: 'house', e: '🪩', n: '하우스 댄스', cat: 'trend', bpm: [118, 126], progs: [5, 1, 10, 9], bass: 'off', comp: 'house', leads: ['saw', 'pluck', 'bell'], dens: 0.5, sev: 1,
      dr: { k: 'x...x...x...x...', c: '....x.......x...', o: '..x...x...x...x.', h: 'xxxxxxxxxxxxxxxx' },
      t: ['오픈 런', '파티 타임', '쇼핑 데이', '빅 세일 시작', '불금 클럽', '반짝 이벤트', '팝업 스토어', '런웨이', '새 시즌 도착', '두근두근 비트'] },
    { id: 'hip', e: '🎤', n: '힙합 비트', cat: 'trend', bpm: [86, 96], progs: [5, 9, 1, 10], bass: 'hip', comp: 'epiano', leads: ['epiano', 'bell', 'flute'], dens: 0.4, sev: 1, sw: 0.18,
      dr: { k: 'x......x.xx.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      t: ['스트리트 패션', '스니커즈', '골목 그래피티', '편집숍', '힙한 동네', '바이브 체크', '헤드폰 끼고', '오늘의 코디', '쿨한 사장님', '크루 모집'] },
    { id: 'trap', e: '💎', n: '트랩', cat: 'trend', vol: 0.6, bpm: [70, 78], progs: [5, 10, 1, 9], bass: '808', comp: 'pad', leads: ['bell', 'pluck', 'flute'], dens: 0.35,
      dr: { k: 'x......x..x.....', c: '........x.......', h: 'xxxxxxxxxxxxxxxx', roll: 1 },
      t: ['럭셔리 무드', '블랙 라벨', '한정판', '골드 에디션', '밤의 도시', '프리미엄 라인', '시크한 하루', '다이아몬드', '센 언니 스타일', 'VIP 초대'] },
    { id: 'disco', e: '🕺', n: '디스코 펑키', cat: 'retro', bpm: [108, 120], progs: [5, 1, 0, 9], bass: 'disco', comp: 'funk', leads: ['brass', 'saw', 'square'], dens: 0.6, sev: 1,
      dr: { k: 'x...x...x...x...', s: '....x.......x...', o: '..x...x...x...x.', h: 'x.x.x.x.x.x.x.x.' },
      t: ['미러볼', '토요일 밤', '롤러장 데이트', '복고 파티', '흥 폭발', '7080 감성', '반짝이 재킷', '춤추는 사장님', '오락실 앞', '레트로 축제'] },
    { id: 'chip', e: '🕹️', n: '8비트 게임', cat: 'retro', bpm: [120, 140], progs: [0, 2, 1, 6], bass: 'chip', comp: 'arp', leads: ['square', 'square2'], dens: 0.75,
      dr: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.' },
      t: ['레벨 업', '보너스 스테이지', '코인 획득', '스타트 버튼', '하이 스코어', '보스전', '파워 업', '퀘스트 완료', '아이템 상점', '1P 준비'] },
    { id: 'trot', e: '🎺', n: '트로트', cat: 'korea', bpm: [120, 136], progs: [5, 10, 7, 11], bass: 'trot', comp: 'trot', leads: ['brass', 'square', 'sax'], dens: 0.65,
      dr: { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
      t: ['효도 잔치', '어머니 손맛', '장터 한마당', '노래 교실', '동네 잔치', '흥부자', '어깨춤 덩실', '추억의 다방', '고향 가는 길', '관광버스'] },
    { id: 'gugak', e: '🪘', n: '국악 퓨전', cat: 'korea', bpm: [84, 100], progs: [0, 5, 3, 11], bass: 'root2', comp: 'pad', leads: ['gayageum', 'daegeum'], dens: 0.5, penta: 1,
      dr: { j: 'x.....x...x.....', r: '..x.x...x...x.x.', k: 'x.......x.......' },
      t: ['한옥 카페', '전통 찻집', '한복 나들이', '떡집 오픈', '궁궐 산책', '정갈한 한상', '설날 아침', '추석 보름달', '장인의 손길', '고즈넉한 마당'] },
    { id: 'piano', e: '🎹', n: '감성 피아노', cat: 'calm', vol: 1.8, bpm: [64, 80], progs: [0, 1, 2, 3], bass: 'none', comp: 'piano', leads: ['piano'], dens: 0.4, nodrum: 1,
      dr: {},
      t: ['첫눈 오는 날', '고마운 마음', '오래된 사진', '엄마의 부엌', '편지 한 장', '조용한 새벽', '꽃이 피는 계절', '그리운 골목', '토닥이는 밤', '감사 인사'] },
    { id: 'amb', e: '🌙', n: '잔잔한 공기', cat: 'calm', vol: 1.5, bpm: [60, 72], progs: [3, 0, 9, 6], bass: 'pad', comp: 'pad', leads: ['bell', 'flute'], dens: 0.3, nodrum: 1, sev: 1, lp: 1600,
      dr: {},
      t: ['숲속 아침', '스파 휴식', '요가 시간', '별 보는 밤', '물결 소리', '명상', '안개 낀 호수', '포근한 이불', '천천히 숨쉬기', '꽃잎 날리는 길'] },
    { id: 'ballad', e: '💗', n: '발라드', cat: 'calm', bpm: [68, 80], progs: [0, 3, 1, 8], bass: 'pad', comp: 'piano', leads: ['piano', 'flute', 'strings'], dens: 0.45,
      dr: { k: 'x.......x.......', r: '....x.......x...' },
      t: ['프러포즈', '결혼기념일', '졸업 축하', '오랜 친구', '다시 만난 날', '고백하는 날', '추억 앨범', '가족 사진', '돌잔치', '은사님께'] },
    { id: 'xmas', e: '🎄', n: '크리스마스', cat: 'event', bpm: [110, 128], progs: [0, 6, 2, 11], bass: 'root2', comp: 'stab', leads: ['bell', 'glock'], dens: 0.65,
      dr: { k: 'x...x...x...x...', s: '....x.......x...', z: 'xxxxxxxxxxxxxxxx' },
      t: ['산타 할인', '눈 내리는 거리', '트리 점등', '선물 포장', '연말 파티', '케이크 예약', '징글 세일', '홀리데이', '따뜻한 코코아', '새해 카운트다운'] },
    { id: 'march', e: '📣', n: '응원·행진', cat: 'event', bpm: [112, 124], progs: [0, 6, 11, 2], bass: 'root2', comp: 'stab', leads: ['brass', 'glock'], dens: 0.6,
      dr: { k: 'x...x...x...x...', s: 'x.xxx.x.x.xxx.x.' },
      t: ['운동회', '개업 축하', '파이팅', '합격 기원', '체육대회', '응원 단장', '승리의 행진', '수능 대박', '1등 가게', '창립 기념일'] },
    { id: 'trop', e: '🏝️', n: '여름 트로피컬', cat: 'event', bpm: [98, 110], progs: [5, 1, 0, 9], bass: 'dembow', comp: 'stab', leads: ['steel', 'marimba', 'pluck'], dens: 0.6,
      dr: { k: 'x...x...x...x...', s: '...x..x....x..x.', z: 'x.x.x.x.x.x.x.x.' },
      t: ['빙수 개시', '수박 화채', '바닷가 여행', '여름 세일', '물놀이', '망고 스무디', '휴가철', '해변 파티', '시원한 냉면', '썸머 이벤트'] }
  ];

  // 원래 있던 8곡(⭐ 추천)
  var BASIC = [
    { id: 'bright', n: '☀️ 밝게', bpm: 100 }, { id: 'calm', n: '🌙 잔잔하게', bpm: 72 }, { id: 'up', n: '🎉 신나게', bpm: 118 }, { id: 'lofi', n: '☕ 카페 로파이', bpm: 80 },
    { id: 'citypop', n: '🌃 시티팝', bpm: 108 }, { id: 'trot', n: '🎺 트로트풍', bpm: 130 }, { id: 'piano', n: '🎹 감성 피아노', bpm: 72 }, { id: 'retro', n: '🕹️ 8비트', bpm: 124 }
  ];

  var TRACKS = [], BY = {};
  BASIC.forEach(function (b) { var t = { id: b.id, n: b.n, cat: 'pick', bpm: b.bpm, basic: 1 }; TRACKS.push(t); BY[t.id] = t; });
  G.forEach(function (g, gi) {
    g.t.forEach(function (title, i) {
      var seed = (gi + 1) * 7919 + i * 104729, r = rng(seed);
      var t = {
        id: g.id + '-' + (i + 1), n: g.e + ' ' + title, cat: g.cat, genre: g.n, g: g, seed: seed,
        bpm: Math.round(g.bpm[0] + (g.bpm[1] - g.bpm[0]) * ((i * 37) % 10) / 9),
        key: [0, 2, -3, 5, -1, 3, -5, 1, 4, -2][(i + gi) % 10],
        prog: PROGS[g.progs[i % g.progs.length]],
        lead: g.leads[(i + Math.floor(r() * 3)) % g.leads.length]
      };
      TRACKS.push(t); BY[t.id] = t;
    });
  });
  // ⭐ 추천에 장르마다 대표곡 1개씩 더
  var PICKS = G.map(function (g) { return g.id + '-1'; });

  function play(ac, id, dur, outs, MV) {
    var T = BY[id]; if (!T || !T.g) return null;
    var g = T.g, r = rng(T.seed), bpm = T.bpm, beat = 60 / bpm, st = beat / 4, bar = beat * 4, t0 = ac.currentTime + 0.08;
    var sw = g.sw || 0;
    function at16(b, s) { return t0 + b * bar + s * st + (s % 2 ? sw * st : 0); }
    var master = ac.createGain(); master.gain.setValueAtTime(0.0001, t0); master.gain.exponentialRampToValueAtTime(MV, t0 + 0.5);
    master.gain.setValueAtTime(MV, t0 + Math.max(0.6, dur - 1.4)); master.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.15;
    comp.connect(master); outs.forEach(function (o) { master.connect(o); });
    var bus = ac.createGain(); bus.gain.value = g.vol || 1; bus.connect(comp);
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = g.lp || 3200; lp.connect(bus);
    var nz = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate), nd = nz.getChannelData(0), nr = rng(T.seed + 1);
    for (var j = 0; j < nd.length; j++) nd[j] = nr() * 2 - 1;
    var END = t0 + dur + 0.2;
    function F(n) { return 440 * Math.pow(2, (n - 69) / 12); }

    // ---- 악기 ----
    function osc(type, n, at, len, vol, att, dest, det) {
      var o = ac.createOscillator(), gg = ac.createGain(); o.type = type; o.frequency.value = F(n); if (det) o.detune.value = det;
      gg.gain.setValueAtTime(0.0001, at); gg.gain.exponentialRampToValueAtTime(vol, at + (att || 0.01)); gg.gain.exponentialRampToValueAtTime(0.0001, at + len);
      o.connect(gg); gg.connect(dest || lp); o.start(at); o.stop(at + len + 0.05); return o;
    }
    function inst(name, n, at, len, v) {
      if (at > END) return;
      switch (name) {
        case 'pluck': osc('triangle', n, at, Math.min(len, 0.5) + 0.15, 0.09 * v, 0.004); osc('sawtooth', n, at, 0.12, 0.02 * v, 0.003); break;
        case 'bell': osc('sine', n + 12, at, 0.9, 0.06 * v, 0.003); osc('sine', n + 31.5, at, 0.25, 0.015 * v, 0.002); break;
        case 'glock': osc('sine', n + 24, at, 0.7, 0.05 * v, 0.002); osc('sine', n + 36, at, 0.2, 0.015 * v, 0.002); break;
        case 'saw': osc('sawtooth', n, at, len * 0.95, 0.03 * v, 0.01, null, -6); osc('sawtooth', n, at, len * 0.95, 0.03 * v, 0.01, null, 6); break;
        case 'square': osc('square', n + 12, at, len * 0.85, 0.028 * v, 0.003); break;
        case 'square2': osc('square', n + 12, at, len * 0.6, 0.024 * v, 0.003); osc('triangle', n + 24, at, len * 0.4, 0.03 * v, 0.003); break;
        case 'whistle': osc('sine', n + 12, at, len * 0.9 + 0.05, 0.07 * v, 0.04); break;
        case 'flute': var fo = osc('sine', n + 12, at, len + 0.1, 0.07 * v, 0.07); osc('triangle', n + 12, at, len + 0.1, 0.015 * v, 0.08);
          if (len > 0.3) { var lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 5; lg.gain.value = 9; lfo.connect(lg); lg.connect(fo.detune); lfo.start(at + 0.15); lfo.stop(at + len + 0.1); } break;
        case 'daegeum': var dg = osc('sine', n + 12, at, len + 0.2, 0.075 * v, 0.1); dg.frequency.setValueAtTime(F(n + 11), at); dg.frequency.linearRampToValueAtTime(F(n + 12), at + 0.12);
          osc('triangle', n + 12, at, len + 0.2, 0.012 * v, 0.12); break;
        case 'gayageum': var gy = osc('triangle', n, at, 0.9, 0.1 * v, 0.003); gy.frequency.setValueAtTime(F(n), at); gy.frequency.setValueAtTime(F(n), at + 0.25); gy.frequency.linearRampToValueAtTime(F(n + 0.6), at + 0.4); gy.frequency.linearRampToValueAtTime(F(n), at + 0.6);
          osc('sawtooth', n, at, 0.08, 0.025 * v, 0.002); break;
        case 'epiano': osc('sine', n, at, Math.max(len, 0.4) + 0.3, 0.07 * v, 0.006); osc('sine', n + 12, at, 0.25, 0.02 * v, 0.003); break;
        case 'vibe': osc('sine', n + 12, at, 1.0, 0.06 * v, 0.004); osc('sine', n + 24, at, 0.3, 0.01 * v, 0.003); break;
        case 'piano': osc('triangle', n, at, Math.max(len, 0.6) + 0.8, 0.075 * v, 0.004); osc('sine', n + 12, at, 0.5, 0.02 * v, 0.003); break;
        case 'sax': var sx = osc('sawtooth', n, at, len * 0.9 + 0.05, 0.03 * v, 0.03); osc('square', n, at, len * 0.9 + 0.05, 0.012 * v, 0.03); sx.frequency.setValueAtTime(F(n - 0.5), at); sx.frequency.linearRampToValueAtTime(F(n), at + 0.06); break;
        case 'brass': osc('sawtooth', n, at, len * 0.9 + 0.05, 0.035 * v, 0.025); osc('sawtooth', n + 12, at, len * 0.6, 0.01 * v, 0.03); break;
        case 'strings': osc('sawtooth', n, at, len + 0.3, 0.022 * v, 0.18, null, -8); osc('sawtooth', n, at, len + 0.3, 0.022 * v, 0.18, null, 8); break;
        case 'steel': osc('sine', n + 12, at, 0.45, 0.07 * v, 0.003); osc('sine', n + 24, at, 0.2, 0.025 * v, 0.003); osc('sine', n + 19, at, 0.15, 0.012 * v, 0.003); break;
        case 'marimba': osc('sine', n + 12, at, 0.3, 0.09 * v, 0.002); osc('sine', n + 36, at, 0.05, 0.02 * v, 0.001); break;
        default: osc('triangle', n, at, len, 0.06 * v, 0.01);
      }
    }
    function kick(at, v) { if (at > END) return; var o = ac.createOscillator(), gg = ac.createGain(); o.frequency.setValueAtTime(130, at); o.frequency.exponentialRampToValueAtTime(42, at + 0.15); gg.gain.setValueAtTime(v, at); gg.gain.exponentialRampToValueAtTime(0.0001, at + 0.24); o.connect(gg); gg.connect(bus); o.start(at); o.stop(at + 0.26); }
    function nois(at, v, type, f, len, q) { if (at > END) return; var b = ac.createBufferSource(), fl = ac.createBiquadFilter(), gg = ac.createGain(); b.buffer = nz; fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q; gg.gain.setValueAtTime(0.0001, at); gg.gain.exponentialRampToValueAtTime(v, at + 0.003); gg.gain.exponentialRampToValueAtTime(0.0001, at + len); b.connect(fl); fl.connect(gg); gg.connect(bus); b.start(at, nr() * 0.2); b.stop(at + len + 0.02); }
    function drum(ch, at, acc) {
      switch (ch) {
        case 'k': kick(at, 0.5 * acc); break;
        case 's': nois(at, 0.24 * acc, 'bandpass', 1800, 0.14, 0.7); var so = ac.createOscillator(), sg = ac.createGain(); so.frequency.value = 190; sg.gain.setValueAtTime(0.12 * acc, at); sg.gain.exponentialRampToValueAtTime(0.0001, at + 0.08); so.connect(sg); sg.connect(bus); so.start(at); so.stop(at + 0.1); break;
        case 'c': nois(at, 0.28 * acc, 'bandpass', 1400, 0.16, 0.9); nois(at + 0.012, 0.18 * acc, 'bandpass', 1400, 0.12, 0.9); break;
        case 'h': nois(at, 0.06 * acc, 'highpass', 8000, 0.04); break;
        case 'o': nois(at, 0.07 * acc, 'highpass', 7000, 0.22); break;
        case 'r': nois(at, 0.12 * acc, 'bandpass', 3200, 0.04, 3); break;
        case 'z': nois(at, 0.04 * acc, 'highpass', 6000, 0.06); break;
        case 'j': kick(at, 0.35 * acc); nois(at, 0.12 * acc, 'bandpass', 420, 0.18, 2); break;
      }
    }

    // ---- 멜로디 만들기 (2마디 동기 → 반복·변형, 마지막은 으뜸음으로) ----
    var KEY = 60 + T.key, prog = T.prog, PENTA = [0, 1, 2, 4, 5];
    function chordAt(b) { return chordOf(prog[b % 4], g.sev); }
    var nb = Math.ceil(dur / bar) + 1, mel = [];
    function makeBar(b, ch) {
      var out = [], pos = 0, dens = g.dens;
      var tones = ch.map(function (x) { return x % 12; });
      while (pos < 16) {
        var len = r() < dens ? 2 : 4; if (pos % 4 === 0 && r() < 0.25) len = 6; if (pos + len > 16) len = 16 - pos;
        if (r() < 0.18 && pos > 0) { pos += len; continue; } // 쉼
        var strong = pos % 8 === 0, n;
        if (strong || r() < 0.55) n = ch[Math.floor(r() * ch.length)];
        else { var d = g.penta ? PENTA[Math.floor(r() * 5)] : Math.floor(r() * 7); n = deg(d); }
        if (g.penta && tones.indexOf(n % 12) < 0 && [0, 2, 4, 7, 9].indexOf(((n % 12) + 12) % 12) < 0) n = ch[0];
        out.push({ s: pos, l: len, n: n });
        pos += len;
      }
      return out;
    }
    var motif = [makeBar(0, chordAt(0)), makeBar(1, chordAt(1))];
    for (var b = 0; b < nb; b++) {
      var ch = chordAt(b), src = motif[b % 2], m;
      if (b % 4 >= 2 && b % 8 < 4) m = src.map(function (x) { return { s: x.s, l: x.l, n: x.n }; });
      else m = src;
      // 화음에 맞게 가까운 화음음으로 옮기기
      m = m.map(function (x) {
        var best = x.n, bd = 99; if (x.s % 8 === 0) ch.forEach(function (c) { var d2 = Math.abs(c - x.n); if (d2 < bd) { bd = d2; best = c; } });
        return { s: x.s, l: x.l, n: best };
      });
      if (b % 8 === 3 || b % 8 === 7) m = m.filter(function (x) { return x.s < 8; }).concat([{ s: 8, l: 8, n: b % 8 === 7 ? 0 : ch[0] }]);
      if (b % 4 === 1 && b > 2 && r() < 0.5) m = m.map(function (x, i) { return i === 0 ? { s: x.s, l: x.l, n: x.n + (x.n < 7 ? 2 : -2) } : x; });
      mel.push(m);
    }

    // ---- 연주 ----
    var LV = { pluck: 1, bell: 1, glock: 1, saw: 1, square: 1, square2: 1, whistle: 0.9, flute: 0.9, daegeum: 0.9, gayageum: 1, epiano: 1, vibe: 1, piano: 1, sax: 1, brass: 1, strings: 1, steel: 1, marimba: 1 };
    for (b = 0; b < nb; b++) {
      var bt = t0 + b * bar; if (bt > END) break;
      var c = chordAt(b), cr = c.map(function (x) { return x + KEY - 12; }), root = KEY - 24 + deg(prog[b % 4]) % 12;
      if (root < KEY - 30) root += 12;
      var intro = b === 0 && !g.nodrum;
      // 반주
      switch (g.comp) {
        case 'stab': [2, 6, 10, 14].forEach(function (s) { cr.forEach(function (n) { inst('pluck', n + 12, at16(b, s), st * 1.5, 0.35); }); }); break;
        case 'strum': [0, 3, 6, 8, 10, 12, 14].forEach(function (s, i) { cr.forEach(function (n, k) { osc('triangle', n + (k === 0 ? 0 : 12), at16(b, s) + k * 0.012, st * 3, i % 2 ? 0.02 : 0.03, 0.003); osc('sawtooth', n + 12, at16(b, s) + k * 0.012, 0.06, 0.006, 0.002); }); }); break;
        case 'uke': [0, 2, 3, 6, 8, 10, 11, 14].forEach(function (s) { cr.forEach(function (n, k) { osc('triangle', n + 12, at16(b, s) + k * 0.01, st * 1.6, 0.022, 0.002); }); }); break;
        case 'epiano': cr.forEach(function (n) { inst('epiano', n, bt, bar * 0.9, 0.4); }); [10].forEach(function (s) { cr.forEach(function (n) { inst('epiano', n, at16(b, s), st * 3, 0.25); }); }); break;
        case 'jazz': [3, 10].forEach(function (s, i) { cr.forEach(function (n) { inst('epiano', n, at16(b, s + (i ? 0 : 0)), st * 2, 0.33); }); }); break;
        case 'bossa': [0, 3, 6, 10, 13].forEach(function (s) { cr.forEach(function (n, k) { osc('triangle', n + 12, at16(b, s) + k * 0.008, st * 1.8, 0.02, 0.003); }); }); break;
        case 'house': [2, 6, 10, 14].forEach(function (s) { cr.forEach(function (n) { inst('saw', n + 12, at16(b, s), st * 1.2, 0.4); }); }); break;
        case 'funk': [0, 3, 6, 7, 10, 14].forEach(function (s) { cr.forEach(function (n) { osc('square', n + 12, at16(b, s), st * 0.7, 0.01, 0.002); }); }); break;
        case 'trot': [4, 12].forEach(function (s) { cr.forEach(function (n) { osc('square', n + 12, at16(b, s), st * 1.4, 0.015, 0.003); }); }); [6, 14].forEach(function (s) { cr.forEach(function (n) { osc('square', n + 12, at16(b, s), st * 1.2, 0.01, 0.003); }); }); break;
        case 'arp': for (var q = 0; q < 16; q++) osc('square', cr[q % cr.length] + 24, at16(b, q), st * 0.8, 0.012, 0.002); break;
        case 'piano': for (var a = 0; a < 8; a++) inst('piano', cr[[0, 1, 2, 1, 2, 1, 2, 1][a] % cr.length] + (a > 3 ? 12 : 0), at16(b, a * 2), st * 4, 0.55); break;
        case 'pad': cr.forEach(function (n) { inst('strings', n + 12, bt, bar * 0.98, 0.7); }); break;
      }
      // 베이스
      switch (g.bass) {
        case 'eighth': for (var e = 0; e < 8; e++) osc('triangle', root + (e % 2 && g.id !== 'pop' ? 12 : 0), at16(b, e * 2), st * 1.7, 0.13, 0.004); break;
        case 'root2': [0, 8].forEach(function (s, i) { osc('sine', root + (i ? 7 : 0), at16(b, s), beat * 1.6, 0.17, 0.005); }); break;
        case 'lofi': osc('sine', root, bt, beat * 1.8, 0.17, 0.02); osc('sine', root, at16(b, 10), beat * 1.2, 0.13, 0.02); break;
        case 'walk': var wl = [0, deg(prog[b % 4] + 2) - deg(prog[b % 4]), 7, (deg(prog[(b + 1) % 4]) - deg(prog[b % 4]) + 11) % 12 - (r() < 0.5 ? 0 : 12)];
          wl.forEach(function (iv, i) { osc('triangle', root + iv, at16(b, i * 4), beat * 0.9, 0.15, 0.004); osc('sine', root + iv, at16(b, i * 4), beat * 0.9, 0.08, 0.004); }); break;
        case 'bossa': [[0, 0], [6, 7], [8, 7], [14, 0]].forEach(function (p) { osc('sine', root + p[1], at16(b, p[0]), st * 1.8, 0.17, 0.005); }); break;
        case 'off': [2, 6, 10, 14].forEach(function (s) { osc('sawtooth', root, at16(b, s), st * 1.5, 0.05, 0.004); osc('sine', root, at16(b, s), st * 1.5, 0.14, 0.004); }); break;
        case 'hip': [[0, 0], [7, 0], [10, 7]].forEach(function (p) { osc('sine', root + p[1], at16(b, p[0]), st * 2.5, 0.2, 0.006); }); break;
        case '808': var bo = ac.createOscillator(), bg = ac.createGain(); bo.type = 'sine'; bo.frequency.setValueAtTime(F(root - 12 + 12), bt); bo.frequency.setValueAtTime(F(root), bt + beat * 1.75); bg.gain.setValueAtTime(0.0001, bt); bg.gain.exponentialRampToValueAtTime(0.3, bt + 0.01); bg.gain.exponentialRampToValueAtTime(0.05, bt + bar * 0.9); bg.gain.exponentialRampToValueAtTime(0.0001, bt + bar); bo.connect(bg); bg.connect(bus); bo.start(bt); bo.stop(bt + bar + 0.05); break;
        case 'disco': for (var e2 = 0; e2 < 8; e2++) osc('sawtooth', root + (e2 % 2 ? 12 : 0), at16(b, e2 * 2), st * 1.5, 0.05, 0.004), osc('sine', root + (e2 % 2 ? 12 : 0), at16(b, e2 * 2), st * 1.5, 0.12, 0.004); break;
        case 'chip': for (var e3 = 0; e3 < 8; e3++) osc('square', root + (e3 % 2 ? 12 : 0), at16(b, e3 * 2), st * 1.6, 0.035, 0.003); break;
        case 'trot': [0, 8].forEach(function (s, i) { osc('sine', root + (i ? 7 : 0), at16(b, s), beat * 0.9, 0.22, 0.005); }); break;
        case 'dembow': [0, 6, 8, 14].forEach(function (s, i) { osc('sine', root + (i % 2 ? 7 : 0), at16(b, s), st * 1.8, 0.18, 0.005); }); break;
        case 'pad': osc('sine', root, bt, bar * 1.02, 0.14, 0.3); break;
      }
      // 북
      if (!g.nodrum) Object.keys(g.dr).forEach(function (ch2) {
        if (ch2 === 'roll') return; var p = g.dr[ch2];
        if (intro && ch2 !== 'h' && ch2 !== 'z' && ch2 !== 'k') return;
        for (var s = 0; s < 16; s++) if (p[s] === 'x') drum(ch2, at16(b, s), s % 4 === 0 ? 1 : 0.8);
      });
      if (g.dr.roll && b % 2 === 1) for (var rr = 0; rr < 6; rr++) drum('h', at16(b, 12) + rr * st / 2, 0.7); // 트랩 찰랑 연타
      // 멜로디 (첫 마디는 반주만 — 잔잔한 곡은 바로)
      if (b === 0 && !g.nodrum && T.bpm > 90) continue;
      mel[b].forEach(function (x) { inst(T.lead, KEY + x.n, at16(b, x.s), x.l * st, LV[T.lead] || 1); });
    }
    return master;
  }

  window.SavaMusic = {
    CATS: CATS, TRACKS: TRACKS, PICKS: PICKS, GENRES: G,
    get: function (id) { return BY[id] || null; },
    bpm: function (id) { var t = BY[id]; return t ? t.bpm : 100; },
    has: function (id) { var t = BY[id]; return !!(t && t.g); },
    play: play
  };
})();
