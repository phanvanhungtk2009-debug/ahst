import * as T from 'three'
import {deck} from './town'

// The loop lies upstream of An Hội bridge, clear of the visitor's boat.
export function riverPath(a){
 const x=-5+38*Math.cos(a),z=47+.36*x+5.3*Math.sin(a)
 return [x,z,-Math.atan2(-13.68*Math.sin(a)+5.3*Math.cos(a),-38*Math.sin(a))]
}
export function life(scene,wakes){
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,9,7),hat=new T.ConeGeometry(.36,.25,16),rod=new T.CylinderGeometry(.5,.5,1,8)
 const shapes=new Map(),actors=[],step=new T.Object3D(),local=new T.Object3D(),world=new T.Matrix4()
 const skin=[0xc2875e,0xe6ac83,0xb77855],shirts=[0xd7d7cc,0xbe3864,0x187887,0xe89d31,0x75a7ac,0xf5d0ba,0x9f475f],ink=0x262532,wood=0x603621
 function actor(){
  let a={m:new T.Matrix4(),joints:[]};actors.push(a);return a
 }
 function piece(a,g,c,x,y,z,w,h,d,rz=0,ry=0,lit=false){
  const key=g.id+':'+lit
  if(!shapes.has(key))shapes.set(key,{g,lit,items:[]})
  local.position.set(x,y,z);local.rotation.set(0,ry,rz,'YXZ');local.scale.set(w,h,d);local.updateMatrix()
  shapes.get(key).items.push({a,c,m:local.matrix.clone()})
 }
 function link(a,x,y,z,fn){
  const node=actor();a.joints.push({node,x,y,z,fn});return node
 }
 function person(a,i,seated=false,row=false){
  const tan=skin[i%3],shirt=shirts[i%7],hip=seated?.4:.88,pants=i%2?ink:0x344859
  piece(a,ball,shirt,0,hip+.31,0,.32,.72,.48)
  piece(a,ball,pants,0,hip+.02,0,.31,.24,.38)
  piece(a,rod,tan,0,hip+.65,0,.134,.2,.134)
  piece(a,ball,tan,.018,hip+.814,0,.227,.296,.228)
  piece(a,ball,0x241912,-.015,hip+.88,0,.255,.213,.249)
  piece(a,ball,tan,.129,hip+.79,0,.048,.057,.05)
  // Facial features, embroidered tunics, shoulder straps and bags
  const dress=!seated&&!row&&i%4===1
  for(const j of [-1,1]){
   piece(a,ball,tan,.009,hip+.811,j*.111,.054,.081,.035)
   piece(a,ball,ink,.121,hip+.836,j*.044,.014,.019,.022)
   piece(a,box,0x38241e,.119,hip+.86,j*.044,.009,.009,.04)
   piece(a,ball,shirt,0,hip+.511,j*.148,.271,.225,.165)
   if(dress){
    piece(a,ball,shirt,j*.113,hip-.075,0,.105,.75,.4,-j*.093)
    for(let k=0;k<6;k++)piece(a,ball,0xf8cc85,j*.167,hip+.12+k*.068,.073*Math.sin(k),.023,.034,.028)
   }
  }
  piece(a,ball,0x853932,.118,hip+.756,0,.019,.013,.071)
  piece(a,rod,shirt,0,hip+.62,0,.191,.065,.19)
  if(!seated&&!row&&i%4===2){
   piece(a,ball,0x51362b,-.157,hip+.29,0,.208,.48,.368)
   piece(a,box,0x9a6b47,-.246,hip+.236,0,.06,.174,.27)
   for(const j of [-1,1])piece(a,box,wood,.094,hip+.418,j*.143,.056,.371,.042,.11)
  }
  if(i%5===0){
   for(let k=0;k<5;k++)for(let f=-2;f<=2;f++)
    piece(a,box,0xf5b986,.146,hip+.19+.071*k,f*.058,.012,.018,.025)
  }
  if(row||i%5===0)piece(a,hat,0xd7b673,.015,hip+1.024,0,1,1,1)
  else if(i%3===0)piece(a,ball,0x271a16,-.12,hip+.74,0,.14,.25,.15)
  for(const j of [-1,1]){
   const leg=link(a,0,hip,j*.1,t=>seated?1.49:j*.46*Math.sin(t))
   piece(leg,ball,pants,0,-.185,0,.17,.51,.161)
   const shin=link(leg,0,-.39,0,t=>seated?-1.55:-.43*Math.max(0,j*Math.cos(t)))
   piece(shin,rod,pants,0,-.19,0,.112,.39,.119)
   piece(shin,ball,0x281b17,.047,-.413,0,.254,.125,.135)
   const arm=link(a,0,hip+.55,j*.221,t=>row?.65+.43*Math.sin(t):seated?.32:-j*.37*Math.sin(t))
   piece(arm,ball,shirt,0,-.116,0,.132,.367,.13)
   const wrist=link(arm,0,-.27,0,t=>row?.86-.24*Math.cos(t):seated?.8:.24)
   piece(wrist,rod,tan,0,-.132,0,.081,.264,.078)
   piece(wrist,ball,tan,0,-.287,0,.099,.146,.086)
  }
 }
 const walkers=[]
 for(let i=0;i<42;i++){
  const a=actor();person(a,i)
  walkers.push(a)
 }
 const vendors=[]
 const hawkers=[-3.45,18].map((x,i)=>{const a=actor();person(a,5+i*5);return {a,x}})
 for(let i=0;i<4;i++){
  const a=actor();person(a,i*5)
  vendors.push(a)
 }
 const boats=[]
 // Arc-length table keeps the boats evenly spaced through both turns.
 const samples=[0]
 for(let k=1;k<=720;k++){
  const [x,z]=riverPath((k-1)*Math.PI/360),[u,v]=riverPath(k*Math.PI/360)
  samples.push(samples[k-1]+Math.hypot(u-x,v-z))
 }
 function along(f){
  const target=(f%1)*samples[720]
  let lo=0,hi=720
  while(hi-lo>1){const mid=(hi+lo)>>1;if(samples[mid]>target)hi=mid;else lo=mid}
  return riverPath((lo+(target-samples[lo])/(samples[hi]-samples[lo]))*Math.PI/360)
 }
 for(let i=0;i<9;i++){
  const a=actor();boats.push(a)
  const paint=[0x354c54,0x613327,0x2c5344][i%3]
  for(let k=-6;k<=6;k++){
   let f=k/6,w=.72-.54*f**4,y=.28+.28*f**4
   piece(a,box,wood,k*.51,y-.1,0,.535,.15,2*w)
   for(let j of [-1,1]){
    piece(a,box,paint,k*.51,y,j*w,.62,.41,.082,0,j*.39*f**3)
    piece(a,box,0xb77642,k*.51,y+.206,j*w,.62,.045,.098,0,j*.39*f**3)
   }
  }
  for(let j of [-1,1]){
   piece(a,box,wood,j*2.47,.89,.51,.04,1.05,.04)
   piece(a,ball,[0xffaf31,0xff6642,0x99f7cc,0xff81be][(i+j+4)%4],j*2.47,1.37,.51,.42,.51,.42,0,0,true)
   piece(a,box,0x9ac7b1,-3.42,.036,j*.88,2.85,.014,.046,0,j*.21)
  }
  for(let k=0;k<3;k++){
   const child=link(a,-1.99+1.62*k,k===0?.24:.41,0,()=>0)
   person(child,i+3*k,k!==0,k===0)
   if(k)piece(a,box,wood,-1.99+1.62*k,.38,0,.43,.092,1.3)
  }
  const paddle=link(a,-1.5,1.25,.55,t=>-.35+.61*Math.sin(t))
  paddle.roll=t=>.53+.21*Math.cos(t)
  piece(paddle,rod,0xab7140,0,-.51,0,.062,2.47,.062)
  piece(paddle,box,wood,0,-1.63,0,.195,.61,.056)
 }
 for(const {items,g,lit} of shapes.values()){
  const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({emissive:0x170f0b})
  const mesh=new T.InstancedMesh(g,mat,items.length)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  items.forEach((p,i)=>mesh.setColorAt(i,new T.Color(p.c)))
  scene.add(mesh);shapes.get(g.id+':'+lit).mesh=mesh
 }
 function update(a,t){
  for(const {node,x,y,z,fn} of a.joints){
   step.position.set(x,y,z);step.rotation.set(node.roll?.(t)||0,0,fn(t));step.scale.setScalar(1);step.updateMatrix()
   node.m.multiplyMatrices(a.m,step.matrix);update(node,t)
  }
 }
 function place(a,x,y,z,yaw,scale,t,roll=0){
  step.position.set(x,y,z);step.rotation.set(roll,yaw,0,'YXZ');step.scale.setScalar(scale);step.updateMatrix();a.m.copy(step.matrix);update(a,t)
 }
 return t=>{
  walkers.forEach((a,i)=>{
   const side=i%2?1:-1,phase=i*2.13+t*(4.1+.13*(i%4)),quay=i>=22
   if(i>=30){const u=(i*3.71+side*t*.94+44000)%44-22;place(a,106+u*.915-3.22,1.23,64+u*.402+7.32+side*.8,(side<0?Math.PI:0)-.414,.94,phase);return}
   const x=quay?((i*3.73+side*t*.83+30000)%30)+10:((i*4.545+side*t*1.05+100000)%100)-17
   const z=quay?(x< -10?30+.28*(x+15):x<9?26:30.62+.52*(x-8.69))-1.6+side*.47:
    -12.27+(x-11.56)*(x<11.56?.077:.056)+side*(.7+.13*(i%3))
   const ground=quay?1.22:deck((x-2.465)*1.003)
   place(a,x,ground+.032*Math.abs(Math.sin(phase)),z,(side<0?Math.PI:0)-(quay?.37:.06),.91+.024*(i%5),phase)
  })
  hawkers.forEach(({a,x},i)=>place(a,106+x*Math.cos(.414)-5.39*Math.sin(.414),1.22,64+x*Math.sin(.414)+5.39*Math.cos(.414),-1.985,.92,.09*Math.sin(t+i)))
  vendors.forEach((a,i)=>place(a,14.36+i*6,1.23,27.78+i*3,-2.05,.93,.21*Math.sin(t+i)))
  boats.forEach((a,i)=>{
   const phase=.052*t+(i-7)*Math.PI,px=95+23*Math.sin(phase)
   const [x,z,yaw]=i<7?along(i/7+t/158):[px,87+.42*(px-95)+5.3*Math.cos(phase),-Math.atan2(.42*23*Math.cos(phase)-5.3*Math.sin(phase),23*Math.cos(phase))]
   wakes?.[i]?.set(x,z,Math.cos(yaw),-Math.sin(yaw))
   place(a,x,.028*Math.sin(t*1.9+i),z,yaw,1,t*2+i,.027*Math.sin(t+i))
  })
  for(const {items,mesh} of shapes.values()){
   items.forEach(({a,m},i)=>mesh.setMatrixAt(i,world.multiplyMatrices(a.m,m)))
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
