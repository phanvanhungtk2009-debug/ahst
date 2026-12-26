const assert=require('node:assert/strict')
const source="export {sitter} from './sitter';export {floorAt} from './free';export {booths,along} from './nightMarket';export * as T from 'three'"
const js=require('esbuild').buildSync({stdin:{contents:source,resolveDir:__dirname},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {sitter,floorAt,booths,along,T}=Function('module',js+';return module.exports')({exports:{}})
assert.equal(booths.length,16)
assert.equal(new Set(booths.map(b=>b.name)).size,6)
for(let k=.22;k<52;k+=.15){
 for(const v of [-1,0,1]){
  const [x,z]=along(k,v)
  assert(floorAt(x,z,1.22)!=null,'Blocked at '+k+' lane '+v)
 }
}
for(const {frame:[x,z]} of booths)assert.equal(floorAt(x,z,1.22),null)
const {root,pose,rig}=sitter()
assert(rig.length>=27)
const p=new T.Vector3(),q=new T.Vector3()
root.position.set(-4.57,1.23,106)
root.rotation.y=3.03
for(let i=0;i<32;i++){
 const state={dress:[i%6,i%2,i%2,i%2],lamp:[i%2,i%4,i%2,i%2],yaw:i/16-1,hatOn:i%2===0,pose:i%3,carry:i%4>0}
 pose(i*.19,state,i%2)
 root.updateMatrixWorld(true)
 for(const b of rig)assert(b.matrixWorld.elements.every(Number.isFinite))
 root.traverse(m=>{
  if(!m.isSkinnedMesh||!m.visible)return
  const g=m.geometry
  for(let k=0;k<g.attributes.position.count;k+=5){
   const weight=new T.Vector4().fromBufferAttribute(g.attributes.skinWeight,k)
   assert(Math.abs(weight.x+weight.y-1)<1e-5)
   m.getVertexPosition(k,p)
   assert(Number.isFinite(p.length())&&p.length()<1.84)
  }
 })
 const palm=rig.find(b=>b.name==='Palm 1')
 const pendant=palm.children.find(b=>!b.isBone&&b.isGroup)
 pendant.getWorldPosition(p)
 pendant.localToWorld(q.set(0,-.51,0))
 assert(Math.abs(p.distanceTo(q)-.51)<1e-5&&p.y-q.y>.505)
}
console.log(rig.length+' joints, 32 poses, 16 stall boundaries and 3 walking lanes OK')
