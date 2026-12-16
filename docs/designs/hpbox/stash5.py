# 12-16 가게 홈페이지 5곳 고친 안을 '관리인 탭 홈페이지 보관함'에 넣기 (손님 화면은 안 바뀜)
# 쓰는 법: python3 -I stash5.py <BASE> <열쇠 json> [주소 ...]
#   BASE = https://sava.kr · 열쇠 json = {"bonbe-seongsu": "...", ...} (주인 열쇠)
# 사진: 서버에서 지워진(404) 사진만 프로젝트 파일 원본으로 다시 올림 → PUT /api/hp/<주소>?draft=1
import json, base64, io, sys, urllib.request
from PIL import Image
BASE, KF = sys.argv[1], sys.argv[2]; only = sys.argv[3:]
P = '/mnt/project-files/marketing/drafts/'
IMG = P + 'shops5/img/'
keys = json.load(open(KF))
op = urllib.request.build_opener(urllib.request.ProxyHandler({})) if '127.0.0.1' in BASE or 'localhost' in BASE else urllib.request.build_opener()
def b64(f):
    im = Image.open(f).convert('RGB'); im.thumbnail((1280, 1280)); b = io.BytesIO(); im.save(b, 'JPEG', quality=85)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
def alive(u):
    if not u.startswith('/api/'): return True
    try: return op.open(urllib.request.Request(BASE + u, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).status == 200
    except Exception: return False
def put(slug, body, key):
    r = urllib.request.Request(f'{BASE}/api/hp/{slug}?draft=1', data=json.dumps(body).encode(), method='PUT', headers={'content-type': 'application/json', 'x-key': key, 'User-Agent': 'Mozilla/5.0'})
    try: return json.loads(op.open(r, timeout=120).read())
    except urllib.error.HTTPError as e: return {'http': e.code, 'body': e.read().decode()[:200]}
Y, J, S = '20862582_', '2068995872_', '11888959_'
yli = [7, 6, 12, 13, 4, 3, 5, 2, 10, 8, 9, 17, 19, 18]; jli = [2, 3, 4, 5, 6, 7, 8, 9, 10, 16, 18, 19]
SHOPS = {
  'bonbe-seongsu': (P + 'bonbe-seongsu-draft.json', dict({'a%d' % i: P + 'bonbe/c%d.jpg' % i for i in range(10)}, **{'0': IMG + '1450549875_top_business_2.jpg', '1': IMG + '1450549875_top_style_1.jpg', '2': IMG + '1450549875_top_style_2.jpg', '3': IMG + '1450549875_top_business_3.jpg', 'i0': IMG + '1450549875_top_style_1.jpg', 'i1': IMG + '1450549875_top_style_2.jpg'}),
                    '오늘 고친 안: 스타일 사진 10장 사진첩 · 디자이너 6명 · 네이버 플레이스 탭'),
  'jopjipge': (P + 'jopjipge-draft.json', {'a%d' % i: P + 'jopjipge-score%d.jpg' % (i + 1) for i in range(4)},
               '오늘 고친 안: 겨울 특강 2026년 12월 ~ 2027년 2월 · 수강료 상담 후 결정 · 오시는 길 · 주차 오전만 · 성적 사진 4장 · 네이버 플레이스 탭'),
  'yeongamjip': (P + 'yeongamjip-live-backup.json', dict({'0': IMG + Y + 'top_business_1.jpg', '1': IMG + Y + 'm06.jpg', '2': IMG + Y + 'm01.jpg', '3': IMG + Y + 'm07.jpg', '4': IMG + Y + 'm18.jpg', '5': IMG + Y + 'm19.jpg'}, **{'i%d' % n: IMG + Y + 'm%02d.jpg' % (li - 1) for n, li in enumerate(yli)}),
                 '처음 만든 홈페이지 전부 (지금 손님 화면은 ‘준비 중’)'),
  'jogwang': (P + 'jogwang-live-backup.json', dict({'0': IMG + J + 'top_business_1.jpg', '1': IMG + J + 'm01.jpg', '2': IMG + J + 'm02.jpg', '3': IMG + J + 'm03.jpg', '4': IMG + J + 'top_business_2.jpg', '5': IMG + J + 'm07.jpg'}, **{'i%d' % n: IMG + J + 'm%02d.jpg' % (li - 1) for n, li in enumerate(jli)}),
              '처음 만든 홈페이지 전부 (지금 손님 화면은 ‘준비 중’)'),
  'apgujeong-suncheonman': (P + 'apgujeong-suncheonman-live-backup.json', {'a4': IMG + S + 'top_business_1.jpg', 'a5': IMG + S + 'top_business_2.jpg', 'a6': IMG + S + 'm01.jpg'},
                            '처음 만든 홈페이지 전부 (지금 손님 화면은 ‘준비 중’) · 대표님 12-16 “순천만은 올려도 돼”'),
}
for slug, (f, src, note) in SHOPS.items():
    if only and slug not in only: continue
    d = json.load(open(f)); d = d.get('d', d) if 'd' in d and isinstance(d.get('d'), dict) else d
    try: # 플레이스 주소(마케팅 스레드가 shops.json에 넣어 둠)
        sj = json.load(open(P + 'shops5/shops.json')).get(slug, {}).get('d', {})
        if (sj.get('np') or {}).get('url') and not (d.get('np') or {}).get('url'): d['np'] = sj['np']
    except Exception: pass
    need = {}
    for n, p in enumerate(d.get('photos', [])):
        if p.get('u') and not alive(p['u']): p['u'] = ''; need[str(n)] = src.get(str(n))
    for n, p in enumerate(d.get('album', [])):
        if p.get('u') and not alive(p['u']): p['u'] = ''; need['a%d' % n] = src.get('a%d' % n)
    for n, r in enumerate(d.get('items', [])):
        if r[5] and not alive(r[5]): r[5] = ''; need['i%d' % n] = src.get('i%d' % n)
    miss = [k for k, v in need.items() if not v]
    if miss: print(slug, '원본 없음', miss)
    ks = [k for k, v in need.items() if v]
    # 한 번에 보냄 (나눠 보내면 빈 사진첩 칸이 빠지면서 번호가 밀림)
    r = put(slug, {'d': d, 'photos': {k: b64(need[k]) for k in ks}, 'note': note}, keys[slug])
    print(slug, '보관' if r.get('ok') else ('실패', r), '· 다시 올린 사진', len(ks))
