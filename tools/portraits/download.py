import json,time,sys,io,re,requests,os
from PIL import Image
from pick import decide,P
info=json.load(open('info.json'))
BAD=set(open('badimg.txt').read().split())
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/'
S=requests.Session();S.headers['User-Agent']='ItihasaPortraitFetch/0.4 (educational open-source history app; contact via GitHub repo)'
pj=json.load(open(R+'data/portraits.json'))
por=pj['portraits']
os.makedirs(R+'assets/img/people',exist_ok=True)
def short(s,n=90):
    s=re.sub(r'\s+',' ',s or '').strip()
    s=re.sub(r'^(Unknown author|Unknown artist|Unknown)\b.*','Unknown artist',s,flags=re.I)
    return s if len(s)<=n else s[:n-1].rsplit(' ',1)[0]+'…'
def save(key,fn,outdir):
    m=info.get(fn)
    if not m or not m.get('thumb'): return 'noinfo'
    r=None
    for u in [m['thumb'], m['thumb'].replace('/330px-','/250px-'), m['thumb'].replace('/330px-','/500px-')]:
        for k in range(2):
            r=S.get(u,timeout=30)
            if r.status_code==429: print('429',key,u[-30:],file=sys.stderr,flush=True); time.sleep(3); continue
            break
        if r.status_code==200: break
    if r.status_code!=200: return 'fail %d'%r.status_code
    im=Image.open(io.BytesIO(r.content)); im.load()
    im=im.convert('RGBA') if im.mode in ('P','LA','RGBA') else im.convert('RGB')
    w,h=im.size; s=272/min(w,h)
    if s<1: im=im.resize((round(w*s),round(h*s)),Image.LANCZOS)
    path=f'{outdir}/{key}.webp'; im.save(R+path,'WEBP',quality=80,method=6)
    return {'src':path,'credit':short(m['artist'] or m['credit']) or 'Wikimedia Commons','license':m['lic'],'url':m['page']}
if __name__=='__main__':
    n=0
    for i in P:
        c,why=decide(i)
        if why!='ok' or i in BAD or i in por: continue
        try: e=save(i,c['img'],'assets/img/people')
        except Exception as ex: print('ERR',i,ex,file=sys.stderr); continue
        if isinstance(e,dict): por[i]=e; n+=1
        else: print('SKIP',i,e,file=sys.stderr,flush=True)
        if n%25==0: json.dump(pj,open(R+'data/portraits.json','w'),ensure_ascii=False,indent=1); print(n,file=sys.stderr)
        time.sleep(0.5)
    pj['portraits']=dict(sorted(por.items()))
    json.dump(pj,open(R+'data/portraits.json','w'),ensure_ascii=False,indent=1)
    print('saved',n,'total',len(por))
