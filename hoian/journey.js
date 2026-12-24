import {bank,along} from './waterfront'
import {tranPhu} from './sites'
import {ridePose} from './cycle'
import * as T from 'three'
import {deck} from './town'
import data from './osm.json'

export function journey(scene,camera,orbit,canvas,go,dirty,traffic={distance:0}){
 const $=id=>document.getElementById(id)
 const clamp=T.MathUtils.clamp,keys=new Set()
 let quayBoat=false
 let mode='',x=-10,yaw=0,pitch=0,auto=false,held=0,drag=null,previous,elapsed=0,serial=0
 const boat=new T.Group(),floating=[]
 scene.add(boat)
 const wood=new T.MeshStandardMaterial({color:0x723b22}),rail=new T.MeshStandardMaterial({color:0xb37038})
 const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,12,8)
 function part(group,geo,material,x,y,z,w,h,d){
  const o=new T.Mesh(geo,material)
  o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o
 }
 for(let k=-3;k<=4;k++){
  const width=1.43-.17*Math.max(0,Math.abs(k)-1)
  part(boat,box,wood,k*.67,.14,0,.66,.12,width)
  for(const j of [-1,1]){
   part(boat,box,wood,k*.67,.34,width*.5*j,.69,.44,.08)
   part(boat,box,rail,k*.67,.58,width*.5*j,.69,.055,.11)
  }
 }
 for(const i of [-1,1,2])part(boat,box,rail,i*.96,.44,0,.33,.075,1.24)
 part(boat,box,wood,3,.44,0,.14,.42,1)
 part(boat,box,wood,2.7,.87,.46,.04,.66,.04)
 part(boat,sphere,new T.MeshBasicMaterial({color:0xffaa45}),2.7,1.26,.46,.23,.32,.23)
 boat.rotation.y=-Math.atan(.36);boat.visible=false
 const axis=data.axis,walk=[[-18,-14.25],...axis,...tranPhu.slice(1)]
 function roadZ(x){
  const i=walk.findIndex(p=>p[0]>=x),[a,b]=walk[Math.max(0,i-1)],[c,d]=walk[i]
  return b+(d-b)*(x-a)/(c-a||1)
 }
 function label(){
  if(mode==='cyclo'){
   $('auto').textContent=auto?'Tạm dừng':'Đi tiếp'
   $('hint').textContent='Xích lô ven sông · Kéo để nhìn quanh'
   return
  }
  $('auto').textContent=auto?'Tạm dừng':mode==='walk'?'Tự đi':'Đi thuyền'
  $('hint').textContent=mode?(mode==='walk'?'Chùa Cầu → Phúc Kiến → Chợ · Giữ W / S hoặc − / +':quayBoat?'Bến Bạch Đằng · Kéo để ngắm phố ven sông':'Sông Hoài · Kéo để nhìn quanh'):'Kéo để xoay · Cuộn hoặc chụm để thu phóng'
 }
 function enter(next){
  quayBoat=next==='boat'&&traffic.quay===true
  boat.rotation.y=quayBoat?-bank[2]:-Math.atan(.36)
  mode=next;auto=!!mode;held=0;keys.clear();drag=null;previous=undefined
  yaw=mode==='boat'?-.14:.06;pitch=mode==='boat'?-.12:-.025
  x=mode==='boat'?(quayBoat?5:-13):-10
  if(quayBoat){yaw=-.76;pitch=.07}
  orbit.enabled=!mode;boat.visible=mode==='boat';camera.fov=mode?68:48;camera.updateProjectionMatrix()
  $('controls').hidden=!mode;$('spots').hidden=!!mode
  if(mode==='cyclo'){yaw=-.29;pitch=-.12;camera.fov=83;camera.updateProjectionMatrix()}
  $('cyclo').setAttribute('aria-pressed',mode==='cyclo')
  $('exit').textContent=mode==='cyclo'?'Xuống xe':'↩ Trở về'
  $('walk').setAttribute('aria-pressed',mode==='walk')
  $('boat').setAttribute('aria-pressed',mode==='boat')
  label();dirty()
  if(mode)tick(performance.now())
 }
 $('cyclo').onclick=()=>mode==='cyclo'?go(4):enter('cyclo')
 $('walk').onclick=()=>enter('walk')
 $('boat').onclick=()=>enter('boat')
 $('exit').onclick=()=>go(mode==='cyclo'?4:mode==='walk'?0:quayBoat?17:2)
 $('auto').onclick=()=>{if(x>=limit())x=quayBoat?5:mode==='boat'?-13:-10;auto=!auto;if(auto&&mode==='boat'){pitch=quayBoat?.07:-.12;yaw=quayBoat?-.76:-.14}label()}
 const limit=()=>quayBoat?78:mode==='boat'?37:568.2
 for(const [id,sign] of [['back',-1],['forward',1]]){
  const btn=$(id)
  btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);held=sign;auto=false;label();x=clamp(x+sign*.35,quayBoat?2:mode==='boat'?-50:-17,limit())}
  btn.onlostpointercapture=()=>held=0
 }
 window.addEventListener('keydown',e=>{
  if(!mode)return
  if(e.key==='Escape')return $('exit').click()
  if(['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code)){keys.add(e.code);auto=false;label();e.preventDefault()}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{held=0;keys.clear()})
 canvas.addEventListener('pointerdown',e=>{if(mode){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}})
 canvas.addEventListener('pointermove',e=>{
  if(!drag||!mode)return
  yaw-=(e.clientX-drag[0])*.006;pitch=clamp(pitch+(e.clientY-drag[1])*.005,-1.22,1.2)
  drag=[e.clientX,e.clientY]
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 const paper=new T.MeshBasicMaterial({color:0xf64924,side:T.DoubleSide})
 const flame=new T.MeshBasicMaterial({color:0xffed9a})
 const release=$('float').onclick=()=>{
  if(mode!=='boat')enter('boat')
  auto=false;label()
  const flower=new T.Group()
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   const petal=part(flower,sphere,paper,.19*Math.cos(a),.12,.19*Math.sin(a),.16,.23,.17)
   petal.rotation.set(0,-a,-.64,'YXZ')
  }
  part(flower,box,rail,0,.04,0,.33,.056,.33)
  part(flower,sphere,flame,0,.21,0,.104,.24,.104)
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  glow.position.y=.23;glow.scale.set(1.32,1.32,1);flower.add(glow)
  const start=boat.localToWorld(new T.Vector3(1.45,0,-1.24))
  scene.add(flower);floating.push({flower,start,t:elapsed})
  if(floating.length>18){const old=floating.shift().flower;scene.remove(old);old.children.at(-1).material.dispose()}
  yaw=-.39;pitch=-.51
  $('hint').textContent='Đã thả hoa đăng thứ '+(++serial)+' · Kéo để nhìn quanh'
 }
 const img=document.createElement('canvas');img.width=img.height=64
 const ctx=img.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32)
 grad.addColorStop(0,'#ffcb59');grad.addColorStop(.32,'#ff661477');grad.addColorStop(1,'#ff420000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
 const halo=new T.CanvasTexture(img)
 function tick(t){
  const dt=Math.min(.25,Math.max(0,(t-(previous??t))*.001));previous=t;elapsed+=dt
  for(const {flower,start,t:birth} of floating){
   const a=elapsed-birth
   flower.position.set(start.x+Math.min(3,a*.17),.028+.02*Math.sin(3*a)+.61*Math.max(0,1-a*1.8)**2,start.z-4*(1-Math.exp(-a*.16)))
   flower.rotation.y=a*.41
  }
  if(mode!=='cyclo')traffic.distance+=dt*2.45
  if(!mode)return
  const drive=held||Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))||Number(auto)
  if(mode==='cyclo'){
   traffic.distance+=drive*dt*2.45
   const {x:cx,z,heading}=ridePose(traffic.distance)
   camera.position.set(cx+Math.cos(heading),2.61+.012*Math.sin(traffic.distance*4),z+Math.sin(heading))
   camera.lookAt(camera.position.x+Math.cos(heading+yaw),camera.position.y+Math.tan(pitch),camera.position.z+Math.sin(heading+yaw))
   return
  }
  x=clamp(x+drive*dt*(auto?1.46:3.25),quayBoat?2:mode==='boat'?-50:-17,limit())
  if(x===limit()&&auto){auto=false;label()}
  if(mode==='boat'){
   const [u,v]=quayBoat?along(x,10.75):[x,59+.36*x]
   boat.position.set(u,.045*Math.sin(1.6*elapsed),v)
   boat.rotation.x=.017*Math.sin(1.43*elapsed)
   camera.position.set(boat.position.x,1.49+boat.position.y,boat.position.z)
  }else{
   camera.position.set(x,deck((x-2.465)*1.003)+1.55+.026*Math.sin(x*8),roadZ(x))
  }
  let heading=yaw
  if(mode==='walk'){
   const toward=Math.min(568.2,x+3)
   const tangent=Math.atan2(roadZ(toward)-roadZ(x-1),toward-x+1)
   const gate=T.MathUtils.smoothstep(x,472,491)*(1-T.MathUtils.smoothstep(x,492,505))
   const end=T.MathUtils.smoothstep(x,554,568)
   heading+=tangent-.065-gate*1.18+end*1.64
  }
  camera.lookAt(camera.position.x+Math.cos(heading),camera.position.y+Math.tan(pitch),camera.position.z+Math.sin(heading))
 }
 return {tick,release,exit:()=>enter(''),active:()=>!!mode}
}
