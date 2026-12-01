# 603: 시안(meet70) → 실제 템플릿 11~70 (designs.js 조각 + sk-tpl.css 조각)
import json, re, urllib.parse, sys
sys.path.insert(0, '/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad')
exec(open('/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad/tdata.py').read())

FONT = {'sans': 'sanskr', 'serif': 'serifkr', 'hand': 'penvibes', 'black': 'black'}
LAYOUT_ORN = {'formal': 'crest', 'notice': 'orn'}

def uri(svgstr, bg):
    s = svgstr.replace(' class="orn"', '').replace(' style=""', '').replace('var(--bg)', bg)
    s = re.sub(r'\s+', ' ', s)
    return 'data:image/svg+xml,' + urllib.parse.quote(s, safe=" =:/;,'()-.")

USE_LABEL = {'ye': '🥂 송년·신년', 'al': '🎓 동창회', 'mt': '⛰️ 산악회', 'gf': '⛳ 골프', 'fr': '🤝 친목·향우회', 'rg': '📅 정기 모임', 'ws': '🎤 워크숍·총회'}
OLD_USE = {}
entries = []
n = 10
order = {}  # use -> [n...]
for u, _ in USES:
    order[u] = []
    for it in T[u]:
        if it[0].startswith('old:'):
            k = int(it[0][4:]); OLD_USE[k] = u; order[u].append(k); continue
        name, kind, font, p, ref, ratio = it
        n += 1; order[u].append(n)
        if kind == 'formal':
            o = O[p.get('crest', 'laurel')](p['acc'])
        elif kind == 'notice':
            o = O[p['orn']]('#ffffff')
        else:
            o = O[p['orn']](p.get('oc', p['acc'])) if p.get('orn') else ''
        hd = p.get('head', '')
        if kind == 'formal': hd = ''
        dark = kind in ('dark', 'poster')
        on = '#1a1a1a' if kind == 'poster' and p['acc'] in ('#F2F2F2', '#E9C766', '#F2C14E', '#E8C35A') else ('#1a1a1a' if dark else '#ffffff')
        if kind not in ('dark', 'poster'):
            on = '#ffffff'
        if kind == 'dark': on = p['bg']
        e = dict(n=n, style='tx', lay=kind, use=u, name=name, sub=ref, font=FONT[font], img=('/img/ex/' + p['photo']) if p.get('photo') else '',
                 hd=hd, orn=uri(o, p['bg']) if o else '',
                 tx=dict(bg=p['bg'], ink=p['ink'], acc=p['acc'], sub=p['sub'], paper=p.get('paper', '#fff'), on=on),
                 pal=dict(bg=p['bg'], paper=('#ffffff' if kind == 'poster' else p['bg']), ink=('#1a1a1a' if kind == 'poster' else p['ink']), accent=p['acc'], on=p['ink'], sub=p['sub'], g=[p['bg'], p['bg']]))
        entries.append(e)

js = '  // 12-01 대표님 ㅇㅋ(603): 용도별 10장 — 시안 docs/designs/meet70 (gen.py·build.py로 만듦). 모양 10가지(lay) × 용도별 색·장식\n'
js += '  var TPL_USES = ' + json.dumps([dict(k=u, label=USE_LABEL[u], list=order[u], ex=dict(title=EX[u]['title'].replace('\n', ' '), greet=EX[u]['greet'], subtitle=EX[u]['date'], place=EX[u]['place'], mFee=EX[u]['fee'])) for u, _ in USES], ensure_ascii=False) + ';\n'
js += '  var TPL_OLD_USE = ' + json.dumps(OLD_USE) + ';\n'
js += '  TPL.forEach(function (t) { t.use = TPL_OLD_USE[t.n]; });\n'
js += '  [\n' + ',\n'.join('    ' + json.dumps(e, ensure_ascii=False) for e in entries) + '\n  ].forEach(function (t) { TPL.push(t); });\n'
open('/tmp/claude-0/-home-claude-ssaka-app/c897e278-4606-5e67-95ee-c002ac3e56cb/scratchpad/tpl_js.txt', 'w').write(js)
print(len(entries), 'new', {u: len(order[u]) for u in order})
