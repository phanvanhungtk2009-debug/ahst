import * as T from 'three'
export function city(s,rand,glow){
 const dummy=new T.Object3D(), batches=new Map()
 function add(kind,x,y,z,w,h,d,color,rz=0,ry=0){
  if(!batches.has(kind))batches.set(kind,[])
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,ry,rz);dummy.updateMatrix()
  batches.get(kind).push([dummy.matrix.clone(),new T.Color(color)])
 }
 const box=(...a)=>add('box',...a),ball=(...a)=>add('ball',...a)
 const cream=0xffcb89,blue=0x6ad4ff,rose=0xff315e
 // Love pier with paired heart lanterns
 box(33,5.36,-94,12,.5,3.4,0x663d39)
 for(let j of [-1,1]){
  box(33,6.3,-94+j*1.6,12,.075,.08,cream)
  for(let x=28;x<40;x+=4){
   box(x,3.97,-94+j*1.6,.16,7.94,.16,0x392538)
   for(let k of [-1,1])ball(x+k*.12,8,-94+j*1.6,.68,1,.65,rose,-k*.66)
   glow(x,8,-94+j*1.6,2.7,0xff1539)
  }
 }
 for(const [x,z] of [[-61,45],[-38,-35],[17,-60]]){
  box(x,.5,z,4,1,12,0x131c37)
  for(let y of [1,2.2]){
   box(x,y,z,4.2,.12,12,cream)
   box(x,y+.55,z,3.8,.91,10,0x592e32)
   for(let k=-4;k<=4;k++)box(x,y+.52,z+k,3.9,.66,.77,0xffbb61)
  }
  box(x,3.3,z,4.1,.12,11,blue)
 }
 for(let [k,a] of batches){
  const geo=k==='box'?new T.BoxGeometry():k==='ball'?new T.SphereGeometry(.5,10,6):new T.CylinderGeometry(.5,.5,1,24)
  let mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial(),a.length)
  a.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)})
  s.add(mesh)
 }
}
