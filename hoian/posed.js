// Offline Blender export only. Standard coloured meshes stand in for the
// procedural WebGL eyes, lashes and lips. Store each subject as one mesh.
import * as T from 'three'
import {sitter} from './sitter'

export function portraitMeshes(){
 const t=1.87
 return ['braid','loose','crop'].map((style,index)=>{
  const {root,pose}=sitter(style)
  const male=index===2
  root.position.set([8.187,8.989,9.747][index],1.251,[8.86,7.925,7.876][index])
  root.rotation.y=[Math.atan2(.233,2.93),.17,-.37][index]
  if(index)root.scale.set(male?1.071:.982,male?1.074:.976,1)
  pose(index?t+.72+index-1:t,{dress:[index?0:5,male?1:0,0,index?1:0],lamp:[0,2,0,1],pose:male?1:0,carry:index===0,yaw:[.067,.173,-.159][index],hatOn:false},.45)
  const face=root.getObjectByName('Festival face')
  function bead(c,x,y,z,a,b,d){
   const m=new T.Mesh(new T.SphereGeometry(1,20,12),new T.MeshStandardMaterial({color:c}))
   m.position.set(x,y,z);m.scale.set(a,b,d);face.add(m)
  }
  for(const j of [-1,1]){
   bead(0xfff4e8,.098,.819,j*.038,.009,.011,.019)
   bead(0x36201d,.106,.819,j*.036,.005,.009,.008)
   bead(0xffffff,.111,.823,j*.037,.0016,.0017,.0017)
   bead(0x35201a,.098,.844,j*.038,.006,.003,.021)
  }
  bead(0xb84234,.108,.751,0,.004,.006,.026)
  root.updateMatrixWorld(true)
  const pts=[],indices=[],faceColors=[],v=new T.Vector3()
  root.traverseVisible(m=>{
   if(!m.isMesh||!m.material.color)return
   const g=m.geometry,n=g.attributes.position.count,base=pts.length/3
   for(let i=0;i<n;i++){
    m.getVertexPosition(i,v)
    pts.push(...v.applyMatrix4(m.matrixWorld).toArray())
   }
   for(let i=0;i<(g.index?.count||n);i++){
    indices.push(base+(g.index?g.index.getX(i):i))
    if(i%3===0)faceColors.push(m.material.color.getHexString())
   }
  })
  return {name:['Áo dài hồng · Đèn lụa','Áo dài xanh · Nón lá','Áo dài gấm'][index],faceColors,points:pts,indices,items:[[new T.Matrix4().toArray(),'ffffff']]}
 })
}
