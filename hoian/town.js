import {districts,areca} from './districts'
import {waterfront,silkProfile,sampan} from './waterfront'
import {bridgeDetail} from './carving'
import {studies} from './heritage'
import {blade} from './foliage'
import {oldtown,retain} from './oldtown'
import {quay} from './quay'
import * as T from 'three'
import data from './osm.json'
export const deck=x=>1.29+1.82*Math.max(0,1-(x/9.1)**2)
export function town(scene){
 const houses=data.houses.filter(retain).filter(h=>String(h[0])!=="632362940")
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
 const foliage=blade(),shade=silkProfile()
 const leaf=new T.OctahedronGeometry(.5),crown=new T.IcosahedronGeometry(.5,0)
 const gable=new T.BufferGeometry()
 gable.setAttribute("position",new T.Float32BufferAttribute([0,0,-.5,0,1,0,0,0,.5,0,0,.5,0,1,0,0,0,-.5],3));gable.computeVertexNormals()
 const batches=new Map(),root=new T.Object3D(),tmp=new T.Object3D()
 function frame(x=0,z=0,a=0){root.position.set(x,0,z);root.rotation.y=-a;root.updateMatrix()}
 function put(x,y,z,w,h,d,c,rx=0,rz=0,geo=box,ry=0){
  if(![x,y,z,w,h,d,rx,rz,ry].every(Number.isFinite))throw Error("Bad placement "+[x,y,z,w,h,d,rx,rz,ry])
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
  const size=c===0xffdd96?.48:.39
  put(x,y,z,size,.5,size,c,0,0,shade)
  light(x,y,z,c)
  for(const j of [-1,1])put(x,y+.247*j,z,.133,.049,.133,wood,0,0,pole)
  put(x,y+.313,z,.016,.104,.016,black)
  put(x,y-.318,z,.019,.126,.019,wood)
  put(x,y-.416,z,.042,.159,.042,red,0,0,pole)
  put(x,y-.34,z,.061,.031,.061,gold,0,0,pole)
 }
 function flowers(x,y,z){
  for(let i=0;i<38;i++){
   const u=x+Math.cos(i*4)*.74,v=y+Math.sin(i*8)*.23,w=z+Math.cos(i)*.21
   put(u,v,w,.44,.21,.27,i%2?0x325c29:0x5c7836,i,i*.51,foliage,i)
   if(i%3===0)for(let f=0;f<3;f++)put(u+.068*Math.sin(f*2),v+.085*Math.cos(f*2),w+.13,.125,.129,.126,[0xd6206b,0xf2478b,0xff76a2][f],i,f,leaf)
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
 for(let [id,x,z,w,d,a,levels] of houses){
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
 // Recessed upper galleries and ochre pilasters
 for(const [id,x,z,w,d,a] of houses){
  if(Math.hypot(x,z)>98||w<4.6||id%4===0)continue
  frame(x,z,a)
  // Match the actual top wall height from this building's box
  const body=batches.get(box).find(([m])=>Math.abs(m.elements[12]-x)<.0001&&Math.abs(m.elements[14]-z)<.0001&&m.elements[5]>5.8)
  if(!body)continue
  for(const j of [-1,1]){
   const face=j*(d/2+1),n=Math.round(w/2.65),span=w/n
   put(0,7.17,face,w,.29,1.85,0xba944f)
   put(0,7.34,face,w+.17,.09,2,0x776047)
   put(0,4.25,face,w,.28,.46,0xc6a760)
   for(let k=0;k<=n;k++){
    const x=k*span-w/2
    put(x,5.73,face,.255,2.95,.36,0xe7bc62)
    for(const h of [4.46,6.54,6.68])put(x,h,face,.38,.104,.45,0xdac088)
    if(k<n)for(let q=0;q<12;q++){
     const pt=i=>[x+span*(.5-.5*Math.cos(Math.PI*i/12)),6.48+.52*Math.sin(Math.PI*i/12),face]
     beam(pt(q),pt(q+1),.2,0xdeb969)
    }
   }
   if(id%2)for(let q=0;q<4;q++)flowers(w*.31-q*.16,4.72-q*.33,face+j*.19)
  }
 }
 // Street-facing shutters on the long elevations of narrow shop houses
 for(const [,x,z,w,d,a] of houses){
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
 // Ochre bookshop and ochre restaurant inspired by the two street photographs
 for(const [cx,cz,sign] of [[30.55,-16.35,1],[44.2,-6.33,-1]]){
  frame(cx,cz,.058)
  const books=sign===1,plaster=books?0xe2a034:0xca8c37
  put(0,2.89,0,6.77,3.36,.29,plaster)
  put(0,2.64,sign*.18,4.1,2.79,.1,0x291f1c)
  put(0,3.91,sign*.25,4.05,.27,.09,0xf9bb65,0,0,glass)
  put(0,4.45,sign*.58,7.08,.16,1.57,wood,sign*.33)
  for(let i=-18;i<=18;i++)put(i*.194,4.56,sign*.59,.155,.17,1.6,tile[(i+20)%4],sign*.33)
  for(let f of [-1,1]){
   put(f*2.82,2.66,sign*.23,.88,1.97,.09,books?0x244c46:wood)
   for(let k=0;k<13;k++)put(f*2.82,1.79+k*.14,sign*.31,.81,.062,.1,books?0x426959:0x774635,sign*.27)
   put(f*2.12,2.81,sign*.4,.18,3.12,.22,wood)
   lantern(f*1.96,3.69,sign*.91,books?0xffdfa1:0xff492c)
   put(f*1.45,2.36,sign*.34,.93,2.21,.26,wood)
   for(let k=0;k<4;k++){
    put(f*1.45,1.37+.5*k,sign*.56,1,.065,.48,black)
    for(let b=0;b<7;b++)put(f*1.45-.38+b*.126,1.58+.5*k,sign*.53,.103,.31+.073*Math.sin(k+b),.21,[0x9d3221,0xdaa85f,0xe9d7ac,0x395a53][(b+k)%4])
   }
   put(f*3,1.56,sign*.72,.57,.63,.57,0x865334,0,0,pole)
   flowers(f*3,2,sign*.72)
   if(!books)for(let k=0;k<4;k++)flowers(f*(2.71-.51*k),4.34-.26*k,sign*1.18)
  }
  put(0,3.93,sign*.87,2.75,.57,.12,black)
  for(const h of [3.7,4.16])put(0,h,sign*.94,2.65,.029,.03,gold)
 }
 // Stalls along the quay
 for(let n=0;n<4;n++){
  frame(14+n*6,28.5+n*3,.48)
  for(const j of [-1,1])put(j*1.39,2.55,0,.087,2.72,.087,wood)
  put(0,3.79,.17,3.42,.094,2.41,n%2?0x425860:0x9c6943,.19)
  put(0,1.92,.16,2.89,.11,1.18,wood)
  for(let j of [-1,0,1]){
   put(j,2,.18,.85,.15,.85,0xc79652,0,0,pole)
   for(let k=0;k<14;k++)put(j+.33*Math.sin(k*2.3),2.16+.08*Math.sin(k*3),.18+.29*Math.cos(k*1.3),.17,.19,.17,[0xe18c23,0x789740,0xa53525][j+1],0,0,ball)
  }
  lantern(0,3.25,.72,0xffbd76)
 }
 // Low tiled porches, street-level textiles and shutters
 for(const [x,z,ang,wall] of [[-18,-18.8,.057,0xa6b9b1],[-26,-19.1,.057,0xe8c36e],[40,-15.12,.055,0xd8b05a],[50,-13.5,.055,0x9eaaa1],[57,-5.96,3.2,0xe4b952]]){
  frame(x,z,ang)
  put(0,2.96,0,7.54,3.54,.24,wall)
  put(0,2.67,.155,3.96,2.89,.09,0x291f1c)
  put(0,4.46,.66,7.8,.21,1.84,wood,.42)
  for(let q=-24;q<=24;q++)put(q*.16,4.61,.66,.132,.155,1.93,tile[(q+25)%5],.42,0,box)
  for(const j of [-1,1]){
   put(j*2.84,2.88,.18,1.07,1.73,.1,0x203c38)
   for(let k=0;k<9;k++)put(j*2.84,2.14+k*.18,.27,1,.068,.08,0x42605a,.43)
   put(j*2.14,2.7,1.25,.18,2.94,.18,black)
   lantern(j*1.69,3.66,1.3,0xffd7a2)
   put(j*2.85,1.53,1,.62,.64,.62,0x995233,0,0,pole)
   flowers(j*2.85,2.06,1)
   for(let k=0;k<5;k++)flowers(j*(3.42-.54*k),4.6+.26*Math.sin(k),1.56)
   for(let k=0;k<3;k++){
    const u=j*(.78+.44*k),c=[0xcf4232,0xeac555,0x388478,0xcf6381][(k+Math.abs(x))%4]
    put(u,2.55,.68,.34,.72,.18,c)
    put(u,2.84,.68,.52,.18,.16,c)
    put(u,2.21,.68,.42,.35,.19,c)
    for(let q=0;q<4;q++)put(u,2.16+.18*q,.782,.28,.03,.014,mortar)
   }
   put(j*1.26,2.98,.68,1.41,.05,.05,wood)
  }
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
 const H=deck
 const bays=[-9.1,-7,-4.9,-1.65,1.65,4.9,7,9.1]
 for(const x of bays){
  let y=H(x)
  for(let j of [-1,1]){
   for(let row=0;row<9;row++){
    put(x,(row+.5)*y/9,j*1.96,.73-.014*row,y/9-.012,.87-.018*row,[0x756d55,0x89806b,0x706a58][row%3])
   }
   put(x,y-.53,j*1.96,.95,.23,1.02,0x887e65)
   put(x,y-.34,j*1.96,1.28,.19,1.09,0xa29780)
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
   for(let x=a+.2;x<b;x+=.22)put(x,H(x)+.53,j*2.04,.087,.83,.09,wood)
   for(let h of [-.4,-.22,-.07])beam([a,H(a)+h,j*2.36],[b,H(b)+h,j*2.36],.18,h===-.22?0x776c56:0xa69578)
   if(Math.abs(m)>5){
    put(m,2.51,j*2.32,l,4.05,.51,0xc95426)
    for(let n=0;n<19;n++)put(m,.65+n*.21,j*2.35,l,.013,.018,0xb3532d)
    put(m,.68,j*2.14,l,1.36,1.04,0x97816b)
    put(m,4.58,j*2.32,l,.38,.61,0x6a4230)
   }
  }
 }
 put(0,2.83,-6.76,8.43,.43,7.18,0x927d67)
 for(let x of [-3.71,-1.68,1.68,3.71])for(let z of [-9.89,-6.72,-3.59]){
  put(x,1.28,z,.57,2.7,.66,0x766a56)
  put(x,2.5,z,.97,.32,.8,0x897a68)
 }
 put(0,4.28,-6.76,8.31,2.59,7.1,0xe2bc83)
 put(0,4.2,-3.1,4.86,2.4,.26,wood)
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
 roof(0,-6.85,5.12,9.6,4.3)
 for(let j of [-1,1])roof(j*7.26,0,4.76,5.04,3.06)
 roof(0,0,5.77,10.55,3.16)
 // Ridge ornaments, timber brackets and carved transoms
 for(let j of [-1,1]){
  for(let f of [-1,1]){
   for(let n=0;n<12;n++){
    const t=n/11,px=j*(4.29+1.31*t),py=7.9+.71*t*t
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
   // Glazed ceramic scrolls and a central sun disc
   if(j===1){
    put(0,8.24,.17*f,.69,.69,.15,0xc4d5c9,0,0,ball)
    put(0,8.24,.24*f,.43,.43,.076,0xc56b39,0,0,ball)
    for(let n=-4;n<=4;n++){
     let a=n*.33
     beam([.37*Math.sin(a),8.24+.37*Math.cos(a),.15*f],[.55*Math.sin(a),8.24+.55*Math.cos(a),.15*f],.069,0xaae0e1)
    }
   }
   for(let q=0;q<6;q++){
    const x=.51+q*.77,h=7.94+.1*Math.cos(q*2.4)
    const curve=t=>[j*(x+t*.77),h+.13*Math.sin(6.28*t)+.09*t,f*.17]
    for(let n=0;n<8;n++)beam(curve(n/8),curve((n+1)/8),.091,0x99b6ba)
    put(j*x,7.75,f*.206,.76,.145,.08,0xc36638)
    if(q===0||q>2){
     const curl=t=>[j*(x+.19+.19*Math.cos(5.9*t)),h+.32+.19*Math.sin(5.9*t),f*.18]
     for(let n=0;n<10;n++)beam(curl(n/10),curl((n+1)/10),.068,0xbcd4d1)
     beam(curl(.25),[j*(x+.5),h+.67,f*.18],.079,0x94b4bc)
    }
   }
   for(let q=0;q<28;q++){
    const x=j*(q+.5)*.182
    put(x,5.69+.69*(Math.abs(x)/5.28)**8,f*3.13,.132,.135,.29,0xc1a678,.2*f,0,pole)
   }
  }
  for(let x of [-4.34,-1.83,1.83,4.34])lantern(x,H(x)+2.17,j*2.4,0xffdd96)
  for(let n=0;n<17;n++){
   let x=(n-8)*.56
   put(x,H(x)+.51,j*2.13,.24,.24,.045,wood,0,.785)
   put(x,H(x)+.51,j*2.17,.11,.11,.045,gold,0,.785)
  }
  put(0,5.48,j*2.16,2.74,.59,.11,black)
  for(let h of [5.25,5.71])put(0,h,j*2.23,2.62,.035,.03,gold)
  for(let x of [-1.27,1.27])put(x,5.48,j*2.23,.034,.48,.03,gold)
 }
 // Blue ceramic tile ends, pierced ridge bands and tapered masonry.
 for(const f of [-1,1]){
  for(let i=-28;i<=28;i++){
   const x=i*.18,y=5.77+.69*(Math.abs(x)/5.275)**8
   put(x,y,f*3.19,.151,.096,.151,0xe4dec4,Math.PI/2,0,pole)
   put(x,y,f*3.249,.094,.026,.094,0x264d88,Math.PI/2,0,pole)
  }
  for(let n=-19;n<=19;n++){
   const x=n*.247
   put(x,7.764,f*.238,.164,.164,.041,0xf8d39a,0,.785)
   put(x,7.764,f*.265,.091,.091,.03,0x7b4026,0,.785)
   put(x,H(x)+.98,f*2.04,.101,.148,.1,wood,0,.785)
  }
  for(let k=-6;k<=6;k++){
   put(k*.186,2.916,f*2.477,.134,.134,.044,gold,0,.785)
   put(k*.186,2.916,f*2.509,.082,.082,.025,black,0,.785)
  }
  for(const j of [-1,1]){
   const m=j*3.275
   for(let k=0;k<21;k++){
    const a=(k+.5)*Math.PI/21,x=m+1.26*Math.cos(a),y=H(x)-.56-.81*(1-Math.sin(a))
    put(x,y,f*1.94,.218,.33,1.034,[0x84765c,0xa39774,0x827864][k%3],0,a-Math.PI/2)
    const h=H(x)-.38-y
    put(x,y+h/2,f*1.94,.2,h,.992,0x857b63)
   }
   for(const base of [1.65,4.9]){
    const x=j*base
    for(let k=0;k<14;k++){
     const h=(H(x)-.38)/14,w=1.09-.017*k
     for(let q=0;q<2;q++)put(x+(q-.5)*w*.5,(k+.5)*h,f*1.96,w*.49,h-.009,1.08-.013*k,[0x816f50,0x897c5e,0x827455,0x998764][(k+q)%4])
    }
   }
   for(const x of [1.64,4.71,7.6]){
    const y=x>6?6.91:7.99
    const arc=t=>[j*(x+.43*Math.cos(t*5.31)*t),y+.4+.43*Math.sin(t*5.31)*t,f*.29]
    for(let k=0;k<18;k++)beam(arc(k/18),arc((k+1)/18),.09,0xb3c4be)
    for(let k=-1;k<=1;k++)beam([j*x,y+.13,f*.27],[j*(x+.23*k),y+.83-.18*Math.abs(k),f*.29],.064,0x8dadae)
   }
  }
 }
 bridgeDetail({put,beam,ball,pole,H})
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
 // Areca palms and masonry lining beside the canal
 for(let side of [-1,1])for(let k=0;k<4;k++){
  frame(2+side*6.94-.066*k*4,-6+k*4)
  areca({put,beam,pole,foliage},side,k)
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
 // A separate seed keeps the canopy independent of the building generation.
 const streetTrees=[[-8,17],[13,11],[18,20],[-8,3],[14,-20],[-14,21],[30,32],[39,40],[-27,20],[-55,10],[79,55],[19,-7.6],[37,-14.7],[53,-6.3],[68,-12.1],[-25,-18.2],[-45,-12],[87,-4.7],[8,15]]
 for(const [x,z] of streetTrees){
  frame(x,z)
  const trunk=0x46382b
  const top=[.22,4.81+rand()*1.25,-.09]
  beam([0,1.2,0],[-.08,2.96,.09],.39,trunk)
  beam([-.08,2.88,.09],top,.33,trunk)
  for(let q=0;q<7;q++){
   const a=q*2.4,u=Math.cos(a),v=Math.sin(a)
   beam([0,1.95,0],[u*.68,1.21,v*.68],.16,trunk)
   const fork=[u*1.37,top[1]+rand()*.7,v*1.37]
   beam([.1,top[1]-1.32,0],fork,.154,trunk)
   for(let j=0;j<3;j++){
    const cx=u*(1.6+j*.52)+rand()-.5,cz=v*(1.6+j*.52)+rand()-.5,cy=top[1]+1.9-j*.54+rand()
    beam(fork,[cx,cy,cz],.068,trunk)
    put(cx,cy,cz,1.48,1.08,1.44,pick([0x364624,0x465926,0x37532b]),0,0,crown)
    for(let n=0;n<54;n++){
     const h=rand()*2-1,t=n*2.4,r=Math.sqrt(1-h*h)*(.71+rand()*.64)
     const leafSize=.148+rand()*.153,leafTint=pick(h>0?[0x7c953c,0x849c54,0x527535,0x597831]:[0x324c21,0x456e33,0x355a2d])
     for(let l=0;l<3;l++){
      const a=t+l*2.095
      put(cx+r*Math.cos(t)+.136*Math.sin(a),cy+h*.92+.116*Math.cos(a),cz+r*Math.sin(t)+.136*Math.cos(a),leafSize,.117,.35,leafTint,h*.64,a,foliage,a)
     }
    }
   }
  }
 }
 for(let i=-3;i<=2;i++){
  frame(i*14,70+i*4,.31)
  for(let j of [-1,1]){
   put(0,.28,j*.71,6,.57,.12,wood)
   for(let f of [-1,1])beam([f*3,.34,j*.71],[f*4.24,.65,0],.29,black)
   lantern(j*2,1.05,.64,[0xff982e,0xc295ff,0x84ffd4,0xffdd8e][(i+5+j)%4])
   put(j*2,.73,.64,.05,.95,.05,wood)
  }
  for(let k=0;k<10;k++)put(-2.7+k*.6,.14,0,.58,.115,1.35,wood)
  for(let q=-2.8;q<=3;q+=.85)put(q,.37,0,.42,.1,1.43,0xa26a3a)
 }
 // An Hội promenade opposite the balcony, following the mapped embankment.
 for(const [x,z] of [[57,97.53],[65,97.75],[75,100.78],[84,103.94],[94,109.03],[106,112.33],[116,115.09]]){
  frame(x,z,.341)
  const trunk=0x69553b
  put(0,1.38,0,1.46,.36,1.39,0x907965)
  put(0,1.55,0,1.22,.085,1.22,0x453a27)
  put(0,2.29,0,.281,1.46,.28,0xd9c99f,0,0,pole)
  beam([0,2.85,0],[.17,4.7,0],.189,trunk)
  for(let i=0;i<14;i++){
   const a=i*2.4,r=1+rand(),u=r*Math.sin(a),v=r*Math.cos(a),h=4.7+rand()*1.7-r*.33
   beam([.17,3.9,0],[u,h,v],.079,trunk)
   put(u,h,v,1.91,1.36,1.69,pick([0x24451f,0x365029,0x3c612a]),0,0,crown)
   for(let k=0;k<40;k++){
    const t=k*2.4,b=k/20-1,radius=Math.sqrt(1-b*b)
    put(u+.97*radius*Math.cos(t),h+.71*b,v+.92*radius*Math.sin(t),.27,.17,.49,pick([0x395e25,0x54782d,0x7c9035,0x396236]),k,a,foliage,t)
   }
  }
  for(let j of [-1,1]){
   lantern(j*1.18,3.49,-.87,0xff8131)
   beam([0,4.31,0],[j*1.18,3.75,-.87],.029,wood)
   put(j*2.76,1.67,.41,2.23,.083,.63,tile[2])
   put(j*2.76,1.94,.68,2.23,.633,.076,wood)
   for(let f of [-1,1])put(j*2.76+f*.85,1.43,.4,.107,.46,.5,black)
  }
 }
 quay({frame,put,beam,lantern,flowers,leaf,pole,ball,glass,silk,box,light})
 oldtown({frame,put,beam,pole,ball,box,leaf:foliage,silk,glass,light,gable})
 studies({frame,put,beam,pole,ball,leaf:foliage,glass,lantern})
 const kit={frame,put,beam,light,foliage,glass,pole,ball,gable,box,shade}
 waterfront(kit)
 sampan(kit)
 districts({...kit,lantern},data.axis,deck)
 for(const [geo,list] of batches){
  const material=new T.MeshStandardMaterial()
  if(geo===foliage)material.side=T.DoubleSide
  material.name=geo===foliage?"foliage":geo===shade?"lantern":geo===silk?'silk':geo===glass?'glass':'surface'
  const cells=new Map()
  const grid=geo===foliage?20:geo===box||geo===pole?37:62
  for(const entry of list){const e=entry[0].elements,key=Math.floor(e[12]/grid)+","+Math.floor(e[14]/grid);if(!cells.has(key))cells.set(key,[]);cells.get(key).push(entry)}
  for(const chunk of cells.values()){
  const mesh=new T.InstancedMesh(geo,material,chunk.length)
  if(geo===foliage){
   // Interleave clusters so that distant vines thin out evenly.
   for(let k=chunk.length-1;k>0;k--){
    const j=Math.floor(rand()*(k+1))
    const a=chunk[k];chunk[k]=chunk[j];chunk[j]=a
   }
  }else{
   for(const entry of chunk){
    const e=entry[0].elements
    entry.area=Math.max(
     Math.hypot(e[0],e[1],e[2])*Math.hypot(e[4],e[5],e[6]),
     Math.hypot(e[0],e[1],e[2])*Math.hypot(e[8],e[9],e[10]),
     Math.hypot(e[4],e[5],e[6])*Math.hypot(e[8],e[9],e[10]))
   }
   chunk.sort((a,b)=>b.area-a.area)
   mesh.userData.skyline=chunk[0].area>6
   mesh.userData.mid=chunk.filter(e=>e.area>.026).length
   mesh.userData.far=chunk.filter(e=>e.area>.126).length
  }
  chunk.forEach(([m,c],i)=>{if(!m.elements.every(Number.isFinite))throw Error("Invalid geometry");mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))})
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
 }
 return bulbs
}
