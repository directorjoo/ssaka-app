# 609 시안: 인사·소식·프로필 10장씩 + 영업장 4장 + SNS 사진용 10장 (docs/designs/cards2/)
import os, html
SC = '/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad'
src = open(SC + '/tdata.py').read()
# 공지문 모양: 일시·장소·회비 대신 카드 종류별 줄(rows)
src = src.replace("""<ol class="nl"><li><b>일시</b> {E(ex["date"])}</li><li><b>장소</b> {E(ex["place"])}</li><li><b>회비</b> {E(ex["fee"])}</li></ol>""", """<ol class="nl">{''.join(f'<li><b>{E(k)}</b> {E(v)}</li>' for k,v in ex['rows'])}</ol>""")
exec(src)
OUT = '/home/claude/ssaka-app/docs/designs/cards2'
BTN = ['', '']
def info(ex, mode='rows'):
    rows = ex.get('rows', [])
    if mode == 'line': return '<div class="iline">' + '<br>'.join(E(v) for k, v in rows) + '</div>'
    return '<div class="irows">' + ''.join(f'<div class="ir"><b>{E(k)}</b><span>{E(v)}</span></div>' for k, v in rows) + '</div>'
def btns(): return '<div class="bts">' + ''.join(f'<span class="b{i+1}">{E(b)}</span>' for i, b in enumerate(BTN) if b) + '</div>'
def greet(ex): return '<div class="gr">' + '<br>'.join(E(l) for l in ex.get('greet', '').split('\n') if l) + '</div>'

