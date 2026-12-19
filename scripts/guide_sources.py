import json,time,os,sys,re
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlencode,quote
def fetch(url, timeout=16):
    req=Request(url,headers={'User-Agent':'RabiCit-Ankara-Guide/1.0 (https://github.com/kerimasik1577/rabicit-final-project; student culture guide)'})
    with urlopen(req,timeout=timeout) as r: return r.read()
def api(**params):
    time.sleep(.45)
    data=json.loads(fetch('https://commons.wikimedia.org/w/api.php?'+urlencode(dict(action='query',format='json',formatversion=2,**params))))
    if 'error' in data: raise ValueError(str(data['error'])[:150])
    return data.get('query',{}).get('pages',[])
def metadata(**params):
    results=[]
    for row in api(prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=1280,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|ImageDescription|Credit|Attribution',**params):
        if not row.get('imageinfo'):continue
        item=row['imageinfo'][0]
        results.append(dict(name=row['title'],url=item['url'],src=item['descriptionurl'],thumb=item.get('thumburl'),w=item['width'],h=item['height'],**{k:v['value'] for k,v in item['extmetadata'].items()}))
    return results
def pictures(i,rows,n=2):
    chosen=[]
    for row in rows:
        if len(chosen)>=n: break
        if not row.get('LicenseShortName','').startswith(('CC BY','CC0','Public domain')) or (row['w']<row['h']*.95 and len(rows)>3) or not row['url'].lower().endswith(('.jpg','.jpeg','.png')):continue
        for url in [row.get('thumb'),row['url']]:
            if not url:continue
            try:
                time.sleep(.45)
                raw=fetch(url,12)
                if len(raw)<6000: raise ValueError('no image')
                pic=f'{i}_{len(chosen)}'
                Path('research/'+pic+'.jpg').write_bytes(raw)
                Path('research/'+pic+'.json').write_text(json.dumps(row,ensure_ascii=False))
                chosen.append(row)
                print(pic,row['name'],len(raw),flush=True)
                break
            except Exception as e: print('issue',i,str(e)[:90],flush=True)
import streets
def entries():
    data=streets.download()
    nodes={p['id']:p for p in data if p['type']=='node'}
    result=[]
    for p in data:
        tags=p.get('tags',{})
        if p['type']=='way' and 'name' in tags and re.search('müze|hanı|bayram|arslan|aslanhane|sulu|tac|hamam|zafer|çukur|kalesi|augustus|akkale|ah[iİ] ş|hisar kapı',tags['name'],re.I):
            refs=[nodes[k] for k in p['nodes'] if k in nodes]
            if not refs:continue
            center=[sum(float(n[c]) for n in refs)/len(refs) for c in ('lat','lon')]
            result.append([tags['name'],p['id'],*center,[[n['lat'],n['lon'],n['tags'].get('entrance')] for n in refs if 'entrance' in n['tags']]])
    Path('research/locations.json').write_text(json.dumps(result,ensure_ascii=False))
from concurrent.futures import ThreadPoolExecutor
pool=ThreadPoolExecutor(max_workers=1)
task=pool.submit(entries)
files={"0":["File:Castillo de Ankara, Ankara, Turquía, 2024-10-02, DD 04.jpg","File:Ankara Kalesi surları.jpg","File:Ankara Kalesi giriş.jpg"],"1":["File:Kelime Müzesi 05.jpg","File:Kelime Müzesi 09.jpg","File:Kelime Müzesi 87.jpg"],"3":["File:Erimtan.jpg","File:Ankara - Erimtan Arkeoloji ve Sanat Müzesi 0626.jpg","File:Ankara - Erimtan Arkeoloji ve Sanat Müzesi 0969.jpg"],"4":["File:Museum of Anatolian Civilizations001.jpg","File:Anatolian Civilizations Museum 1367.jpg","File:Museum of Anatolian Civilizations 03.jpg"],"5":["File:Rahmi M. Koç Museum, Ankara.jpg","File:Çengelhan Rahmi Koç Museum ANKARA.jpg","File:Ankara Çengelhan Rahmi Koç Museum General view in 2011 03.jpg"],"6":["File:Suluhan, Ankara, Turkey.JPG","File:Ankara Suluhan general picture in 2014 06.jpg"],"11":["File:Hacı Bayram Mosque 2024 (1).jpg","File:Haci Bayram Mosque 02.jpg"],"13":["File:Baños romanos, Ankara, Turquía, 2024-10-03, DD 09.jpg","File:Baños romanos, Ankara, Turquía, 2024-10-03, DD 40-44 PAN.jpg","File:Baños romanos, Ankara, Turquía, 2024-10-03, DD 23.jpg"],"14":["File:Tarihi Hamamönü Evleri, Ankara.jpg","File:Hamamönü square (5710173595).jpg"],"15":["File:Mehmet Akif Ersoy müze evi.JPG"],"17":["File:Victory Monument (Ankara) in October 2024 02.jpg","File:Ankara Zafer Anıtı3.jpg"]}
queries={'2':['Arslanhane Mosque','Aslanhane Ankara'],'7':['Çukurhan Ankara','Divan Çukurhan'],'8':['Ankara Kalesi saat kulesi','Ankara castle gate clock'],'9':['Kurtuluş Savaşı Müzesi Ankara','War of Independence Museum Ankara'],'10':['Cumhuriyet Müzesi Ankara','Republic Museum Ankara'],'12':['Temple of Augustus Ankara','Augustus Tapınağı Ankara'],'16':['Ulucanlar','Ulucanlar Cezaevi']}
for i,terms in queries.items():
    for q in terms*2:
        try:
            rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=18)
            if not rows:continue
            Path(f'research/results{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
            pictures(i,rows,3)
            if list(Path('research').glob(i+'_*.jpg')): break
        except Exception as e: print('issue',i,str(e)[:70],flush=True)
for i,seq in files.items():
    try:
        rows=metadata(titles='|'.join(seq))
        pictures(i,rows,3)
    except Exception as e: print('issue',i,str(e)[:70],flush=True)
task.result()
