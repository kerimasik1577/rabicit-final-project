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

seq=["File:Erimtan.jpg","File:Ankara asv2021-10 img31 Citadel.jpg","File:Kale, Altındağ (2023) 39.jpg","File:Kale, Altındağ (2023) 41.jpg","File:Kale, Altındağ (2023) 42.jpg","File:Kale, Altındağ (2023) 43.jpg","File:Kale, Altındağ (2023) 46.jpg","File:Kale, Altındağ (2023) 47.jpg","File:Kale, Altındağ (2023) 48.jpg","File:Kale, Altındağ.jpg","File:Ankara Aug 2023 13 38 58 001000.jpeg","File:Ankara Aug 2023 13 39 04 215000.jpeg","File:Ankara Aug 2023 13 39 10 365000.jpeg","File:Gate of Ankara Castle (1).jpg","File:Musée Çengelhan Rahmi M. Koç.jpg","File:Ankara Hisar Kapı looking out in 2011 01.jpg","File:Ankara Hisar Kapı in 2011 02.jpg","File:Ankara Kalesi Güney Hisarı.jpg","File:Güney Hisarı, Ankara Kalesi.jpg","File:Ankara asv2021-10 img32 Citadel.jpg"]
for i in range(0,len(seq),6):
    try:pictures('set'+str(i),metadata(titles='|'.join(seq[i:i+6])),6)
    except Exception as e:print(e)
for i,q in enumerate(['"Hisar Kapı" Ankara','"Ankara Castle" square','"Ankara" "Çukurhan"','"Ankara" "Cukurhan"','"Kale Meydanı" Ankara']):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q,gsrlimit=15)
        Path(f'research/find{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
        pictures('n'+str(i),rows,5)
    except Exception as e:print(i,e)
