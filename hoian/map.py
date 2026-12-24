import xml.etree.ElementTree as E,sys,json
root=E.parse(sys.argv[1])
def tags(w):return {x.get('k'):x.get('v') for x in w.findall('tag')}
def xy(n):return [round((float(n.get('lon'))-108.326)*107100,2),round((15.877-float(n.get('lat')))*110660,2)]
nodes={n.get('id'):xy(n) for n in root.findall('node')}
ways={w.get('id'):(tags(w),[nodes[x.get('ref')] for x in w.findall('nd')]) for w in root.findall('way')}
from shapely.geometry import Polygon,box,LineString
from shapely import get_parts
from math import atan2,dist
bounds=box(-215,-150,300,208)
def coords(line):return [[round(x,2),round(z,2)] for x,z in line.coords]
p=ways['428995001'][1]
north=Polygon(p+[[p[-1][0],-2000],[p[0][0],-2000]]).buffer(0)
land=[coords(a.exterior) for g in [north,Polygon(ways['689733437'][1])] for a in get_parts(g.intersection(bounds))]
roads=[];houses=[]
for id,(t,p) in ways.items():
 if 'highway'in t and id!='39268284' and t['highway']!='steps':
  for a in get_parts(LineString(p).intersection(bounds)):
   if a.length>1:roads.append([id,t.get('name',''),5 if t.get('name') else 2.5,'bridge'in t,coords(a)])
 if 'building'in t and id!='631074476' and len(p)>3:
  g=Polygon(p).buffer(0)
  if g.area<9 or not bounds.contains(g):continue
  a,b,c,corner,_=g.minimum_rotated_rectangle.exterior.coords
  if dist(a,b)>dist(b,c):a,b,c=b,c,corner
  assert min(dist(a,b),dist(b,c))>0
  x,z=g.minimum_rotated_rectangle.centroid.coords[0]
  if abs(x-2)<11 and -26<z<-9:continue
  houses.append([id,*[round(v,3) for v in [x,z,dist(a,b)*.965,dist(b,c)*.955,atan2(b[1]-a[1],b[0]-a[0])]],t.get('building:levels','')])
print(len(roads),len(houses),[len(p) for p in land])
json.dump(dict(land=land,roads=roads,houses=houses,axis=ways['39268284'][1],temple=ways['631074476'][1]),open('hoian/osm.json','w'),ensure_ascii=False,separators=(',',':'))
