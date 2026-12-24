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
const initial=scene.children.map(o=>o.instanceMatrix.array.slice())
for(let t=1;t<=158;t++){
 tick(t)
 for(const m of scene.children)assert(m.instanceMatrix.array.every(Number.isFinite))
}
tick(2)
assert(scene.children.every((m,i)=>m.instanceMatrix.array.some((x,k)=>x!==initial[i][k])))
console.log('Boat path checked at 720 angles, minimum sampled distance to banks',gap)
