# 모임 용도별 10장 시안 생성 (docs/designs/meet70/)
import html, json, os
OUT='/home/claude/ssaka-app/docs/designs/meet70'
E=html.escape
# ---------- 장식 SVG ----------
def svg(body,vb='0 0 100 100',cls='orn',st=''):
    return f'<svg class="{cls}" viewBox="{vb}" style="{st}" xmlns="http://www.w3.org/2000/svg">{body}</svg>'
O={
 'star':lambda c:svg(''.join(f'<path d="M{x} {y-6}l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="{c}" opacity="{o}"/>' for x,y,o in [(14,18,1),(84,12,.8),(70,40,.6),(26,62,.7),(90,74,.9),(50,8,.5),(8,88,.6)])),
 'fire':lambda c:svg(''.join(f'<g transform="translate({x} {y})" stroke="{c}" stroke-width="1.2" stroke-linecap="round">'+''.join(f'<line x1="0" y1="0" x2="{round(r*__import__("math").cos(a*0.785),1)}" y2="{round(r*__import__("math").sin(a*0.785),1)}"/>' for a in range(8))+'</g>' for x,y,r in [(25,25,12),(75,20,9),(60,55,7)])),
 'sun':lambda c:svg(f'<circle cx="50" cy="70" r="26" fill="{c}"/><g stroke="{c}" stroke-width="2">'+''.join(f'<line x1="50" y1="70" x2="{50+44*__import__("math").cos(3.1416+i*0.3927):.1f}" y2="{70+44*__import__("math").sin(3.1416+i*0.3927):.1f}" opacity=".45"/>' for i in range(9))+'</g><rect x="0" y="70" width="100" height="30" fill="var(--bg)"/>'),
 'pine':lambda c:svg(f'<g fill="none" stroke="{c}" stroke-width="1.6" stroke-linecap="round"><path d="M20 95 C24 70 30 50 46 30"/><path d="M46 30 c-10 2-18 0-24-6 M40 40 c-10 2-18 1-25-4 M34 52 c-9 3-17 3-23-1 M46 30 c8-6 18-8 28-6 M41 42 c9-4 18-5 27-2"/></g>'),
 'glass':lambda c:svg(f'<g fill="none" stroke="{c}" stroke-width="2" stroke-linejoin="round"><path d="M30 20h18l-2 22a7 7 0 0 1-14 0z"/><path d="M39 49v26M31 76h16"/><path d="M58 22h18l-2 22a7 7 0 0 1-14 0z" transform="rotate(14 67 40)"/><path d="M67 51v26M59 78h16" transform="rotate(14 67 60)"/></g><g fill="{c}"><circle cx="54" cy="12" r="2"/><circle cx="48" cy="6" r="1.4"/><circle cx="60" cy="6" r="1.2"/></g>'),
 'snow':lambda c:svg(''.join(f'<g transform="translate({x} {y}) scale({s})" stroke="{c}" stroke-width="1.4" stroke-linecap="round"><path d="M0-8V8M-7-4L7 4M-7 4L7-4"/></g>' for x,y,s in [(15,20,1),(80,15,.8),(60,45,.6),(30,70,.9),(88,80,1.1),(48,10,.5)])),
 'badge':lambda c:svg(f'<g fill="none" stroke="{c}" stroke-width="2"><path d="M50 8 L84 20 V48 C84 70 68 84 50 92 C32 84 16 70 16 48 V20 Z"/><path d="M50 16 L76 25 V48 C76 65 64 76 50 83 C36 76 24 65 24 48 V25 Z" stroke-width="1"/></g><text x="50" y="58" text-anchor="middle" font-size="24" font-weight="700" fill="{c}" font-family="Noto Serif CJK KR">順</text>'),
 'chalk':lambda c:svg(f'<g fill="none" stroke="{c}" stroke-width="1.5" stroke-linecap="round" opacity=".8"><path d="M10 80 q20-10 40 0 t40 0"/><path d="M70 15 l8 8 -22 22 -10 2 2-10z"/><circle cx="22" cy="24" r="8"/></g>'),
 'pencil':lambda c:svg(f'<g transform="rotate(-35 50 50)"><rect x="10" y="44" width="62" height="12" fill="{c}"/><path d="M72 44l16 6-16 6z" fill="#E8C9A0"/><path d="M84 48.5l4 1.5-4 1.5z" fill="#333"/><rect x="4" y="44" width="8" height="12" fill="#E79" /></g>'),
 'button':lambda c:svg(''.join(f'<g transform="translate(50 {y})"><circle r="9" fill="none" stroke="{c}" stroke-width="2"/><circle cx="-3" cy="-3" r="1.5" fill="{c}"/><circle cx="3" cy="-3" r="1.5" fill="{c}"/><circle cx="-3" cy="3" r="1.5" fill="{c}"/><circle cx="3" cy="3" r="1.5" fill="{c}"/></g>' for y in [18,50,82])),
 'ridge':lambda c:svg(f'<path d="M0 80 L18 52 L28 62 L46 30 L60 50 L70 40 L100 78 V100 H0Z" fill="{c}" opacity=".9"/><path d="M0 88 L22 66 L40 78 L62 56 L80 70 L100 60 V100 H0Z" fill="{c}" opacity=".5"/><path d="M46 30 L52 39 L48 38 L44 41Z" fill="#fff"/>'),
 'contour':lambda c:svg(''.join(f'<ellipse cx="{58+i}" cy="{48-i*0.5}" rx="{8+i*7}" ry="{5+i*5}" fill="none" stroke="{c}" stroke-width=".9" opacity="{1-i*0.11}" transform="rotate(-18 58 48)"/>' for i in range(7))),
 'trees':lambda c:svg(''.join(f'<path d="M{x} {y} l-{w} {h} h{w*2}z M{x} {y+h*0.45} l-{w*1.2} {h} h{w*2.4}z" fill="{c}" opacity="{o}"/>' for x,y,w,h,o in [(20,40,7,22,1),(36,50,6,18,.75),(78,34,8,26,1),(62,52,5,16,.6)])),
 'peak':lambda c:svg(f'<path d="M10 85 L42 25 L56 50 L66 38 L92 85Z" fill="none" stroke="{c}" stroke-width="2" stroke-linejoin="round"/><path d="M42 25 L50 40 L44 38 L38 44 L35 38Z" fill="{c}"/>'),
 'compass':lambda c:svg(f'<circle cx="50" cy="50" r="34" fill="none" stroke="{c}" stroke-width="1.5"/><circle cx="50" cy="50" r="28" fill="none" stroke="{c}" stroke-width=".7"/><path d="M50 18 L56 50 L50 82 L44 50Z" fill="{c}"/><path d="M50 18 L56 50 L44 50Z" fill="#C3262C"/><text x="50" y="13" text-anchor="middle" font-size="9" fill="{c}">N</text>'),
 'flag':lambda c:svg(f'<ellipse cx="50" cy="86" rx="30" ry="6" fill="{c}" opacity=".25"/><ellipse cx="50" cy="86" rx="6" ry="2" fill="#222"/><line x1="50" y1="86" x2="50" y2="14" stroke="{c}" stroke-width="2"/><path d="M50 14 L80 24 L50 34Z" fill="#D7263D"/><circle cx="36" cy="82" r="3.5" fill="#fff" stroke="#999" stroke-width=".6"/>'),
 'dimple':lambda c:svg(f'<circle cx="50" cy="50" r="40" fill="#fff" stroke="{c}" stroke-width="1"/>'+''.join(f'<circle cx="{50+r*__import__("math").cos(a)}" cy="{50+r*__import__("math").sin(a)}" r="3" fill="{c}" opacity=".18"/>' for r in [0,12,24,34] for a in [i*6.283/max(1,int(r/4)) for i in range(max(1,int(r/4)))])),
 'stripe':lambda c:svg(''.join(f'<rect x="{i*20}" y="0" width="10" height="100" fill="{c}" opacity=".12"/>' for i in range(5))),
 'tee':lambda c:svg(f'<path d="M44 40h12l-3 6v40h-6V46z" fill="{c}"/><circle cx="50" cy="30" r="12" fill="#fff" stroke="{c}" stroke-width="1"/>'),
 'table':lambda c:svg(f'<circle cx="50" cy="50" r="22" fill="none" stroke="{c}" stroke-width="2"/>'+''.join(f'<circle cx="{50+36*__import__("math").cos(i*0.785)}" cy="{50+36*__import__("math").sin(i*0.785)}" r="7" fill="{c}" opacity=".85"/>' for i in range(8))),
 'flower':lambda c:svg(''.join(f'<g transform="translate({x} {y}) scale({s})">'+''.join(f'<ellipse cx="0" cy="-9" rx="6" ry="9" fill="{c}" opacity=".55" transform="rotate({a})"/>' for a in range(0,360,72))+f'<circle r="4" fill="#F2C14E"/></g>' for x,y,s in [(18,22,1),(82,30,.8),(30,80,.7),(78,82,1.1)])),
 'village':lambda c:svg(f'<path d="M0 70 Q25 50 50 62 T100 55 V100 H0Z" fill="{c}" opacity=".35"/><g fill="{c}"><path d="M20 70 l10-9 10 9v14H20z"/><path d="M50 72 l12-10 12 10v14H50z"/><path d="M16 71 q14-12 28 0" fill="none" stroke="{c}" stroke-width="2"/></g>'),
 'cup':lambda c:svg(f'<g fill="none" stroke="{c}" stroke-width="2"><path d="M26 44h36v14a18 18 0 0 1-36 0z"/><path d="M62 48h6a6 6 0 0 1 0 12h-6"/><path d="M20 80h50"/><path d="M36 36c-3-5 3-7 0-12M46 36c-3-5 3-7 0-12"/></g>'),
 'cal':lambda c:svg(f'<rect x="16" y="22" width="68" height="62" rx="6" fill="none" stroke="{c}" stroke-width="2"/><rect x="16" y="22" width="68" height="14" rx="6" fill="{c}"/><g fill="{c}" opacity=".5">'+''.join(f'<rect x="{22+(i%5)*12}" y="{42+(i//5)*12}" width="8" height="7" rx="1.5"/>' for i in range(15))+f'</g><rect x="58" y="54" width="8" height="7" rx="1.5" fill="#C3262C"/><line x1="32" y1="16" x2="32" y2="28" stroke="{c}" stroke-width="3"/><line x1="68" y1="16" x2="68" y2="28" stroke="{c}" stroke-width="3"/>'),
 'clock':lambda c:svg(f'<circle cx="50" cy="50" r="34" fill="none" stroke="{c}" stroke-width="2.5"/>'+''.join(f'<line x1="50" y1="20" x2="50" y2="25" stroke="{c}" stroke-width="2" transform="rotate({i*30} 50 50)"/>' for i in range(12))+f'<path d="M50 50V30M50 50l14 8" stroke="{c}" stroke-width="3" stroke-linecap="round"/>'),
 'leaf':lambda c:svg(''.join(f'<path d="M0 0 C10 -14 26 -14 34 0 C26 14 10 14 0 0Z M0 0 H30" fill="{c}" opacity="{o}" stroke="{c}" stroke-width=".6" transform="translate({x} {y}) rotate({r})"/>' for x,y,r,o in [(10,20,20,.9),(60,10,60,.6),(14,70,-30,.7),(62,74,-60,.85)])),
 'check':lambda c:svg(f'<circle cx="50" cy="50" r="34" fill="{c}" opacity=".15"/><path d="M32 52l12 12 24-26" fill="none" stroke="{c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'),
 'grid':lambda c:svg(''.join(f'<line x1="{i*10}" y1="0" x2="{i*10}" y2="100" stroke="{c}" stroke-width=".4" opacity=".35"/><line x1="0" y1="{i*10}" x2="100" y2="{i*10}" stroke="{c}" stroke-width=".4" opacity=".35"/>' for i in range(11))),
 'mic':lambda c:svg(f'<rect x="40" y="14" width="20" height="40" rx="10" fill="{c}"/><path d="M30 44a20 20 0 0 0 40 0" fill="none" stroke="{c}" stroke-width="3"/><path d="M50 64v16M38 82h24" stroke="{c}" stroke-width="3"/>'),
 'geo':lambda c:svg(f'<circle cx="28" cy="30" r="20" fill="{c}" opacity=".9"/><rect x="50" y="46" width="40" height="40" fill="{c}" opacity=".45"/><path d="M14 90 L36 56 L58 90Z" fill="{c}" opacity=".65"/>'),
 'laurel':lambda c:svg(f'<g fill="none" stroke="{c}" stroke-width="1.4"><path d="M50 88 C28 82 16 64 18 40"/><path d="M50 88 C72 82 84 64 82 40"/></g><g fill="{c}">'+''.join(f'<ellipse cx="{x}" cy="{y}" rx="2.6" ry="5.5" transform="rotate({r} {x} {y})"/>' for x,y,r in [(19,44,-20),(22,57,-40),(30,69,-60),(40,79,-75),(81,44,20),(78,57,40),(70,69,60),(60,79,75)])+'</g>'),
}
# ---------- 레이아웃 10가지 ----------
FF={'sans':"'Noto Sans CJK KR',sans-serif",'serif':"'Noto Serif CJK KR',serif",'hand':"'Nanum Pen Script','Gaegu',cursive",'black':"'Black Han Sans','Noto Sans CJK KR',sans-serif",'script':"'Great Vibes',cursive"}
def info(ex,mode='rows'):
    rows=[('일시',ex['date']),('장소',ex['place']),('회비',ex['fee'])]
    if mode=='line': return '<div class="iline">'+'<br>'.join(f'{E(v)}' for k,v in rows)+'</div>'
    return '<div class="irows">'+''.join(f'<div class="ir"><b>{k}</b><span>{E(v)}</span></div>' for k,v in rows)+'</div>'
