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
        if not row.get('LicenseShortName','').startswith(('CC BY','CC0','Public domain')) or (row['w']<row['h']*.95 and len(rows)>3) or not row['url'].split('?')[0].lower().endswith(('.jpg','.jpeg','.png')):continue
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
files={"0":["File:Castillo de Ankara, Ankara, Turquía, 2024-10-02, DD 04.jpg","File:Ankara Kalesi surları.jpg","File:Ankara Kalesi giriş.jpg"],"1":["File:Kelime Müzesi 05.jpg","File:Kelime Müzesi 09.jpg","File:Kelime Müzesi 87.jpg"],"2":["File:Ankara Aslanhane Camii Columns in 2014 15.jpg","File:Ankara Aslanhane Camii Mihrab in 2014 05.jpg","File:Ankara Aslanhane Camii Seen from Ahi Şerafettin Zaviyesi in 2012 01.jpg"],"3":["File:Erimtan.jpg","File:Ankara - Erimtan Arkeoloji ve Sanat Müzesi 0626.jpg","File:Ankara - Erimtan Arkeoloji ve Sanat Müzesi 0969.jpg"],"4":["File:Museum of Anatolian Civilizations001.jpg","File:Anatolian Civilizations Museum 1367.jpg","File:Museum of Anatolian Civilizations 03.jpg"],"5":["File:Rahmi M. Koç Museum, Ankara.jpg","File:Çengelhan Rahmi Koç Museum ANKARA.jpg","File:Ankara Çengelhan Rahmi Koç Museum General view in 2011 03.jpg"],"6":["File:Suluhan, Ankara, Turkey.JPG","File:Ankara Suluhan general picture in 2014 06.jpg"],"8":["File:Ankara Kalesi Saat Kulesi ve Kale Kapısı.png","File:Ankara Saat Kulesi, Ankara Kalesi.jpg"],"9":["File:War of Independence Museum.jpg","File:Ankara Museum of the War of Independence in 2005 02.jpg","File:Ankara Museum of the War of Independence in 2005 03.jpg"],"10":["File:Cumhuriyet Müzesi.jpg","File:Ankara Museum of the Republic Presidential lounge in 2019 3907.jpg"],"11":["File:Hacı Bayram Mosque 2024 (1).jpg","File:Haci Bayram Mosque 02.jpg"],"12":["File:Ankara Augustus Tapınağı.jpg","File:Augustus Tapınağı.jpg","File:Augustus Tapınağı ve Hacı Bayram Camii çevresi, 2023 18.jpg"],"13":["File:Baños romanos, Ankara, Turquía, 2024-10-03, DD 09.jpg","File:Baños romanos, Ankara, Turquía, 2024-10-03, DD 40-44 PAN.jpg","File:Baños romanos, Ankara, Turquía, 2024-10-03, DD 23.jpg"],"14":["File:Tarihi Hamamönü Evleri, Ankara.jpg","File:Hamamönü square (5710173595).jpg"],"15":["File:Mehmet Akif Ersoy müze evi.JPG"],"16":["File:Ulucanlar Cezaevi Müzesi.jpg","File:Ulucanlar Cezaevi Müzesi, 2019 02.jpg","File:Ulucanlar Cezaevi Müzesi, Ulus 03.jpg"],"17":["File:Victory Monument (Ankara) in October 2024 02.jpg","File:Ankara Zafer Anıtı3.jpg"]}
for i,seq in files.items():
    try:
        rows=metadata(titles='|'.join(seq))
        pictures(i,sorted(rows,key=lambda r:seq.index(r['name']) if r['name'] in seq else 99),3)
    except Exception as e: print('issue',i,str(e)[:70],flush=True)
for j,q in enumerate(['"Çukur Han" Ankara','Çukurhan','Ankara Kale Meydanı','Divan Cukurhan','Ankara Samanpazarı']):
    try:
        rows=metadata(generator='search',gsrnamespace=6,gsrsearch=q+' filetype:bitmap',gsrlimit=14)
        Path(f'research/cukur{j}.json').write_text(json.dumps(rows,ensure_ascii=False))
        print('cukur',q,len(rows),flush=True)
        if rows:pictures('7x'+str(j),rows,3)
    except Exception as e: print('issue',j,str(e)[:70],flush=True)
