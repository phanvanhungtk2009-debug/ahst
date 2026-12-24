const assert=require('node:assert/strict')
const js=require('esbuild').buildSync({stdin:{contents:"export * from './hoian/free'; export {places} from './hoian/map';export * as T from 'three'",resolveDir:process.cwd()},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {floorAt,freeWalk,places,T}=Function('module',js+';return module.exports')({exports:{}})
const data=require('./osm.json')
for(const [,x,z] of places)assert(floorAt(x,z))
for(const p of [[0,50],[27,61],[30.55,-16.35],[670,2],[2,-9]])assert.equal(floorAt(...p),null)
for(const [id,,, ,line] of data.roads.filter(r=>['296134432','296134433','35952560','35952581','485160142','35952574','1281365649','1281365650'].includes(r[0]))){
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i]
  for(let n=0;n<=100;n++){
   const px=x+(u-x)*n/100,pz=z+(v-z)*n/100
   if(px>654.58)assert.equal(floorAt(px,pz),null) // last 42 cm at the study boundary
   else assert(floorAt(px,pz),id+' blocked at '+n)
  }
 }
}
const els={},events={}
global.document={body:{classList:{add(){},remove(){}}},getElementById:id=>els[id]??={setAttribute(){},firstChild:{style:{}}},querySelector:()=>null,querySelectorAll:()=>[]}
global.window={addEventListener:(k,v)=>events[k]=v}
const camera=new T.PerspectiveCamera(),orbit={}
const walk=freeWalk(camera,orbit,window,{exit(){}},()=>walk.stop())
const press=code=>events.keydown({code,preventDefault(){}})
walk.start()
let now=performance.now(),highest=0
press('KeyW')
for(let i=0;i<180;i++){walk.tick(now+=50);highest=Math.max(highest,camera.position.y)}
assert(highest>4.5&&camera.position.x>14)
events.keyup({code:'KeyW'})
walk.start(12,23,Math.PI/2)
press('KeyW')
for(let i=0;i<150;i++)walk.tick(now+=50)
assert(camera.position.z>25&&camera.position.z<33)
events.keyup({code:'KeyW'})
els.stick.getBoundingClientRect=()=>({width:90,height:90,left:0,top:0})
els.stick.setPointerCapture=()=>{}
els.stick.onpointerdown({clientX:45,clientY:90})
const prev=camera.position.z
for(let i=0;i<10;i++)walk.tick(now+=50)
assert(camera.position.z<prev-1)
walk.stop();assert(orbit.enabled)
console.log('Pass: map locations, bridges, quay, walking, bank collision and touch movement')
els.house.onclick()
assert(walk.active()&&els.house.textContent==='Ra phố')
const entrance=camera.position.clone()
now=performance.now()
press('KeyW')
for(let n=0;n<60;n++)walk.tick(now+=50)
assert(camera.position.distanceTo(entrance)>5.5&&camera.position.distanceTo(entrance)<6.1)
events.keyup({code:'KeyW'})
press('KeyS')
for(let n=0;n<65;n++)walk.tick(now+=50)
assert(els.house.textContent==='Nhà cổ'&&camera.position.z>entrance.z+2)
events.keyup({code:'KeyS'})
press('KeyW')
for(let n=0;n<24;n++)walk.tick(now+=50)
assert.equal(els.house.textContent,'Ra phố')
els.house.onclick()
assert(!walk.active())
console.log('Trading house doorway, back wall, exit and return passed')
els.house.onclick()
els.stairs.onclick()
now=performance.now()
press('KeyW')
const foot=camera.position.y
for(let k=0;k<40;k++){
 const y=camera.position.y
 walk.tick(now+=50)
 assert(Math.abs(camera.position.y-y)<.17)
}
assert(camera.position.y>foot+3.05)
events.keyup({code:'KeyW'})
press('KeyS')
for(let k=0;k<40;k++)walk.tick(now+=50)
events.keyup({code:'KeyS'})
assert(Math.abs(camera.position.y-foot)<.04)
els.upper.onclick()
now=performance.now()
press('KeyW')
for(let k=0;k<75;k++)walk.tick(now+=50)
events.keyup({code:'KeyW'})
assert(camera.position.y>6&&camera.position.z>62&&camera.position.z<64)
els.balcony.onclick()
assert(camera.position.y>6)
els.house.onclick()
assert(!walk.active())
console.log('Both directions of stairs, upstairs, balcony and exit passed')
for(const [[x,z],[u,v]] of [[[492.5,-42],[492.69,-45.59]],[[492.69,-45.59],[492,-52]],[[567.9,-49.45],[567.7,-45]],[[567.7,-45],[566.98,-37.1]],[[196.12,49.12],[196.1,55.1]]]){
 for(let k=0;k<=100;k++)assert(floorAt(x+(u-x)*k/100,z+(v-z)*k/100),'entrance '+x+' '+z+' step '+k)
}
console.log('Fujian entrance, Tấn Ký frontage and market aisle passed')

const a=Math.atan2(7.49,88.13)
for(let u=1;u<88;u+=.25){
 for(const v of [-1,-4,-7]){
  const x=280.14+u*Math.cos(a)-v*Math.sin(a),z=108.99+u*Math.sin(a)+v*Math.cos(a)
  assert(floorAt(x,z),'Bạch Đằng blocked at '+[x,z])
 }
}
console.log('Bạch Đằng promenade open at 3 offsets')
