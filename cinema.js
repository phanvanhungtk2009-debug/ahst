import * as T from 'three'
export function cinema(c,enter,show){
 const $=id=>document.getElementById(id)
 const tracks=['river','fire','water'].map(k=>new Audio(['RIVER_MP3','FIRE_MP3','WATER_MP3'][['river','fire','water'].indexOf(k)]))
 tracks[0].loop=true
 let enabled=false,epoch=null,playing=0
 function setSound(on){
  enabled=on
  $('sound').classList.toggle('on',on)
  $('sound').setAttribute('aria-pressed',on)
  $('sound').title=on?'Tắt âm thanh':'Bật âm thanh'
  $('sound').querySelector('line').style.display=on?'none':''
  if(on){
   tracks.forEach((a,i)=>{a.volume=i?.58:.54})
   tracks[0].play().catch(()=>setSound(false))
  }else tracks.forEach(a=>a.pause())
  playing=0
 }
 $('sound').onclick=()=>setSound(!enabled)
 const path=new T.CatmullRomCurve3([[5,44,112],[-4,18,83],[22,5,57],[46,8,40],[62,12,31],[78,13,30],[89,17,40],[95,28,72]].map(v=>new T.Vector3(...v)))
 const focus=new T.CatmullRomCurve3([[0,9,0],[11,10,0],[37,10,0],[60,13,0],[69,14,0],[70,14,0],[63,12,0],[31,10,0]].map(v=>new T.Vector3(...v)))
 function stop(){
  if(epoch===null)return
  epoch=null;document.body.classList.remove('film');show('');enter(0)
 }
 $('film').onclick=()=>{
  if(epoch!==null)return stop()
  enter(0);c.fov=44;c.updateProjectionMatrix();show('');epoch=performance.now();document.body.classList.add('film')
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
 return (ms,mode,age)=>{
  if(epoch!==null){
   let d=Math.max(0,(ms-epoch)/1000)
   if(d>=24)stop()
   else{
    if(d>=9&&d<23){mode='play';age=d-9}
    let t=d/24,target=focus.getPoint(t)
    c.position.copy(path.getPoint(t)).sub(target).multiplyScalar(Math.max(1,Math.min(2.1,.88/c.aspect))).add(target)
    c.lookAt(target);$('progress').style.width=(t*100)+'%'
   }
  }
  let n=enabled&&mode?(mode==='water'||age>=7?2:1):0
  if(playing!==n){
   if(playing)tracks[playing].pause()
   if(n){tracks[n].currentTime=Math.max(0,age%7);tracks[n].play().catch(()=>{})}
   playing=n
  }
  return [epoch!==null,mode,age]
 }
}
