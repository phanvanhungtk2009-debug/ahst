import {recordings} from './map'
import captions from './captions.json'

// view, recording, prompt for the visitor
const stops=[
 [7,3,'Giàn hoa giấy'],[0,0,'Mái Chùa Cầu'],[1,1,'Cửa hiệu Trần Phú'],
 [8,4,'Đôi mắt cửa'],[14,5,'Khoảng sân đón nắng'],[15,6,'Đầu mái cong'],[16,7,'Đôi quang gánh'],[2,2,'Thuyền trên sông']
]
const words=[
 'Cầu do các thương nhân Nhật Bản xây dựng. Nhìn lên mái ngói, bạn sẽ thấy những chi tiết trang trí bằng gốm.',
 'Bạn đang ở phố Trần Phú. Hãy nhìn những ngôi nhà hẹp ngang, sâu bên trong. Mặt tiền dùng để buôn bán, còn sân trời đưa ánh sáng vào nhà.',
 'Trước mặt bạn là sông Hoài. Ngày xưa, Hội An là một thương cảng sầm uất. Thuyền buôn từ nhiều nơi đến đây trao đổi hàng hóa.',
 ...captions
]
export function guidedTour(go,views,traffic,camera,orbit){
 const $=id=>document.getElementById(id)
 const audio=new Audio(),select=$('chapter'),launch=$('guide'),play=$('speak'),next=$('nextStop')
 let index=-1,version=0,album={}
 const key='hoian.photo-tour.1'
 try{album=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
 function updateAlbum(){
  const n=stops.filter((_,i)=>album[i]).length
  $('collection').textContent='Ảnh '+n+'/'+stops.length
  $('task').textContent=(album[index]?'✓ Đã lưu ảnh · ':'Chụp thử · ')+stops[index][2]
 }
 $('collection').onclick=()=>{
  audio.pause()
  const grid=$('prints');grid.replaceChildren()
  stops.forEach(([view],i)=>{
   const el=document.createElement('button')
   if(album[i]){
    const img=document.createElement('img')
    img.src=album[i];img.alt=''
    el.append(img)
   }
   el.append(document.createTextNode((i+1)+'. '+views[view][0]))
   el.onclick=()=>{$('book').close();visit(i)}
   grid.append(el)
  })
  $('book').showModal()
 }
 $('closeBook').onclick=()=>$('book').close()
 function save(canvas){
  if(index<0)return
  const mini=document.createElement('canvas')
  mini.width=268;mini.height=168
  const scale=Math.max(268/canvas.width,168/canvas.height)
  const w=canvas.width*scale,h=canvas.height*scale
  mini.getContext('2d').drawImage(canvas,(268-w)/2,(168-h)/2,w,h)
  album[index]=mini.toDataURL('image/jpeg',.8)
  updateAlbum()
  try{localStorage.setItem(key,JSON.stringify(album))}catch{$('task').textContent='Ảnh chỉ lưu trong phiên này'}
 }
 function status(){
  traffic.talking=!audio.paused&&!audio.ended&&index>=0
  document.body.classList.toggle('speaking',traffic.talking)
  play.textContent=audio.ended?'Nghe lại':audio.paused?'Nghe tiếp':'Tạm dừng'
 }
 audio.onplay=audio.onpause=audio.onended=status
 async function start(){
  const token=version
  try{await audio.play()}catch{
   if(token===version&&index>=0){status();play.textContent='Thử phát lại'}
  }
 }
 function anchor(){
  traffic.host=null
  if(index<0||stops[index][0]<7)return
  // Anchor An to the paving at the left of the initial shot.
  const p=camera.position,dir=orbit.target.clone().sub(p)
  dir.y=0;dir.normalize()
  const dist=camera.aspect<1?2.14:3.08
  const offset=Math.min(2.03,.66*dist*Math.tan(camera.fov*Math.PI/360)*camera.aspect)
  const x=p.x+dir.x*dist+dir.z*offset,z=p.z+dir.z*dist-dir.x*offset
  traffic.host={x,z,y:1.245,yaw:Math.atan2(z-p.z,p.x-x),scale:.93}
 }
 function visit(i){
  version++;audio.pause();index=i
  document.body.classList.add('guided')
  const [view,id]=stops[i]
  go(view)
  fold(false)
  $('byline').textContent='An  ·  Hướng dẫn viên ảo'+(view===14?'  ·  Cảnh minh họa':'')
  select.selectedIndex=i
  $('speech').textContent=words[id]
  $('previousStop').disabled=i===0
  next.textContent=i===stops.length-1?'Kết thúc':'Tiếp →'
  audio.src=recordings[id]
  $('progress').value=0
  anchor();updateAlbum();start()
 }
 function close(){
  if(index<0)return
  version++;index=-1;audio.pause();traffic.host=null;traffic.talking=false
  document.body.classList.remove('guided','photo','speaking')
  launch.focus()
 }
 stops.forEach(([v],i)=>select.add(new Option((i+1)+' / '+stops.length+'   '+views[v][0],i)))
 select.onchange=()=>visit(select.selectedIndex)
 function fold(small){
  $('narrator').classList.toggle('compact',small)
  $('fold').textContent=small?'＋':'−'
  $('fold').setAttribute('aria-label',small?'Hiện lời dẫn':'Thu gọn lời dẫn')
 }
 $('fold').onclick=()=>fold(!$('narrator').classList.contains('compact'))
 launch.onclick=()=>visit(0)
 $('endGuide').onclick=close
 $('previousStop').onclick=()=>{if(index>0)visit(index-1)}
 next.onclick=()=>index===stops.length-1?close():visit(index+1)
 play.onclick=()=>audio.paused?start():audio.pause()
 audio.ontimeupdate=()=>{$('progress').value=audio.currentTime/(audio.duration||1)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()})
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]'))close()
 })
 return {save,anchor,close,pause:()=>audio.pause()}
}
