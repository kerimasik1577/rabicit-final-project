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
import streets
from concurrent.futures import ThreadPoolExecutor
def roads():
    data=streets.download()
    output=streets.build(data)
    Path('research/streets.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':'))+'\n')
    landmarks=[]
    for p in data:
        tags=p.get('tags',{})
        if 'name' in tags and ('museum' in str(tags) or tags.get('tourism') or 'historic' in tags or tags.get('amenity')=='place_of_worship'):
            landmarks.append([p['id'],tags['name'],p.get('lat'),p.get('lon'),p.get('nodes',[])[:2]])
    Path('research/landmarks.json').write_text(json.dumps(landmarks,ensure_ascii=False))
pool=ThreadPoolExecutor(max_workers=1)
task=pool.submit(roads)
queries=['Ankara Kalesi','Kelime Müzesi','Arslanhane Mosque','Erimtan','Museum of Anatolian Civilizations','Çengelhan','Suluhan Ankara','Çukurhan Ankara','Ankara castle gate clock','Kurtuluş Savaşı Müzesi Ankara','Cumhuriyet Müzesi Ankara','Hacı Bayram Mosque','Temple Augustus Ankara','Roman Baths Ankara','Hamamönü','Mehmet Akif Ersoy Museum Ankara','Ulucanlar','Ulus Ankara Zafer Anıtı']
for i,q in enumerate(queries):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=14)
        print(i,q,len(rows),flush=True)
        Path(f'research/{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
    except Exception as e: print(i,q,str(e)[:120],flush=True)
task.result()
