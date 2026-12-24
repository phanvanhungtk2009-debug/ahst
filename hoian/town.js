import * as T from 'three'
import data from './osm.json'
export function town(scene){
 const bulbs=[],silk=new T.SphereGeometry(.5,16,12),glass=new T.BoxGeometry()
 const colors=[0xff4321,0xffaf2a,0xf33b60,0xff7837,0xffd25e]
 function light(x,y,z,c){
  bulbs.push([new T.Vector3(x,y,z).applyMatrix4(root.matrix),new T.Color(c)])
 }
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
  put(x,y,z,.47,.58,.47,c,0,0,silk)
  light(x,y,z,c)
  put(x,y,z,.14,.6,.14,gold,0,0,pole)
  put(x,y-.39,z,.045,.19,.045,red)
 }
 function flowers(x,y,z){
  for(let i=0;i<16;i++){
   const v=Math.sin(i*8)
   put(x+Math.cos(i*4)*.83,y+v*.25,z+Math.cos(i)*.28,.57,.39,.52,i%3?0x40582d:0xb83766,0,0,ball)
  }
 }
 function festoon(a,b,n,sag){
  let last=a
  for(let k=1;k<=n;k++){
   const t=k/n,q=a.map((v,i)=>v+(b[i]-v)*t)
   q[1]-=4*sag*t*(1-t)
   beam(last,q,.024,black)
   if(k<n)lantern(q[0],q[1]-.32,q[2],colors[k%5])
   last=q
  }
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
    for(let k=0;k<bays;k++){
     const u=-w/2+bw*(k+.5)
     for(let f of [-1,1]){
      const px=u+f*bw*.18
      put(px,2.97,face+j*.14,bw*.28,1.01,.04,0xffb758,0,0,glass)
      for(let q of [-.32,0,.32])put(px,2.97+q,face+j*.17,bw*.29,.041,.04,wood)
      put(px,2.97,face+j*.18,.04,1.08,.04,wood)
      put(px,1.88,face+j*.14,bw*.26,.76,.04,wood)
     }
     put(u-bw*.46,2.63,face+j*.29,.14,2.91,.16,black)
     if(floors>1){
      put(u,5.91,face+j*.12,bw*.51,1.22,.05,0xf6ad53,0,0,glass)
      for(let f=-2;f<=2;f++)put(u+f*bw*.099,5.91,face+j*.17,.072,1.25,.08,wood)
      put(u,6.62,face+j*.08,bw*.85,.12,.44,wood)
     }
    }
    put(0,1.28,face+j*.34,w,.14,.67,0x897764)
    put(0,3.83,face+j*.76,Math.min(2.15,w*.53),.41,.1,0x45241a)
    for(let h of [3.68,3.98])put(0,h,face+j*.82,Math.min(2.02,w*.48),.025,.024,gold)
    for(let q=-2;q<=2;q++)put(q*.21,3.83,face+j*.82,.11,.11,.04,gold,0,.785)
    if(id%3===0)flowers(w*.22,4.43,face+j*.98)
    for(let f of [-1,1])put(f*w*.47,2.67,face+j*.63,.13,2.95,.13,wood)
    put(0,4.08,face+j*.46,w,.15,1.05,wood)
    if(floors>1){
     put(0,5,face+j*.88,w,.09,.09,wood)
     for(let q=-w/2;q<w/2;q+=.26)put(q,4.53,face+j*.88,.052,.97,.06,wood)
    }
    for(let f of [-1,1])lantern(f*w*.36,3.68,face+j*.67,pick([0xff4522,0xffbb30,0xff7131]))
   }
  }
 }
 // Street-facing shutters on the long elevations of narrow shop houses
 for(const [,x,z,w,d,a] of data.houses){
  if(Math.hypot(x,z)>102)continue
  frame(x,z,a)
  for(const f of [-1,1])for(let k=1.75;k<d-.95;k+=3.35){
   const px=f*w/2,pz=k-d/2
   put(px,2.89,pz,.1,1.68,1.63,wood)
   put(px+f*.062,2.9,pz,.045,1.32,1.27,0xf5b955,0,0,glass)
   for(let q=-3;q<=3;q++)put(px+f*.1,2.9,pz+q*.193,.07,1.36,.058,black)
   put(px+f*.16,3.8,pz,.53,.11,1.98,wood,0,-f*.28)
   put(px+f*.11,2.12,pz,.32,.13,1.82,wood)
  }
 }
 for(const [x,z] of [[29,-8.25],[34,-7.85],[45,-15.8],[19,26],[23,28]]){
  frame(x,z,.13)
  put(0,1.99,0,.89,.088,.89,wood,0,0,pole)
  put(0,1.62,0,.13,.76,.13,black,0,0,pole)
  for(const f of [-1,1]){
   put(f*.75,1.69,0,.47,.075,.49,wood)
   for(const k of [-1,1])for(const j of [-1,1])put(f*.75+k*.18,1.44,j*.18,.05,.44,.05,black)
   put(f*.94,1.99,0,.068,.56,.48,wood)
   put(f*.24,2.1,0,.09,.15,.09,mortar,0,0,pole)
  }
  put(0,2.13,0,.16,.22,.16,0x993e25,0,0,pole)
  put(0,2.32,0,.29,.23,.29,0x637534,0,0,ball)
 }
 for(const [x,z] of [[24.3,-8.15],[37,-15.71],[42,-6.63],[-13,22]]){
  frame(x,z,.1)
  for(let f of [-1,1]){
   const at=i=>[f*.54+.34*Math.cos(i*Math.PI/12),1.56+.34*Math.sin(i*Math.PI/12),0]
   for(let i=0;i<24;i++){
    beam(at(i),at(i+1),.032,black)
    if(i%3===0)beam([f*.54,1.56,0],at(i),.009,mortar)
   }
   beam([f*.54,1.56,0],[-.17,2,0],.035,0x396968)
   beam([f*.54,1.56,0],[0,1.51,0],.039,0x396968)
  }
  beam([-.17,2.11,0],[0,1.51,0],.04,black)
  beam([.54,1.56,0],[.37,2.29,0],.042,black)
  beam([.37,2.29,-.28],[.37,2.29,.28],.04,black)
  put(-.17,2.11,0,.25,.07,.14,wood)
  put(.66,2.05,0,.33,.23,.32,0xb58952)
 }
 // Lantern garlands over the east-west pedestrian street
 for(let x of [26,35,47,66,77]){
  frame(x,-12.18+.056*(x-13),.056)
  for(let j of [-1,1])put(0,3.53,j*4.1,.1,4.67,.1,black)
  festoon([0,5.84,-4.1],[0,5.84,4.1],8,.89)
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
 // Ridge ornaments, timber brackets and carved transoms
 for(let j of [-1,1]){
  for(let f of [-1,1]){
   for(let n=0;n<12;n++){
    const t=n/11,px=j*(4.29+1.31*t),py=7.02+.71*t*t
    put(px,py,f*.16,.19,.21,.2,n%3?0xbcb194:0x767e70,0,0,ball)
   }
   for(let x of [1.65,4.9]){
    let y=H(x)
    for(let k of [-1,1]){
     beam([j*x,y+1.82,f*2.07],[j*x+k*.89,y+2.61,f*2.07],.113,wood)
     put(j*x+k*.33,y+2.38,f*2.09,.24,.24,.14,gold,0,.785)
    }
    put(j*x,y+.91,f*2.04,.21,.1,.23,gold)
   }
   const x=j*7,y=H(7)
   put(x,y+1.52,f*2.27,1.04,.98,.06,0xff9845,0,0,glass)
   for(let h of [1,1.52,2.04])put(x,y+h,f*2.34,1.27,.07,.11,black)
   put(x,y+.23,f*2.25,3.83,.16,.12,0xac8d68)
   for(let n=0;n<8;n++)put(j*(5.13+n*.51),y+2.48,f*2.34,.15,.19,.11,wood)
  }
  for(let x of [-4.43,-2.09,2.09,4.43])lantern(x,H(x)+2.19,j*2.4,0xfe4212)
  for(let n=0;n<17;n++){
   let x=(n-8)*.56
   put(x,H(x)+.51,j*2.13,.24,.24,.045,wood,0,.785)
   put(x,H(x)+.51,j*2.17,.11,.11,.045,gold,0,.785)
  }
  put(0,4.48,j*2.16,2.74,.59,.11,black)
  for(let h of [4.25,4.71])put(0,h,j*2.23,2.62,.035,.03,gold)
  for(let x of [-1.27,1.27])put(x,4.48,j*2.23,.034,.48,.03,gold)
 }
 // Stone seats and paired guardian figures at the portals
 for(let j of [-1,1])for(let f of [-1,1]){
  const x=j*8.53,z=f*1.49,c=0x897860
  put(x,1.64,z,.71,.57,.69,0x877367)
  put(x,2.3,z,.47,.84,.44,c,0,0,ball)
  put(x+j*.05,2.79,z,.4,.43,.42,c,0,0,ball)
  for(let k of [-1,1]){
   put(x+j*.12,2.13,z+k*.15,.12,.47,.13,c,0,0,pole)
   put(x,2.95,z+k*.16,.12,j>0?.25:.11,.13,c,0,0,ball)
  }
  put(x+j*.23,2.74,z,j>0?.28:.14,.14,.21,c,0,0,ball)
 }
 // River quays follow the two OSM shorelines
 for(const ring of data.land)for(let i=1;i<ring.length;i++){
  let [x,z]=ring[i-1],[u,v]=ring[i],len=Math.hypot(u-x,v-z)
  if(Math.abs(x)>144||Math.abs(u)>155||Math.min(z,v)<5||Math.max(z,v)>141||len<8)continue
  frame(x,z,Math.atan2(v-z,u-x))
  for(let k=2;k<len;k+=7){
   if(Math.abs(x+(u-x)*k/len-48)<4)continue
   put(k,2.85,-1,.105,3.51,.105,black,0,0,pole)
   put(k,4.52,-.59,.082,.082,.94,wood)
   lantern(k,4.19,-.24,colors[Math.floor(k)%5])
   put(k,1.59,-1,.33,.78,.33,0x464039,0,0,pole)
   if(k%3===2){
    put(k+1.65,1.54,-1.65,.79,.72,.79,0x96552e,0,0,pole)
    flowers(k+1.65,2,-1.65)
   }
   if(k+7<len)festoon([k,4.48,-1],[k+7,4.48,-1],5,.63)
  }
 }
 frame()
 for(let n=0;n<85;n++){
  const x=-43+rand()*85,z=43+.38*x+rand()*14
  put(x,.062,z,.37,.1,.37,0xb83124,0,0,box,n)
  put(x,.179,z,.21,.21,.21,0xffab24,0,0,silk)
  light(x,.18,z,0xff9227)
  for(let j of [-1,1])put(x,.13,z+j*.14,.28,.17,.048,0xe45132,j*.54)
 }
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
  material.name=geo===silk?'silk':geo===glass?'glass':'surface'
  const cells=new Map()
  for(const entry of list){const e=entry[0].elements,key=Math.floor(e[12]/65)+","+Math.floor(e[14]/65);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(entry)}
  for(const chunk of cells.values()){
  const mesh=new T.InstancedMesh(geo,material,chunk.length)
  chunk.forEach(([m,c],i)=>{if(!m.elements.every(Number.isFinite))throw Error("Invalid geometry");mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 }
 return bulbs
}
