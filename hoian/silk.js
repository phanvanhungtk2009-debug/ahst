import * as T from 'three'
import {lightFromLanterns} from './lanternLight'

// Build the sleeves in the torso's local bind pose. Each sleeve has an
// independently weighted upper arm, elbow and wrist. Keep the fan and
// fingers in the torso frame and solve the elbow against the fixed grip.
const V=(...p)=>new T.Vector3(...p)
export function wrapSleeves(scene,parent,color,traffic){
 const points=[],faces=[],weights=[],indices=[],bones=[],arms=[]
 for(const side of [-1,1]){
  const shoulder=V(.002,1.383,side*.17)
  const elbow=V(.053,1.102,side*.234)
  const wrist=V(.229,1.015+side*.041,side*.067+.013)
  const upper=new T.Bone(),lower=new T.Bone(),hand=new T.Bone()
  upper.position.copy(shoulder)
  lower.position.subVectors(elbow,shoulder)
  hand.position.subVectors(wrist,elbow)
  upper.add(lower);lower.add(hand)
  const id=bones.length
  bones.push(upper,lower,hand)
  const first=lower.position.clone(),second=hand.position.clone()
  const axis=V().subVectors(wrist,shoulder).normalize()
  arms.push({first,second,axis,upper,lower,hand,side})
  const u=first.clone().normalize(),v=second.clone().normalize()
  const path=new T.CatmullRomCurve3([shoulder.clone().addScaledVector(u,-.061),shoulder,
   elbow.clone().addScaledVector(u,-.074),elbow.clone().addScaledVector(u,-.014).addScaledVector(v,.014),
   elbow.clone().addScaledVector(v,.065),wrist])
  const start=points.length/3,n=22,N=36,frame=path.computeFrenetFrames(N,false)
  for(let k=0;k<=N;k++){
   const t=k/N,centre=path.getPointAt(t)
   const cap=Math.sqrt(Math.max(.001,1-Math.min(1,Math.max(0,1-t/.128))**2))
   const radius=(.071-.035*t+.005*Math.cos(t*9)-.006*Math.exp(-((t-.56)**2)/.004))*cap
   for(let j=0;j<n;j++){
    const a=j*2*Math.PI/n
    const crease=.0024*Math.sin(5*a+13*t)+.0046*Math.sin(t*132+2.3*Math.sin(a*2))*Math.exp(-((t-.56)**2)/.017)
    const r=radius+crease*cap+.003*Math.sin(12*a+t*4)*t
    points.push(...centre.clone().addScaledVector(frame.normals[k],r*Math.cos(a)).addScaledVector(frame.binormals[k],r*Math.sin(a)).toArray())
    const flex=T.MathUtils.smoothstep(t,.414,.686),hold=T.MathUtils.smoothstep(t,.876,1)
    weights.push(1-flex,flex-hold,hold,0);indices.push(id,id+1,id+2,0)
    const b=start+k*n+j,c=start+k*n+(j+1)%n
    if(k)faces.push(b-n,c-n,b,b,c-n,c)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 g.setIndex(faces);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.48})
 if(traffic.field)mat.onBeforeCompile=s=>lightFromLanterns(s,traffic.field,traffic.night,true)
 const mesh=new T.SkinnedMesh(g,mat)
 mesh.name='Áo dài • tay áo';mesh.frustumCulled=false;mesh.receiveShadow=true
 for(const {upper} of arms)mesh.add(upper)
 mesh.bind(new T.Skeleton(bones))
 mesh.matrixAutoUpdate=false;scene.add(mesh)
 const q=new T.Quaternion()
 return t=>{
  mesh.visible=!parent.root.hidden
  if(!mesh.visible)return
  mesh.matrix.copy(parent.m);mesh.matrixWorldNeedsUpdate=true
  for(const {first,second,axis,upper,lower,hand,side} of arms){
   // Rotate the plane of the bend about the shoulder-wrist line.
   q.setFromAxisAngle(axis,.069*Math.sin(1.54*t+side*1.4))
   upper.quaternion.setFromUnitVectors(first.clone().normalize(),first.clone().applyQuaternion(q).normalize())
   lower.quaternion.setFromUnitVectors(second.clone().normalize(),second.clone().applyQuaternion(q).applyQuaternion(upper.quaternion.clone().invert()).normalize())
   hand.quaternion.multiplyQuaternions(upper.quaternion,lower.quaternion).invert()
  }
 }
}

export function handOnFan({piece,ball,rod},torso,j,skin){
 const x=.229,y=1.015+j*.041,z=j*.067+.013
 piece(torso,ball,skin,x+.011,y,z-j*.021,.061,.067,.098,.3,j*-.32)
 piece(torso,ball,0xdca04a,x-.003,y+.004,z+j*.003,.079,.078,.039,0,-j*.46)
 piece(torso,ball,skin,x+.012,y,z,.074,.072,.073)
 for(let k=0;k<4;k++){
  const h=y+.026-k*.0148+.0012*k*k
  piece(torso,ball,skin,x+.038,h,z-j*.045,.023,.016,.068,-.16,-j*.48)
  piece(torso,ball,skin,x+.046,h-.003,z-j*(.077-.002*k),.015,.014,.031,0,j*.91)
 }
 piece(torso,ball,skin,x+.019,y+.027,z-.042*j,.032,.023,.06,.24,-j*.38)
}

// Branch and plum blossoms in relief on the silk disc.
export function paintedFan({piece,ball,rod},torso,hub){
 const dab=(y,z,ry,rz,c,angle=0,x=.285)=>piece(torso,ball,c,x,hub+y,.013+z,.003,ry,rz,0,0,false,angle)
 function spray(y,z,angle,len,seed){
  for(let k=0;k<17;k++){
   const t=k/16
   const a=angle+.47*Math.sin(seed+5.7*t)
   const u=y+t*len*Math.cos(angle)+.006*Math.sin(seed+5.7*t)
   const v=z+t*len*Math.sin(angle)
   dab(u,v,.018-.003*t,.0047-.0031*t,0x523423,a)
   if(k%4!==1)continue
   const j=k%8===1?1:-1
   dab(u+.012*Math.cos(a+j),v+.012*Math.sin(a+j),.029,.009,j===1?0x465736:0x647243,a+j,.287)
   if(k===1&&seed>1)continue
   const h=u+.011*Math.cos(a-j),s=v+.011*Math.sin(a-j)
   for(let i=0;i<5;i++){
    const b=1.257*i+seed
    dab(h+.009*Math.cos(b),s+.009*Math.sin(b),.017,.013,(seed+k)%3?0xb02743:0xe16b66,b,.288)
   }
   dab(h,s,.009,.009,0xecad48,0,.29)
   for(let i=0;i<6;i++)dab(h+.005*Math.cos(i*1.047),s+.005*Math.sin(i*1.047),.0026,.0026,0xffdf89,0,.292)
  }
 }
 spray(-.106,-.061,.41,.212,1)
 spray(-.044,-.036,1.087,.115,2)
 spray(-.002,-.013,-.719,.087,3)
 for(let i=0;i<5;i++)dab(-.07+i*.006,.073,.005,.009,0xaf3332)
 piece(torso,rod,0xca913c,.268,hub-.379,.013,.025,.024,.025)
 piece(torso,ball,0x8a1722,.268,hub-.401,.013,.025,.025,.025)
 for(let n=0;n<7;n++)piece(torso,rod,n%2?0xbb2433:0x911c22,.268,hub-.458,.012+(n-3)*.004,.004,.096,.004,.018*n)
}