def btns(): return '<div class="bts"><span class="b1">🙋 참석할게요</span><span class="b2">📋 명단 ›</span></div>'
def photo(src,cls='ph'): return f'<div class="{cls}" style="background-image:url(../../../img/ex/{src})"></div>' if src else ''
def greet(ex): return '<div class="gr">'+'<br>'.join(E(l) for l in ex['greet'].split('\n'))+'</div>'
def L(kind,p,ex):
    t=E(ex['title']).replace('\n','<br>'); o=O[p['orn']](p.get('oc',p['acc'])) if p.get('orn') else ''
    h=E(p.get('head',''))
    if kind=='formal': return f'<div class="lay formal"><i class="fr1"></i><i class="fr2"></i><div class="crest">{O[p.get("crest","laurel")](p["acc"])}</div>{greet(ex)}<div class="tt">{t}</div><div class="dv">◆</div>{info(ex,"line")}<div class="rsvp">R · S · V · P</div>{btns()}</div>'
    if kind=='banner': return f'<div class="lay banner">{photo(p["photo"],"ph bn")}<div class="hd">{h}</div><div class="tt">{t}</div><div class="rule"></div>{greet(ex)}{info(ex)}{btns()}</div>'
    if kind=='date': return f'<div class="lay date"><div class="hd">{h}</div><div class="big"><span class="mo">{p.get("mo","DEC")}</span><span class="dd">{p.get("dd","19")}</span><span class="wd">{p.get("wd","SAT · 6PM")}</span></div><div class="tt">{t}</div>{greet(ex)}{info(ex)}{btns()}<div class="ornc">{o}</div></div>'
    if kind=='ticket': return f'<div class="lay ticket"><div class="tk"><div class="tkh"><span>{h}</span><span>No. 0019</span></div><div class="tt">{t}</div>{info(ex)}<div class="perf"></div><div class="stub"><span>ADMIT ONE</span><span class="bc"></span></div></div>{greet(ex)}{btns()}</div>'
    if kind=='poster': return f'<div class="lay poster"><div class="blk"><div class="hd">{h}</div><div class="tt">{t}</div><div class="ornp">{o}</div></div>{greet(ex)}{info(ex)}{btns()}</div>'
    if kind=='frame': return f'<div class="lay frame"><div class="o1">{o}</div><div class="o2">{o}</div><div class="hd">{h}</div><div class="tt">{t}</div>{greet(ex)}{info(ex,"line")}{btns()}</div>'
    if kind=='paper': return f'<div class="lay paper"><div class="tape"></div>{photo(p.get("photo"),"ph pol")}<div class="hd">{h}</div><div class="tt">{t}</div>{greet(ex)}{info(ex)}{btns()}<div class="ornq">{o}</div></div>'
    if kind=='dark': return f'<div class="lay dark"><div class="ornd">{o}</div><div class="hd">{h}</div><div class="tt">{t}</div><div class="rule"></div>{greet(ex)}{info(ex)}{btns()}</div>'
    if kind=='notice': return f'<div class="lay notice"><div class="bar"><span>{h}</span><span class="ic">{o}</span></div><div class="tt">{t}</div>{greet(ex)}<ol class="nl"><li><b>일시</b> {E(ex["date"])}</li><li><b>장소</b> {E(ex["place"])}</li><li><b>회비</b> {E(ex["fee"])}</li></ol>{btns()}</div>'
    if kind=='arch': return f'<div class="lay arch">{photo(p["photo"],"ph ar") if p.get("photo") else "<div class=\"ph ar ao\">"+o+"</div>"}<div class="hd">{h}</div><div class="tt">{t}</div>{greet(ex)}{info(ex)}{btns()}</div>'
    raise Exception(kind)
