import * as T from 'three'
import data from './osm.json'
export function town(scene){
 let seed=73
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const pick=a=>a[Math.floor(rand()*a.length)]
 const wood=0x602e20,red=0x99392a,black=0x372321,mortar=0xd3ba96,gold=0xe7ad4a
 const tile=[0x59483e,0x785341,0x67473a,0x895943,0x564940]
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,10,7),pole=new T.CylinderGeometry(.5,.5,1,10)
 const gable=new T.BufferGeometry()
 gable.setAttribute("position",new T.Float32BufferAttribute([0,0,-.5,0,1,0,0,0,.5,0,0,.5,0,1,0,0,0,-.5],3));gable.computeVertexNormals()
 const batches=new Map(),root=new T.Object3D(),tmp=new T.Object3D()
 function frame(x=0,z=0,a=0){root.position.set(x,0,z);root.rotation.y=-a;root.updateMatrix()}
 function put(x,y,z,w,h,d,c,rx=0,rz=0,geo=box,ry=0){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  if(!batches.has(geo))batches.set(geo,[])
  batches.get(geo).push([tmp.matrix.clone().premultiply(root.matrix),c])
 }
 function beam(a,b,r,c){
  const delta=new T.Vector3(...b).sub(new T.Vector3(...a))
  tmp.position.fromArray(a).addScaledVector(delta,.5);tmp.scale.set(r,delta.length()+.015,r)
  tmp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());tmp.updateMatrix()
  batches.get(box).push([tmp.matrix.clone().premultiply(root.matrix),c])
 }
 function lantern(x,y,z,c){
  put(x,y,z,.47,.58,.47,c,0,0,ball)
  put(x,y,z,.14,.6,.14,gold,0,0,pole)
  put(x,y-.39,z,.045,.19,.045,red)
 }
 for(const ring of data.land){
  const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
  const ground=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:1.75,bevelEnabled:false}),new T.MeshStandardMaterial({color:0xcbb595}))
  ground.rotation.x=-Math.PI/2;ground.position.y=-.55;ground.receiveShadow=true;scene.add(ground)
  for(let i=1;i<ring.length;i++){
   let [x,z]=ring[i-1],[u,v]=ring[i],l=Math.hypot(u-x,v-z)
   frame((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
   put(0,.52,0,l,.99,.28,0x746556)
   for(let k=0;k<l;k+=1.55)put(k-l/2+.76,1.13,0,1.52,.23,.45,pick([0xa09884,0x968978,0xafa08c]))
  }
 }
 for(let [id,name,w,bridge,line] of data.roads)for(let i=1;i<line.length;i++){
  let [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z)
  frame((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
  put(0,bridge?1.06:1.183,0,l+.14,bridge?.37:.06,w,bridge?0x907154:0xa49783)
  if(bridge)for(let j of [-1,1]){
   put(0,2.14,j*w*.48,l,.13,.12,wood)
   for(let k=.35;k<l;k+=1.45)put(k-l/2,1.67,j*w*.48,.13,1,.13,wood)
   if(l>10)put(0,.52,j*w*.36,.45,1.26,.45,0x655c50)
  }
 }
 for(let [id,x,z,w,d,a,levels] of data.houses){
  frame(x,z,a)
  const floors=Number(levels)>=2||(!levels&&rand()<.52)?2:1
  const y=1.22+3.05*floors,near=Math.hypot(x,z)<90
  const paint=pick([0xe6ab47,0xf2cd76,0xdda042,0xf1d9a7,0xb7ac85,0xe9b44d])
  put(0,(y+1.2)/2,0,w,y-1.2,d,paint)
  const count=Math.max(1,Math.round(d/8)),span=d/count,slope=.48
  for(let k=0;k<count;k++){
   let mid=-d/2+span*(k+.5),clay=pick(tile)
   for(const j of [-1,1])put(j*w*.5,y-.015,mid,1,.16+span*.26,span,paint,0,0,gable)
   for(let j of [-1,1]){
    put(0,y+.13+span*.13,mid+j*span*.25,w+.21,.23,span*.59+.42,clay,j*slope)
    if(near)for(let q=-w/2;q<w/2;q+=.26)put(q,y+.255+span*.13,mid+j*span*.25,.082,.08,span*.59+.42,clay,j*slope)
   }
   put(0,y+.23+span*.26,mid,w+.41,.25,.21,0x48392f)
  }
  const bays=Math.max(1,Math.round(w/2.25)),bw=w/bays
  for(let j of [-1,1]){
   let face=j*d/2
   for(let k=0;k<bays;k++){
    let u=-w/2+bw*(k+.5)
    put(u,2.58,face,bw*.81,2.69,.14,wood)
    if(near){
     for(let f of [-1,1])put(u+f*bw*.18,2.51,face+j*.09,bw*.32,2.14,.07,black)
     put(u,3.76,face+j*.1,bw*.7,.23,.08,0xb87b3e)
    }
    if(floors>1)put(u,5.78,face,bw*.65,1.91,.18,pick([wood,0x284944,black]))
   }
   if(near){
    put(0,4.08,face+j*.46,w,.15,1.05,wood)
    if(floors>1){
     put(0,5,face+j*.88,w,.09,.09,wood)
     for(let q=-w/2;q<w/2;q+=.26)put(q,4.53,face+j*.88,.052,.97,.06,wood)
    }
    for(let f of [-1,1])lantern(f*w*.36,3.68,face+j*.67,pick([0xff4522,0xffbb30,0xff7131]))
   }
  }
 }
 // Seven bays and the attached northern shrine
 const [[x,z],[u,v]]=data.axis
 frame((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
 const H=x=>1.29+.82*(1-(x/9.1)**2)
 const bays=[-9.1,-7,-4.9,-1.65,1.65,4.9,7,9.1]
 for(const x of bays){
  let y=H(x)
  for(let j of [-1,1]){
   put(x,y/2-.16,j*1.71,.56,y+.2,.62,0x726053)
   put(x,y+1.48,j*1.86,.31,3.22,.31,red,0,0,pole)
   put(x,y+.12,j*1.86,.41,.3,.41,mortar)
   for(let q=0;q<3;q++)put(x,y+2.32+q*.19,j*1.86,.52+q*.29,.16,.49+q*.25,q===1?red:wood)
   beam([x,y+2,j*1.86],[x,y+2.77,j*2.73],.14,wood)
  }
  put(x,y-.24,0,.4,.32,5.41,wood)
  put(x,y+2.83,0,.26,.24,5.86,black)
 }
 for(let k=1;k<bays.length;k++){
  let a=bays[k-1],b=bays[k],m=(a+b)/2,l=b-a,y=H(m)
  for(let x=a;x<b-.01;x+=.18)put(x+.09,H(x)-.1,0,.18,.2,4.93,pick([wood,0x814932,0x76432e]))
  for(let j of [-1,1]){
   for(let h of [-.19,.18,.92,2.69])beam([a,H(a)+h,j*2.04],[b,H(b)+h,j*2.04],h<0?.29:.14,h<0?black:wood)
   for(let x=a+.2;x<b;x+=.22)put(x,H(x)+.53,j*2.04,.075,.78,.09,red)
   if(Math.abs(m)>5){
    put(m,y+1.36,j*2.1,l,2.81,.24,0xe3cfaa)
    put(m,y+1.52,j*2.24,1.15,1.1,.1,black)
    for(let q=-.5;q<.6;q+=.18)put(m+q,y+1.52,j*2.31,.055,1.14,.08,wood)
    put(m,y*.5-.14,j*1.95,l,y+.1,.92,0x97816b)
    for(let q=0;q<4;q++)put(m,q*.32+.13,j*2.43,l-.04,.296,.14,0x938068)
   }
  }
 }
 put(0,.74,-6.76,8.43,1.6,7.18,0x927d67)
 put(0,3.05,-6.76,8.31,3.21,7.1,0xe2bc83)
 put(0,3.01,-3.1,4.86,3,.26,wood)
 function roof(cx,cz,base,w,d){
  const n=Math.ceil(w/.178)
  for(let k=0;k<n;k++){
   let x=w*((k+.5)/n-.5),end=Math.pow(2*Math.abs(x)/w,8)
   for(let j of [-1,1])for(let q=0;q<4;q++){
    function at(i){
     const f=i/4
     return [cx+x,base+1.78*(1-f)**1.52+.46*end*(.55+f),cz+j*d*f]
    }
    const a=at(q),b=at(q+1)
    beam(a,b,w/n+.023,pick(tile))
    beam([a[0],a[1]+.112,a[2]],[b[0],b[1]+.112,b[2]],.071,pick([0x806452,0x574a42,0x685a4e]))
   }
  }
  put(cx,base+1.99,cz,w,.32,.37,0x786854)
  for(let j of [-1,1]){
   let x=cx+j*w*.5
   beam([x-j*1.44,base+2,cz],[x,base+2.49,cz],.24,mortar)
   beam([x,base+2.47,cz],[x+j*.12,base+2.82,cz],.19,mortar)
  }
 }
 roof(0,-6.85,4.55,9.6,4.3)
 for(let j of [-1,1])roof(j*7.26,0,4.06,5.04,3.06)
 roof(0,0,4.89,10.55,3.16)
 for(let j of [-1,1])lantern(j*4.44,4.16,2.38,0xec3815)
 for(let [x,z] of [[-8,17],[13,11],[18,20],[-6,3],[14,-20],[-14,21],[30,32],[39,40],[-27,20],[-55,10],[79,55]]){
  frame(x,z)
  put(0,3.6,0,.37,5,.4,wood,0,0,pole)
  for(let k=0;k<23;k++)put(rand()*6-3,5+rand()*2,rand()*5-2.5,2+rand()*2,2.5,3,pick([0x56632d,0x405627,0x82923e,0x315137]),0,0,ball)
 }
 for(let i=-4;i<=6;i++){
  frame(i*14,50+i*4+(i%2)*4,.22)
  for(let j of [-1,1]){
   put(0,.28,j*.71,6,.57,.12,wood)
   for(let f of [-1,1])beam([f*3,.34,j*.71],[f*4.24,.65,0],.29,black)
   lantern(j*2,1.05,.64,0xff6822)
   put(j*2,.73,.64,.05,.95,.05,wood)
  }
  for(let q=-2.8;q<=3;q+=.85)put(q,.37,0,.42,.1,1.43,0xa26a3a)
 }
 for(const [geo,list] of batches){
  const material=new T.MeshStandardMaterial()
  const cells=new Map()
  for(const entry of list){const e=entry[0].elements,key=Math.floor(e[12]/65)+","+Math.floor(e[14]/65);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(entry)}
  for(const chunk of cells.values()){
  const mesh=new T.InstancedMesh(geo,material,chunk.length)
  chunk.forEach(([m,c],i)=>{if(!m.elements.every(Number.isFinite))throw Error("Invalid geometry");mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 }
}
