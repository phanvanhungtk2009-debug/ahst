"""Run with Python 3 and Shapely 2. Source data © OpenStreetMap contributors, ODbL 1.0."""
from pathlib import Path
import xml.etree.ElementTree as E, json, re, math, urllib.request
from shapely.geometry import LineString,Polygon,box
from shapely import get_parts
from shapely.ops import split
import sys
P={};W={};R={}
for i,(south,north) in enumerate([(16.048,16.078),(16.078,16.084),(16.041,16.048)]):
 url=f'https://api.openstreetmap.org/api/0.6/map?bbox=108.207,{south},108.24,{north}'
 root=E.parse(sys.argv[i+1] if len(sys.argv)>1 else urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'DaNang3D/0.7 github.com/phanvanhungtk2009-debug/ahst'}))).getroot()
 for e in root.findall('node'):
  x=(float(e.get('lon'))-108.227897)*107000
  y=(float(e.get('lat'))-16.06117)*110660
  P[e.get('id')]=(round((x+y*.033)*.2026,2),round((x*.033-y)*.2026,2))
 def tags(e):return {n.get('k'):n.get('v') for n in e.findall('tag')}
 for e in root.findall('way'):W[int(e.get('id'))]=([P[n.get('ref')] for n in e.findall('nd')],tags(e))
 for e in root.findall('relation'):R[int(e.get('id'))]=e
bounds=box(-420,-461,238,410)
def pts(g):return [[round(x,2),round(y,2)] for x,y in g.coords]
def number(s):
 m=re.match(r'[0-9.]+',s or '')
 return float(m[0]) if m else 0
def pieces(g):
 if g.geom_type in ['Polygon','LineString']:yield g
 elif hasattr(g,'geoms'):
  for a in g.geoms:yield from pieces(a)
out=dict(roads=[],buildings=[],green=[],land=[],banks=[],water=[],trees=[])
east,west=[LineString(W[k][0]) for k in (295386192,303047261)]
for l,j in [(east,1),(west,-1)]:
 g=box(-510,-445,263,400)
 for poly in split(g,l).geoms:
  if (poly.centroid.x)*j>0 and poly.area>10000:out['land'].append(pts(poly.exterior))
 for line in pieces(l.intersection(g)):out['banks'].append(pts(line))
for n in R[1891359].findall('member'):
 k=int(n.get('ref'))
 if n.get('role')=='inner' and k in W and len(W[k][0])>3:
  for a in pieces(Polygon(W[k][0]).buffer(0).intersection(bounds)):
   if a.area>1:out['land'].append(pts(a.exterior))
for k,(p,t) in W.items():
 if len(p)<2:continue
 road=t.get('highway')
 if road and road not in ['construction','proposed','elevator','steps','corridor']:
  if k in [199383481,295386151,694830396]:continue
  width=number(t.get('width')) or number(t.get('lanes'))*3.3 or {'trunk':10,'primary':9,'secondary':8,'tertiary':7,'residential':5,'service':3.6,'footway':1.8,'path':1.5}.get(road,4)
  for a in pieces(LineString(p).intersection(bounds)):
   if a.length>.15:out['roads'].append([k,t.get('name',''),round(min(4,width*.2026),2),int(t.get('bridge','no')!='no'),pts(a)])
 if len(p)<4 or p[0]!=p[-1]:continue
 kind='buildings' if t.get('building') not in (None,'no','roof') else 'green' if t.get('leisure') in ('garden','park','pitch','playground') or t.get('landuse') in ('grass','forest','recreation_ground','village_green') or t.get('natural') in ('wood','grassland','scrub') else 'water' if t.get('natural')=='water' else ''
 if not kind:continue
 for a in pieces(Polygon(p).buffer(0).intersection(bounds)):
  if a.geom_type!='Polygon' or a.area<.13:continue
  line=pts(a.simplify(.04).exterior)
  if kind=='buildings':
   h=number(t.get('height')) or number(t.get('building:levels'))*3.3
   out[kind].append([k,round(h,1),line])
  else:out[kind].append(line)
for z in range(5,104):
 x=max(pt.x for pt in get_parts(east.intersection(LineString([(-100,z),(140,z)]))))
 out['trees'].append(round(x,2))
print({k:len(v) for k,v in out.items()},sum(h>0 for k,h,p in out['buildings']))
print(out['trees'])
print([(k,n,p[0],p[-1]) for k,n,w,b,p in out['roads'] if b and abs(p[0][1])>210 and len(p)>1][:16])
print([(k,h,p[0]) for k,h,p in out['buildings'] if k in [295178275,295178280]])
out['license']='© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright'
Path('han.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