# ---------- 용도별 예시 글 ----------
EX={
 'ye':dict(title='순천중고 동창회\n2026 송년의 밤',greet='한 해 동안 고마웠습니다\n따뜻한 저녁 함께해요',date='12월 19일 (토) 오후 6시',place='압구정 순천만',fee='5만 원'),
 'al':dict(title='순천중고 32회\n동창회',greet='보고 싶은 얼굴들\n오랜만에 다 같이 모입시다',date='12월 12일 (토) 오후 5시',place='순천 연향동 싸바홀',fee='3만 원'),
 'mt':dict(title='재경순천중·고\n동문산악회 12월 정기산행',greet='겨울 북한산, 천천히 함께 걸어요',date='12월 13일 (일) 오전 8시 30분',place='구파발역 2번 출구',fee='2만 원 (점심 포함)'),
 'gf':dict(title='순천중고 골프회\n12월 정기 라운딩',greet='한 해 마무리 라운딩입니다\n시상·만찬도 준비했어요',date='12월 6일 (일) 오전 7시 티업',place='싸바 컨트리클럽',fee='그린피 각자 · 만찬 3만 원'),
 'fr':dict(title='순천 향우회\n송년 친목 모임',greet='고향 친구들과 정 나누는 자리\n편하게 오세요',date='12월 20일 (일) 오후 12시',place='싸바 한정식',fee='3만 원'),
 'rg':dict(title='싸바 독서회\n12월 월례 모임',greet='이달의 책 · 한 해 돌아보기',date='매월 셋째 주 목요일 오후 7시',place='카페 싸바 2층',fee='1만 원'),
 'ws':dict(title='2026 정기총회\n& 신년 워크숍',greet='한 해 사업 보고와 임원 선출\n꼭 참석 부탁드립니다',date='1월 10일 (토) 오후 2시',place='싸바 컨벤션 3층',fee='무료 (식사 제공)'),
}
USES=[('ye','🥂 송년회·신년회'),('al','🎓 동창회·동문회'),('mt','⛰️ 산악회·트레킹'),('gf','⛳ 골프 모임'),('fr','🤝 친목·계모임·향우회'),('rg','📅 정기 모임·월례회'),('ws','🎤 워크숍·세미나·총회')]
P=lambda bg,ink,acc,sub,paper='#fff',**k:dict(bg=bg,ink=ink,acc=acc,sub=sub,paper=paper,**k)
# 각 용도 10칸: (이름, 레이아웃, 글꼴, 팔레트, 참고 자료, 가져온 비율·특징)  · 'old:N' = 이미 있는 템플릿
T={
'ye':[('old:1','와인 장미 · 갈라 디너'),('old:7','왕실 초청장'),('old:8','금빛 리본'),('old:9','붉은 선화'),('old:10','봉투 초대장'),
 ('별빛 밤','dark','serif',P('#14213D','#F6EEDC','#D9B77A','#C9D3E6',orn='star',head='YEAR-END PARTY'),'연말 갈라 포스터(남색+금 별)','제목 30 명조·나머지 13 이하, 금 1색 포인트, 별 장식은 위 1/3에만'),
 ('새해 해돋이','date','sans',P('#FFF4E6','#3A1E08','#E2582B','#8A4A1E',orn='sun',head='HAPPY NEW YEAR',mo='JAN',dd='09',wd='FRI · 7PM'),'신년 달력형 카드(날짜 크게)','날짜 숫자 64(제목의 2배)·제목 22, 해 그림은 날짜 뒤 30% 투명'),
 ('한지 송죽','frame','serif',P('#F4EFE3','#2B2B2B','#2F5D50','#555',orn='pine',head='謹賀新年'),'전통 한지 연하장(붓·소나무)','한지 바탕+먹색, 소나무 선화 두 모서리, 가운데 맞춤·세로 여백 크게'),
 ('샴페인 건배','poster','black',P('#111','#fff','#E9C766','#ccc',orn='glass',head='CHEERS 2026'),'샴페인 파티 포스터(검정·금)','위 55% 큰 색 블록에 굵은 제목 34, 아래 흰 칸에 정보 — 대비 5:1'),
 ('눈꽃 연말','arch','serif',P('#E8EFF5','#1E3A55','#7FA7C9','#3D5A73',orn='snow',head='WINTER GATHERING'),'겨울 아치 초대장(눈꽃·하늘색)','아치형 사진 칸(사진 없으면 눈꽃), 제목 24 명조, 2색(하늘·남색)')],
'al':[('old:5','바다 남색 · 모던 티켓'),
 ('학교 문장','formal','serif',P('#F3F0E8','#1F2A44','#1F2A44','#4A5670',crest='badge'),'대학 동문회 초청장(학교 문장)','왕실 초청장 비율 그대로(제목 32·정보 13.5), 문장만 학교 방패로'),
 ('칠판 분필','dark','hand',P('#2F4A3A','#F2F2EA','#F7E27A','#DDE6DC',orn='chalk',head='반가운 얼굴들'),'교실 칠판 손글씨 공지','칠판 초록+분필 흰색, 손글씨 제목 36, 노란 분필 포인트 1색'),
 ('졸업 앨범','paper','serif',P('#EFE8DA','#3A2E20','#8A6A3C','#6B5A44',photo='party-table.jpg',orn='pencil',head='추억의 앨범'),'졸업 앨범 흑백 사진틀','사진은 흑백 폴라로이드+테이프, 크림 바탕, 정보는 표 대신 작은 줄'),
 ('교복 단추','poster','sans',P('#1F2A44','#fff','#C9A44C','#C9D3E6',orn='button',head='ALUMNI REUNION'),'교복(남색·금단추) 모던 포스터','남색 블록+금 단추 세로 3개, 제목 30 굵게, 금 1색'),
 ('기수 티켓','ticket','sans',P('#F6E7C8','#2A1D12','#B3132B','#6B4A2A',head='32회 동창회'),'옛날 기차표·입장권','티켓 가장자리 점선·ADMIT ONE 꼬리표, 정보는 티켓 안 3줄'),
 ('연필 노트','notice','sans',P('#FFFDF5','#222','#2F6FB0','#555',orn='pencil',head='동창회 알림'),'공책 줄노트 공지문','머리 띠+번호 목록(①일시 ②장소 ③회비), 파란 볼펜 1색'),
 ('교정 사진','banner','serif',P('#FAF7F2','#2A2A2A','#7A1F2B','#6A5A50',photo='hall-sunset.jpg',head='HOMECOMING'),'모바일 청첩장형 사진 배너','사진 위 꽉 채움(높이 45%), 제목 26 명조, 얇은 금줄 구분'),
 ('그때 그 시절','date','black',P('#F2D3A6','#3A1E08','#C3262C','#6B3A1E',orn='star',head='RETRO REUNION',mo='DEC',dd='12',wd='SAT · 5PM'),'레트로 7080 포스터','날짜 크게+굵은 레트로 글씨, 주황·빨강 2색'),
 ('벚꽃 교정','arch','serif',P('#FCEFF1','#4A2A30','#D98B9B','#7A5A60',orn='flower',head='다시 만나는 날'),'봄 교정 아치 초대장','아치 칸+꽃 장식, 분홍 1색, 제목 24')],
'mt':[('old:3','하늘 풀밭 · 산악회'),
 ('능선 실루엣','poster','black',P('#2E4A3D','#fff','#E8C35A','#D4E2D8',orn='ridge',head='정기산행'),'아웃도어 브랜드 산행 포스터','색 블록 아래 산 능선 실루엣, 제목 30 굵게, 노란 포인트'),
 ('등고선 지도','frame','sans',P('#F4F1E6','#2E3A2E','#6B8F5E','#4A5A48',orn='contour',head='TRAIL MAP'),'등산 지도·등고선 무늬','등고선 선화 두 모서리, 초록 1색, 정보 가운데 줄'),
 ('겨울 눈꽃','dark','sans',P('#1E3A55','#F4F8FC','#BFD9F0','#C9D8E6',orn='snow',head='WINTER HIKING'),'겨울 산행 공지(남색+눈꽃)','남색 바탕+흰 눈꽃, 제목 28, 하늘색 포인트'),
 ('산행 사진','banner','sans',P('#FFFFFF','#1E2A20','#3E6B33','#55634F',photo='wetland-path.jpg',head='함께 걸어요'),'산악회 단톡방 사진형 공지','사진 위 45%, 제목 24 굵게, 초록 포인트 1색'),
 ('나침반','formal','serif',P('#F6F2E7','#2E3A2E','#3E6B33','#5A6A55',crest='compass'),'탐험대 초청장(나침반 문장)','초청장 비율, 문장 자리에 나침반, 초록·먹색'),
 ('소나무 숲','paper','hand',P('#F1EDE0','#2E3A2E','#3E6B33','#4A5A48',orn='trees',head='산행 안내'),'손그림 숲 일러스트 노트','크라프트지 바탕+손글씨 제목, 나무 그림 아래쪽'),
 ('봉우리 티켓','ticket','sans',P('#DDE8D5','#1E2A20','#C3262C','#4A5A48',head='북한산 백운대'),'국립공원 입장권','티켓 모양+정상 이름 머리, 빨강 포인트'),
 ('산행 일정표','notice','sans',P('#FFFFFF','#1E2A20','#3E6B33','#555',orn='peak',head='정기산행 안내'),'산악회 공지문(집결지·코스)','번호 목록, 초록 머리 띠, 코스·준비물 자리 넓게'),
 ('정상 날짜','date','sans',P('#EAF2E3','#1E2A20','#3E6B33','#55634F',orn='peak',head='DEC HIKING',mo='DEC',dd='13',wd='SUN · 8:30AM'),'달력형 산행 공지','날짜 64 크게, 봉우리 선화 날짜 뒤')],
'gf':[('잔디 깃발','poster','black',P('#1F5E3B','#fff','#F2F2F2','#D6EAD9',orn='flag',head='GOLF MEETING'),'골프장 클래식 포스터(초록+흰 깃발)','초록 블록+깃발 그림, 제목 30, 흰색 1색'),
 ('스코어카드','notice','sans',P('#FFFFFF','#1A2E22','#1F5E3B','#555',orn='flag',head='SCORE CARD'),'실제 골프 스코어카드','머리 띠+칸 나눈 표 느낌의 번호 목록, 초록 1색'),
 ('라운딩 사진','banner','sans',P('#FFFFFF','#1A2E22','#1F5E3B','#55634F',photo='golf-front.jpg',head='12월 정기 라운딩'),'골프 모임 사진형 공지','사진 위 45%, 제목 24 굵게, 초록 포인트'),
 ('골프공 딤플','date','sans',P('#F3F7F2','#1A2E22','#1F5E3B','#55634F',orn='dimple',head='TEE TIME',mo='DEC',dd='06',wd='SUN · 7AM'),'티타임 안내 카드','날짜·티업 시간 크게, 골프공 무늬 뒤'),
 ('컨트리클럽','formal','serif',P('#F6F3EA','#1A2E22','#1F5E3B','#4A5A48',crest='flag'),'컨트리클럽 초청장','초청장 비율(제목 32·정보 13.5), 깃발 문장, 초록·금'),
 ('페어웨이 줄','frame','sans',P('#E7F1E3','#1A2E22','#2F7A4A','#4A5A48',orn='stripe',head='FAIRWAY'),'잔디 깎은 줄무늬','연한 초록 세로 줄무늬 바탕, 가운데 정보'),
 ('라운딩 티켓','ticket','sans',P('#E9F2E6','#1A2E22','#D7263D','#4A5A48',head='ROUND No.12'),'골프장 라운딩 쿠폰','티켓 모양, 빨간 깃발 포인트'),
 ('네이비 클래식','dark','serif',P('#16233A','#F4F1E8','#C9A44C','#C9D3E6',orn='tee',head='CHAMPIONSHIP'),'골프 대회 초청장(남색·금)','남색+금, 명조 제목 28, 티 그림 위쪽'),
 ('시상 만찬','paper','serif',P('#F5EFE3','#2A2418','#8A6A3C','#6B5A44',photo='golf-swing.jpg',orn='flag',head='AWARDS NIGHT'),'시상식 폴라로이드 카드','폴라로이드 사진+테이프, 크림 바탕'),
 ('그린 아치','arch','sans',P('#EEF5EC','#1A2E22','#2F7A4A','#4A5A48',photo='golf-swing.jpg',head='한 해 마무리 라운딩'),'아치형 사진 카드','아치 사진 칸, 초록 1색, 제목 24')],
'fr':[('old:4','살구 크림 · 초대장'),
 ('둥근 원탁','frame','sans',P('#FFF6EC','#3A2A1E','#E28A4C','#6B4A2A',orn='table',head='우리 모임'),'아기자기 원탁 일러스트','원탁 그림 두 모서리, 살구 1색, 둥근 글씨'),
 ('고향 마을','banner','serif',P('#FAF6EE','#2A2A2A','#5A7A4A','#5A5A50',photo='nagan-village.jpg',head='고향 생각'),'향우회 고향 풍경 사진형','고향 풍경 사진 위, 명조 제목 24'),
 ('꽃 수채화','arch','serif',P('#FDF3F4','#4A2A30','#D98B9B','#7A5A60',orn='flower',head='반가운 자리'),'수채화 꽃 초대장','아치+꽃, 분홍 1색'),
 ('찻잔 수다','paper','hand',P('#F7EFE2','#3A2A1E','#B8692A','#6B4A2A',orn='cup',head='수다 한 판'),'카페 손그림 메모','크라프트+손글씨, 찻잔 그림'),
 ('계모임 공지','notice','sans',P('#FFFFFF','#222','#E28A4C','#555',orn='table',head='계모임 안내'),'계모임 공지문','번호 목록·곗돈 칸, 살구 머리 띠'),
 ('고향 마을 그림','frame','serif',P('#F3F0E6','#2E3A2E','#5A7A4A','#4A5A48',orn='village',head='향우회'),'고향 마을 선화','마을 그림 아래, 먹색·초록'),
 ('반가운 날짜','date','sans',P('#FFF1E6','#3A1E08','#E2582B','#8A4A1E',orn='flower',head='SAVE THE DATE',mo='DEC',dd='20',wd='SUN · 12PM'),'날짜 강조 카드','날짜 크게, 꽃 장식'),
 ('정다운 저녁','dark','serif',P('#3A2418','#F8EEE5','#E9B872','#E8D6C4',orn='glass',head='함께하는 저녁'),'따뜻한 저녁 초대장(밤색·금)','밤색+금, 명조 제목 28'),
 ('친목 티켓','ticket','sans',P('#FCE9D8','#3A2A1E','#C3262C','#6B4A2A',head='친목의 날')
 ,'옛 극장표','티켓 모양, 빨강 포인트')],
'rg':[('old:2','가을황금체리나무'),
 ('달력','date','sans',P('#FFFFFF','#1A1A1A','#C3262C','#555',orn='cal',head='이달의 모임',mo='DEC',dd='17',wd='THU · 7PM'),'월간 달력 공지','날짜 64 크게+체리 빨강, 흰 바탕'),
 ('심플 공지문','notice','sans',P('#FFFFFF','#1A1A1A','#C3262C','#555',orn='check',head='월례회 안내'),'회사 공문형 공지','검정 글씨+체리 포인트, 번호 목록'),
 ('시계','poster','black',P('#1A1A1A','#fff','#F2C14E','#ccc',orn='clock',head='EVERY MONTH'),'모던 일정 포스터','검정 블록+노란 시계, 제목 30'),
 ('나뭇잎','frame','serif',P('#F4F1E6','#2E3A2E','#6B8F5E','#4A5A48',orn='leaf',head='12월 모임'),'계절 잎사귀 카드','잎 장식 두 모서리, 초록 1색'),
 ('출석 체크','paper','hand',P('#FFFDF2','#222','#2F6FB0','#555',orn='check',head='오늘 출석!'),'다이어리 메모','손글씨+파란 체크, 테이프'),
 ('모임 사진','banner','sans',P('#FFFFFF','#1A1A1A','#C3262C','#555',photo='party-table.jpg',head='12월 월례회'),'사진형 공지','사진 위, 제목 24 굵게'),
 ('정기 티켓','ticket','sans',P('#EFEFEF','#1A1A1A','#C3262C','#555',head='MONTHLY No.12'),'정기권 티켓','티켓 모양, 체리 포인트'),
 ('초청장','formal','serif',P('#F7F4EC','#2A2418','#8A6A3C','#6B5A3A',crest='laurel'),'정중한 초청장','초청장 비율, 금빛 월계수'),
 ('남색 정기','dark','sans',P('#1E2A44','#F4F6FA','#7FA7C9','#C9D3E6',orn='cal',head='REGULAR MEETING'),'남색 모던 카드','남색+하늘색, 제목 28')],
'ws':[('old:6','체리나무 · 크리에이터 레드'),
 ('블루 안내문','notice','sans',P('#FFFFFF','#13243a','#2A62B8','#4A5670',orn='mic',head='정기총회 안내'),'기업 행사 안내문(파랑)','파란 머리 띠+번호 목록, 진행 순서 자리'),
 ('진행 순서표','frame','sans',P('#F4F7FB','#13243a','#2A62B8','#4A5670',orn='grid',head='PROGRAM'),'세미나 프로그램표','모눈 바탕, 정보 가운데'),
 ('기하 도형','poster','black',P('#2A62B8','#fff','#F2C14E','#D6E2F5',orn='geo',head='WORKSHOP 2026'),'스위스 스타일 포스터','파란 블록+도형 3개, 제목 32 굵게'),
 ('연단 사진','banner','sans',P('#FFFFFF','#13243a','#2A62B8','#4A5670',photo='person-speaker.jpg',head='신년 워크숍'),'세미나 연사 사진형','사진 위, 제목 24 굵게'),
 ('컨퍼런스 티켓','ticket','sans',P('#E6EEF8','#13243a','#B3132B','#4A5670',head='CONFERENCE PASS'),'컨퍼런스 입장권','티켓+ADMIT ONE, 빨강 포인트'),
 ('총회 초청장','formal','serif',P('#F5F5F2','#1F2A44','#1F2A44','#4A5670',crest='laurel'),'공식 총회 초청장','초청장 비율, 남색 월계수'),
 ('신년 날짜','date','sans',P('#F4F7FB','#13243a','#2A62B8','#4A5670',orn='grid',head='ANNUAL MEETING',mo='JAN',dd='10',wd='SAT · 2PM'),'날짜 강조 행사 카드','날짜 64 크게, 파랑 1색'),
 ('다크 키노트','dark','sans',P('#0F1626','#F4F6FA','#5BC0EB','#AFC3D9',orn='mic',head='KEYNOTE'),'IT 키노트 포스터(검정+청록)','검정+청록 포인트, 제목 30'),
 ('메모 워크숍','paper','hand',P('#FFFDF2','#222','#2A62B8','#555',orn='grid',head='함께 생각해요'),'포스트잇 워크숍 메모','손글씨+파랑, 테이프')],
}
CSS=open(os.path.join(os.path.dirname(__file__),'cards.css')).read()
def card(u,item,i):
    if item[0].startswith('old:'):
        n=item[0][4:]
        return f'<figure class="c old"><div class="num">{i}</div><img src="../../../img/tpl/meet-{n}.jpg"><figcaption><b>{i}. {E(item[1])}</b><small>지금 있는 템플릿 (meet-tpl-{n})</small></figcaption></figure>'
    name,kind,font,p,ref,ratio=item
    st=f'--bg:{p["bg"]};--ink:{p["ink"]};--acc:{p["acc"]};--sub:{p["sub"]};--paper:{p["paper"]};--ft:{FF[font]}'
    return f'<figure class="c"><div class="num">{i}</div><div class="cd k-{kind} f-{font}" style="{st}">{L(kind,p,EX[u])}</div><figcaption><b>{i}. {E(name)}</b><small>{E(kind)}</small></figcaption></figure>'
