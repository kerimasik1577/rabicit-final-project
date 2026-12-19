import json,time,os,sys,re
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlencode,quote
def fetch(url, timeout=16):
    req=Request(url,headers={'User-Agent':'RabiCit-Ankara-Guide/1.0 (https://github.com/kerimasik1577/rabicit-final-project; student culture guide)'})
    with urlopen(req,timeout=timeout) as r: return r.read()
def api(**params):
    time.sleep(.65)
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
        if not row.get('LicenseShortName','').startswith(('CC BY','CC0','Public domain')) or (row['w']<row['h']*.6 and len(rows)>3) or not row['url'].split('?')[0].lower().endswith(('.jpg','.jpeg','.png')):continue
        for url in [row.get('thumb'),row['url']]:
            if not url:continue
            try:
                time.sleep(.45)
                raw=fetch(url.split('?')[0],12)
                if len(raw)<6000: raise ValueError('no image')
                pic=f'{i}_{len(chosen)}'
                Path('research/'+pic+'.jpg').write_bytes(raw)
                Path('research/'+pic+'.json').write_text(json.dumps(row,ensure_ascii=False))
                chosen.append(row)
                print(pic,row['name'],len(raw),flush=True)
                break
            except Exception as e: print('issue',i,str(e)[:90],flush=True)

import streets
def places():
    data=streets.download()
    pts={p['id']:[p['lat'],p['lon']] for p in data if 'lat' in p}
    out=[]
    for p in data:
        t=p.get('tags',{})
        if 'name' not in t:continue
        xy=[pts[n] for n in (p.get('nodes') or [p['id']]) if n in pts]
        if xy:out.append([t['name'],p['id'],*[round(sum(map(float,a))/len(xy),7) for a in zip(*xy)],t.get('amenity')])
    Path('research/osm.json').write_text(json.dumps(out,ensure_ascii=False))
try:places()
except Exception as e:print(e)

for i,seq in {"1":["File:PTT Pul Müzesi.JPG","File:PTT Pul Müzesi 2.JPG"],"2":["File:Ethnography Museum of Ankara.jpg","File:Ankara Ethnography Museum Ahi Şerefeddin Türbesinde Ahi Şerefeddin’e ait olan sanduka in 2014 11.jpg"],"3":["File:Resim ve Heykel Müzesi Ankara.jpg","File:Devlet Resim ve Heykel Müzesi.JPG"],"5":["File:Ankara Displays in Ankara Vakıf Eserleri Müzesi Manuscript in 2012 01.jpg","File:Ankara Displays in Ankara Vakıf Eserleri Müzesi Kilim from Adana in 2012 05.jpg"],"6":["File:Türkiye İş Bankası Building in Ankara Ulus.jpg","File:Türkiye İş Bankası İktisadi Bağımsızlık Müzesi 02.jpg"],"9":["File:Ancara 2010 27.JPG","File:Ancara 2010 28.JPG","File:Ankara Kale 034.jpg","File:Kale, Altındağ, Ankara (4).jpg","File:Kale, Altındağ, Ankara (6).jpg"],"12":["File:Kale, Altındağ (2023) 31.jpg","File:Kale, Altındağ (2023) 32.jpg","File:Kale, Altındağ (2023) 33.jpg","File:Kale, Altındağ (2023) 34.jpg","File:Kale, Altındağ (2023) 35.jpg","File:Kale, Altındağ (2023) 36.jpg"],"13":["File:Ankara Palas 1.JPG","File:ANKARA PALAS - panoramio.jpg"]}.items():
    try:pictures(i,metadata(titles='|'.join(seq)),6)
    except Exception as e:print(i,e)
for i,q in enumerate(['Julianus Sütunu','Gökyay','Safranhan','Ankara Column Julian','Karacabey hamam','Ankara Chess Museum','Ankara Kınacızade Konağı','Ankara restaurant kale','Ankara Uludağ Kebapçısı']):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=10)
        Path(f'research/find{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
        if i<6:pictures('f'+str(i),rows,2)
    except Exception as e:print(i,e)
