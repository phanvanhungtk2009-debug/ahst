"""Rebuild the web geometry from the same .osm extract used by map.py.
Usage: python hoian/streets.py ha.osm (Shapely 2.1+).
All dimensions without an OSM width tag are estimates in metres.
"""
from pathlib import Path
from math import dist
import json, sys, xml.etree.ElementTree as ET
from shapely import LineString, Polygon, Point, STRtree, union_all, get_parts, constrained_delaunay_triangles, orient_polygons

base=Path(__file__).parent
data=json.loads((base/'osm.json').read_text())
root=ET.parse(sys.argv[1]).getroot()
nodes={n.get('id'):(round((float(n.get('lon'))-108.326)*107100,2),round((15.877-float(n.get('lat')))*110660,2)) for n in root.findall('node')}
ways={w.get('id'):w for w in root.findall('way')}
estimates={'35952523':3.8,'35952532':4.6,'35952543':4.5,'35952556':4.0,
 '35952560':4.6,'35952581':5.4,'485160142':5.4,'485160143':3.95,
 '35952574':5.3,'1281365649':5.3,'1281365650':5.3,'160628026':5.3,
 '160628022':4.35,'610681204':4.25,'610681450':3.7,'160628025':4.4,
 '160628176':4.25,'160628079':4.5,'296134433':2.7,'296134432':3.6,
 '565583400':1.8,'199241736':2.2}
tags={}; sections=[];roads=[]
for k,name,_,bridge,line in data['roads']:
 t={p.get('k'):p.get('v') for p in ways[k].findall('tag')}
 default={'path':1.4,'footway':1.6,'pedestrian':2.7,'secondary':5.4,'residential':4.5,'tertiary':5.1}.get(t['highway'],3.65 if name else 2.15)
 w=float(t['width']) if 'width' in t else estimates.get(k,default)
 typ={'wood':'timber','concrete:plates':'plates','concrete':'concrete','paving_stones':'pavers','sett':'pavers','asphalt':'asphalt'}.get(t.get('surface'),'pavers' if bridge or k=='160628026' or w<2.5 else 'asphalt')
 tags[k]=[w,typ,'width' in t,'surface' in t]
 road=LineString(line)
 if w>=2.7:roads.append(road)
 if bridge:continue
 sections.append((typ,road.buffer(w/2,quad_segs=4),t.get('sidewalk')!='no' and w>=3.6))
# Shared junctions without overlapping or flickering street meshes.
def points(p):return [[round(x,3),round(y,3)] for x,y in p]
def triangles(poly):
 return [points(list(t.exterior.coords)[:-1]) for t in get_parts(constrained_delaunay_triangles(poly)) if t.area>.0003]
taken=Polygon(); surfaces={}
for typ in ['plates','asphalt','concrete','pavers']:
 g=union_all([s for m,s,_ in sections if m==typ]).simplify(.025)
 surfaces[typ]=triangles(g.difference(taken))
 taken=taken.union(g)
edge=union_all([s for _,s,kerb in sections if kerb]).buffer(.19,quad_segs=3)
surfaces['gutter']=triangles(edge.difference(taken).simplify(.025))
tree=STRtree(roads)
lots={}
for k,*_ in data['houses']:
 raw=[nodes[n.get('ref')] for n in ways[k].findall('nd')]
 poly=orient_polygons(Polygon(raw).buffer(0))
 if poly.geom_type!='Polygon':poly=max(get_parts(poly),key=lambda p:p.area)
 ring=points(list(poly.exterior.coords)[:-1])
 # Pick outward-facing edges close to a street. Local +Z is the outward normal.
 faces=[]
 for i,a in enumerate(ring):
  b=ring[i-1];l=dist(a,b)
  if l<2.12:continue
  x,y=(a[0]+b[0])/2,(a[1]+b[1])/2
  normal=((b[1]-a[1])/-l,(b[0]-a[0])/l)
  mid=Point(x,y);line=roads[tree.nearest(mid)]
  p=line.interpolate(line.project(mid));clear=mid.distance(p)
  if clear>10.5 or clear<1.45:continue
  if ((p.x-x)*normal[0]+(p.y-y)*normal[1])/clear<.65:continue
  faces.append([i,round(clear,2)])
 lots[k]=[ring,faces]
result={'source':'© OpenStreetMap contributors · ODbL 1.0','profiles':tags,'surfaces':surfaces,'lots':lots}
(base/'streets.json').write_text(json.dumps(result,ensure_ascii=False,separators=(',',':')))
print(len(lots),'footprints,',sum(len(v[1]) for v in lots.values()),'facades,',len(tags),'ways,',sum(t[2] for t in tags.values()),'widths tagged')
