# 609: 시안 2(cards2) → 실제 템플릿 데이터 (designs.js 조각)
import json, re, urllib.parse
SC = '/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad'
g = {}
exec(open(SC + '/gen2.py').read().split("def card(")[0].replace("exec(src)", "exec(src, globals())"), g)
O, T, SNS = g['O'], g['T'], g['SNS']
FONT = {'sans': 'sanskr', 'serif': 'serifkr', 'hand': 'penvibes', 'black': 'black'}
def uri(svgstr, bg):
    s = svgstr.replace(' class="orn"', '').replace(' style=""', '').replace('var(--bg)', bg)
    s = re.sub(r'\s+', ' ', s)
    return 'data:image/svg+xml,' + urllib.parse.quote(s, safe=" =:/;,'()-.")
def entry(n, item):
    name, kind, font, p, ref, ratio = item
    if kind == 'formal': o = O[p.get('crest', 'laurel')](p['acc'])
    elif kind == 'notice': o = O[p['orn']]('#ffffff') if p.get('orn') else ''
    else: o = O[p['orn']](p.get('oc', p['acc'])) if p.get('orn') else ''
    on = '#ffffff'
    if kind == 'dark': on = p['bg']
    if kind == 'poster' and p['acc'] in ('#F2F2F2', '#E9C766', '#F2C14E', '#E8C35A', '#FFE58A', '#D4AD5A'): on = '#1a1a1a'
    e = dict(n=n, style='tx', lay=kind, name=name, sub=ref, font=FONT[font], img=('/img/ex/' + p['photo']) if p.get('photo') else '',
             hd=('' if kind == 'formal' else p.get('head', '')), orn=uri(o, p['bg']) if o else '',
             tx=dict(bg=p['bg'], ink=p['ink'], acc=p['acc'], sub=p['sub'], paper=p.get('paper', '#fff'), on=on),
             pal=dict(bg=p['bg'], paper=('#ffffff' if kind == 'poster' else p['bg']), ink=('#1a1a1a' if kind == 'poster' else p['ink']), accent=p['acc'], on=p['ink'], sub=p['sub'], g=[p['bg'], p['bg']]))
    if kind == 'date': e['dm'] = [p.get('mo', ''), p.get('dd', ''), p.get('wd', '')]
    return e
out = {
 'GREET_TPL': [entry(i + 1, it) for i, it in enumerate(T['greet'])],
 'NEWS_TPL': [entry(i + 1, it) for i, it in enumerate(T['news'])],
 'PROF_TPL': [entry(i + 1, it) for i, it in enumerate(T['profile'])],
 'SHOP_TPL_MORE': [entry(i + 7, it) for i, it in enumerate(T['shop'])],
 'SNS_TPL': [entry(i + 1, it) for i, it in enumerate(SNS)],
}
js = '  // 609 (12-01 대표님 \'일단 모두 올려\'): 인사·소식·프로필 10장씩 · 영업장 +4 · SNS 사진용 10장 — 시안 docs/designs/cards2 (gen2.py·build2.py)\n'
for k, v in out.items():
    js += '  var ' + k + ' = [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in v) + '\n  ];\n'
open(SC + '/tpl2_js.txt', 'w').write(js)
print({k: len(v) for k, v in out.items()})
