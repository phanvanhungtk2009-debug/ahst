import {walkHouses} from './canal'
import {shopFloor} from "./shops"
import {passageLots} from './passage'
import {kiosks} from './lanes'
import {landing} from './waterfront'
import {blocks} from './itinerary'
import {walls} from './sites'
import {lots,retain} from './oldtown'
import {stair} from './upstairs'
import {houseFloor,door,houseLocal} from './house'
import data from './osm.json'
import {deck} from './town'
const {sin,cos,abs,hypot}=Math
const obstacles=new Map()
const cell=(x,z)=>Math.floor(x/10)*1000+Math.floor(z/10)
function block(x,z,w,d,a=0,polygon){
 const r=hypot(w,d)*.5+.5,rect={polygon,x,z,w:w/2+.26,d:d/2+.26,c:cos(a),s:sin(a)}
 for(let i=Math.floor((x-r)/10);i<=Math.floor((x+r)/10);i++)
 for(let j=Math.floor((z-r)/10);j<=Math.floor((z+r)/10);j++){
  const id=i*1000+j
  if(!obstacles.has(id))obstacles.set(id,[])
  obstacles.get(id).push(rect)
 }
}
for(const [id,x,z,w,d,a] of data.houses.filter(retain))if(id!=='632362940')block(x,z,w*1.06,d*1.06,a,blocks[id][0])
block(13.507,2.19,3.54,1.28,1.633)
for(const [x,z,w,a] of walkHouses)block(x+2.47*Math.sin(a),z-2.47*Math.cos(a),w,4.94,a)
for(const lot of [...lots,...walls,...kiosks,...passageLots])block(...lot)
block(107.61,60.34,47.7,8.6,.414)
for(const [x,z] of [[-18,-18.8],[-26,-19.1],[40,-15.12],[50,-13.5],[63.55,-5.59],[30.55,-16.35],[44.2,-6.33]])block(x,z,7.6,2.35,.057)
for(let k=0;k<4;k++)block(14+k*6,28.5+3*k,3,1.86,.48)
for(const [x,z] of [[19,-7.6],[37,-14.7],[53,-6.3],[68,-12.1],[8,15],[18,20],[30,32],[39,40],[-25,-18.2],[-45,-12],[87,-4.7],[13,11],[-8,17],[-8,3],[-14,21]])block(x,z,.45,.45)
// Called as the scene is built, after the local street frame is applied.
export function registerTrunk(x,z,width){block(x,z,width,width)}
function gap(x,z,[a,b],[c,d]){
 const dx=c-a,dz=d-b,k=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
 return hypot(x-a-k*dx,z-b-k*dz)
}
function land(x,z,ring){
 let inside=false
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],b=ring[i]
  if(gap(x,z,a,b)<.42)return false
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside
 }
 return inside
}
const bridges=data.roads.filter(r=>r[3])
export function floorAt(x,z,height){
 const shop=shopFloor(x,z)
 if(shop!==undefined)return shop
 const room=houseFloor(x,z,height)
 if(room!==undefined)return room
 const u=(x-2.465)*.997+(z+12.975)*.0773,v=(z+12.975)*.997-(x-2.465)*.0773
 if(abs(u)<9.37&&abs(v)<2.61)return abs(v)<1.17?deck(u):null
 if(abs(u)<4.55&&v< -2.4&&v> -10.7)return null
 for(const [,,, ,line] of bridges)for(let k=1;k<line.length;k++)if(gap(x,z,line[k-1],line[k])<1.02)return 1.25
 if(!data.land.some(r=>land(x,z,r)))return null
 for(const r of obstacles.get(cell(x,z))||[]){
  const dx=x-r.x,dz=z-r.z
  if(abs(dx*r.c+dz*r.s)>=r.w||abs(dz*r.c-dx*r.s)>=r.d)continue
  if(!r.polygon)return null
  let inside=false
  for(let i=0,j=r.polygon.length-1;i<r.polygon.length;j=i++){
   const a=r.polygon[i],b=r.polygon[j]
   if(gap(x,z,a,b)<.26)return null
   if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside
  }
  if(inside)return null
 }
 return 1.22
}
export function freeWalk(camera,orbit,canvas,trip,go){
 const $=id=>document.getElementById(id),keys=new Set(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 let returnView=0,height=1.43,on=false,x,z,angle,pitch,drag,prev,stride,stickX=0,stickY=0
 const stick=$('stick')
 function clear(){keys.clear();drag=null;stickX=stickY=0;stick.firstChild.style.transform=''}
 function stop(){
  if(!on)return
  $('levels').hidden=true;$('house').textContent='Nhà cổ';on=false;clear();document.body.classList.remove('roam')
  orbit.enabled=true;$('free').setAttribute('aria-pressed',false)
 }
 function start(px=-10,pz=-13.95,yaw=.077,level=1.43,tilt=-.04,origin){
  const base=floorAt(px,pz,level)
  if(base==null)return
  returnView=origin??(px===landing[0]&&pz===landing[1]?17:0)
  go(returnView);trip.exit();on=true;x=px;z=pz;height=base;angle=yaw;pitch=tilt;stride=0;prev=null
  orbit.enabled=false;camera.fov=69;camera.updateProjectionMatrix()
  $('free').textContent=returnView===17?'Dạo bến':'Tự do';document.body.classList.add('roam');$('free').setAttribute('aria-pressed',true)
  $('hint').textContent='WASD hoặc cần điều khiển · Kéo để nhìn · Esc để thoát'
  tick(performance.now())
 }
 $('house').onclick=()=>{
  if(on&&houseFloor(x,z,height)!=null){go(4);return}
  start(...door(0,-.74),.414-Math.PI/2)
 }
 const inward=.414-Math.PI/2,outward=.414+Math.PI/2
 $('ground').onclick=()=>start(...door(0,-.76),inward)
 $('stairs').onclick=()=>start(...door(stair.x,-.87),inward,stair.low,.29)
 $('upper').onclick=()=>start(...door(.57,-6.42),outward+.095,stair.high,-.093)
 $('balcony').onclick=()=>start(...door(0,1.31),outward+.199,stair.high,-.257)
 $('free').onclick=()=>on?go(returnView):start()
 for(const el of document.querySelectorAll('#trips button:not(#free),#fly'))el.addEventListener('click',()=>{if(on)go(0)},true)
 window.addEventListener('keydown',e=>{
  if(!on||document.querySelector('dialog[open]'))return
  if(e.key==='Escape')return go(returnView)
  if(/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(e.code)){keys.add(e.code);e.preventDefault()}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',clear)
 canvas.addEventListener('pointerdown',e=>{if(on){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}})
 canvas.addEventListener('pointermove',e=>{
  if(!drag||!on)return
  angle-=(e.clientX-drag[0])*.005
  pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1.18,1.2)
  drag=[e.clientX,e.clientY]
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 function move(e){
  const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,r=Math.max(28,hypot(dx,dy))
  stickX=dx/r;stickY=-dy/r
  stick.firstChild.style.transform='translate('+28*stickX+'px,'+(-28*stickY)+'px)'
 }
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)}
 stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))move(e)}
 stick.onlostpointercapture=()=>{stickX=stickY=0;stick.firstChild.style.transform=''}
 function tick(t){
  if(!on)return
  const dt=clamp((t-(prev??t))/1000,0,.22);prev=t
  if(document.querySelector('dialog[open]')){clear();return}
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  const f=stickY+down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),r=stickX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
  const s=dt*2.82/Math.max(1,hypot(f,r)),dx=(f*cos(angle)-r*sin(angle))*s,dz=(f*sin(angle)+r*cos(angle))*s
  const n=Math.ceil(hypot(dx,dz)/.09),oldX=x,oldZ=z
  for(let k=0;k<n;k++){
   const a=floorAt(x+dx/n,z,height)
   if(a!=null&&Math.abs(a-height)<.26){x+=dx/n;height=a}
   const b=floorAt(x,z+dz/n,height)
   if(b!=null&&Math.abs(b-height)<.26){z+=dz/n;height=b}
  }
  stride+=hypot(x-oldX,z-oldZ)
  const inside=houseFloor(x,z,height)!=null
  $('levels').hidden=!inside
  if(inside){
   const [u,v]=houseLocal(x,z)
   const zone=height>=stair.high-.01?(v>.28?'balcony':'upper'):height>1.44||u>2.5&&v<-.56?'stairs':'ground'
   for(const id of ['ground','stairs','upper','balcony'])$(id).setAttribute('aria-pressed',zone===id)
  }
  $('house').textContent=inside?'Ra phố':'Nhà cổ'
  $('hint').textContent=inside?(height>4.5?(houseLocal(x,z)[1]>.28?'Ban công · Sông Hoài':'Tầng 2 · Qua cửa giữa để ra ban công'):houseLocal(x,z)[0]>2.5?'Giữ W hoặc đẩy cần lên để đi cầu thang':'Nhà buôn mô phỏng · Cầu thang bên phải'):'WASD hoặc cần điều khiển · Kéo để nhìn · Esc để thoát'
  camera.position.set(x,height+1.58+.021*sin(stride*8),z)
  camera.lookAt(x+cos(angle),camera.position.y+Math.tan(pitch),z+sin(angle))
 }
 return {tick,start,stop,active:()=>on}
}
