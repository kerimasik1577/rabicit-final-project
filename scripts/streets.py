"""Regenerate the public OSM pedestrian extract used by the static planner."""
import json
from pathlib import Path
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from xml.etree import ElementTree

box = (39.9294, 32.8516, 39.947, 32.869)
s, w, n, e = box
query = f'[out:json][timeout:45];way["highway"]({s},{w},{n},{e});(._;>;);out body;'
allowed = set("footway pedestrian path steps living_street residential service unclassified tertiary tertiary_link secondary secondary_link primary primary_link track road".split())

def download():
    for base in ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://api.openstreetmap.org/api/0.6/map']:
        try:
            xml = base.endswith('/map')
            params = {'bbox':f'{w},{s},{e},{n}'} if xml else {'data':query}
            req = Request(base+'?'+urlencode(params),headers={'User-Agent':'RabiCit/1.0 (https://github.com/kerimasik1577/rabicit-final-project)'})
            with urlopen(req,timeout=55) as stream:
                if xml:
                    root=ElementTree.parse(stream).getroot()
                    return [dict(type=el.tag, **el.attrib, tags={tag.get('k'):tag.get('v') for tag in el.findall('tag')},nodes=[nd.get('ref') for nd in el.findall('nd')]) for el in root if el.tag in ('way','node')]
                data=json.load(stream)
                if data.get('elements') and not data.get('remark'):
                    return data['elements']
        except Exception as exc:
            print(base,exc,flush=True)
    raise RuntimeError('No complete OSM response')

def restricted(t):
    if t.get('foot') in ('yes','designated','permissive'): return False
    return (t.get('access') in ('no','private','customers','permit','delivery') or
            t.get('foot') in ('no','private','use_sidepath') or
            t.get('barrier') in ('wall','fence','retaining_wall','block','hedge'))

def build(elements):
    nodes={p['id']:p for p in elements if p['type']=='node' and not restricted(p.get('tags',{}))}
    points=[]; ids={}; ways=[]
    for way in elements:
        t=way.get('tags',{})
        if way['type']!='way' or t.get('highway') not in allowed or restricted(t): continue
        if t.get('area')=='yes' or t.get('sidewalk')=='separate' or t.get('indoor')=='yes': continue
        line=[]
        direction=t.get('oneway:foot')
        for ref in way['nodes']+[None]:
            p=nodes.get(ref)
            if not p or not (s<=float(p['lat'])<=n and w<=float(p['lon'])<=e):
                if len(line)>1:
                    ways.append([t['highway'], t.get('name',''), int(direction in ('yes','1','-1')), line[::-1] if direction=='-1' else line])
                line=[]
                continue
            if ref not in ids:
                ids[ref]=len(points)
                points.append([round(float(p['lat']),6),round(float(p['lon']),6)])
            line.append(ids[ref])
    if len(points)<500 or len(ways)<100: raise ValueError('Incomplete street network')
    print(len(points),'nodes',len(ways),'ways')
    return dict(source='© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright',bounds=box,points=points,ways=ways)

if __name__=='__main__':
    result=build(download())
    Path('planner/streets.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':'))+'\n')
