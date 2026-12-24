import bpy, json, mathutils as mu
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'CauRong.blend'))
scene=bpy.context.scene
scene['attribution']='© OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright. Microsoft Global ML Building Footprints (CDLA Permissive 2.0)'
mats={}
def material(hexcolor):
 if hexcolor not in mats:
  m=bpy.data.materials.new(hexcolor);m.diffuse_color=[(int(hexcolor[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1];mats[hexcolor]=m
 return mats[hexcolor]
for group in json.loads((root/'district-data.json').read_text()):
 name='OSM'
 v=group['verts'];f=group['faces']
 offsets=[mu.Vector(v[i:i+3]) for i in range(0,len(v),3)]
 tris=[f[i:i+3] for i in range(0,len(f),3)]
 batches={}
 for arr,col in group['instances']:
  verts,faces=batches.setdefault(col,([],[]))
  n=len(verts)
  M=mu.Matrix([arr[i:i+4] for i in range(0,16,4)]).transposed()
  for p in offsets:
   x,y,z=M@p;verts.append((x,-z,y))
  faces.extend([(n+i,n+j,n+k) for i,j,k in tris])
 for col,(verts,faces) in batches.items():
  mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
  obj=bpy.data.objects.new(name+'.'+col,mesh);scene.collection.objects.link(obj);mesh.materials.append(material(col))
bpy.ops.mesh.primitive_plane_add(size=1500);bpy.context.object.name='Song Han';bpy.context.object.data.materials.append(material('53829c'))
bpy.ops.object.light_add(type='SUN',rotation=(.6,-.53,.22));bpy.context.object.data.energy=2.3
scene.world=bpy.data.worlds.new('Day');scene.world.color=(.49,.63,.78)
for name,pos,focus,fov in [('Trung tam hanh chinh',(-139,422,48),(-89,355,21),43),('Hai bo song',(-16,315,40),(-10,234,17),49),('VTV8',(-49,35,20),(-86,5,10),48),('Bo dong gan',(-7,165,33),(44,221,17),48),('Bo dong',(221,52,76),(-12,0,7),28),('Huong bien',(-214,-28,46),(21,0,8),26),('Tran Thi Ly',(21,-350,104),(0,-26,5),36),('Song Han',(-178,341,123),(-24,132,5),47)]:
 bpy.ops.object.camera_add(location=pos);cam=bpy.context.object;cam.name=name;cam.rotation_euler=(mu.Vector(focus)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.clip_end=1600;cam.data.sensor_fit='VERTICAL';cam.data.angle_y=fov*.01745329252
 if name=='Trung tam hanh chinh':scene.camera=cam
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   area.spaces.active.clip_end=1800;area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'DaNang-0.8.blend'),compress=True)
