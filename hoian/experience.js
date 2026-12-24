import * as T from 'three'
export function experience(scene,camera,orbit,trip,go,twilight){
 const $=id=>document.getElementById(id)
 const tracks=['HA_TOWN_AUDIO','HA_ROW_AUDIO'].map(src=>{
  const audio=new Audio(src);audio.loop=true;audio.volume=0;return audio
 })
 let enabled=false,flight=false,clock=0,last=0
 const label=()=>{
  $('sound').setAttribute('aria-pressed',enabled)
  $('sound').textContent=enabled?'Tắt tiếng':'Bật tiếng'
 }
 $('sound').onclick=async()=>{
  enabled=!enabled;label()
  if(!enabled){tracks.forEach(a=>a.pause());return}
  try{await Promise.all(tracks.map(a=>a.play()))}
  catch{enabled=false;tracks.forEach(a=>a.pause());label();$('hint').textContent='Chưa phát được âm thanh. Hãy thử bật lại.'}
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)tracks.forEach(a=>a.pause())
  else if(enabled)tracks.forEach(a=>a.play().catch(()=>{enabled=false;tracks.forEach(b=>b.pause());label()}))
 })
 function sign(text,x,y,z,angle){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=96
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#ffdb87';ctx.textAlign='center';ctx.font='bold 56px Georgia,serif';ctx.fillText(text,256,68)
  const mesh=new T.Mesh(new T.PlaneGeometry(2.48,.44),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(canvas)}))
  mesh.position.set(x,y,z);mesh.rotation.y=angle;scene.add(mesh)
 }
 sign('SÁCH PHỐ HỘI',30.49,3.93,-15.39,-.058)
 sign('BẾP NHÀ',44.26,3.93,-7.29,Math.PI-.058)
 const route=new T.CatmullRomCurve3([[3,5,11],[1,14,22],[-24,25,43],[-18,10,56],[19,9,65],[55,23,61],[66,32,11],[28,19,-12],[4,13,6]].map(p=>new T.Vector3(...p)),true)
 const presets=document.querySelectorAll('aside button')
 let sunset=false
 presets.forEach(button=>button.addEventListener('click',()=>sunset=false))
 function stop(){
  if(sunset)presets[clock<18?1:2].click()
  if(!flight)return
  flight=false;orbit.enabled=true;$('fly').setAttribute('aria-pressed',false)
 }
 $('fly').onclick=()=>{
  if(flight){stop();go(3);return}
  const startAtDusk=presets[1].getAttribute('aria-pressed')==='true'
  go(3);sunset=startAtDusk;flight=true;clock=0;orbit.enabled=false;$('fly').setAttribute('aria-pressed',true)
  $('hint').textContent=sunset?'Hoàng hôn đến đêm hoa đăng · Bấm Flycam để dừng':'Bay quanh phố cổ · Bấm Flycam để dừng'
 }
 for(const el of document.querySelectorAll('nav button,#trips button'))el.addEventListener('click',stop,true)
 $('float').onclick=()=>{
  if(trip.active()&&!$('auto').hidden&&$('auto').textContent==='Tạm dừng')$('auto').click()
  $('wish').showModal()
 }
 $('send').onclick=()=>{
  const msg=$('message').value.trim()
  $('wish').close();trip.release()
  if(msg)$('hint').textContent='✦ '+msg
  $('message').value=''
 }
 return {stop,tick(t){
  const dt=Math.min(.25,(t-last)*.001);last=t
  if(flight){
   clock+=dt
   if(sunset){
    twilight(T.MathUtils.smoothstep(clock,3,33))
    if(clock>=33)presets[2].click()
   }
   const u=(clock/70)%1
   camera.position.copy(route.getPointAt(u))
   const look=route.getPointAt((u+.09)%1)
   const k=T.MathUtils.smoothstep(Math.min(u,1-u),0,.18)
   camera.lookAt(2.45+(look.x*.61-2.45)*k,3.65, -13+(look.z*.61+7)*k)
  }
  if(enabled){
   const near=T.MathUtils.smoothstep(camera.position.z,4,43)
   tracks.forEach((a,i)=>{const target=(i?.12+.71*near:.62-.49*near)*(document.body.classList.contains('speaking')?.17:1);a.volume+=(target-a.volume)*(1-Math.exp(-dt*3))})
  }
 }}
}
