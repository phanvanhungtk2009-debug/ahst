const assert=require('node:assert/strict')
const source=require('esbuild').buildSync({stdin:{contents:`
 export {floorAt,registerTrunk} from './free'
 export {bankLength,cargoBike,bicycle,ridePose,lap} from './cycle'
 export {passagePoint} from './passage'
 export {riverZ} from './oldtown'
 export {metres,walkPose} from './itinerary'
 export {town} from './town'
 export {Scene} from 'three'`,resolveDir:__dirname},format:'cjs',bundle:true,write:false}).outputFiles[0].text
const {passagePoint,floorAt,registerTrunk,bankLength,cargoBike,bicycle,ridePose,lap,riverZ,metres,walkPose,town,Scene}=Function('module',source+';return module.exports')({exports:{}})
const scene=new Scene()
town(scene,registerTrunk)
for(const [x,z] of require('./gardens.json'))assert.equal(floorAt(x,z,1.43),null)
for(const [x,z] of [[166.31,riverZ(166.31)-3],[112.71,-10.82],[137.42,-7.26]])assert.equal(floorAt(x,z,1.43),1.22)
for(let u=0;u<22.33;u+=.09)assert.equal(floorAt(...passagePoint(u,0),1.43),1.22)
for(let v=0;v<=3.62;v+=.09)assert.equal(floorAt(...passagePoint(14.92,v),1.43),1.22)
for(const [x,z] of [[128.58,-12.16],[114.01,-11.46]])assert.equal(floorAt(x,z,1.43),1.22)
function cargo(d){
 const {x,offset,yaw}=cargoBike(d)
 return {x,z:riverZ(x)+offset,yaw}
}
for(const [length,pose] of [[metres,walkPose],[lap,ridePose],[bicycle.lap,bicycle.pose],[bankLength,cargo]]){
 for(let d=0;d<length;d+=.08){
  const {x,z}=pose(d)
  assert.notEqual(floorAt(x,z,1.43),null,'Blocked at '+x+', '+z)
 }
}
for(let d=-.1;d<bankLength+.1;d+=.01){
 const a=cargo(d),b=cargo(d+.01),c=cargo(d+bankLength)
 assert(Math.hypot(c.x-a.x,c.z-a.z)<1e-5)
 const length=Math.hypot(b.x-a.x,b.z-a.z)
 assert(length>.0093&&length<.0107)
 assert(Math.cos(a.yaw+Math.atan2(b.z-a.z,b.x-a.x))>.98)
}
for(const mesh of scene.children){
 if(mesh.material.name!=='district')continue
 const {position,detail}=mesh.geometry.attributes
 assert.equal(position.count,detail.count)
 assert(position.array.every(Number.isFinite)&&detail.array.every(Number.isFinite))
}
console.log('Trunk collisions, street access, four routes, cargo bicycle motion and distant building geometry passed')
