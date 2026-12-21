import json,time,sys,requests,re,html
S=requests.Session();S.headers['User-Agent']='ItihasaPortraitFetch/0.4 (educational open-source history app; contact via GitHub repo)'
o=json.load(open('cands.json'))
files=sorted({c['img'] for v in o.values() for c in v['c'][:1]+[v.get('pick') or v['c'][0]] if c and c['img']} if False else {(v.get('pick') or v['c'][0])['img'] for v in o.values() if v['c'] and (v.get('pick') or v['c'][0])['img']})
try: info=json.load(open('info.json'))
except Exception: info={}
files=[f for f in files if f not in info]
def strip(s): return html.unescape(re.sub(r'<[^>]+>','',s or '')).strip()
for k in range(0,len(files),50):
    ch=files[k:k+50]
    while True:
        r=S.get('https://en.wikipedia.org/w/api.php',params=dict(action='query',format='json',formatversion=2,titles='|'.join('File:'+f for f in ch),prop='imageinfo',iiprop='url|extmetadata|size|mime',iiurlwidth=330),timeout=60)
        if r.status_code==429: print('429',file=sys.stderr); time.sleep(int(r.headers.get('retry-after') or 10)+2); continue
        r.raise_for_status(); break
    q=r.json()['query']; norm={n['to']:n['from'] for n in q.get('normalized',[])}
    for p in q['pages']:
        name=norm.get(p['title'],p['title'])[5:]
        ii=(p.get('imageinfo') or [{}])[0]; m=ii.get('extmetadata',{})
        g=lambda k: strip(m.get(k,{}).get('value'))
        info[name]={'thumb':ii.get('thumburl'),'page':ii.get('descriptionurl'),'mime':ii.get('mime'),'w':ii.get('width'),'h':ii.get('height'),
          'lic':g('LicenseShortName'),'artist':g('Artist'),'credit':g('Credit'),'desc':g('ImageDescription')[:200],'nonfree':g('NonFree'),'restr':g('Restrictions'),'cr':g('Copyrighted')}
    print(k,file=sys.stderr); time.sleep(2)
json.dump(info,open('info.json','w'),indent=0)
