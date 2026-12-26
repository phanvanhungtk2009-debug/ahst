import bpy as b,json,mathutils as mu
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
mats={}
for n,g in enumerate(json.load(open('/tmp/hoian.json'))):
 v=g['points'];idx=g['indices']
 points=[mu.Vector(v[i:i+3]) for i in range(0,len(v),3)]
 vs=[];fs=[];colors=[];palette={}
 def assign(c):
  if c not in mats:
   mat=b.data.materials.new(c)
   mat.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
   mats[c]=mat
  return palette.setdefault(c,len(palette))
 fc=[assign(c) for c in g.get('faceColors',[])]
 for a,c in g['items']:
  col=assign(c)
  m=mu.Matrix([a[i:i+4] for i in range(0,16,4)]).transposed()
  start=len(vs)
  for p in points:
   x,y,z=m@p;vs.append((x,-z,y))
  for i in range(0,len(idx),3):
   fs.append(tuple(start+j for j in idx[i:i+3]));colors.append(fc[i//3] if fc else col)
 mesh=b.data.meshes.new(g.get('name','Hoi An '+str(n)));mesh.from_pydata(vs,[],fs)
 for c in palette:mesh.materials.append(mats[c])
 mesh.polygons.foreach_set('material_index',colors)
 b.context.collection.objects.link(b.data.objects.new(mesh.name,mesh))
b.ops.mesh.primitive_plane_add(size=1000,location=(220,-29,0))
b.context.object.data.materials.append(b.data.materials.new('Song Hoai'))
b.context.object.active_material.diffuse_color=(.04,.17,.15,1)
import math
sc=b.context.scene
sc.render.resolution_x=1536
sc.render.resolution_y=864
sc.render.resolution_percentage=100
sc.world=b.data.worlds.new('Daylight')
sc.world.color=(.41,.48,.57)
sc['notes']='Photographic studies with approximate locations. Camera 04 is framed vertically on the web.'
frames=json.loads(Path(__file__).with_name('frames.json').read_text())
frames.extend([
 ('Áo dài bên Chùa Cầu',8.42,2.541,11.79,8.581,2.485,8.86,50.42,1),
 ('Chùa Cầu',5.51,2.61,5.4,2.43,3.97,-13,46,2),
 ('Trần Phú',22.52,2.71,-10.48,33,3.33,-13.61,55,1),
 ('Dọc phố Nguyễn Hoàng',-4.67,2.86,107.8,-7.08,2.79,131.3,59,2),
 ('Trên cầu An Hội',48.46,2.83,64.31,44.3,2.94,96.4,54,2)
])
for index,(name,x,y,z,u,v,w,fov,light) in enumerate(frames):
 b.ops.object.camera_add(location=(x,-z,y))
 camera=b.context.object
 camera.name=f'{index+1:02d} · {name}'
 camera.data.sensor_fit='VERTICAL'
 camera.data.lens=camera.data.sensor_height/(2*math.tan(math.radians(fov)/2))
 camera.rotation_euler=(mu.Vector((u,-w,v))-camera.location).to_track_quat('-Z','Y').to_euler()
 if name=='Chùa Cầu · Nắng trên mái ngói':sc.camera=camera
# Match the timber front sign in the web edition.
# Three interior viewpoints use the same local axes as the web tour.
for i,(name,u,v,h,yaw,pitch) in enumerate([('Cầu thang',3.28,-.87,3.01,-math.pi/2,.29),('Tầng 2',.57,-6.42,6.12,math.pi/2+.095,-.093),('Ban công',0,1.31,6.12,math.pi/2+.199,-.257)]):
 a=.414
 pos=(106+(u-4.1)*math.cos(a)-v*math.sin(a),-64-(u-4.1)*math.sin(a)-v*math.cos(a),h)
 b.ops.object.camera_add(location=pos)
 cam=b.context.object
 cam.name=f'{i+len(frames)+1:02d} · {name}'
 cam.rotation_euler=mu.Vector((math.cos(a+yaw),-math.sin(a+yaw),math.tan(pitch))).to_track_quat('-Z','Y').to_euler()
 cam.data.lens=16.5
b.ops.object.text_add(location=(196.134,-55.2,3.93),rotation=(math.pi/2,0,math.pi+.006))
obj=b.context.object
b.data.texts.load(str(Path(__file__).with_name("DejaVu-LICENSE.txt")),internal=True)
obj.data.font=b.data.fonts.load("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf");obj.data.font.pack()
obj.data.body='TẤN KÝ'
obj.data.align_x='CENTER';obj.data.align_y='CENTER';obj.data.size=.24
obj.data.extrude=.004
gold=b.data.materials.new('Gold leaf')
gold.diffuse_color=(1,.68,.22,1)
obj.data.materials.append(gold)
# Illustrated storefronts along Trần Phú. Place local lamps over the counters.
for x,title,inner in [(137,'ĐÈN LỒNG','ĐÈN LỤA'),(145,'TIỆM MAY','LỤA HỘI AN'),(152,'CÀ PHÊ','CÀ PHÊ PHIN')]:
 a=-.04956
 z=-15.2-.0496*(x-129.38)
 for v,y,text in [(.255,3.839,title),(-6.416,3.437,inner)]:
  b.ops.object.text_add(location=(x-v*math.sin(a),-z-v*math.cos(a),y),rotation=(math.pi/2,0,-a))
  plaque=b.context.object
  plaque.data.font=obj.data.font
  plaque.data.body=text
  plaque.data.align_x='CENTER'
  plaque.data.align_y='CENTER'
  plaque.data.size=.189
  plaque.data.extrude=.003
  plaque.data.materials.append(gold)
 b.ops.object.light_add(type='POINT',location=(x+3.38*math.sin(a),-z+3.38*math.cos(a),3.46))
 lamp=b.context.object.data
 lamp.energy=145
 lamp.color=(1,.71,.39)
 lamp.shadow_soft_size=.51
# Market sign uses the local axis from sites.js.
a=math.pi-.084
b.ops.object.text_add(location=(566.9+.33*math.sin(a),36.94+.33*math.cos(a),5.7),rotation=(math.pi/2,0,-a))
sign=b.context.object
sign.data.font=obj.data.font
sign.data.body='CHỢ HỘI AN'
sign.data.align_x='CENTER'
sign.data.align_y='CENTER'
sign.data.size=.56
sign.data.extrude=.012
sign.data.materials.append(mats['502c1e'])
a=math.atan2(39.30,-4.18)
b.ops.object.text_add(location=(-4.09+4.977*math.cos(a),-102.79-4.977*math.sin(a),4.94),rotation=(math.pi/2,0,-a-math.pi/2))
gate=b.context.object
gate.data.font=obj.data.font
gate.data.body='CHỢ ĐÊM · HỘI AN'
gate.data.align_x='CENTER'
gate.data.align_y='CENTER'
gate.data.size=.378
gate.data.extrude=.012
gate.data.materials.append(gold)
b.ops.object.light_add(type='SUN',rotation=(.6,-.5,0));b.context.object.data.energy=3
b.context.scene['source']='© OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright'
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).parent/'HoiAn-2.1.blend'),compress=True)
