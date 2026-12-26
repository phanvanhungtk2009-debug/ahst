const assert=require('node:assert/strict')
const source=`
 export * as T from 'three'
 export {floorAt,registerTrunk} from './free'
 export {shops,insideShop,display,teaTables} from './shops'
 export {town} from './town'
 export {at} from './sites'`
const js=require('esbuild').buildSync({stdin:{contents:source,resolveDir:__dirname},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {floorAt,registerTrunk,shops,insideShop,display,teaTables,town,at,T}=Function('module',js+';return module.exports')({exports:{}})
const frames=require('./frames.json')
const scene=new T.Scene()
town(scene,registerTrunk)
scene.updateMatrixWorld(true)
const ray=new T.Raycaster()
for(const s of shops){
 const [title,x,y,z]=frames[s.view-7]
 assert.equal(s.name,title)
 assert.equal(insideShop({x,y,z}),s)
 assert.equal(floorAt(x,z),1.41)
 const check=(u,v)=>floorAt(...at(s.site,u,v))
 for(const dir of [1,-1]){
  let level
  for(let n=-102;n<=102;n++){
   const v=dir*n*.04,h=check(0,v)
   assert(h&&(!level||Math.abs(h-level)<.26),s.name+' blocked at '+v)
   level=h
  }
 }
 for(const side of [-1,1]){
  assert.equal(check(side*1.34,0),null)
  assert.equal(check(side*(s.width*.5-.1),-2),null)
  assert.equal(check(side*.3,-4.86),null)
 }
 for(const [u,v] of s.view===23?teaTables:display)assert.equal(check(u,v),null)
 // Detect a second facade or furniture across the aisle, independently
 // of the walking grid. Cast at shoulder and eye level down each bay.
 for(const y of [2.46,2.89]){
  const [ax,az]=at(s.site,0,1.42)
  ray.set(new T.Vector3(ax,y,az),new T.Vector3(Math.sin(s.site[2]),0,-Math.cos(s.site[2])))
  ray.far=5.54
  const hits=ray.intersectObjects(scene.children,false)
  assert.equal(hits.length,0,s.name+' obstructed by '+hits[0]?.object.material.name+' at '+hits[0]?.point.toArray())
 }
}
for(let u=0;u<=15;u+=.04)assert(floorAt(...at(shops[0].site,u,3.89)),'Blocked pavement at '+u)
for(const id of [21,22])assert(scene.children.some(m=>m.geometry.userData.tint===id&&m.count>=2))
console.log('All three doorways, sight lines, furniture, textile batches and connecting street passed')
