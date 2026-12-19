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

for i,seq in enumerate([["File:Ankara asv2021-10 img71 Republic Museum.jpg","File:Ankara asv2021-10 img72 Republic Museum.jpg","File:Ankara asv2021-10 img73 Republic Museum.jpg","File:Ankara asv2021-10 img74 Republic Museum.jpg"],["File:Ankara Museum of the Republic Presidential lounge in 2019 3908.jpg","File:Ankara Museum of the Republic Presidential lounge in 2019 3910.jpg","File:Ankara Museum of the Republic Presidential lounge in 2019 3909.jpg","File:Ankara Museum of the Republic Presidential lounge in 2019 3907.jpg","File:Ankara Museum of the Republic Presidential lounge in 2019 3906.jpg"]]):
    try:pictures('m'+str(i),metadata(titles='|'.join(seq)),3)
    except Exception as e:print(e)
for i,coord in enumerate(['39.93742|32.86338','39.93775|32.86365','39.9371|32.8631']):
    try:
        rows=metadata(generator='geosearch',ggsnamespace=6,ggscoord=coord,ggsradius=110,ggslimit=50)
        Path(f'research/geo{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
        pictures('geo'+str(i),[r for r in rows if not re.search('interior|44.jpg|45.jpg|Kelime|museum|Müze|Erimtan|Arslan|saat kulesi',r['name'],re.I)],12)
    except Exception as e:print(i,e)
for i,q in enumerate(['Çukurhan Ankara','Kale Kapısı Ankara','Ankara Atpazarı','Ankara Rahmi Koç Museum exterior','Ankara museum republic','Ankara Kale Altındağ 2023']):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q,gsrlimit=15)
        Path(f'research/find{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
        pictures('n'+str(i),rows,4)
    except Exception as e:print(i,e)
