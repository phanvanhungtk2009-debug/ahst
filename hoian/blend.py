import bpy as b,json,mathutils as mu
from pathlib import Path
b.ops.wm.read_factory_settings(use_empty=True)
mats={}
for n,g in enumerate(json.load(open('/tmp/hoian.json'))):
 v=g['points'];idx=g['indices']
 points=[mu.Vector(v[i:i+3]) for i in range(0,len(v),3)]
 vs=[];fs=[];colors=[];palette={}
 for a,c in g['items']:
  if c not in mats:
   mat=b.data.materials.new(c)
   mat.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in [0,2,4]]+[1]
   mats[c]=mat
  col=palette.setdefault(c,len(palette))
  m=mu.Matrix([a[i:i+4] for i in range(0,16,4)]).transposed()
  start=len(vs)
  for p in points:
   x,y,z=m@p;vs.append((x,-z,y))
  for i in range(0,len(idx),3):
   fs.append(tuple(start+j for j in idx[i:i+3]));colors.append(col)
 mesh=b.data.meshes.new('Hoi An '+str(n));mesh.from_pydata(vs,[],fs)
 for c in palette:mesh.materials.append(mats[c])
 mesh.polygons.foreach_set('material_index',colors)
 b.context.collection.objects.link(b.data.objects.new(mesh.name,mesh))
b.ops.mesh.primitive_plane_add(size=800)
b.context.object.data.materials.append(b.data.materials.new('Song Hoai'))
b.context.object.active_material.diffuse_color=(.04,.17,.15,1)
b.ops.object.camera_add(location=(1,-15,3.36))
cam=b.context.object;cam.rotation_euler=(mu.Vector((2.4,13,3.45))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=36;b.context.scene.camera=cam
b.ops.object.light_add(type='SUN',rotation=(.6,-.5,0));b.context.object.data.energy=3
b.context.scene['source']='© OpenStreetMap contributors ODbL https://www.openstreetmap.org/copyright'
b.ops.wm.save_as_mainfile(filepath=str(Path(__file__).parent/'HoiAn-0.3.blend'),compress=True)