EX = {
 'greet': dict(title='2026 새해\n복 많이 받으세요', greet='지난 한 해 고마웠습니다\n새해에도 건강하시고\n좋은 일만 가득하세요', rows=[('보내는 이', '싸바중고 32회 김싸바 드림')], btn=['💌 답장하기', '나도 보내기']),
 'news': dict(title='싸바중고 동창회\n12월 소식', greet='이달의 소식을 모아 전합니다', rows=[('12/03', '송년의 밤 장소 확정 — 압구정 순천만'), ('12/10', '32회 김싸바 동문 개업 축하'), ('12/19', '송년회 회비 입금 안내')], btn=['📰 전체 소식', '카톡으로 전하기']),
 'profile': dict(title='김싸바', greet='배우 · 모델\n「여수 밤바다」 주연 (2025)', rows=[('키·나이', '178cm · 32세'), ('소속', '싸바 엔터테인먼트'), ('연락', '010-0000-0000')], btn=['📞 전화하기', '💾 연락처 저장']),
 'shop': dict(title='싸바 피트니스', greet='첫 달 PT 2회 무료 체험\n편하게 들러 보세요', rows=[('영업', '06:00 – 23:00 · 연중무휴'), ('전화', '02-000-0000'), ('주소', '서울 강남구 싸바로 1')], btn=['📞 전화', '📅 예약하기']),
}
# (이름, 모양, 글꼴, 팔레트, 참고 자료, 가져온 비율·특징)
T = {
'greet': [
 ('금빛 연하장', 'formal', 'serif', P('#F7F1E3', '#2A2418', '#B8964F', '#6B5A3A', crest='laurel'), '전통 연하장·왕실 신년 카드', '초청장 비율(제목 30 명조 · 글 13.5), 금 두 줄 테, 문장 자리에 월계수'),
 ('해돋이', 'date', 'serif', P('#FFF3E4', '#3A1E08', '#E2582B', '#8A4A1E', orn='sun', head='HAPPY NEW YEAR', mo='JAN', dd='01', wd='2026'), '신년 달력 카드', '날짜 01을 크게(제목의 2배), 해 그림은 날짜 뒤 22%'),
 ('눈 오는 밤', 'dark', 'serif', P('#1E2A44', '#F4F6FA', '#BFD9F0', '#C9D3E6', orn='snow', head='SEASON\'S GREETINGS'), '겨울 밤 연말 카드(남색+눈)', '남색 바탕+흰 눈꽃 위 1/3, 제목 28 명조'),
 ('한지 소나무', 'frame', 'serif', P('#F4EFE3', '#2B2B2B', '#2F5D50', '#555', orn='pine', head='謹賀新年'), '한지 연하장(먹·소나무)', '두 모서리 소나무 선화, 가운데 맞춤, 여백 크게'),
 ('손편지', 'paper', 'hand', P('#FBF6EA', '#3A2A1E', '#C3262C', '#6B4A2A', orn='flower', head='고마운 당신께'), '손편지·메모지', '점무늬 종이+테이프, 손글씨 제목 40, 글씨는 빨강 1색 포인트'),
 ('샴페인', 'poster', 'black', P('#111', '#fff', '#E9C766', '#ccc', orn='glass', head='CHEERS 2026'), '연말 파티 포스터(검정·금)', '위 58% 색 블록에 굵은 제목, 아래 흰 칸에 인사'),
 ('사진 인사', 'banner', 'serif', P('#FFFFFF', '#2A2A2A', '#B3132B', '#555', photo='suncheon-sunset.jpg', head='THANK YOU'), '사진 연하장(모바일 청첩장형)', '사진 위 45%, 제목 26 명조, 얇은 두 줄'),
 ('꽃 아치', 'arch', 'serif', P('#FDF3F4', '#4A2A30', '#D98B9B', '#7A5A60', orn='flower', head='감사합니다'), '꽃 아치 감사 카드', '아치 칸(사진 없으면 꽃), 분홍 1색'),
 ('우표 엽서', 'ticket', 'sans', P('#E9EEF5', '#1E2A44', '#C3262C', '#4A5670', head='POST CARD'), '옛 엽서·우표', '엽서 모양 흰 칸+점선, 우표 자리에 번호, 빨강 포인트'),
 ('짧은 안부', 'notice', 'sans', P('#FFFFFF', '#1a1a1a', '#B3132B', '#555', orn='check', head='안부 인사'), '문자 안부 공지형', '체리 머리 띠+짧은 글, 번호 대신 보내는 이 한 줄'),
],
'news': [
 ('신문 1면', 'notice', 'serif', P('#FFFFFF', '#1a1a1a', '#1a1a1a', '#555', orn='pencil', head='싸바 소식 · 제12호'), '신문 1면 머리기사', '검정 띠 제호+번호 목록 기사, 명조 제목'),
 ('매거진 표지', 'poster', 'black', P('#B3132B', '#fff', '#FFE58A', '#FFE6E2', orn='star', head='MONTHLY NEWS'), '월간지 표지', '체리 색 블록에 굵은 제목 34, 아래 기사 목록'),
 ('사진 소식', 'banner', 'sans', P('#FFFFFF', '#1a1a1a', '#2A62B8', '#555', photo='party-table.jpg', head='이달의 소식'), '단톡방 사진 소식', '사진 위, 제목 24, 날짜별 줄'),
 ('달력 소식', 'date', 'sans', P('#FFFFFF', '#1a1a1a', '#C3262C', '#555', orn='cal', head='DECEMBER NEWS', mo='DEC', dd='12', wd='2026'), '월간 달력 소식', '달·날짜 크게, 아래 날짜별 기사'),
 ('게시판', 'paper', 'hand', P('#F3E9D2', '#2A2418', '#2F6FB0', '#555', orn='pencil', head='알림판'), '코르크 게시판 메모', '종이+테이프, 손글씨 제목'),
 ('남색 브리핑', 'dark', 'sans', P('#13243A', '#F4F6FA', '#5BC0EB', '#AFC3D9', orn='grid', head='NEWS BRIEF'), '뉴스 브리핑 화면', '남색+청록 포인트, 줄마다 날짜'),
 ('소식지 테', 'frame', 'serif', P('#F7F4EC', '#2A2418', '#8A6A3C', '#6B5A3A', orn='leaf', head='동창회보'), '옛 회보·소식지', '잎 장식 두 모서리, 가운데 문장 줄'),
 ('뉴스 티켓', 'ticket', 'sans', P('#EFEFEF', '#1a1a1a', '#B3132B', '#555', head='NEWS No.12'), '정기 소식권', '티켓 안에 기사 3줄, 점선 아래 안내'),
 ('공식 회보', 'formal', 'serif', P('#F5F5F2', '#1F2A44', '#1F2A44', '#4A5670', crest='badge'), '공식 회보·회장 서신', '초청장 비율, 학교 문장, 문장 줄 기사'),
 ('아치 소식', 'arch', 'sans', P('#EEF5EC', '#1A2E22', '#2F7A4A', '#4A5A48', photo='suncheon-garden.jpg', head='계절 소식'), '아치형 사진 소식', '아치 사진, 초록 1색'),
],
'profile': [
 ('시네마 포스터', 'poster', 'black', P('#0F1626', '#fff', '#D4AD5A', '#ccc', orn='star', head='ACTOR'), '영화 포스터·배우 프로필 표지', '검정 블록에 이름 크게, 금 포인트, 아래 경력'),
 ('사진 프로필', 'banner', 'sans', P('#FFFFFF', '#1a1a1a', '#B3132B', '#555', photo='person-actor.jpg', head='PROFILE'), '캐스팅 프로필 사진형', '사진 위 50%, 이름 26 굵게'),
 ('흑백 폴라로이드', 'paper', 'serif', P('#EFE8DA', '#2A2418', '#8A6A3C', '#6B5A44', photo='model-cap.jpg', orn='pencil', head='CASTING'), '오디션 폴라로이드', '흑백 폴라로이드+테이프'),
 ('아치 사진', 'arch', 'serif', P('#F4F1EA', '#2A2418', '#8A6A3C', '#6B5A44', photo='model-ponytail.jpg', head='ARTIST'), '아치형 화보', '아치 사진, 명조 이름'),
 ('명함 정식', 'formal', 'serif', P('#F7F4EC', '#1F2A44', '#1F2A44', '#4A5670', crest='laurel'), '고급 명함·정식 소개장', '초청장 비율, 문장 자리 월계수'),
 ('남색 비즈니스', 'dark', 'sans', P('#1E2A44', '#F4F6FA', '#7FA7C9', '#C9D3E6', orn='geo', head='BUSINESS'), '보험·영업 비즈니스 카드', '남색+하늘색, 이름 30'),
 ('이력서형', 'notice', 'sans', P('#FFFFFF', '#1a1a1a', '#2A62B8', '#555', orn='check', head='프로필'), '이력서·경력 소개서', '머리 띠+번호 목록 경력'),
 ('필름 티켓', 'ticket', 'sans', P('#F6E7C8', '#2A1D12', '#B3132B', '#6B4A2A', head='FILMOGRAPHY'), '영화표', '티켓 안 경력 3줄'),
 ('강연 장식', 'frame', 'sans', P('#F4F7FB', '#13243a', '#2A62B8', '#4A5670', orn='mic', head='SPEAKER'), '강사·연사 소개', '마이크 장식 두 모서리'),
 ('달력 상담', 'date', 'sans', P('#F3F7F2', '#1A2E22', '#1F5E3B', '#55634F', orn='cal', head='상담 안내', mo='CALL', dd='24', wd='HOURS · 언제든 상담'), '24시간 상담 카드(보험·영업)', '24시간 숫자를 크게, 이름·경력은 아래'),
],
'shop': [
 ('에너지 블랙', 'poster', 'black', P('#111', '#fff', '#F2C14E', '#ccc', orn='geo', head='FITNESS'), '헬스장 포스터', '검정 블록+노랑, 굵은 상호'),
 ('안내문', 'notice', 'sans', P('#FFFFFF', '#1a1a1a', '#2F5D50', '#555', orn='check', head='영업 안내'), '부동산·보험 사무소 안내문', '초록 머리 띠+번호 목록'),
 ('펜션 아치', 'arch', 'serif', P('#EAF3FB', '#1E3A55', '#5B8DB8', '#3D5A73', photo='suncheon-bay.jpg', head='STAY'), '숙소 아치 사진', '아치 사진, 하늘색'),
 ('식당 티켓', 'ticket', 'sans', P('#FCE9D8', '#3A2A1E', '#C3262C', '#6B4A2A', head='MENU TICKET'), '식권·쿠폰', '티켓 안 영업 정보, 빨강'),
],
}
SNS = [  # 4:5 피드 그림 (스토리 9:16·전단은 같은 모양으로 늘려 씀)
 ('사진 띠 제목', 'banner', 'sans', P('#FFFFFF', '#1a1a1a', '#B3132B', '#555', photo='suncheon-tang.jpg', head='오늘의 메뉴'), '인스타 음식 피드', '사진 70%+아래 제목'),
 ('세일 포스터', 'poster', 'black', P('#E73924', '#fff', '#FFE58A', '#FFE3DD', orn='star', head='SALE'), '할인 포스터', '빨강 블록 굵은 제목'),
 ('폴라로이드', 'paper', 'hand', P('#F7EFE2', '#3A2A1E', '#B8692A', '#6B4A2A', photo='suncheon-banchan.jpg', orn='cup', head='오늘 만든 반찬'), '감성 카페 피드', '폴라로이드+손글씨'),
 ('아치 사진', 'arch', 'serif', P('#F4F1EA', '#2A2418', '#8A6A3C', '#6B5A44', photo='suncheon-mums.jpg', head='NEW'), '꽃집·공방 피드', '아치 사진, 명조'),
 ('쿠폰', 'ticket', 'sans', P('#FFE58A', '#1a1a1a', '#B3132B', '#4A3104', head='COUPON'), '쿠폰·이벤트', '티켓+ADMIT ONE 자리에 쿠폰 번호'),
 ('메뉴판', 'notice', 'sans', P('#FFFFFF', '#1a1a1a', '#1a1a1a', '#555', orn='cup', head='MENU'), '칠판 대신 흰 메뉴판', '머리 띠+번호 메뉴'),
 ('고급 다이닝', 'dark', 'serif', P('#2A1412', '#F8EEE5', '#D9B77A', '#E8D6C4', orn='glass', head='FINE DINING'), '파인다이닝 피드', '와인 바탕+금'),
 ('오픈 날짜', 'date', 'black', P('#FFF4E6', '#3A1E08', '#E2582B', '#8A4A1E', orn='star', head='GRAND OPEN', mo='DEC', dd='20', wd='SAT'), '개업·이벤트 날짜', '날짜 크게'),
 ('정식 안내', 'formal', 'serif', P('#F7F4EC', '#2A2418', '#8A6A3C', '#6B5A3A', crest='laurel'), '격식 있는 안내', '초청장 비율'),
 ('잎 장식', 'frame', 'sans', P('#EEF5EC', '#1A2E22', '#2F7A4A', '#4A5A48', orn='leaf', head='건강한 한 끼'), '자연·건강 피드', '잎 장식 모서리'),
]
EXS = dict(title='짱뚱어탕\n오늘 끓였어요', greet='순천만 갯벌 짱뚱어로 정성껏', rows=[('가격', '15,000원'), ('전화', '02-541-2125')], btn=['', ''])

