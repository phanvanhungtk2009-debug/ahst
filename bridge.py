from pathlib import Path
root=Path(__file__).resolve().parent
import bpy as b, math
from mathutils import Vector as V
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
colors={'paving':'ad5636','jade':'217666','gold':'ffba20','light':'ffef94','dark':'23223e','steel':'605079','red':'e73218','cyan':'66eeff','pink':'143cff','bronze':'a13b06','amber':'f98b0a','cable':'927754','road':'525058','white':'fffbef'}
data={k:([],[]) for k in colors}
def mesh(k,p,f):
 v,t=data[k]; n=len(v);v.extend(p);t.extend([[n+i for i in a] for a in f])
def box(x,y,z,a,d,h,k):
 mesh(k,[(x+i*a/2,y+j*d/2,z+l*h/2) for l in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],[(3,2,1,0),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)])
def rod(a,c,r,k='gold',s=None):
 a,c=V(a),V(c);w=(c-a).normalized();u=w.orthogonal().normalized();v=w.cross(u)
 mesh(k,[p+q*(u*cos(i*pi/5)+v*sin(i*pi/5)) for p,q in [(a,r),(c,r if s==None else s)] for i in range(10)],[(i,(i+1)%10,10+(i+1)%10,10+i) for i in range(10)]+[list(reversed(range(10))),list(range(10,20))])
def path(p,r,k='gold'):
 for a,c in zip(p,p[1:]):rod(a,c,r,k)
box(0,0,6,154,10,.8,'dark')
box(0,0,6.405,154,9.9,.012,'road')
box(0,0,6.47,154,2.68,.12,'paving')
for x in [-69,-53,-23,23,53,69]:
 box(x,0,1,4,10,2,'dark')
 for j in [-1,1]:
  rod((x,j*3,1),(x,j*3,6),1,'steel',1.7)
  box(x,j*3,4.92,4.6,4.3,1.3,'steel')
for j in [-1,1]:
 for z,k in [(6.2,'steel'),(7,'light')]:box(0,j*4.99,z,154,.09,.09,k)
 for x in range(-76,77):box(x,j*4.99,6.7,.045,.05,.6,'steel')
 for x in range(-75,76,10):
  path([(x,j*3.92,6),(x,j*3.92,10),(x,j*3.3,10.5)],.055,'steel')
  box(x,j*3.3,10.5,.16,.44,.11,'white')
  box(x,j*3.92,8.8,.11,.14,.72,'cyan')
  path([(x,j*(3.92+.19*sin(n*.55)),10.8-n*.17) for n in range(12)],.026,'steel')
 for x in range(-74,75,5):
  box(x,j*3.65,5.57,1.15,2.55,.05,'pink')
 for lane in [2.25,3.08]:
  for x in range(-76,77,3):box(x,j*lane,6.42,1.35,.036,.012,'white')
 box(0,j*4.45,6.46,154,1.1,.11,'paving')
 box(0,j*3.9,6.51,154,.08,.22,'light')
 for z in [6.66,6.78,6.9,7.02]:box(0,j*4.99,z,154,.035,.036,'jade')
 for x in range(-76,77):box(x,j*4.99,6.78,.042,.04,.55,'steel')
 box(0,j*4.99,7.06,154,.07,.055,'light')
def height(x):
 u=abs(x)
 if u<=23:return 4.6+11.35*(1-(u/23)**2)
 if u<=53:return 4.6+7.15*(1-((u-38)/15)**2)
 return 5.3+8.4*sin((u-53)*pi/(32 if x<0 else 20))
# Segmented steel arch, paired suspension cables and dorsal scales
for i in range(-140,119):
 x=i/2;z=height(x)
 for j in range(5):
  a=j*2*pi/5+pi/2
  rod((x,.81*cos(a),z+.73*sin(a)),(x+.5,.81*cos(a),height(x+.5)+.73*sin(a)),.34,'gold')
 if abs(x)<52 and z>7 and i%4==0:
  for j in [-1,1]:
   rod((x,j*.82,z),(x,j*.82,6.5),.033,'cable')
   rod((x,j*1.1,z-.46),(x,j*1.1,z+.54),.083,'bronze')
   rod((x,j*.84,z+.5),(x-1.32,j*1.03,z+1.4),.37,'gold',.025)
   rod((x,j*1.18,z+.05),(x-.92,j*1.18,z+.64),.082,'light')
