"""Validate 17 connected OSM way sections and produce the web GeoJSON."""
import json, math, xml.etree.ElementTree as ET, pathlib as pl
import sys
base=pl.Path(__file__).resolve().parent
r=ET.parse(sys.argv[1]).getroot()
coords={int(n.get('id')):(float(n.get('lon')),float(n.get('lat'))) for n in r.findall('node')}
def xy(pt):
 return (round((pt[0]-108.326)*107100,2),round((15.877-pt[1])*110660,2))
d={k:xy(pt) for k,pt in coords.items()}
def tags(n):return {t.get('k'):t.get('v') for t in n.findall('tag')}
ways={int(n.get('id')):([int(i.get('ref')) for i in n.findall('nd')],tags(n)) for n in r.findall('way')}
odata=json.loads((base/'osm.json').read_text())
parts=[
[(485160143,2987273568,470538283),(39268284,470538283,2987273573)],
[(35952560,2987273573,420266791)],
[(35952581,420266791,1726781754),(485160142,1726781754,5959371009)],
[(35952523,5959371009,420266668)],
[(160628022,420266668,420266783)],
[(35952543,420266783,420266788),(610681204,420266788,420266687)],
[(610681450,420266687,420266685),(160628025,420266685,420266380),(35952574,420266380,11892910332),(1281365649,11892910332,11892910333),(1281365650,11892910333,1726781682),(160628026,1726781682,420266393)],
[(160628079,420266393,1726781680),(160628176,1726781680,1726781660)]]
geo={'type':'FeatureCollection','name':'Hội An • Tuyến đi bộ 3D 1.4','license':'ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/','attribution':'© OpenStreetMap contributors https://www.openstreetmap.org/copyright','features':[]}
links=[];last=None;acc=0
for stage,legs in enumerate(parts,1):
 for way,a,b in legs:
  path,t=ways[way]
  i,j=path.index(a),path.index(b)
  route=path[i:j+1] if i<j else path[j:i+1][::-1]
  assert route[0]==a and route[-1]==b and (last==None or a==last)
  last=b
  ps=[d[k] for k in route]
  length=sum(math.dist(a,b) for a,b in zip(ps,ps[1:]))
  # Every geographic vertex must also exist in the matching street data.
  p=odata['axis'] if way==39268284 else next(l for k,_,_,_,l in odata['roads'] if int(k)==way)
  indices=[p.index(list(q)) for q in ps]
  assert all(abs(u-v)==1 for u,v in zip(indices,indices[1:]))
  props=dict(stage=stage,sequence=len(links)+1,name=t['name'],osm_way=way,from_node=a,to_node=b,surface=t.get('surface'),start_m=round(acc,2),length_m=round(length,2),mode='virtual_walk',vehicle=t.get('vehicle'))
  geo['features'].append(dict(type='Feature',properties=props,geometry={'type':'LineString','coordinates':[coords[k] for k in route]}))
  links.append(dict(**props,pts=ps));acc+=length
 print(stage,round(sum(l['length_m'] for l in links if l['stage']==stage),1),round(acc,1))
print(len(links),acc, sum(len(k["pts"])-1 for k in links)+1)
(base/'walk-route.json').write_text(json.dumps(geo,ensure_ascii=False,separators=(',',':')))
