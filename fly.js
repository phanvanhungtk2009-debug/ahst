import * as T from 'three'
import data from './han.json'

export function drone(camera,canvas){
 const $=id=>document.getElementById(id),map=$('mini'),ctx=map.getContext('2d')
 const paper=document.createElement('canvas')
 paper.width=1600;paper.height=1800
 const g=paper.getContext('2d')
 g.setTransform(2,0,0,2,900,900)
 function line(path,fill,stroke,w){
  g.beginPath()
  for(let [x,z] of path)g.lineTo(x,z)
  if(fill){g.fillStyle=fill;g.fill()}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 data.land.forEach(p=>line(p,'#1a2e40'))
 data.water.forEach(p=>line(p,'#075979'))
 data.green.forEach(p=>line(p,'#267665'))
 for(let [,name,w,b,p] of data.roads)line(p,null,b?'#ffd077':w>1.3?'#92a4b3':'#536477',Math.max(.65,w))
 line([[-77,0],[77,0]],null,'#ffc052',5)
 let active=false,held=new Set(),heading=0,tilt=0,grab=null
 function toggle(state){
  active=state;held.clear();grab=null
  document.body.classList.toggle('flying',active)
  if(!state)return
  camera.position.set(116,69,-49)
  camera.rotation.order='YXZ'
  camera.lookAt(5,7,0);heading=camera.rotation.y;tilt=camera.rotation.x
 }
 const keys=['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyE','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft']
 addEventListener('keydown',e=>{
  if(!active||!keys.includes(e.code)||$('dialog').open)return
  e.preventDefault();held.add(e.code)
 })
 addEventListener('keyup',e=>held.delete(e.code))
 addEventListener('blur',()=>{held.clear();grab=null})
 for(let b of document.querySelectorAll('#pad button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.key)}
  b.onlostpointercapture=()=>held.delete(b.dataset.key)
 }
 canvas.addEventListener('pointerdown',e=>{if(active){canvas.setPointerCapture(e.pointerId);grab=[e.clientX,e.clientY]}})
 canvas.addEventListener('pointermove',e=>{
  if(active&&grab){
   heading-=(e.clientX-grab[0])*.005
   tilt=T.MathUtils.clamp(tilt-(e.clientY-grab[1])*.005,-1.54,.38)
   grab=[e.clientX,e.clientY]
  }
 })
 canvas.addEventListener('lostpointercapture',()=>grab=null)
 const clamp=T.MathUtils.clamp
 function frame(dt){
  const down=(...names)=>Number(names.some(n=>held.has(n)))
  const forward=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),right=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
  const step=dt*(down('ShiftLeft')?55:23),pos=camera.position
  const cs=Math.cos(heading),sn=Math.sin(heading)
  pos.x=clamp(pos.x+step*(right*cs-forward*sn),-383,225)
  pos.z=clamp(pos.z-step*(forward*cs+right*sn),-412,370)
  pos.y=clamp(pos.y+step*(down('KeyE')-down('KeyQ')),12,190)
  camera.rotation.set(tilt,heading,0,'YXZ')
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#075979';ctx.fillRect(0,0,360,280)
  ctx.drawImage(paper,900+2*pos.x-270,900+2*pos.z-210,540,420,0,0,360,280)
  ctx.font='bold 19px Arial';ctx.textAlign='center';ctx.fillStyle='#fff'
  for(const [label,x,z] of [['Cầu Rồng',0,0],['Trần Thị Lý',26,246],['Cầu Sông Hàn',-10,-248],['Bạch Đằng',-90,-83],['Trần Hưng Đạo',61,-62]]){
   const X=180+(x-pos.x)*4/3,Y=140+(z-pos.z)*4/3-9
   if(X<45||X>315||Y<19||Y>277||Math.hypot(X-180,Y-140)<35)continue
   ctx.lineWidth=5;ctx.strokeStyle='#10253c';ctx.strokeText(label,X,Y);ctx.fillText(label,X,Y)
  }
  ctx.fillText('B ↑',329,28)
  ctx.translate(180,140);ctx.rotate(-heading);ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(13,14);ctx.lineTo(0,8);ctx.lineTo(-13,14);ctx.closePath();ctx.fillStyle='#ffae34';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='white';ctx.stroke()
  $('height').textContent='Độ cao ≈ '+Math.round(pos.y/.2026)+' m'
 }
 return {toggle,frame}
}