# Layered steel profiles in the longitudinal plane
def plate(contour,y,width,k):
 n=len(contour)
 mesh(k,[(x,y+dy,z) for dy in [-width/2,width/2] for x,z in contour],[list(range(n)),list(reversed(range(n,2*n)))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
def disc(x,y,z,r,w,k):
 rod((x,y-w/2,z),(x,y+w/2,z),r,k)
def curl(x,z,r,a,b):
 return [(x+r*cos(a+(b-a)*i/14),z+r*sin(a+(b-a)*i/14)) for i in range(15)]
# Gold brow, eye, swept mane and scalloped lower jaw
profile=[(64.95,14.76),(64.42,15.2),(63.5,15.1),(63.2,15.85),(62.4,15.45),(62.2,16.08),(61.2,16.48),(60.8,16.22),(60,16.4),(59.3,16.23),(58.7,15.83),(57.7,15.5),(56.7,15.1),(57.65,15.04),(56.4,14.38),(57.35,14.42)]+curl(55.6,14.12,.52,1,4.7)+[(56.59,13.5),(58.52,14.22),(57.31,13.04),(56.44,12.82),(57.52,12.55),(58.86,13.05),(57.86,11.91),(58.93,12.21),(59.5,12.71),(59.36,11.13),(60.85,12.47),(60.78,11.45),(62.25,12.99),(62.2,12.1),(63.44,13.6),(64.36,13.89)]
rod((58,0,13.4),(63.9,0,14.4),1.64,'bronze',1.31)
rod((62.7,0,14.2),(64.96,0,14.2),.94,'dark',.55)
for j in [-1,1]:
 for n in range(3):
  plate([(x+.17*n,z-.24*n) for x,z in profile],j*(2.06-n*.66),.18,['gold','amber','bronze'][n])
 plate([(60.5,15.08),(61.42,16.99)]+curl(62,16.92,.61,2.93,-1.26)+[(60.95,14.51)],j*2.22,.16,'amber')
 disc(62,j*2.33,16.92,.39,.12,'gold')
 disc(60.18,j*2.23,15.14,.68,.2,'bronze')
 disc(60.18,j*2.36,15.14,.49,.14,'light')
 for i in range(9):
  a=1.86+i*.35
  disc(60.18+1.1*cos(a),j*2.22,15.14+1.12*sin(a),.117,.1,'amber')
 for i in range(5):
  disc(61+i*.63,j*2.22,13.38+i*.31,.128,.11,'bronze')
 for i in range(3):
  y=j*(.26+i*.55)
  rod((61,y,15.52),(64.87,y,15.62),.46,'gold',.38)
  disc(64.8,y,15.6,.51,.51,'gold')
  plate([(60.7,13),(65,13.65),(64,12.36),(63.89,13),(62.4,11.45)],y,.34,'amber')
 for i in range(4):
  path([(-68,j*.7,12),(-71-i*.35,j,13+i*.49),(-73-i*.68,j,14+i*1.05)],.43,'gold')
# Pier crossheads, edge girders and arch anchorage plates
for x in [-69,-53,-23,23,53,69]:
 for j in (-1,1):
  plate([(x-2.9,5.56),(x+2.9,5.56),(x+1.1,2.1),(x-1.1,2.1)],j*3.32,3.15,'steel')
  box(x,j*4.92,5.33,5.65,.11,.09,'pink')
for j in (-1,1):
 box(0,j*4.91,5.82,154,.16,.35,'dark')
 for x in range(-76,77,2):
  box(x,j*4.95,5.83,.09,.14,.38,'steel')
 for x in [-53,-23,23,53]:
  plate([(x-4.2,6.42),(x-2.4,7.45),(x+2.4,7.45),(x+4.2,6.42)],j*.79,1.03,'steel')
 for x in range(-50,51,2):
  z=height(x)
  if z<7.2:continue
  slope=(height(x+.25)-height(x-.25))*2
  plate([(x+u,z+v+slope*u) for u,v in [(-.9,.4),(-.8,.88),(.92,1.47),(.45,.77),(.83,.44),(-.22,.05)]],j*1.04,.13,'gold')
  disc(x,j*1.18,z+.08,.126,.14,'amber')
  box(x,j*.82,6.72,.14,.16,.54,'steel')
 # Throat seams and raised detailing along the swept cheeks
 for i in range(6):
  disc(58.8+.39*i,j*2.17,14.18-.12*i,.066,.11,'bronze')
 path([(56.17,j*2.2,13.64),(56.9,j*2.2,13.77),(58.4,j*2.2,14.28)],.05,'amber')
 # Laminated brow, crest fillets, curled whiskers and cheek scallops
 for radius,metal,depth in [(1.02,'bronze',2.28),(.94,'gold',2.32)]:
  path([(x,j*depth,z) for x,z in curl(60.18,15.14,radius,2.88,.35)],.077,metal)
 for i in range(3):
  x=59.7+i*.64; z=13.65+i*.22
  plate([(x-.97,z-.94),(x-.23,z+.24),(x+.31,z+.39),(x+.14,z-.12)],j*2.23,.09,'amber')
  disc(x,j*2.31,z,.084,.07,'bronze')
 path([(64.3,j*2.19,14.69),(63.51,j*2.27,14.73),(62.86,j*2.27,14.22)]+[(x,j*2.27,z) for x,z in curl(62.1,14.05,.29,1.1,5.77)],.068,'gold')
 for x in range(-50,51,2):
  z=height(x)
  if z<7.2:continue
  slope=(height(x+.25)-height(x-.25))*2
  def edge(u,v):return (x+u,j*1.14,z+v+slope*u)
  path([edge(-.75,.83),edge(.89,1.45),edge(.43,.78)],.043,'amber')
  path([edge(-.68,.34),edge(-.02,.61),edge(.48,.53)],.032,'light')
  for u in [-.46,.24]:disc(x+u,j*1.15,z+.64+slope*u,.044,.06,'bronze')
  rod((x,j*.82,6.56),(x,j*.82,7.02),.088,'bronze')
 for x in range(-74,75,4):
  box(x,j*4.94,5.59,1.84,.12,.085,'pink')
  rod((x-1.8,j*4.93,5.68),(x,j*4.93,6.02),.044,'steel')
for k,(p,f) in data.items():
 m=b.data.meshes.new(k);m.from_pydata(p,[],f);m.update()
 o=b.data.objects.new(k,m);b.context.collection.objects.link(o)
 mat=b.data.materials.new(k);mat.use_backface_culling=False;mat.diffuse_color=[(int(colors[k][i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1];m.materials.append(mat)
 if k in ('gold','amber','bronze'):
  mat.metallic=.56;mat.roughness=.275
  bevel=o.modifiers.new("Soft steel edges","BEVEL");bevel.width=.023;bevel.segments=2;bevel.limit_method='ANGLE';bevel.angle_limit=.8
b.ops.wm.save_as_mainfile(filepath=str(root/'CauRong.blend'))
b.ops.export_scene.gltf(filepath=str(root/'bridge.glb'))
