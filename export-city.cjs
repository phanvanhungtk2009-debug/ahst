const fs=require('fs')
const {district,city,THREE}=Function('require','module','exports',require('esbuild').buildSync({stdin:{contents:"export {district} from './district.js';export {city} from './city.js';export * as THREE from 'three'",resolveDir:__dirname},platform:'node',bundle:true,format:'cjs',write:false}).outputFiles[0].text+';return module.exports')(require,{exports:{}},{})
let seed=72
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<6300;i++)random()
const s=new THREE.Scene()
district(s,random,{value:1});city(s,random,()=>{})
const out=s.children.filter(m=>m.isInstancedMesh).map(m=>{
 const geo=m.geometry,mat=new THREE.Matrix4(),col=new THREE.Color()
 return {verts:Array.from(geo.attributes.position.array),faces:Array.from(geo.index?.array||Array.from({length:geo.attributes.position.count},(_,i)=>i)),instances:Array.from({length:m.count},(_,i)=>{
  m.getMatrixAt(i,mat);m.getColorAt(i,col)
  return [mat.toArray(),col.getHexString()]
 })}
})
for(const mesh of s.children.filter(m=>!m.isInstancedMesh)){
 const byColor=new Map(),a=mesh.geometry.attributes
 for(let i=0;i<a.position.count;i+=3){
  const key=new THREE.Color().fromBufferAttribute(a.pigment,i).getHexString()
  if(!byColor.has(key))byColor.set(key,{verts:[],faces:[],instances:[[new THREE.Matrix4().toArray(),key]]})
  const g=byColor.get(key),n=g.verts.length/3
  g.verts.push(...a.position.array.subarray(i*3,i*3+9));g.faces.push(n,n+1,n+2)
 }
 out.push(...byColor.values())
}
fs.writeFileSync('district-data.json',JSON.stringify(out))
