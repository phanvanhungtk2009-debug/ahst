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
 for(const j of [-1,1]){
  for(let z=-108;z<110;z+=5){
   if(Math.abs(z)<6)continue
   let h=3+rand()*6
   box(j*93,5.5+h/2,z,7,h,4.88,[0x2b2743,0x454057,0x212138][Math.floor(rand()*3)])
   box(j*89.45,7,z,.15,.55,4,[rose,blue,cream][Math.floor(rand()*3)])
   for(let y=8;y<h+5;y+=1.05)for(let l=-1;l<=1;l++)
    box(j*89.48,y,z+l*1.32,.08,.48,.92,rand()<.45?0x141830:rand()<.5?0xbc8662:0x81a0bd)
   box(j*84.7,7.1,z,.19,3.4,.19,0x423430)
   for(let k=0;k<6;k++)ball(j*84.7,8.8,z,3,.65,1,0x185046,k%2?.33:-.33,k*1.04)
   box(j*84.7,6,z,.24,.25,.24,cream)
  }
  for(let n=0;n<9;n++){
   const z=-98+n*24,x=j*(105+rand()*13),H=10+rand()*19
   box(x,5+H/2,z,9,H,11,0x171e35)
   for(let a=6;a<5+H;a+=1.12){
    box(x,a,z,9.2,.12,11.2,0x495784)
    for(let b=-4;b<=4;b++)if(rand()<.48)box(x-j*4.52,a+.48,z+b,.12,.59,.65,rand()<.72?0xe8b887:blue)
   }
   box(x,H+5,z,9.3,.24,11.2,n%2?blue:cream)
  }
 }
 // Riverside observation wheel south of the bridge
 for(let i=0;i<120;i++){
  const a=i*Math.PI/60,x=-54+14*Math.cos(a),y=19+14*Math.sin(a)
  box(x,y,-128,.3,.84,.32,i%3?rose:cream,a)
  if(i%5===0){
   ball(x,y,-128,1.3,1.4,1.3,cream)
   box((x-54)/2,(y+19)/2,-128,14,.09,.1,0xee436b,a)
  }
 }
 for(let j of [-1,1])box(-54+j*3,11,-128,.66,18,.6,cream,j*.36)
 box(0,1,-161,330,2,80,0x10142a)
 // Love pier with paired heart lanterns
 box(66,5.36,94,22,.5,3.4,0x663d39)
 for(let j of [-1,1]){
  box(66,6.3,94+j*1.6,22,.075,.08,cream)
  for(let x=56;x<77;x+=4){
   box(x,3.97,94+j*1.6,.16,7.94,.16,0x392538)
   for(let k of [-1,1])ball(x+k*.22,8,94+j*1.6,.68,1,.65,rose,-k*.66)
   glow(x,8,94+j*1.6,2.7,0xff1539)
  }
 }
 // Flared civic tower on the western bank
 for(let i=0;i<43;i++){
  let R=7+1.75*Math.cos(i/7)
  add('round',-99,6+i,94,R,.95,R,0x24406a)
  add('round',-99,6.48+i,94,R+.15,.095,R+.15,i>37?cream:blue)
 }
 // Distant hills, dry dock and illuminated ferries
 for(let i=-12;i<=12;i++)ball(i*25,0,-196,72,10+rand()*17,85,0x171931)
 for(let i=-12;i<=12;i++)ball(i*25,0,225,72,28+rand()*31,100,0x131935)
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
