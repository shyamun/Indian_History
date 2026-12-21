import json,time,requests,sys
import download as D
PICK={
'cheras-and-zamorins':'Zamorin_of_Calicut.jpg','cholas':'Coin of Rajadhiraja Chola.png','delhi-sultans':'Forced token currency coin of Muhammad bin Tughlak.jpg',
'dogras':'Seal_of_Maharaja_Hari_Singh_on_the_cover_of_the_Civil_List.jpg','east-india-company':'Flag_of_the_British_East_India_Company_(1801).svg',
'eastern-gangas':'Eastern_Ganga_fanam_Chodaganga.png','guptas':'Two Gold coins of Chandragupta II.jpg','house-of-thanesar':'Seal of Harshavardhana found in Nalanda.jpg',
'hoysalas':'Hoysala emblem.JPG','hunas':'Alchon_Khingila_portrait.jpg','ina':'INA_Insignia.svg','indo-greeks':'Coin_of_Hippostratos.jpg',
'indus-people':'Stamp seal and modern impression- unicorn and incense burner (?) MET DP23101 (cropped).jpg','kadambas-and-gangas':'Coin of Kadamba king Sri Dosharashi.jpg',
'kingdom-of-sikkim':'Royal flag of Sikkim.svg','kings-of-kamarupa':'Copper Plate Seal of Kamarupa Kings.jpg','kings-of-kashmir':'Silver coin of Kashmir Sultanate.jpg',
'kings-of-lanka':'Kahavanu coin of Vijayabahu I reverse side.jpg','kings-of-nepal':'Royal coat of arms of Nepal (1962–2008).svg','kushans':'Coin of Kanisha I showing Verethragna.jpg',
'magadha-kings':'Magadha kingdom coin Circa 350 BC AR Karshapana.jpg','maitrakas-of-valabhi':'Valabhi (Saurashtra) drachms. Late 5th-8th century Capped head right in Ksatrapa style Trident; Brahmi legend around.jpg',
'marathas':'Seal of Shivaji.png','mauryas':'Mauryan coin with arched hill symbol on reverse.jpg','mughals':'Coin of Aurangzeb, minted in Kabul.jpg',
'muslim-league':'Flag of Muslim League.svg','congress':'Indian National Congress Flag.svg','mysore':'Royal coat of arms of the Kingdom of Mysore.svg',
'nawabs-and-nizams':'Hyderabad_Coat_of_Arms.jpg','pandyas':'Pandya coin, South Asia - Rev pair of fish, Obv bull.jpg','pratiharas':'Pratihara_bhoja.JPG',
'satavahanas':'Indian ship on lead coin of Vashishtiputra Shri Pulumavi.jpg','shahis':'Horseman on Hindu Shahi coinage.jpg','shakas':'Coin of Rudradaman.jpg',
'shungas-and-kanvas':'SungaCoin.JPG','sikhs':'Khanda emblem.svg','sultans-of-the-regions':'Silver Coin of Jalaluddin.jpg','travancore':'Travancore Emblem.jpg',
'vijayanagara':'Vijayanagara royal insignia.jpg','yadavas-of-devagiri':'Yadavas_of_Devagiri._Bhillama_V._1185-1193.jpg','sangha':'Sanchi_Stupa_from_Eastern_gate,_Madhya_Pradesh.jpg',
}
PICK={k:v.replace(' ','_') for k,v in PICK.items()}
files=[f for f in PICK.values() if f not in D.info]
for k in range(0,len(files),50):
    r=D.S.get('https://en.wikipedia.org/w/api.php',params=dict(action='query',format='json',formatversion=2,titles='|'.join('File:'+f for f in files[k:k+50]),prop='imageinfo',iiprop='url|extmetadata|size|mime',iiurlwidth=330),timeout=60)
    q=r.json()['query']; norm={n['to']:n['from'] for n in q.get('normalized',[])}
    for p in q['pages']:
        name=norm.get(p['title'],p['title'])[5:].replace(' ','_')
        ii=(p.get('imageinfo') or [{}])[0]; m=ii.get('extmetadata',{}); g=lambda k: D.strip(m.get(k,{}).get('value')) if hasattr(D,'strip') else ''
        import re,html
        g=lambda k: html.unescape(re.sub(r'<[^>]+>','',m.get(k,{}).get('value') or '')).strip()
        D.info[name]={'thumb':ii.get('thumburl'),'page':ii.get('descriptionurl'),'mime':ii.get('mime'),'lic':g('LicenseShortName'),'artist':g('Artist'),'credit':g('Credit'),'nonfree':g('NonFree')}
import os; os.makedirs(D.R+'assets/img/dynasties',exist_ok=True)
pj=json.load(open(D.R+'data/portraits.json')); dy=pj.setdefault('dynasties',{})
for k,f in PICK.items():
    m=D.info.get(f)
    if k in dy: continue
    if not m or not m.get('thumb'): print('MISSING',k,f); continue
    print(k,m['lic'],m['nonfree'] or '', m['artist'][:40])
    if not m['lic'] or m['nonfree']: continue
    e=D.save(k,f,'assets/img/dynasties')
    if isinstance(e,dict): dy[k]=e
    time.sleep(0.5)
pj=json.load(open(D.R+'data/portraits.json')) | {'dynasties':dict(sorted(dy.items()))}
json.dump(pj,open(D.R+'data/portraits.json','w'),ensure_ascii=False,indent=1)
