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

import streets
def places():
    data=streets.download()
    pts={p['id']:[p['lat'],p['lon']] for p in data if 'lat' in p}
    out=[]
    for p in data:
        t=p.get('tags',{})
        if 'name' not in t:continue
        xy=[pts[n] for n in p.get('nodes',[p['id']]) if n in pts]
        if xy:out.append([t['name'],p['id'],*[round(sum(map(float,a))/len(xy),7) for a in zip(*xy)],t.get('amenity')])
    Path('research/osm.json').write_text(json.dumps(out,ensure_ascii=False))
try:places()
except Exception as e:print(e)
queries=['Julian column Ankara','Ankara PTT Pul Müzesi','Ankara Ethnography Museum','Ankara State Art Sculpture Museum','Ankara Satranç Müzesi','Ankara Vakıf Eserleri Müzesi','Ankara İş Bankası','Ankara Karacabey Hamamı','Ankara Zenger','Kınacızade Ankara','Ankara restoran kale','Ankara Tarihi lokanta','Ankara Pilavoğlu','Ankara Palas','Ankara Aslanhane türbe','Ankara Hacı Arif','Ankara Bozacısı','Ankara kebapçısı','Ankara kale konak','Ankara Çengelhan brasserie','Ankara restaurant castle']
for i,q in enumerate(queries):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=16)
        Path(f'research/list{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
    except Exception as e:print(e)
