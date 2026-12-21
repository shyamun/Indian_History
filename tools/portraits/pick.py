import json,re,collections,sys
from score import check,P,o
info=json.load(open('info.json'))
DENY=re.compile(r'map|territor|kingdom|empire|expansion|extent|locat|\.svg|flag|insignia|emblem|coat_of|signature|logo|edition|constituenc|election|temple|basadi|fort|cave|inscription|stupa|mosque|masjid|tomb|grave|mausoleum|palace|ruins|gate|seal|_view|kallanai|padmapani|carved_conch|borobudur|lomas|sculptures_near|herostone|virgal|meenakshi|culture_|tribes|church|building|memorial|samadhi|ghat|bhavan|house|college|school|university|vidyalaya|museum_building|cenotaph|chhatri|dargah|monument|stamp|banknote|currency|statue_of_unity',re.I)
WRONG=set(open('wrong.txt').read().split())
ALLOW=set(open('allow.txt').read().split())
def chosen(v):
    if not v['c']: return None
    if v['src']=='search': return (v.get('pick') or {}).get('img')
    return v['c'][0]['img']
use=collections.Counter(chosen(v) for v in o.values() if chosen(v))
def toks(s): return {t.lower() for t in re.split(r'[^A-Za-zÀ-ž]+',s) if len(t)>3}
def decide(i):
    v=o.get(i)
    if not v or not v['c']: return None,'none'
    if v['src']=='search' and 'pick' not in v: return None,'nomatch'
    c=v.get('pick') if 'pick' in v else v['c'][0]
    if c is None: return None,'nomatch'
    if i in WRONG: return None,'wrongarticle'
    f=c['img']
    if not f: return None,'noimage'
    if c['dis']: return None,'disamb'
    if DENY.search(f) and i not in ALLOW: return None,'deny'
    nm=toks(P[i]['name'])|toks(c['t'])
    if use[f]>1 and not (nm & toks(f)): return None,'shared'
    return c,'ok'
if __name__=='__main__':
    cnt=collections.Counter()
    for i in P:
        c,why=decide(i); cnt[why]+=1
        if why=='ok' and len(sys.argv)>1 and sys.argv[1]=='ok': print(f"{i} [{P[i]['kind'][:4]} {P[i].get('y')}] -> {c['t']} ({c['d'][:45]}) :: {c['img'][:75]}")
    print(cnt)
