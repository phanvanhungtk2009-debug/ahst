const assert=require('node:assert/strict')
const js=require('esbuild').buildSync({stdin:{contents:"export {metres,stages,walkPose} from './hoian/itinerary';export {bicycle,lap,ridePose} from './hoian/cycle';export {floorAt} from './hoian/free';export {journey} from './hoian/journey';export * as T from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {journey,T,metres,stages,walkPose,bicycle,lap,ridePose,floorAt}=Function('module',js+';return module.exports')({exports:{}})
const elements={},events={}
global.document={getElementById:id=>elements[id]??={setAttribute(){}},createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
global.window={addEventListener:(k,v)=>events[k]=v}
const camera=new T.PerspectiveCamera(),scene=new T.Scene(),orbit={}
const trip=journey(scene,camera,orbit,window,()=>trip.exit(),()=>{})
let time=performance.now(),height=0
elements.walk.onclick()
assert(Math.abs(metres-1511.17)<.02)
assert.equal(stages.length,8)
for(const [length,pose] of [[metres,walkPose],[lap,ridePose],[bicycle.lap,bicycle.pose]]){
 for(let d=0;d<length;d+=.19){
  const {x,z}=pose(d)
  assert.notEqual(floorAt(x,z,1.43),null,'Obstructed at '+x+', '+z)
 }
}
const seen=new Set()
for(let i=0;i<21000;i++){
 seen.add(elements.stage.value)
 const prev=camera.position.clone()
 trip.tick(time+=50)
 assert(camera.position.distanceTo(prev)<.12)
 height=Math.max(height,camera.position.y)
}
assert(height>4.6&&trip.position()===metres)
assert.equal(seen.size,8)
assert.equal(elements.street.textContent,'Đã đến chợ đêm')
assert(Math.abs(camera.position.x+8.27)<.001&&Math.abs(camera.position.z-142.09)<.001)
events.keydown({code:'KeyS',preventDefault(){}})
trip.tick(time+=200)
assert(trip.position()<metres)
events.keyup({code:'KeyS'})
elements.position.value=1511.1
elements.position.oninput()
assert.equal(trip.position(),metres)
elements.auto.onclick()
assert.equal(trip.position(),0)
for(let i=0;i<stages.length;i++){
 trip.seek(stages[i].begin)
 assert.equal(elements.stage.value,String(i))
 assert.equal(trip.atStreet().stage,i)
}
console.log('All 8 stages and both cycle circuits clear. Final metre and replay passed')
elements.boat.onclick()
for(let i=0;i<820;i++){
 trip.tick(time+=50)
 assert(Math.abs(camera.position.z-59-.36*camera.position.x)<.01)
}
assert.equal(camera.position.x,37)
elements.float.onclick()
const flower=scene.children.at(-1),start=flower.position.clone()
trip.tick(time+=50)
const p=flower.position.clone()
for(let i=0;i<100;i++)trip.tick(time+=50)
assert(flower.position.distanceTo(p)>1&&flower.position.y<.06)
for(let i=0;i<25;i++)elements.float.onclick()
assert.equal(scene.children.length,19)
elements.exit.onclick()
assert(orbit.enabled)
console.log('Walk, reverse, boat, flower drift, pool and exit passed')
elements.cyclo.onclick()
time=performance.now()
assert.equal(elements.exit.textContent,'Xuống xe')
let distance=0
for(let n=0;n<760;n++){
 const prev=camera.position.clone()
 trip.tick(time+=50)
 const step=camera.position.distanceTo(prev)
 assert(step>.1&&step<.16)
 distance+=step
}
assert(distance>90)
elements.auto.onclick()
const stopped=camera.position.clone()
trip.tick(time+=200)
assert(camera.position.equals(stopped))
elements.auto.onclick()
trip.tick(time+=200)
assert(camera.position.distanceTo(stopped)>.4)
elements.exit.onclick()
assert(orbit.enabled&&camera.fov===48)
console.log('Cyclo lap, pause, resume and dismount passed')

const dockCamera=new T.PerspectiveCamera()
const dockScene=new T.Scene()
let exitView
const dock=journey(dockScene,dockCamera,orbit,window,i=>{exitView=i;dock.exit()},()=>{},{distance:0,quay:true})
elements.boat.onclick()
time=performance.now()
for(let i=0;i<1050;i++){
 dock.tick(time+=50)
 const {x,z}=dockCamera.position
 assert(x>283&&x<359)
 assert(Math.abs(z-108.99-(x-280.14)*7.49/88.13-10.79)<.05)
}
elements.float.onclick()
dock.tick(time+=100)
assert(dockScene.children.at(-1).position.z>116)
elements.exit.onclick()
assert.equal(exitView,17)
console.log('Bạch Đằng evening ride, lantern and landing passed')