def table(u):
    rows=''
    for i,it in enumerate(T[u],1):
        if it[0].startswith('old:'): rows+=f'<tr class="o"><td>{i}</td><td>{E(it[1])}</td><td colspan="3">지금 있는 템플릿 그대로 이 용도에 넣음</td></tr>'
        else:
            name,kind,font,p,ref,ratio=it
            rows+=f'<tr><td>{i}</td><td><b>{E(name)}</b></td><td>{E(ref)}</td><td>{E(ratio)}</td><td><i style="background:{p["bg"]}"></i><i style="background:{p["acc"]}"></i><i style="background:{p["ink"]}"></i></td></tr>'
    return f'<table><tr><th>#</th><th>이름</th><th>참고 자료</th><th>가져온 비율·특징</th><th>색</th></tr>{rows}</table>'
os.makedirs(OUT,exist_ok=True)
head='<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nanum+Pen+Script&family=Great+Vibes&display=swap"><style>@font-face{font-family:"Black Han Sans";src:url(../../../fonts/black-han-sans-0.woff2)}'+CSS+'</style></head><body>'
allp=head+'<h1>🥂 모임 공지 템플릿 — 용도별 10장 시안 (70장 중 새로 60장)</h1><p class="lead">카드는 모두 실제 크기의 축소판입니다. 모든 칸은 지금 모임 카드처럼 점선 칸을 눌러 그 자리에서 씁니다. 회색 표시(지금 있는 템플릿)는 그대로 둡니다.</p>'
for u,label in USES:
    sec=f'<section id="{u}"><h2>{label}</h2><div class="grid">'+''.join(card(u,it,i) for i,it in enumerate(T[u],1))+'</div>'+table(u)+'</section>'
    allp+=sec
    open(f'{OUT}/{u}.html','w').write(head+sec+'</body></html>')
open(f'{OUT}/index.html','w').write(allp+'</body></html>')
json.dump({u:[(it[0] if it[0].startswith('old:') else it[0]) for it in T[u]] for u in T},open(f'{OUT}/list.json','w'),ensure_ascii=False,indent=1)
print({u:len(T[u]) for u in T})
