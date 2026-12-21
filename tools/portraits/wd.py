import json,time,sys,requests
S=requests.Session();S.headers['User-Agent']='ItihasaPortraitFetch/0.4 (educational open-source history app; contact via GitHub repo)'
o=json.load(open(sys.argv[1]))
qids=sorted({c['qid'] for v in o.values() for c in v['c'] if c['qid']})
try: wd=json.load(open('wd.json'))
except Exception: wd={}
qids=[q for q in qids if q not in wd]
def yr(cl,p):
    for s in cl.get(p,[]):
        try:
            t=s['mainsnak']['datavalue']['value']['time']; return int(t[:t.index('-',1)])
        except Exception: pass
for k in range(0,len(qids),50):
    while True:
        r=S.get('https://www.wikidata.org/w/api.php',params=dict(action='wbgetentities',ids='|'.join(qids[k:k+50]),props='claims',format='json'),timeout=60)
        if r.status_code==429: time.sleep(int(r.headers.get('retry-after') or 10)+2); continue
        r.raise_for_status(); break
    for q,e in r.json()['entities'].items():
        cl=e.get('claims',{})
        wd[q]={'human':any(s['mainsnak'].get('datavalue',{}).get('value',{}).get('id')=='Q5' for s in cl.get('P31',[])),
               'b':yr(cl,'P569'),'d':yr(cl,'P570'),'fl':yr(cl,'P1317'),'s':yr(cl,'P2031'),'e':yr(cl,'P2032')}
    print(k,file=sys.stderr); time.sleep(1)
json.dump(wd,open('wd.json','w'))
