import {booths,along as lanePoint} from './nightMarket'
import {artisanSleeve,sideLocks} from './artisan'
import {shops} from './shops'
import {lightFromLanterns} from './lanternLight'
import {wrapSleeves,handOnFan,paintedFan} from './silk'
import {hairCap,longHair,tailoringMesh,shoe} from './portraits'
import {merchants,marketPaths} from './lanes'
import {tailoring} from './fabric'
import {bank as quayAxis,along as waterfrontAt} from './waterfront'
import {headGeometry,stride,pelvis,gaitPhase,quayWalk} from './anatomy'
import {market,at} from './sites'
import {axisZ,riverZ} from './oldtown'
import {lap,ridePose,bicycle,cargoBike} from './cycle'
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
 const tunic=tailoringMesh(false),coat=tailoringMesh(true),leather=shoe()
 const face=headGeometry(),rigs=[],temples=sideLocks()
 const hoop=new T.CylinderGeometry(.5,.5,1,56),rim=new T.TorusGeometry(.142,.0047,6,52).rotateY(Math.PI/2)
 const hem=profile([[.003,-.411],[.089,-.405],[.092,-.387],[.078,-.115],[.081,-.07],[.074,.017],[.001,.024]])
 const locksSide=profile([[.001,-.292],[.011,-.247],[.018,-.169],[.032,-.113],[.027,-.023],[.001,.015]])
 const sleeve=profile([[.001,-.29],[.046,-.288],[.057,-.247],[.064,-.155],[.07,-.066],[.062,-.012],[.032,.024],[.001,.032]])
 const forearm=profile([[.001,-.29],[.035,-.27],[.039,-.18],[.054,-.074],[.052,-.013],[.048,.005],[.001,.033]])
 const hair=[hairCap(-1),hairCap(1)],locks=longHair()
 const trousers=profile([[.001,-.415],[.06,-.407],[.066,-.35],[.082,-.14],[.091,0],[.001,.025]])
 const tint=new T.Color(),shapes=new Map(),actors=[],step=new T.Object3D(),local=new T.Object3D(),world=new T.Matrix4()
 const skin=[0xbb7a52,0xe0a075,0xc08765,0xd89672,0xe8b189],shirts=[0xe4decd,0xb62c51,0x237985,0xe69c38,0x70a099,0xf4d9c1,0x913c51,0x53688b,0xd7bd8f,0xe8dfca,0x284354,0x845984],ink=0x262532,wood=0x603621
 function actor(){
  let a={m:new T.Matrix4(),joints:[]};actors.push(a);return a
 }
 function piece(a,g,c,x,y,z,w,h,d,rz=0,ry=0,lit=false,rx=0){
  const key=g.id+':'+lit
  if(!shapes.has(key))shapes.set(key,{g,lit,items:[]})
  local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(w,h,d);local.updateMatrix()
  shapes.get(key).items.push({a,c,m:local.matrix.clone()})
 }
 function link(a,x,y,z,fn){
  const node=actor();node.root=a.root||a;a.joints.push({node,x,y,z,fn});return node
 }
 function person(a,i,seated=false,row=false,cycling=false,guide=false,selling=false){
  // Torso, shoulders and head turn independently of the walking cycle.
  const walking=a.walker,fan=a.fan,photo=a.photo,craft=a.craft
  const root=link(a,0,0,0,()=>0)
  if(walking)root.offset=pelvis
  else if(!row&&!seated)root.offset=()=>-.019
  const torso=link(root,0,0,0,t=>craft?-.017+.014*Math.sin(.84*t):seated||row?0:walking?-.026+.005*Math.sin(2*t):.006*Math.sin(t))
  torso.yaw=t=>seated||row?0:walking?-.077*Math.cos(t-.17):.032*Math.cos(t)
  if(walking)torso.roll=t=>.018*Math.sin(t)
  if(craft){
   torso.yaw=t=>.046*Math.sin(1.08*t)+.077*Math.sin(.57*t+craft)
   torso.roll=t=>.012*Math.sin(1.52*t+craft)
  }
  if(craft)torso.offset=t=>.004*Math.sin(1.82*t+i)
  const attentive=a.attentive??(()=>0),gaze=a.gaze
  a=torso
  const dress=!seated&&!row&&i%4===1
  const tan=skin[(i*3+1)%skin.length],hip=seated?.4:.88
  const shirt=craft?[0xbd2446,0x208076,0xf6e9cd][craft-1]:fan?0x9e1032:guide?0x971940:cycling?[0x2359a8,0x357baa,0x8a67aa][i%3]:row?0x2f64a8:shirts[i%shirts.length]
  const pants=guide||dress&&i%3?0xf6e5cb:[0x37323b,0x262932,0x364353,0x675846,0x504b49][i%5]
  piece(a,dress?coat:tunic,shirt,0,hip,0,1,1,1)
  if(!dress&&!row){
   for(const j of [-1,1]){
    piece(a,ball,shirt,.079,hip+.574,j*.067,.069,.128,.091,.47)
    if(!seated)piece(a,rod,0x493324,.11,hip+.311,j*.093,.017,.048,.015)
   }
   piece(a,rod,0x39302b,0,hip-.028,0,.305,.032,.407)
   piece(a,box,0xb68759,.15,hip-.028,0,.015,.027,.059)
  }
  piece(a,ball,pants,0,hip,0,.222,.169,.297)
  piece(a,rod,tan,0,hip+.65,0,.122,.19,.12)
  if(dress){
   for(const f of [-1,1]){
    piece(a,rod,0xe8b476,0,hip+.619+f*.025,0,.136,.006,.139)
    piece(a,ball,shirt,.081,hip+.566,f*.071,.034,.033,.047)
   }
  }
  const head=link(torso,0,hip+.653,0,t=>craft?-.173+.067*Math.sin(t*.86)+attentive()*.209:guide?.033*Math.sin(t*3.1):fan?-.027+.026*Math.cos(1.44*t):.018*Math.cos(t))
  head.pivot=hip+.653
  head.roll=t=>fan?.062+.024*Math.sin(t*.84):.023*Math.sin(t*.84+i)
  head.features={i,guide,dress,fan,craft}
  head.yaw=t=>craft?.18*Math.sin(.67*t+i)*(1-attentive())+attentive()*gaze():fan?-.025+.117*Math.sin(t*.61):guide?.17*Math.sin(.73*t):.15*Math.sin(.37*t+i)
  a=head
  piece(a,face,tan,.014,hip,0,1,1,1)
  const color=[0x221815,0x281f1c,0x1f1714,0x40271e,0x201b19][i%5]
  piece(a,hair[i%2],color,0,hip,0,1,1,1)
  if(dress||guide||craft)for(const j of [-1,1]){
   piece(a,temples,color,0,hip,0,1,1,j)
   piece(a,ball,0x9a533b,.006,hip+.808,j*.102,.013,.036,.009)
  }
  if(dress){
   if(craft){
    piece(a,ball,color,-.128,hip+.813,0,.129,.146,.164)
    piece(a,rod,0xb29149,-.118,hip+.849,0,.009,.253,.009,0,0,false,1.31)
    for(const f of [-1,1])piece(a,ball,0xf5deb4,.019,hip+.765,f*.106,.014,.024,.014)
   }
   piece(a,locks,color,0,hip,0,1,1,1)
   for(const j of [-1,1]){
    piece(a,locksSide,color,-.04,hip+.844,j*.097,1.41,1.36,.94,-.117)
    piece(a,locksSide,color,.002,hip+.86,j*.091,.73,.97,.58,.14)
    if(fan)piece(a,locksSide,color,.036,hip+.86,j*.085,.43,.71,.336,.064)
   }
  }
  else if(i%3===1)piece(a,ball,color,-.13,hip+.81,0,.135,.139,.144)
  for(const j of [-1,1]){
   piece(a,ball,tan,.001,hip+.806,j*.095,.031,.058,.017)
   if(!fan)piece(torso,ball,shirt,0,hip+.5,j*.164,.143,.14,.106)
   if(dress){
    piece(a,ball,0xedc57b,.013,hip+.781,j*.106,.012,.022,.012)
    piece(torso,ball,0xd4a45c,.01,hip+.636,j*.072,.011,.014,.009)
   }
  }
  if(dress){
   // A diagonal line of silk knots turns into the side seam.
   for(let k=0;k<8;k++){
    const f=k/7
    piece(torso,ball,0xeac77f,.084+.026*Math.sin(f*3)-.033*f,hip+.603-.193*f,-.144*f,.012,.013,.013)
   }
  }
  a=torso
  if(fan){
   // Round silk fan with a wooden rim and painted sprigs.
   rigs.push(wrapSleeves(scene,a,shirt,traffic))
   piece(a,rod,0x70361d,.268,hip+.13,.013,.018,.298,.016)
   piece(a,rim,0xa46b34,.278,hip+.373,.013,1,1,1)
   piece(a,hoop,0x954d24,.268,hip+.373,.013,.283,.016,.283,Math.PI/2)
   piece(a,hoop,0xedcf9d,.278,hip+.373,.013,.275,.009,.275,Math.PI/2)
   paintedFan({piece,ball,rod},a,hip+.373)
  }
  if(craft===3){
   piece(a,box,0x344237,.143,hip+.222,0,.039,.568,.292)
   for(const j of [-1,1]){
    piece(a,rod,0x81513c,.123,hip+.528,j*.089,.021,.188,.041,.38)
    piece(a,ball,0xe4b873,.166,hip+.449,j*.089,.011,.019,.018)
   }
   piece(a,box,0x9e6a42,.161,hip+.259,0,.009,.068,.127)
  }
  if(craft===2){
   for(const j of [-1,1]){
    piece(a,rod,0xffc952,.121,hip+.388,j*.074,.014,.46,.033,.135)
    for(let k=0;k<15;k++)piece(a,box,0x493121,.161-.004*k,hip+.172+k*.029,j*.074,.006,.004,k%3?.011:.023)
   }
  }
  piece(a,rod,shirt,0,hip+.62,0,.134,.056,.138)
  if(!seated&&!row&&i%4===2){
   piece(a,ball,0x51362b,-.157,hip+.29,0,.208,.48,.368)
   piece(a,box,0x9a6b47,-.246,hip+.236,0,.06,.174,.27)
   for(const j of [-1,1])piece(a,box,wood,.094,hip+.418,j*.143,.056,.371,.042,.11)
  }
  if(i%5===0)for(let k=0;k<5;k++)piece(a,ball,0xf5b986,.145,hip+.31+.061*k,.012,.015,.016,.016)
  if(row||(!cycling&&i%5===0)||cycling&&i===10){
   piece(head,hat,0xd7b673,.014,hip+1.032,0,1,1,1,.032)
   piece(head,hoop,0x956737,.018,hip+.907,0,.721,.008,.721,.032)
   piece(head,hoop,0xd6b56f,.018,hip+.903,0,.71,.004,.71,.032)
   piece(head,rod,0x866a41,.014,hip+1.151,0,.043,.018,.043,.032)
   for(const j of [-1,1]){
    const tie=link(head,.027,hip+.908,j*.194,()=>.218)
    tie.roll=()=>j*.542
    piece(tie,rod,0xb34249,0,-.136,0,.012,.283,.028)
   }
   piece(head,ball,0xb34249,.086,hip+.682,0,.036,.018,.137)
   if(fan){
    for(let k=0;k<7;k++)piece(head,hoop,0x926c3c,.018,hip+.902-.001*k,0,.643-.071*k,.004,.643-.071*k,.032)
   }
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
   piece(leg,trousers,pants,0,0,0,dress?.8:.94,1,dress?.81:.94)
   const shin=link(leg,0,-.39,0,t=>seated?-1.55:walking?stride(t,j)[1]:-.032)
   piece(shin,dress?hem:trousers,pants,0,0,0,dress?.97:.845,1.024,dress?.989:.876)
   const ankle=link(shin,0,-.407,0,t=>walking?stride(t,j)[2]:seated?0:.016-.045*j)
   piece(ankle,leather,dress?0x471d21:0x332620,0,0,0,1,dress?.86:1,dress?.85:1)
   if(fan){handOnFan({piece,ball,rod},a,j,tan);continue}
   const arm=link(a,0,hip+.504,j*.19,t=>craft?.39+.087*Math.sin(t*1.83+j):photo&&j===1?1.05:selling?.46+j*.31*Math.sin(t):guide?.16:row?.65+.43*Math.sin(t):seated?.32:walking?-.113-j*.29*Math.cos(t-.14):-.114+.04*Math.sin(t+j))
   if(!craft)piece(arm,sleeve,shirt,0,0,0,1,1,.94)
   if(!guide)arm.roll=t=>-j*(.105+.025*Math.cos(2*t))
   if(guide)arm.roll=t=>j*(j<0&&traffic.talking?-.63-.32*Math.sin(1.55*t):-.14)
   const wrist=link(arm,0,-.27,0,t=>craft?1.09+.142*Math.sin(t*1.83+j+.82):photo&&j===1?1.19:selling?.8+j*.28*Math.sin(t+.66):guide?j<0?.91+.21*Math.cos(1.6*t):.52:row?.86-.24*Math.cos(t):seated?.8:walking?.31-j*.105*Math.cos(t-.38):.24)
   if(craft){
    rigs.push(artisanSleeve(scene,arm,wrist,shirt,dress,traffic))
    arm.roll=t=>j*(.085+.078*Math.sin(t+craft))
    wrist.yaw=t=>j*(.29+.13*Math.cos(t))
    if(j===1&&craft!==2){
     piece(wrist,rod,craft===3?0xf5ddaf:0xb77121,.028,-.367,0,.099,.119,.099,-1.43)
     if(craft===1)piece(wrist,ball,0xfa7722,.097,-.389,0,.18,.145,.155)
    }
   }
   if(photo&&j===1){
    const phone=link(wrist,0,-.327,0,()=>-2.24)
    piece(phone,box,0x161725,.025,.039,0,.018,.148,.078)
    piece(phone,ball,0x74604b,.036,.086,.018,.011,.019,.019)
   }
   if(!craft||!dress)piece(wrist,forearm,dress?shirt:tan,0,0,0,1,.96,.91)
   if(dress)piece(wrist,rod,0xe7ae61,0,-.25,0,.096,.016,.092)
   if(!seated&&!row){
    piece(ankle,rod,dress?0x251b19:0xb9afa0,.046,-.055,0,.253,.018,.116)
    if(!dress)for(let k=0;k<3;k++)piece(ankle,rod,0xbca78b,.064+.019*k,.018-k*.008,0,.009,.006,.083)
   }
   piece(wrist,ball,tan,0,-.296,0,.079,.112,.049)
   for(let k=0;k<4;k++){
    const x=-.028+.018*k,len=.037-.005*Math.abs(k-1)
    piece(wrist,ball,tan,x,-.338,0,.018,.049,.019,.093)
    piece(wrist,ball,tan,x+.002,-.357-len*.37,-j*.009,.016,len,.017,.049,0,false,j*(craft?.89:.38))
   }
   piece(wrist,ball,tan,.043,-.276,j*.017,.035,.073,.034,.29)
  }
 }
 const shadow=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const keepers=shops.map((s,i)=>{
  const a=actor()
  a.craft=i+1
  const point=at(s.site,i===1?-.282:-.077,-5.442)
  a.attentive=()=>traffic.eye?1-T.MathUtils.smoothstep(Math.hypot(point[0]-traffic.eye.x,point[1]-traffic.eye.z),1.66,3.45):0
  a.gaze=()=>traffic.eye?T.MathUtils.clamp(Math.atan2(traffic.eye.x-point[0],traffic.eye.z-point[1])-.04956,-.56,.56):0
  person(a,[1,9,8][i])
  return {a,point,angle:-Math.PI/2-s.site[2]}
 })
 const visitor=actor();visitor.fan=true
 person(visitor,25)
 const upstairs=[actor(),actor()]
 upstairs[0].photo=true
 person(upstairs[0],5)
 person(upstairs[1],6)
 if(traffic.eye)piece(visitor,shadow,0x23150e,0,.022,0,.82,1,.92)
 const host=actor()
 person(host,1,false,false,false,true)
 const stallholders=[10,5,13,15].map(i=>{const a=actor();person(a,i,false,false,false,false,true);return a})
 const shoppers=[1,2,16,20].map(i=>{
  const a=actor()
  person(a,i)
  if(traffic.eye)piece(a,shadow,0x23150e,0,.024,0,.87,1,.62)
  return a
 })
 const customers=booths.filter((_,i)=>i%3!==0).map((b,i)=>{
  const actorAtStall=actor()
  actorAtStall.photo=i%4===0
  person(actorAtStall,[9,4,2,15,6,21,11][i%7])
  const [x,z]=at(b.frame,.47,1.937)
  if(traffic.eye)piece(actorAtStall,shadow,0x23150e,0,.025,0,.748,1,.685)
  return {a:actorAtStall,x,z,yaw:Math.PI/2-b.frame[2]}
 })
 const sellers=merchants.map((_,i)=>{const a=actor();person(a,i%15,false,false,false,false,true);return a})
 const walkers=[]
 for(let i=0;i<76;i++){
  const a=actor();a.walker=true;person(a,i)
  if(traffic.eye)piece(a,shadow,0x23150e,0,.041,0,.91,1,.631)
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
 const fleet=Array.from({length:10},(_,i)=>{
  const a=actor(),cab=i<9&&i%3===0,paint=cab?0xd39b42:[0x27656b,0xb13e2b][i%2]
  if(traffic.eye){
   piece(a,shadow,0x241a12,cab?.29:0,.024,0,cab?3.63:2.27,1,cab?1.75:.85)
   piece(a,shadow,0x241a12,-.59,.026,0,.495,1,.21)
   if(cab)for(const j of [-1,1])piece(a,shadow,0x241a12,1.05,.025,j*.49,.524,1,.216)
   else piece(a,shadow,0x241a12,.56,.026,0,.469,1,.187)
  }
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
  person(rider,i===9?10:2+i,true,false,true)
  if(i===9)for(const j of [-1,1]){
   piece(a,ball,0x423631,-.59,.669,j*.216,.439,.461,.27)
   piece(a,rod,0x76614b,-.59,.808,j*.216,.436,.058,.296)
   for(let k=0;k<9;k++)piece(a,ball,k%2?0x697736:0x376435,-.59+.133*Math.cos(k*2.4),.89+.025*k,j*.196,.089,.206,.059,k*.48)
  }
  return a
 })
 const clock={value:0}
 const outfits=new Map([[temples,'hair'],[hair[0],'hair'],[hair[1],'hair'],[locks,'locks'],[face,'face'],[tunic,'linen'],[coat,'coat'],[sleeve,'linen'],[trousers,'linen'],[hat,'hat']])
 for(const {items,g,lit} of shapes.values()){
  const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({emissive:0x170f0b})
  if(g===coat||g===tunic)mat.side=T.DoubleSide
  if(outfits.has(g))tailoring(mat,outfits.get(g),clock,traffic.night||{value:0})
  if(traffic.field&&!lit&&g!==shadow){
   const finish=mat.onBeforeCompile
   mat.onBeforeCompile=s=>{finish(s);lightFromLanterns(s,traffic.field,traffic.night,true)}
  }
  const occlusion=g===shadow?new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 p;void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.067,.031,.015,.74*pow(max(0.,1.-dot(p,p)*4.),2.));}'
  }):mat
  const mesh=new T.InstancedMesh(g,occlusion,items.length)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  items.forEach((p,i)=>mesh.setColorAt(i,new T.Color(p.c)))
  mesh.receiveShadow=!lit
  if(g===face)g.setAttribute('features',new T.InstancedBufferAttribute(new Float32Array(items.length*4),4).setUsage(T.DynamicDrawUsage))
  if(g===coat)g.setAttribute('swing',new T.InstancedBufferAttribute(new Float32Array(items.length),1).setUsage(T.DynamicDrawUsage))
  scene.add(mesh);shapes.get(g.id+':'+lit).mesh=mesh
 }
 function update(a,t){
  for(const {node,x,y,z,fn} of a.joints){
   step.position.set(x,y+(node.offset?.(t)||0),z);step.rotation.set(node.roll?.(t)||0,node.yaw?.(t)||0,fn(t));step.scale.setScalar(1)
   if(node.pivot){
    const f=node.features
    step.scale.set(.929,.938+(f.i%4)*.009,.866+(f.i%6)*.018)
    step.updateMatrix()
    const e=step.matrix.elements
    for(let n=0;n<3;n++)e[12+n]-=node.pivot*e[4+n]
   }else step.updateMatrix()
   node.m.multiplyMatrices(a.m,step.matrix);update(node,t)
  }
 }
 function place(a,x,y,z,yaw,scale,t,roll=0){
  // Do not submit every joint of the crowd to each mirror across town.
  const distance=traffic.eye?Math.hypot(x-traffic.eye.x,z-traffic.eye.z):0
  a.hidden=traffic.cull&&(distance>112||
    (a.walker&&distance<1.69&&Math.abs(traffic.eye.y-y)<2.52))
  if(traffic.portrait&&distance<4.98)a.hidden=true
  if(a.hidden)return
  if(a.walker)a.swing=Math.cos(t-.23)
  step.position.set(x,y,z);step.rotation.set(roll,yaw,0,'YXZ');step.scale.setScalar(scale);step.updateMatrix();a.m.copy(step.matrix);update(a,t)
 }
 return t=>{
  clock.value=t
  keepers.forEach(({a,point,angle},i)=>place(a,point[0],1.41,point[1],angle,.957,t*.88+i))
  place(visitor,115.72,1.263,-12.99,-2.47,.934,t*.75)
  for(const [i,guest] of upstairs.entries()){
   const x=135.66+2.42*i
   place(guest,x,4.427,axisZ(x)-3.536,i?-1.95:-1.08,.92,t*.87+4*i)
  }
  const pos=traffic.host
  place(host,pos?.x??0,pos?.y??-40,pos?.z??0,pos?.yaw??0,pos?.scale??1,t)
  customers.forEach(({a,x,z,yaw},i)=>{
   place(a,x,1.23,z,yaw+.23*Math.sin(.68*t+i),.908+i%5*.019,t*.73+i)
  })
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
   if(i===9){
    const d=(t-(traffic.riverside??0))*1.32+10
    const {x,offset,yaw}=cargoBike(d)
    place(a,x,1.238,riverZ(x)+offset,yaw,.9,d/.9)
    return
   }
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
    const edge=side*(.94+.35*Math.sin(i*1.8))
    const [px,pz,angle]=path===0?lanePoint(u,edge):[...at(site,u,edge),site[2]]
    walk(px,1.23,pz,(side<0?Math.PI:0)-angle,.9+(i%4)*.025,.82*t)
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
  rigs.forEach(animate=>animate(t))
  for(const {items,mesh} of shapes.values()){
   const swing=mesh.geometry.attributes.swing
   let visible=0
   for(const {a,m,c} of items){
    if((a.root||a).hidden)continue
    if(mesh.geometry.attributes.features){
     const {i,guide,dress,craft}=a.features
     const phase=(t*(.213+.011*(i%6))+i*.161)%1
     const open=1-.993*T.MathUtils.smoothstep(.024-Math.abs(phase-.5),0,.018)
     const gaze=.0012*Math.tanh(5.*Math.sin(t*1.25+i*23))+.00047*Math.cos(t*2.13)
     const jaw=guide&&traffic.talking?.002*(1+Math.sin(t*23)):.00035*Math.sin(t*.73+i)
     mesh.geometry.attributes.features.setXYZW(visible,open,(craft?.59:.47)+.32*Math.cos(.91*t+i),jaw+gaze,dress?1:.08)
    }
    if(swing)swing.setX(visible,a.root?.swing??0)
    if(traffic.cull)mesh.setColorAt(visible,tint.setHex(c))
    mesh.setMatrixAt(visible++,world.multiplyMatrices(a.m,m))
   }
   if(mesh.geometry.attributes.features)mesh.geometry.attributes.features.needsUpdate=true
   if(swing)swing.needsUpdate=true
   mesh.count=visible
   if(traffic.cull&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   mesh.instanceMatrix.needsUpdate=true
  }
 }
}
