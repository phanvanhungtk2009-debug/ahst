const assert=require('node:assert/strict')
const js=require('esbuild').buildSync({stdin:{contents:"export {journey} from './hoian/journey';export * as T from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {journey,T}=Function('module',js+';return module.exports')({exports:{}})
const elements={},events={}
global.document={getElementById:id=>elements[id]??={setAttribute(){}},createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
global.window={addEventListener:(k,v)=>events[k]=v}
const camera=new T.PerspectiveCamera(),scene=new T.Scene(),orbit={}
const trip=journey(scene,camera,orbit,window,()=>trip.exit(),()=>{})
let time=performance.now(),height=0
elements.walk.onclick()
for(let i=0;i<8300;i++){
 const prev=camera.position.clone()
 trip.tick(time+=50)
 assert(camera.position.distanceTo(prev)<.12)
 height=Math.max(height,camera.position.y)
}
assert(height>4.6&&camera.position.x===568.2)
events.keydown({code:'KeyS',preventDefault(){}})
trip.tick(time+=200)
assert(camera.position.x<568.2)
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
