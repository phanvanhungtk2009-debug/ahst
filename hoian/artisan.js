import * as T from 'three'
import {lightFromLanterns} from './lanternLight'

// Bind a continuous fabric tube to the animated shoulder and elbow. The
// existing arm matrices also position the fingers, cup and measuring tape.
export function artisanSleeve(scene,arm,forearm,color,long,traffic){
 const points=[],faces=[],weights=[],bones=[],cols=18
 const end=long?.535:.307
 for(let i=0;i<=32;i++){
  const d=-.044+(end+.044)*i/32
  const cap=Math.sqrt(Math.max(.0001,1-(Math.max(0,-d)/.044)**2))
  const bend=T.MathUtils.smoothstep(d,.181,.329)
  for(let j=0;j<cols;j++){
   const a=Math.PI*2*j/cols
   const fold=.0059*Math.cos(108*d+2*Math.sin(3*a))*Math.exp(-((d-.27)**2)/.006)
   const radius=cap*(.073-.064*d+fold+.002*Math.sin(8*a+10*d)+(i===31?.005:0))
   points.push(radius*Math.cos(a),-d,radius*Math.sin(a))
   bones.push(0,1,0,0)
   weights.push(1-bend,bend,0,0)
   const b=i*cols+j,c=i*cols+(j+1)%cols
   if(i)faces.push(b-cols,c-cols,b,b,c-cols,c)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 g.setIndex(faces);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({color,roughness:long?.49:.77,side:T.DoubleSide})
 if(traffic.field)mat.onBeforeCompile=s=>lightFromLanterns(s,traffic.field,traffic.night,true)
 const mesh=new T.SkinnedMesh(g,mat),top=new T.Bone(),lower=new T.Bone()
 top.name='Vai';lower.name='Khuỷu tay';lower.position.y=-.27
 mesh.name='Tay áo nghệ nhân';top.add(lower);mesh.add(top)
 mesh.bind(new T.Skeleton([top,lower]))
 mesh.matrixAutoUpdate=lower.matrixAutoUpdate=false
 mesh.frustumCulled=false;mesh.receiveShadow=true
 scene.add(mesh)
 return ()=>{
  mesh.visible=!arm.root.hidden
  if(!mesh.visible)return
  mesh.matrix.copy(arm.m);mesh.matrixWorldNeedsUpdate=true
  lower.matrix.copy(arm.m).invert().multiply(forearm.m)
  lower.matrixWorldNeedsUpdate=true
 }
}

// Tapered side locks, with fixed roots above the temples.
export function sideLocks(){
 const xyz=[],idx=[]
 for(let k=0;k<5;k++)for(let i=0;i<=12;i++){
  const f=i/12
  const x=.071-.061*f-.009*k+.009*Math.sin(6*f+k)
  const z=.061+.031*Math.sin(f*2.2)+.0037*k
  const y=.932-f*(.14+k*.013)
  const r=(1-f*.91)*.0058
  const b=xyz.length/3
  xyz.push(x+r,y,z,x-r,y,z+.003,x,y,z+r)
  if(i)for(let j=0;j<3;j++){
   const a=b+j,c=b+(j+1)%3
   idx.push(a-3,c-3,a,a,c-3,c)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
