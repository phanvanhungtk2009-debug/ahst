import {traffic,controller,phase} from './traffic.js'
import {bank as shore} from './district.js'
import * as T from 'three'

// Local axes: +X forward, +Y up. Batch moving parts by geometry, not by person.
export function street(scene,random){
 const sphere=new T.SphereGeometry(.5,9,6),wheel=new T.TorusGeometry(.073,.019,6,14),box=new T.BoxGeometry()
 const batches=new Map(),root=new T.Object3D(),tmp=new T.Object3D(),world=new T.Matrix4()
 const paint=[0xf1ece2,0xc33729,0x286399,0xe1a030,0x233047,0x249590,0xff7255,0x8b5a99]
 const choose=()=>paint[Math.floor(random()*paint.length)]
 const dark=0x151924,skin=0xd28a59
 function part(geo,x,y,z,w,h,d,col,angle=0,joint=null,lit=false){
  let key=geo.id+':'+lit
  if(!batches.has(key))batches.set(key,{geo,lit,parts:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(0,0,angle);tmp.updateMatrix()
  batches.get(key).parts.push({actor,m:tmp.matrix.clone(),col,joint})
 }
 let actor
 const actors=[]
 function spawn(x,y,z,rot,speed,scale=1,bank=false){
  actor={x,y,z,rot,speed,scale,bank,phase:random()*6.28,m:new T.Matrix4()}
  actors.push(actor)
 }
 function person(rider=false){
  const top=choose(),trousers=random()>.5?0x263c5c:0x25222b
  const offset=rider ? .065:0
  part(sphere,0,.357+offset,0,.139,.238,.192,top,rider?-.21:0)
  part(sphere,.012,.49+offset,0,.054,.09,.055,skin)
  part(sphere,.012,.547+offset,0,.101,.125,.098,skin)
  part(sphere,-.001,.574+offset,0,rider ? .14:.115,rider ? .123:.09,rider ? .14:.114,rider?choose():0x231c1e)
  if(rider)part(sphere,.061,.553+offset,0,.026,.058,.118,0x2a4050)
  for(let side of [-1,1]){
   if(rider){
    part(sphere,.076,.295,side*.075,.203,.081,.067,trousers,-.37)
    part(sphere,.149,.207,side*.074,.06,.14,.058,trousers)
    part(sphere,.18,.146,side*.074,.11,.045,.056,dark)
    part(sphere,.11,.454,side*.087,.22,.053,.052,top,-.52)
    part(sphere,.21,.395,side*.087,.053,.05,.05,skin)
   }else{
    const leg={y:.275,sign:side},arm={y:.43,sign:-side}
    part(sphere,0,.151,side*.043,.064,.296,.07,trousers,0,leg)
    part(sphere,.019,.024,side*.043,.112,.048,.062,dark,0,leg)
    part(sphere,0,.37,side*.096,.056,.146,.057,top,0,arm)
    part(sphere,.01,.274,side*.096,.039,.116,.044,skin,.16,arm)
   }
  }
 }
 for(let j of [-1,1]){
  for(let i=0;i<38;i++){
   const dir=i%2?1:-1
   spawn(-76+i*4,6.519,j*(dir>0?4.16:4.74),dir>0?0:Math.PI,.43,.9+random()*.18)
   person()
  }
  for(let i=0;i<56;i++){
   spawn(27+i*.8+random()*.26,6.519,j*4.85,j>0?Math.PI/2:-Math.PI/2,0,.89+random()*.21)
   person()
  }
  for(let i=0;i<20;i++){
   spawn(j>0?77.36:80.2,5.66,8+i*4.4,j*Math.PI/2,.36,1,true);person()
  }
  for(let i=0;i<42;i++){
   spawn(i*5.91-76+random()*1.8,6.418,j*(3.35+.23*(i%2)),j===1?0:Math.PI,4.65)
   actor.vehicle=i+(j>0?42:0);actor.bike=true
   const color=choose()
   for(let a of [-1,1]){
    part(wheel,a*.205,.094,0,1,1,1,0x090a0e)
    part(sphere,a*.205,.094,0,.098,.098,.051,0x999da1)
    part(box,a*.16,.16,0,.026,.21,.034,0x898b95,-a*.45)
   }
   part(sphere,-.098,.202,0,.399,.163,.158,color)
   part(sphere,-.101,.283,0,.31,.062,.157,dark)
   part(sphere,.184,.259,0,.105,.286,.143,color,.16)
   part(box,.193,.392,0,.035,.024,.26,dark)
   part(sphere,.244,.35,0,.073,.063,.117,0xfff5c4,0,null,true)
   part(sphere,-.283,.229,0,.042,.054,.121,0xff2100,0,null,true)
   person(true)
  }
 }
 for(let i=0;i<60;i++){
  spawn(0,0,0,0,0)
  actor.vehicle=i;actor.bike=false
  const paint=i%3?choose():0xdce0df
  part(box,0,.148,0,1.07,.19,.445,paint)
  part(box,-.04,.298,0,.602,.15,.417,0x263649)
  part(box,-.055,.382,0,.53,.036,.42,paint)
  for(const side of [-1,1]){
   part(box,.542,.176,side*.146,.032,.065,.11,0xfff5bd,0,null,true)
   part(box,-.542,.168,side*.146,.032,.058,.112,0xff2914,0,null,true)
   for(const x of [-.34,.34])part(wheel,x,.093,side*.222,1,1,1,dark)
   part(box,.024,.29,side*.211,.035,.146,.021,paint)
  }
 }
 for(let group of batches.values()){
  const {geo,parts,lit}=group
  group.mesh=new T.InstancedMesh(geo,lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial(),parts.length)
  group.mesh.frustumCulled=false;group.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  parts.forEach((p,i)=>group.mesh.setColorAt(i,new T.Color(p.col)))
  scene.add(group.mesh)
 }
 const drive=controller(),lamps=[]
 function fixed(geometry,x,y,z,w,h,d,color,lit=false){
  const mesh=new T.Mesh(geometry,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);scene.add(mesh)
  return mesh
 }
 for(const j of [-1,1]){
  fixed(box,j*74.7,6.44,j*2.62,.14,.014,2.53,0xf4efe1)
  fixed(box,j*75.6,7.72,j*3.91,.085,2.6,.085,0x454956)
  fixed(box,j*75.6,9.01,j*3.22,.077,.077,1.46,0x454956)
  fixed(box,j*75.6,8.57,j*2.68,.23,.95,.38,0x14191e)
  for(let k=0;k<3;k++){
   const y=8.86-.29*k
   fixed(box,j*75.46,y+.128,j*2.68,.24,.031,.31,0x23272c)
   const lens=fixed(sphere,j*75.47,y,j*2.68,.099,.23,.23,0,true)
   lamps.push({j,k,lens})
  }
 }
 return t=>{
  const fleet=drive(t)
  for(const {j,k,lens} of lamps)lens.material.color.setHex(phase(j,t)===k?[0xff1904,0xffae00,0x00ff71][k]:0x273136)
  for(const a of actors){
   const delta=Math.cos(a.rot)-Math.sin(a.rot)
   let x=a.x,z=a.z
   if(a.vehicle!==undefined){
    const p=traffic(a.vehicle,a.bike,t,fleet[a.vehicle+(a.bike?60:0)])
    x=p.x;z=p.z;a.y=p.y;a.rot=p.angle
   }else if(a.bank)z=8+(z-8+88+(delta>0?1:-1)*a.speed*t%88)%88
   else if(a.speed)x=((x+77+154+(delta>0?1:-1)*a.speed*t%154)%154)-77
   if(a.bank)x=shore(z)+(a.x<79?.8:2.9)
   a.swing=a.vehicle===undefined&&a.speed ? .42*Math.sin(6*t+a.phase):0
   root.position.set(x,a.y+Math.abs(a.swing)*.023,z);root.rotation.y=a.rot;root.scale.setScalar(a.scale);root.updateMatrix();a.m.copy(root.matrix)
  }
  for(const {parts,mesh} of batches.values()){
   parts.forEach(({actor:a,m,joint:j},i)=>{
    if(!j||!a.swing)world.multiplyMatrices(a.m,m)
    else{
     let angle=a.swing*j.sign
     tmp.rotation.z=angle;tmp.scale.setScalar(1);tmp.position.set(Math.sin(angle)*j.y,(1-Math.cos(angle))*j.y,0);tmp.updateMatrix()
     world.multiplyMatrices(a.m,tmp.matrix).multiply(m)
    }
    mesh.setMatrixAt(i,world)
   })
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
