import {merchants,marketPaths} from './lanes'
import {tailoring} from './fabric'
import {bank as quayAxis,along as waterfrontAt} from './waterfront'
import {headGeometry,stride,pelvis,gaitPhase,quayWalk} from './anatomy'
import {market,at} from './sites'
import {axisZ,riverZ} from './oldtown'
import {lap,ridePose,bicycle} from './cycle'
import * as T from 'three'
import {deck} from './town'

// The loop lies upstream of An Hội bridge, clear of the visitor's boat.
export function riverPath(a){
 const x=-5+38*Math.cos(a),z=47+.36*x+5.3*Math.sin(a)
 return [x,z,-Math.atan2(-13.68*Math.sin(a)+5.3*Math.cos(a),-38*Math.sin(a))]
}
export function life(scene,wakes,traffic={}){
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,9,7),hat=new T.ConeGeometry(.36,.25,36),rod=new T.CylinderGeometry(.5,.5,1,8)
 // Profiles are drawn from the hem to the collar, scaled for each garment.
 const profile=points=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),12)
 const tunic=profile([[.001,.01],[.201,.01],[.198,.12],[.166,.248],[.202,.443],[.211,.51],[.178,.57],[.082,.615],[.078,.648],[.001,.65]])
 const coat=profile([[.001,-.436],[.258,-.433],[.226,-.26],[.192,.07],[.165,.248],[.198,.434],[.191,.53],[.143,.586],[.084,.616],[.08,.661],[.001,.662]])
 const face=headGeometry()
 const sleeve=profile([[.001,-.29],[.046,-.288],[.057,-.247],[.064,-.155],[.07,-.066],[.062,-.012],[.032,.024],[.001,.032]])
 const forearm=profile([[.001,-.29],[.035,-.27],[.039,-.18],[.054,-.074],[.052,-.013],[.048,.005],[.001,.033]])
 const hair=profile([[.001,.855],[.113,.86],[.115,.893],[.085,.942],[.054,.963],[.001,.972]])
 const trousers=profile([[.001,-.415],[.06,-.407],[.066,-.35],[.082,-.14],[.091,0],[.001,.025]])
 const tint=new T.Color(),shapes=new Map(),actors=[],step=new T.Object3D(),local=new T.Object3D(),world=new T.Matrix4()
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
  const node=actor();node.root=a.root||a;a.joints.push({node,x,y,z,fn});return node
 }
 function person(a,i,seated=false,row=false,cycling=false,guide=false,selling=false){
  // Torso, shoulders and head turn independently of the walking cycle.
  const walking=a.walker
  const root=link(a,0,0,0,()=>0)
  if(walking)root.offset=pelvis
  else if(!row&&!seated)root.offset=()=>-.019
  const torso=link(root,0,0,0,t=>seated||row?0:walking?-.026+.005*Math.sin(2*t):.006*Math.sin(t))
  torso.yaw=t=>seated||row?0:walking?-.077*Math.cos(t-.17):.032*Math.cos(t)
  if(walking)torso.roll=t=>.018*Math.sin(t)
  a=torso
  const tan=skin[(i+1)%3],shirt=guide?0x9a1740:cycling?0x2373b9:row?0x2664a8:shirts[i%7],hip=seated?.4:.88,pants=guide?0xfff8df:i%2?ink:0x344859
  const dress=!seated&&!row&&i%4===1
  piece(a,dress?coat:tunic,shirt,0,hip,0,.734,1,1)
  if(!dress&&!row){
   for(const j of [-1,1]){
    piece(a,ball,shirt,.079,hip+.574,j*.067,.069,.128,.091,.47)
    if(!seated)piece(a,rod,0x493324,.11,hip+.311,j*.093,.017,.048,.015)
   }
   piece(a,rod,0x39302b,0,hip+.02,0,.305,.043,.407)
   piece(a,box,0xb68759,.153,hip+.02,0,.015,.033,.068)
  }
  piece(a,ball,pants,0,hip+.02,0,dress?.217:.29,.225,dress?.3:.361)
  piece(a,rod,tan,0,hip+.65,0,.134,.2,.134)
  const head=link(torso,0,0,0,t=>guide?.008*Math.sin(t*3.1):.009*Math.cos(t))
  head.yaw=t=>guide?.17*Math.sin(.73*t):.22*Math.sin(.27*t+i)
  a=head
  piece(a,face,tan,.014,hip,0,1,1,1)
  piece(a,hair,0x201715,-.004,hip,0,1.103,1.01,1.047)
  piece(a,ball,tan,.132,hip+.789,0,.023,.022,.026)

  piece(a,ball,0x211812,-.077,hip+.83,0,.142,.226,.22)
  if(!dress&&i%3!==1){
   for(let k=0;k<7;k++){
    const a=(k-3)*.37
    piece(head,ball,0x2b1c17,.073*Math.cos(a),hip+.902+.019*Math.sin(k),.077*Math.sin(a),.103,.086,.06,.11,-a)
   }
  }
  if(i%3===1)piece(a,ball,0x271b15,-.13,hip+.81,0,.155,.153,.19)
  for(const j of [-1,1]){
   const eye=link(a,.109,hip+.827,j*.042,()=>0)
   eye.blink=t=>1-.96*Math.max(0,1-Math.abs(((t*.29+i*.17)%1)-.5)*35)
   piece(eye,ball,0xecdacf,0,0,0,.01,.012,.036,0,j*.31)
   piece(eye,ball,0x321e1a,.004,0,0,.009,.013,.013)
   piece(eye,ball,0x171312,.001,.006,0,.011,.004,.038,0,j*.34)
   piece(eye,ball,0xfff9ec,.008,.003,-.002,.003,.004,.004)
   piece(a,ball,0x38241e,.106,hip+.846,j*.042,.01,.006,.045,0,j*.37)
   piece(a,ball,0x2b2119,.012,hip+.858,j*.104,.097,.092,.035)

  }
  const mouth=link(head,0,0,0,()=>0)
  if(guide)mouth.offset=t=>traffic.talking?-.009*(1+Math.sin(23*t)):0
  piece(mouth,ball,0xb15c50,.116,hip+.754,0,.012,.01,.046)
  for(let j of [-1,1])piece(a,ball,0x984738,.116,hip+.76,j*.012,.012,.008,.034,.05,j*.19)
  piece(a,ball,0x6d332f,.118,hip+.757,0,.01,.003,.043)
  // Facial features, embroidered tunics, shoulder straps and bags
  for(const j of [-1,1]){
   piece(a,ball,tan,.003,hip+.805,j*.097,.038,.063,.023)


   piece(torso,ball,shirt,0,hip+.511,j*.148,.182,.173,.144)
   if(dress){
    piece(a,ball,0x211917,-.084,hip+.708,j*.064,.13,.34,.093,.17)
    if(guide){
     for(let n=0;n<6;n++){
      const y=-.35+n*.112,z=j*(.093+.022*Math.sin(n*1.74))
      const x=.158-.0076*n
      for(let m=0;m<5;m++){
       const a=m*1.25664
       piece(torso,ball,0xf7a787,x,hip+y+.013*Math.cos(a),z+.013*Math.sin(a),.008,.016,.015)
      }
      piece(torso,ball,0xffdf81,x+.004,hip+y,z,.009,.012,.013)
     }
    }else for(let n=0;n<9;n++)piece(torso,ball,0xf3d59e,.15-.005*n,hip-.39+n*.067,j*(.141-.004*n),.013,.019,.016)
    for(let k=0;k<6;k++)piece(torso,ball,0xf8cc85,j*(.124+.017*Math.cos(k)),hip+.12+k*.068,.046*Math.sin(k),.02,.024,.019)
   }
  }

  if(guide||i%4===1){
   for(let j of [-1,1]){
    piece(a,ball,0xf2c076,.025,hip+.764,j*.114,.021,.041,.021)
    piece(a,ball,0x241719,-.092,hip+.651,j*.059,.145,.468,.123,.17)
   }
  }
  if(guide){
   for(let j of [-1,1]){
    piece(a,ball,0x25181a,-.042,hip+.753,j*.097,.112,.318,.073,.17)
    piece(a,ball,0x25181a,-.02,hip+.6,j*.105,.137,.25,.077,.12)
    piece(a,ball,0x25181a,.064,hip+.892,j*.061,.128,.063,.136,j*.39)
   }
   piece(a,ball,0x25181a,-.116,hip+.642,0,.157,.48,.22,.15)
   piece(a,ball,0xec9938,-.045,hip+.889,-.107,.092,.076,.044)
   for(let k=0;k<6;k++)piece(torso,ball,0xe2a950,.144,hip+.32+k*.047,-.08+k*.011,.017,.02,.016)
  }
  a=torso
  piece(a,rod,shirt,0,hip+.62,0,.191,.065,.19)
  if(!seated&&!row&&i%4===2){
   piece(a,ball,0x51362b,-.157,hip+.29,0,.208,.48,.368)
   piece(a,box,0x9a6b47,-.246,hip+.236,0,.06,.174,.27)
   for(const j of [-1,1])piece(a,box,wood,.094,hip+.418,j*.143,.056,.371,.042,.11)
  }
  if(i%5===0)for(let k=0;k<5;k++)piece(a,ball,0xf5b986,.145,hip+.31+.061*k,.012,.015,.016,.016)
  if(row||(!cycling&&i%5===0)||cycling&&i===10){
   piece(head,hat,0xd7b673,.014,hip+1.032,0,1,1,1,.032)
   piece(head,rod,0xb38e59,.018,hip+.907,0,.726,.009,.726,.032)
   piece(head,rod,0x866a41,.014,hip+1.151,0,.043,.018,.043,.032)
   for(const j of [-1,1]){
    const tie=link(head,.023,hip+.908,j*.205,()=>.236)
    tie.roll=()=>j*.571
    piece(tie,rod,0xb34249,0,-.136,0,.018,.275,.021)
   }
   piece(head,ball,0xb34249,.081,hip+.681,0,.024,.017,.151)
  }else if(cycling){
   piece(head,ball,0xd4bf95,0,hip+.955,0,.34,.133,.34)
   piece(head,rod,0xcaae78,.05,hip+.917,0,.461,.021,.39)
  }
  else if(i%3===0)piece(a,ball,0x271a16,-.12,hip+.74,0,.14,.25,.15)
  for(const j of [-1,1]){
   if(cycling){
    // Two-link knees follow opposite ends of the rotating crank.
    const angle=t=>-t/.56+(j<0?Math.PI:0)
    const dx=t=>.19+.145*Math.cos(angle(t)),dy=t=>.56-.145*Math.sin(angle(t))
    const flex=t=>Math.acos(Math.min(1,Math.hypot(dx(t),dy(t))/.8))
    const leg=link(root,0,hip,j*.116,t=>Math.atan2(dx(t),dy(t))+flex(t))
    piece(leg,ball,pants,0,-.19,0,.17,.51,.164)
    const shin=link(leg,0,-.4,0,t=>-2*flex(t))
    piece(shin,rod,pants,0,-.2,0,.122,.4,.12)
    piece(shin,ball,ink,.048,-.4,0,.24,.12,.14)
    const arm=link(a,0,hip+.53,j*.203,()=>.56)
    piece(arm,ball,shirt,0,-.15,0,.14,.39,.14)
    const wrist=link(arm,0,-.31,0,()=>.9)
    piece(wrist,rod,tan,0,-.17,0,.095,.37,.095)
    piece(wrist,ball,tan,0,-.36,0,.105,.129,.09)
    continue
   }
   const leg=link(root,0,hip,j*.1,t=>seated?1.49:walking?stride(t,j)[0]:.045*j+.016)
   piece(leg,trousers,pants,0,0,0,1,1,.94)
   const shin=link(leg,0,-.39,0,t=>seated?-1.55:walking?stride(t,j)[1]:-.032)
   piece(shin,trousers,pants,0,0,0,.805,.94,.842)
   const ankle=link(shin,0,-.407,0,t=>walking?stride(t,j)[2]:seated?0:.016-.045*j)
   piece(ankle,ball,0x281b17,.047,-.002,0,.254,.125,.135)
   const arm=link(a,0,hip+.55,j*.205,t=>selling?.46+j*.31*Math.sin(t):guide?.16:row?.65+.43*Math.sin(t):seated?.32:walking?-.113-j*.29*Math.cos(t-.14):-.114+.04*Math.sin(t+j))
   piece(arm,sleeve,shirt,0,0,0,1,1,.94)
   if(walking)arm.roll=t=>-j*(.105+.02*Math.cos(2*t))
   if(guide)arm.roll=t=>j*(j<0&&traffic.talking?-.63-.32*Math.sin(1.55*t):-.14)
   const wrist=link(arm,0,-.27,0,t=>selling?.8+j*.28*Math.sin(t+.66):guide?j<0?.91+.21*Math.cos(1.6*t):.52:row?.86-.24*Math.cos(t):seated?.8:walking?.31-j*.105*Math.cos(t-.38):.24)
   piece(wrist,forearm,dress?shirt:tan,0,0,0,1,.96,.91)
   if(dress)piece(wrist,rod,0xe7ae61,0,-.25,0,.096,.016,.092)
   if(!seated&&!row){
    piece(ankle,ball,0xe5dcc6,.047,-.047,0,.247,.026,.132)
    piece(ankle,ball,0x65594a,.102,.004,0,.092,.075,.136)
   }
   piece(wrist,ball,tan,0,-.296,0,.078,.115,.047)
   for(let k=0;k<4;k++)piece(wrist,ball,tan,-.026+.017*k,-.354,0,.019,.077-.007*Math.abs(k-1),.021,.078)
   piece(wrist,ball,tan,.043,-.276,j*.017,.035,.073,.034,.29)
  }
 }
 const shadow=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const host=actor()
 person(host,1,false,false,false,true)
 const stallholders=[10,5,13,15].map(i=>{const a=actor();person(a,i,false,false,false,false,true);return a})
 const shoppers=[1,2,16,20].map(i=>{
  const a=actor()
  person(a,i)
  if(traffic.eye)piece(a,shadow,0x23150e,0,.024,0,.87,1,.62)
  return a
 })
 const sellers=merchants.map((_,i)=>{const a=actor();person(a,i%15,false,false,false,false,true);return a})
 const walkers=[]
 for(let i=0;i<76;i++){
  const a=actor();a.walker=true;person(a,i)
  if(traffic.eye)piece(a,shadow,0x23150e,0,.022,0,.91,1,.631)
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
  const paint=[0xb83723,0x244785,0xaa3321][i%3]
  for(let k=-6;k<=6;k++){
   let f=k/6,w=.72-.54*f**4,y=.28+.28*f**4
   piece(a,box,wood,k*.51,y-.1,0,.535,.15,2*w)
   for(let j of [-1,1]){
    piece(a,box,paint,k*.51,y,j*w,.62,.41,.082,0,j*.39*f**3)
    piece(a,box,0xd5a664,k*.51,y+.206,j*w,.62,.045,.098,0,j*.39*f**3)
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
 const tyre=new T.TorusGeometry(.32,.023,6,28)
 const fleet=Array.from({length:9},(_,i)=>{
  const a=actor(),cab=i%3===0,paint=cab?0xd39b42:[0x27656b,0xb13e2b][i%2]
  const bar=(p,q,r=.037,c=paint)=>{
   const v=new T.Vector3(...q).sub(new T.Vector3(...p))
   const mid=new T.Vector3(...p).addScaledVector(v,.5)
   piece(a,box,c,...mid.toArray(),v.length(),r,r,Math.atan2(v.y,Math.hypot(v.z,v.x)),Math.atan2(-v.z,v.x))
  }
  function wheel(x,z){
   const w=link(a,x,.34,z,t=>-t/.32)
   piece(w,tyre,ink,0,0,0,1,1,1)
   for(let k=0;k<10;k++)piece(w,box,0xccc8b7,0,0,0,.6,.009,.009,k*Math.PI/10)
   piece(w,ball,paint,0,0,0,.11,.11,.12)
  }
  wheel(-.59,0)
  const points=[[-.59,.34,0],[-.24,.91,0],[-.1,.35,0],[.36,.88,0]]
  for(const [j,k] of [[0,1],[1,2],[2,0],[2,3],[3,1]])bar(points[j],points[k])
  bar(points[3],[.31,1.16,0]);bar([.31,1.16,-.28],[.31,1.16,.28],.035,ink)
  piece(a,ball,ink,-.24,.92,0,.33,.1,.22)
  if(cab){
   for(const j of [-1,1]){
    wheel(1.05,j*.49)
    bar(points[2],[1.05,.34,j*.49],.06)
    bar([.63,.36,j*.42],[.68,1.72,j*.42],.04,ink)
    bar([.63,.82,j*.42],[1.25,.82,j*.42])
    bar([1.25,.82,j*.42],[1.28,.23,j*.42])
   }
   piece(a,box,0x992619,.95,.56,0,.67,.14,.83)
   piece(a,box,0xb53d24,.65,.94,0,.13,.79,.83,.11)
   piece(a,box,wood,1.36,.21,0,.62,.087,.85)
   for(let k=-5;k<=5;k++)piece(a,box,k%2?0x177569:0x135348,1.09,1.81-.004*k*k,k*.091,1.07,.05,.098,-.062)
   if(i)person(link(a,.92,.63,0,()=>0),7,true)
  }else{
   wheel(.56,0);bar(points[3],[.56,.34,0])
   piece(a,rod,0xae8041,.58,.91,0,.34,.26,.37)
  }
  const rider=link(a,-.24,.58,0,()=>-.11)
  person(rider,2+i,true,false,true)
  return a
 })
 const clock={value:0}
 const outfits=new Map([[face,'face'],[tunic,'linen'],[coat,'coat'],[sleeve,'linen'],[trousers,'linen'],[hat,'hat']])
 for(const {items,g,lit} of shapes.values()){
  const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({emissive:0x170f0b})
  if(outfits.has(g))tailoring(mat,outfits.get(g),clock,traffic.night||{value:0})
  const occlusion=g===shadow?new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.067,.031,.015,.44*pow(max(0.,1.-dot(p,p)*4.),2.));}'
  }):mat
  const mesh=new T.InstancedMesh(g,occlusion,items.length)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  items.forEach((p,i)=>mesh.setColorAt(i,new T.Color(p.c)))
  if(g===coat)g.setAttribute('swing',new T.InstancedBufferAttribute(new Float32Array(items.length),1).setUsage(T.DynamicDrawUsage))
  scene.add(mesh);shapes.get(g.id+':'+lit).mesh=mesh
 }
 function update(a,t){
  for(const {node,x,y,z,fn} of a.joints){
   step.position.set(x,y+(node.offset?.(t)||0),z);step.rotation.set(node.roll?.(t)||0,node.yaw?.(t)||0,fn(t));step.scale.set(1,node.blink?.(t)??1,1);step.updateMatrix()
   node.m.multiplyMatrices(a.m,step.matrix);update(node,t)
  }
 }
 function place(a,x,y,z,yaw,scale,t,roll=0){
  // Do not submit every joint of the crowd to each mirror across town.
  const distance=traffic.eye?Math.hypot(x-traffic.eye.x,z-traffic.eye.z):0
  a.hidden=traffic.cull&&(distance>112||
    (a.walker&&distance<1.69&&Math.abs(traffic.eye.y-y)<2.52))
  if(a.hidden)return
  if(a.walker)a.swing=Math.cos(t-.23)
  step.position.set(x,y,z);step.rotation.set(roll,yaw,0,'YXZ');step.scale.setScalar(scale);step.updateMatrix();a.m.copy(step.matrix);update(a,t)
 }
 return t=>{
  clock.value=t
  const pos=traffic.host
  place(host,pos?.x??0,pos?.y??-40,pos?.z??0,pos?.yaw??0,pos?.scale??1,t)
  sellers.forEach((a,i)=>{
   const [x,z,yaw]=merchants[i]
   place(a,x,1.23,z,yaw,.96,t*.94+i)
  })
  stallholders.forEach((a,i)=>{
   const [x,z]=at(market,i%2?3.45:-3.45,i<2?4.61:.46)
   place(a,x,1.23,z,-1.58-market[2],1.014,t*1.16+i)
  })
  shoppers.forEach((a,i)=>{
   const dir=i%2?1:-1
   const [px,pz]=at(market,dir*(i<2?.82:6.73),i<2?2.21+i*2.36:4.96+.12*Math.sin(i+t))
   const near=traffic.eye&&Math.hypot(px-traffic.eye.x,pz-traffic.eye.z)<1.26
   place(a,px,near?-10:1.23,pz,(i===0||i===3?Math.PI:0)-market[2]+.16*Math.sin(.57*t+i),.91+.02*i,.12*Math.cos(t+i))
  })
  fleet.forEach((a,i)=>{
   const travel=traffic.distance??t*2.45
   if(i>=6){
    const {x,z,heading}=bicycle.pose(travel+(i-6)*bicycle.lap/3+35)
    place(a,x,1.22,z,-heading,1,travel)
    return
   }
   const d=travel+i*lap/6
   const {x,z,heading}=ridePose(d)
   place(a,x,1.22,z,-heading,1,d)
  })
  walkers.forEach((a,i)=>{
   const side=i%2?1:-1,quay=i>=22
   function walk(x,y,z,yaw,size,dist){
    place(a,x,y,z,yaw,size,i*2.13+gaitPhase(dist,size))
   }
   if(i>=56){
    const path=i<66?0:i<72?1:2
    const site=marketPaths[path],len=[43,60,35][path]
    const u=4+((i-56)*5.21+side*t*.82+len*1000)%len
    const [px,pz]=at(site,u,side*(1.12+.48*Math.sin(i*1.8)))
    walk(px,1.23,pz,(side<0?Math.PI:0)-site[2],.9+(i%4)*.025,.82*t)
    return
   }
   if(i>=51){
    const {u,v,dir,dist}=quayWalk(t*.031+i*1.3)
    const [px,pz]=waterfrontAt(u,v)
    walk(px,1.244,pz,-dir-quayAxis[2],.94,dist);return
   }
   if(i>=42){
    const px=91+(i*8.12+side*t*.92+77000)%77
    const pz=axisZ(px)+side*(1.43+.24*(i%3))
    walk(px,1.23,pz,side<0?Math.PI+.05:.05,.94,.92*t*Math.hypot(1,.0496));return
   }
   if(i>=30){const u=(i*3.71+side*t*.94+44000)%44-22;walk(106+u*.915-3.41,1.23,64+u*.402+7.75+side*.26,(side<0?Math.PI:0)-.414,.94,.94*t*Math.hypot(.915,.402));return}
   const x=quay?((i*3.73+side*t*.83+30000)%30)+10:((i*4.545+side*t*1.05+100000)%100)-17
   const z=quay?(x< -10?30+.28*(x+15):x<9?26:30.62+.52*(x-8.69))-1.6+side*.47:
    -12.27+(x-11.56)*(x<11.56?.077:.056)+side*(.7+.13*(i%3))
   const ground=quay?1.22:deck((x-2.465)*1.003)
   const slope=quay?.52:x<11.56?.077:.056
   const dist=quay?.83*t*Math.hypot(1,.52):1.05*t*Math.hypot(1,.056)
   walk(x,ground,z,(side<0?Math.PI:0)-Math.atan(slope),.91+.024*(i%5),dist)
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
   const swing=mesh.geometry.attributes.swing
   let visible=0
   for(const {a,m,c} of items){
    if((a.root||a).hidden)continue
    if(swing)swing.setX(visible,a.root?.swing??0)
    if(traffic.cull)mesh.setColorAt(visible,tint.setHex(c))
    mesh.setMatrixAt(visible++,world.multiplyMatrices(a.m,m))
   }
   if(swing)swing.needsUpdate=true
   mesh.count=visible
   if(traffic.cull&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
