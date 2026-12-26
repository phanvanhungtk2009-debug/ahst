const assert=require('node:assert/strict')
const js=require('esbuild').buildSync({stdin:{contents:"export {life,riverPath} from './hoian/life'; export * as T from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {life,riverPath,T}=Function('module',js+';return module.exports')({exports:{}})
const banks=require('./osm.json').land
let gap=Infinity
for(let k=0;k<720;k++){
 const [x,z,yaw]=riverPath(k*Math.PI/360)
 for(const l of [-3.5,0,3.5])for(const side of [-.8,.8]){
  const u=x+l*Math.cos(yaw)+side*Math.sin(yaw),v=z-l*Math.sin(yaw)+side*Math.cos(yaw)
  for(const bank of banks)for(let n=1;n<bank.length;n++){
   const [a,b]=bank[n-1],[c,d]=bank[n],dx=c-a,dz=d-b
   const f=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dz)/(dx*dx+dz*dz||1)))
   gap=Math.min(gap,Math.hypot(a+f*dx-u,b+f*dz-v))
  }
  assert(v<59+.36*u-1)
 }
}
assert(gap>1)
const scene=new T.Scene(),tick=life(scene)
tick(0)
const batches=scene.children.filter(o=>o.isInstancedMesh)
const initial=batches.map(o=>o.instanceMatrix.array.slice())
const sleeves=scene.children.find(o=>o.isSkinnedMesh&&o.skeleton.bones.length===6)
const artisans=scene.children.filter(o=>o.name==='Tay áo nghệ nhân')
assert.equal(artisans.length,6)
const cuff=m=>m.getVertexPosition(32*18,new T.Vector3())
scene.updateMatrixWorld(true)
const bindCuffs=artisans.map(cuff)
assert.equal(sleeves.skeleton.bones.length,6)
const {skinWeight}=sleeves.geometry.attributes
for(let i=0;i<skinWeight.count;i++){
 const total=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)
 assert(Math.abs(total-1)<1e-6)
}
function sleevePoints(){
 scene.updateMatrixWorld(true)
 return [0,19*22,36*22,37*22,56*22,73*22].map(i=>sleeves.getVertexPosition(i,new T.Vector3()))
}
const bind=sleevePoints()
let flex=0
for(let t=1;t<=158;t++){
 tick(t)
 for(const m of batches)assert(m.instanceMatrix.array.every(Number.isFinite))
 const points=sleevePoints()
 for(const [i,p] of points.entries()){
  const d=p.distanceTo(bind[i])
  if(i%3===1)flex=Math.max(flex,d)
  if(i%3===2)assert(d<1e-5,'Fan grip shifted')
  assert(Number.isFinite(d)&&d<.05)
 }
}
tick(2)
scene.updateMatrixWorld(true)
for(const [i,m] of artisans.entries()){
 const delta=bindCuffs[i].distanceTo(cuff(m))
 assert(delta>1e-5&&delta<.2)
}
assert(flex>.003)
assert(batches.every((m,i)=>m.instanceMatrix.array.some((x,k)=>x!==initial[i][k])))
console.log('Boat path checked at 720 angles, minimum sampled distance to banks',gap)
