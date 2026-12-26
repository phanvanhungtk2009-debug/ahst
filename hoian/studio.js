import * as T from 'three'
import {sitter} from './sitter'
import {along} from './nightMarket'

const locations=[
 ['Chợ đêm Nguyễn Hoàng',along(.22),along(2.22),2,1.23],
 ['Phố Trần Phú',[107.4,-10.62],[109.85,-10.81],0,1.235],
 ['Bến Bạch Đằng',[282,108.46],[284.43,108.046],1,1.245],
 ['Sân trời nhà cổ',[1101.13,4.112],[1100.707,1.796],0,1.235]
]
const $=id=>document.getElementById(id)
export function studio({scene,camera,orbit,traffic,night,weather,refresh,capture}){
 const panel=$('portrait'),stage=$('turnVisitor'),pick=$('backdrop')
 const lights=Array.from(document.querySelectorAll('aside button'))
 const state={dress:[4,0,0,0],lamp:[0,2,0,1],yaw:-.1,hatOn:true,pose:0,carry:true}
 let visitor,old,drag,changed=0
 for(const [i,l] of locations.entries())pick.add(new Option(l[0],i))
 function palette(key,colors,index,title){
  const row=$(key+'Paint')
  colors.forEach(([name,c],i)=>{
   const btn=document.createElement('button')
   btn.style.setProperty('--dye','#'+c.toString(16).padStart(6,'0'))
   btn.title=name
   btn.setAttribute('aria-label',title+' màu '+name.toLowerCase())
   btn.onclick=()=>{
    state[key][index]=i
    if(key==='lamp')state.carry=true
    sync()
   }
   row.append(btn)
  })
 }
 function sync(){
  for(const [key,n] of [['dress',0],['lamp',1]]){
   for(const [i,b] of Array.from($(key+'Paint').children).entries())b.setAttribute('aria-pressed',state[key][n]===i&&(n===0||state.carry))
  }
  $('hat').setAttribute('aria-pressed',state.hatOn)
  $('carry').setAttribute('aria-pressed',state.carry)
  $('pose').textContent='Đổi dáng · '+(state.pose+1)+'/3'
  $('portrait').dataset.pose=state.pose
  $('portrait').dataset.lantern=state.lamp.join('')
  $('portrait').dataset.gown=state.dress.join('')
  $('photoNotice').textContent=''
 }
 function location(){
  const [name,[x,z],[u,v],time,floor]=locations[pick.selectedIndex]
  lights[time].click()
  weather(time!==0)
  $('shower').checked=false
  camera.position.set(x,floor+(pick.selectedIndex===0?.892:1.123),z)
  camera.lookAt(u,floor+(pick.selectedIndex===0?1.014:.963),v)
  visitor.root.position.set(u,floor,v)
  visitor.root.rotation.y=Math.atan2(x-u,z-v)
  $('photoPlace').textContent=name
  sync();refresh()
 }
 function open(){
  if(panel.open)return
  if(!visitor){
   visitor=sitter()
   palette('dress',visitor.colors,0,'Áo dài')
   palette('lamp',visitor.bulbs,1,'Đèn')
   scene.add(visitor.root)
  }
  old={eye:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov,orbit:orbit.enabled,
   light:lights.findIndex(b=>b.getAttribute('aria-pressed')==='true'),wet:$('wet').checked,rain:$('shower').checked}
  orbit.enabled=false
  traffic.portrait=visitor.root.position
  visitor.root.visible=true
  panel.showModal()
  $('leavePhoto').focus({preventScroll:true})
  location()
 }
 function close(){
  if(!panel.open)return
  panel.close()
  visitor.root.visible=false
  delete traffic.portrait
  camera.position.copy(old.eye);camera.quaternion.copy(old.q)
  camera.fov=old.fov;camera.updateProjectionMatrix()
  orbit.enabled=old.orbit
  lights[old.light].click();weather(old.wet);$('shower').checked=old.rain
  drag=null;refresh()
 }
 function frame(t,clean=false){
  const rect=stage.getBoundingClientRect()
  const d=Math.hypot(camera.position.x-visitor.root.position.x,camera.position.z-visitor.root.position.z)
  const safe=clean?1:rect.height/innerHeight
  const height=Math.max((pick.selectedIndex===0?2.53:2.392)/safe,1.62/camera.aspect)
  camera.fov=2*Math.atan(height/(2*d))*180/Math.PI
  camera.updateProjectionMatrix()
  if(!clean){
   camera.projectionMatrix.elements[8]=1-(rect.left+rect.right)/innerWidth
   camera.projectionMatrix.elements[9]=(rect.top+rect.bottom)/innerHeight-1
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  }
  visitor.pose(t,state,night.value)
  changed=t
 }
 function complete(shop,choices){
  if(shop.view===21){state.lamp=choices.slice();state.carry=true}
  if(shop.view===22)state.dress=choices.slice()
 }
 pick.onchange=location
 $('wear').onclick=open
 $('leavePhoto').onclick=close
 panel.oncancel=e=>{e.preventDefault();close()}
 panel.onkeydown=e=>e.stopPropagation()
 $('pose').onclick=()=>{state.pose=(state.pose+1)%3;sync()}
 $('hat').onclick=()=>{state.hatOn=!state.hatOn;sync()}
 $('carry').onclick=()=>{state.carry=!state.carry;sync()}
 stage.onpointerdown=e=>{drag=[e.clientX,state.yaw];stage.setPointerCapture(e.pointerId)}
 const turn=v=>{state.yaw=T.MathUtils.clamp(v,-1.16,1.16)}
 stage.onpointermove=e=>{if(drag)turn(drag[1]+(e.clientX-drag[0])*.009)}
 stage.onlostpointercapture=()=>drag=null
 stage.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')turn(state.yaw+(e.key==='ArrowRight'?.12:-.12))}
 $('shutter').onclick=()=>{
  frame(changed,true)
  try{capture()}finally{frame(changed)}
  $('photoNotice').textContent='Đã chụp · Ảnh JPEG'
  panel.animate([{backgroundColor:'#fff9'},{backgroundColor:'transparent'}],{duration:310})
 }
 return {open,close,frame,complete,active:()=>panel.open}
}
