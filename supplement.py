"""Microsoft Global ML Building Footprints (Vietnam quadkey 132213001) under CDLA Permissive 2.0."""
import gzip,json,sys
from shapely.geometry import Polygon,LineString
from shapely import STRtree
d=json.load(open('han.json'))
items=[Polygon(p) for _,_,p in d['buildings']]+[LineString(p).buffer(w*.43) for k,n,w,b,p in d['roads']]+[Polygon(p) for p in d['green']+d['water']]
idx=STRtree(items)
land=[Polygon(p) for p in d['land']]
res=[]
def project(q):
 x=(q[0]-108.227897)*107000;y=(q[1]-16.06117)*110660
 return [round((x+y*.033)*.2026,2),round((x*.033-y)*.2026,2)]
for line in gzip.open(sys.argv[1]):
 if b'108.2' not in line:continue
 f=json.loads(line)
 ring=f['geometry']['coordinates'][0]
 x,y=project(ring[0])
 if not (-405<x<232 and -435<y<390):continue
 poly=Polygon(list(map(project,ring)))
 if not poly.is_valid or poly.area<1.2 or not any(a.contains(poly) for a in land):continue
 if len(idx.query(poly,predicate='intersects')):continue
 p=poly.simplify(.16)
 res.append([list(v) for v in list(p.exterior.coords)[:-1]])
print(len(res))
json.dump(res,open('supplement.json','w'),separators=(',',':'))