def card(kind, item, i, ex, cls=''):
    global BTN
    name, lay, font, p, ref, ratio = item
    BTN = (ex.get('btn') or ['', ''])[:2]
    st = f'--bg:{p["bg"]};--ink:{p["ink"]};--acc:{p["acc"]};--sub:{p["sub"]};--paper:{p["paper"]};--ft:{FF[font]}'
    return f'<figure class="c"><div class="num">{i}</div><div class="cd k-{lay} f-{font} {cls}" style="{st}">{L(lay, p, ex)}</div><figcaption><b>{i}. {E(name)}</b><small>{E(lay)}</small></figcaption></figure>'
def table(items, start=1):
    rows = ''.join(f'<tr><td>{i}</td><td><b>{E(n)}</b></td><td>{E(r)}</td><td>{E(ra)}</td><td><i style="background:{p["bg"]}"></i><i style="background:{p["acc"]}"></i><i style="background:{p["ink"]}"></i></td></tr>' for i, (n, l, f, p, r, ra) in enumerate(items, start))
    return f'<table><tr><th>#</th><th>이름</th><th>참고 자료</th><th>가져온 비율·특징</th><th>색</th></tr>{rows}</table>'
CSS = open(SC + '/cards.css').read() + '.rsvp{display:none}.cd.sns{height:312px}.cd.sns .bts{display:none}.cd.sns .gr{margin-bottom:4px}.cd.sns .ph.bn{height:150px}.cd.sns .ph.ar{width:110px;height:120px}.cd.sns .ph.pol{width:120px;height:100px}.cd.sns .k-poster .blk,.cd.sns .blk{height:62%}'
head = '<!doctype html><html><head><meta charset="utf-8"><style>@font-face{font-family:"Black Han Sans";src:url(../../../fonts/black-han-sans-0.woff2)}' + CSS + '</style></head><body>'
os.makedirs(OUT, exist_ok=True)
SECS = [('greet', '💌 인사 (연말·새해·감사·안부)', T['greet'], EX['greet'], '', 1), ('news', '📰 소식 (동창회보·월간 소식)', T['news'], EX['news'], '', 1),
        ('profile', '🎬 프로필 (배우·감독·강사·보험·영업)', T['profile'], EX['profile'], '', 1), ('shop', '🏪 영업장 카톡 카드 — 지금 6장에 더할 4장 (7~10번)', T['shop'], EX['shop'], '', 7),
        ('sns', '📱 영업장 SNS 사진용 (인스타 피드 4:5 — 스토리·당근·전단은 같은 모양을 늘려 씀)', SNS, EXS, 'sns', 1)]
allp = head + '<h1>싸바카드 템플릿 시안 2 — 인사·소식·프로필 10장씩 · 영업장 +4 · SNS 사진용 10장</h1><p class="lead">모든 칸은 모임 카드처럼 깜빡이는 빨간 칸을 눌러 그 자리에서 씁니다. 예시 이름은 싸바중고·김싸바, 가게는 압구정 순천만·싸바.</p>'
for k, label, items, ex, cls, st in SECS:
    sec = f'<section id="{k}"><h2>{label}</h2><div class="grid">' + ''.join(card(k, it, i, ex, cls) for i, it in enumerate(items, st)) + '</div>' + table(items, st) + '</section>'
    allp += sec
    open(f'{OUT}/{k}.html', 'w').write(head + sec + '</body></html>')
open(f'{OUT}/index.html', 'w').write(allp + '</body></html>')
print('ok')
