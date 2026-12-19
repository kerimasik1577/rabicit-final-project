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

for i,seq in {"6":["File:Ankara Suluhan general picture in 2004 01.jpg","File:Ankara Suluhan shops in 2005 10.jpg","File:Ankara Suluhan Inside prayer room in 2014 12.jpg"],"8":["File:Ankara Clock Tower (12984453165).jpg","File:Ankara Kalesi Saat Kulesi ve Burçları.png"],"10":["File:Ankara asv2021-10 img71 Republic Museum.jpg","File:Ankara asv2021-10 img72 Republic Museum.jpg","File:Ankara asv2021-10 img73 Republic Museum.jpg"],"11":["File:Ankara Hacı Bayram Mosque Interior in 2011 05.jpg","File:Ankara Hacı Bayram Mosque Interior in 2011 06.jpg","File:Hacı Bayram Mosque - interior 2024.jpg"],"14":["File:Hamamonuevleri.jpg","File:Hamamönü (9663854025).jpg","File:Hamamönü (6477376115).jpg"],"17":["File:Ankara Zafer Anıtı.jpg","File:Ulus Zafer Anıtı3.jpg","File:Ankara asv2021-10 img38 Victory Monument.jpg"]}.items():
    try:pictures(i,metadata(titles='|'.join(seq)),3)
    except Exception as e:print(e)
for i,q in enumerate(['Taceddin Sultan Mosque Ankara','Taceddin Sultan Camii','Ankara Kale Meydanı','Ankara Kalesi panorama','Ankara castle entrance','Ankara Çengelhan exterior','Ankara Hamamönü Mehmet Akif Ersoy','Ankara saat kulesi Kale','Ankara Çukur Han']):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=14)
        Path(f'research/find{i}.json').write_text(json.dumps(rows,ensure_ascii=False))
        pictures('f'+str(i),rows,4)
    except Exception as e:print(i,e)
