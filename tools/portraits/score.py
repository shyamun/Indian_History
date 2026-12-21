import json
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/'
P={p['id']:p for p in json.load(open(R+'content/people/index.json'))['people']}
o=json.load(open('cands.json')); wd=json.load(open('wd.json'))
def check(p,c):
    w=wd.get(c['qid'] or '',{})
    if c['dis']: return 'dis'
    if w and not w.get('human'): return 'nothuman'
    lo=[x for x in (w.get('b'),w.get('s'),w.get('fl')) if x is not None]; hi=[x for x in (w.get('d'),w.get('e'),w.get('fl')) if x is not None]
    y=p.get('y')
    if y is None or not (lo or hi): return 'nodate'
    a=min(lo) if lo else max(hi)-90; b=max(hi) if hi else min(lo)+100
    return 'ok' if a-15<=y<=b+15 else f'date {a}..{b}'
if __name__=='__main__':
    import collections; cnt=collections.Counter()
    for i,v in o.items():
        if v['src']=='search': continue
        r=check(P[i],v['c'][0]); cnt[r.split()[0]]+=1
        if r!='ok': print(f"{r:12} {i:30} y={P[i].get('y')} {P[i]['kind']:8} -> {v['c'][0]['t']} | {v['c'][0]['d']} | img={bool(v['c'][0]['img'])}")
    print(cnt)
