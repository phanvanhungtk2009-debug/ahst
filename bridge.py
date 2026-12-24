from pathlib import Path
root=Path(__file__).resolve().parent
import bpy as b, math
from mathutils import Vector as V
from math import sin,cos,pi
b.ops.wm.read_factory_settings(use_empty=True)
colors={'gold':'ffad17','light':'ffef94','dark':'23223e','steel':'605079','red':'e73218','cyan':'66eeff','pink':'ff48aa','white':'fffbef'}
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
for x in range(-66,67,22):
 box(x,0,1,4,10,2,'dark')
 for j in [-1,1]:
  rod((x,j*3,1),(x,j*3,6),1,'steel',1.7)
  box(x,j*4.995,1.3,.14,.1,1.1,'pink')
for j in [-1,1]:
 for z,k in [(5.7,'pink'),(6.2,'cyan'),(7,'light')]:box(0,j*4.99,z,154,.09,.09,k)
 for x in range(-76,77):box(x,j*4.99,6.7,.045,.05,.6,'steel')
 for x in range(-75,76,10):
  path([(x,j*3.92,6),(x,j*3.92,10),(x,j*3.3,10.5)],.055,'steel')
  box(x,j*3.3,10.5,.25,.55,.15,'white')
 for lane in [2.25,3.08]:
  for x in range(-76,77,3):box(x,j*lane,6.42,1.35,.036,.012,'white')
 box(0,j*4.45,6.46,154,1.1,.11,'steel')
 box(0,j*3.9,6.51,154,.08,.22,'light')
 for z in [6.66,6.78,6.9,7.02]:box(0,j*4.99,z,154,.035,.036,'steel')
 for x in range(-76,77):box(x,j*4.99,6.78,.042,.04,.55,'steel')
 box(0,j*4.99,7.06,154,.07,.055,'light')
def height(x):return 8.35+5.6*cos((x-55)*pi/22)
for i in range(-140,111):
 x=i/2;z=height(x)
 for j in range(5):
  a=j*2*pi/5
  rod((x,1.1*cos(a),z+sin(a)),(x+.5,1.1*cos(a),height(x+.5)+sin(a)),.47,'gold')
 if i%2==0:
  for j in [-1,1]:
   rod((x,j*.95,z),(x,j*.95,6.3),.055,'light')
   rod((x,j*1.47,z-.65),(x,j*1.47,z+.65),.075,'light')
  if z>7:
   for side in [-1,1]:
    path([(x-.7,side*1.28,z+.3),(x,side*1.54,z-.4),(x+.55,side*1.26,z+.35)],.095,'gold')
    rod((x,side*.8,z+1),(x-1,side*1.14,z+1.86),.38,'gold',.035)
for j in [-1,1]:
 for i in range(4):rod((-69,j*.6,11),(-76+i,j*(1+i*.25),14+i*1.5),.8,'gold',.03)
# dragon
rod((54,0,14),(60,0,15),1.5,'gold',2.45)
rod((59,0,15.6),(65,0,15.9),2,'gold',1.15)
rod((59,0,13.5),(65,0,12.6),1,'gold',.48)
rod((60,0,14),(64,0,14),1,'red',.55)
for j in [-1,1]:
 for i in range(6):
  rod((59,j*1.65,14+i*.6),(54-i*.5,j*2,12+i*1.65),.68,'gold',.03)
 rod((60,j*1.3,16),(55,j*2,21),.6,'light',.02)
 rod((57,j*1.7,19),(57,j*1.8,21),.3,'gold',.01)
 rod((60,j*1.8,15.8),(60,j*2.39,15.8),.85,'dark')
 rod((60,j*2.39,15.8),(60,j*2.45,15.8),.54,'red')
 rod((59,j*2.5,17),(61.5,j*2,16.2),.38,'light',.2)
 for i in range(4):rod((61+i,j,14.85),(61+i,j,14.25-i*.05),.25,'white',.01)
 path([(64,j,15.7),(66,j*2,16),(67,j*3,18),(66,j*3.4,19)],.14,'gold')
for j in [-1,1]:
 for i in range(6):
  path([(61-i*.28,j*2.12,15-i*.25),(58-i*.54,j*2.38,14-i*.15),(55-i*.35,j*2,15-i*.62)],.14,'light')
 path([(57,j*1.8,16),(59,j*2.53,17.34),(61,j*2.26,16.6),(63.7,j*1.22,16.4),(65,j*.8,16.9)],.18,'gold')
 rod((60.12,j*2.46,15.8),(60.12,j*2.51,15.8),.26,'light')
 rod((64.4,j*.78,16.55),(64.8,j*.95,16.95),.28,'dark')
 for i in range(8):
  rod((55-i*.44,j*1.55,14.8),(52-i*.45,j*1.8,17-i*.24),.49,'gold',.04)
for k,(p,f) in data.items():
 m=b.data.meshes.new(k);m.from_pydata(p,[],f);m.update()
 o=b.data.objects.new(k,m);b.context.collection.objects.link(o)
 mat=b.data.materials.new(k);mat.diffuse_color=[(int(colors[k][i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1];m.materials.append(mat)
b.ops.wm.save_as_mainfile(filepath=str(root/'CauRong.blend'))
b.ops.export_scene.gltf(filepath=str(root/'bridge.glb'))
