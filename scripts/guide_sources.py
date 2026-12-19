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
files={"0b":["File:Ankara Castle.jpg","File:Ankara Akkale from south - Şark Kalesi in 2011 04.jpg","File:Ankara Kalesi üst bölüm.jpg","File:Ankara Şark Kalesi in 2011 02.jpg"],"9b":["File:Ankara Museum of the War of Independence in 2005 01.jpg"],"16b":["File:Ulucanlar Cezaevi Müzesi, Ulus 17.jpg","File:Ulucanlar Cezaevi Müzesi, Ulus 20.jpg","File:Ulucanlar Cezaevi Müzesi, Ulus 24.jpg","File:Ulucanlar Cezaevi Müzesi, Ulus 15.jpg"],"1b":["File:Kelime Müzesi Giriş Katı.jpg","File:Kelime Müzesi alfabe.jpg","File:Kelime Müzesi 02.jpg","File:Kelime Müzesi 03.jpg","File:Kelime Müzesi 04.jpg","File:Kelime Müzesi 12.jpg","File:Kelime Müzesi 25.jpg","File:Kelime Müzesi 38.jpg","File:Kelime Müzesi 55.jpg","File:Kelime Müzesi 80.jpg","File:Kelime Müzesi 85.jpg"]}
for i,seq in files.items():
    try:
        rows=metadata(titles='|'.join(seq))
        pictures(i,sorted(rows,key=lambda r:seq.index(r['name']) if r['name'] in seq else 99),11)
    except Exception as e: print('issue',i,str(e)[:70],flush=True)
