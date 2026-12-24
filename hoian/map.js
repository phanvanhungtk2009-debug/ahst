import * as T from 'three'
import data from './osm.json'
export const recordings=['HA_GUIDE_0','HA_GUIDE_1','HA_GUIDE_2','HA_GUIDE_3','HA_GUIDE_4','HA_GUIDE_5','HA_GUIDE_6','HA_GUIDE_7']
export const places=[
 ['Chùa Cầu',-10,-13.95,.077,'Chùa Cầu còn được gọi là Lai Viễn Kiều. Cầu gắn với cộng đồng thương nhân Nhật Bản ở Hội An. Hãy nhìn lên mái ngói để thấy những chi tiết trang trí bằng gốm.'],
 ['Trần Phú',29,-11,.06,'Nhà phố truyền thống thường hẹp ngang và sâu. Gian ngoài là nơi buôn bán, còn sân trời đưa ánh sáng vào bên trong.'],
 ['Sông Hoài',12,23,.86,'Từ bờ sông Hoài, hãy hình dung Hội An khi còn là thương cảng sầm uất, nơi thuyền buôn từ nhiều vùng đến trao đổi hàng hóa.']
]
export function mapUI(camera,free){
 const $=id=>document.getElementById(id)
 const sheet=$('atlas'),mini=$('mini'),full=$('fullmap')
 const base=document.createElement('canvas');base.width=1545;base.height=1074
 const g=base.getContext('2d')
 g.scale(3,3);g.translate(215,150);g.fillStyle='#28636b';g.fillRect(-215,-150,515,358)
 function line(p){g.beginPath();p.forEach(([x,z])=>g.lineTo(x,z))}
 g.fillStyle='#decda6'
 for(const ring of data.land){line(ring);g.fill()}
 g.fillStyle='#ac8965'
 for(const [,x,z,w,d,a] of data.houses){
  g.save();g.translate(x,z);g.rotate(a);g.fillRect(-w/2,-d/2,w,d);g.restore()
 }
 g.lineCap='round';g.strokeStyle='#fff1cf'
 for(const [,,w,,p] of data.roads){line(p);g.lineWidth=w;g.stroke()}
 line(data.axis);g.strokeStyle='#ac4430';g.lineWidth=5;g.stroke()
 const v=new T.Vector3()
 function draw(el,large){
  const c=el.getContext('2d'),w=el.width,h=el.height,x=camera.position.x,z=camera.position.z
  const scale=large?w/515:w/128,cx=large?42.5:x,cz=large?29:z
  const px=u=>w/2+(u-cx)*scale,py=u=>h/2+(u-cz)*scale
  c.fillStyle='#17393c';c.fillRect(0,0,w,h)
  c.drawImage(base,px(-215),py(-150),515*scale,358*scale)
  c.font='bold '+(large?24:19)+'px system-ui';c.textAlign='center'
  for(const [i,[name,u,y]] of places.entries()){
   c.fillStyle='#ae4523';c.beginPath();c.arc(px(u),py(y),large?10:7,0,7);c.fill()
   c.lineWidth=5;c.strokeStyle='#fff1cc';c.fillStyle='#372820'
   const tx=px(u)+(large?[-67,60,-74][i]:0),ty=py(y)+(i===2?31:-18)
   c.strokeText(name,tx,ty);c.fillText(name,tx,ty)
  }
  camera.getWorldDirection(v);c.save();c.translate(px(x),py(z));c.rotate(Math.atan2(v.z,v.x))
  c.beginPath();c.moveTo(21,0);c.lineTo(-13,-13);c.lineTo(-6,0);c.lineTo(-13,13);c.closePath()
  c.strokeStyle='white';c.lineWidth=5;c.stroke();c.fillStyle='#0156bc';c.fill();c.restore()
  c.fillStyle='#162d29';c.fillText('↑ B',w-31,30)
 }
 let selected=0,track=null
 const sources=recordings
 function silence(){track?.pause();track=null;$('listen').textContent='Nghe thử'}
 function select(i){
  silence();selected=i;$('note').textContent=places[i][4]
  $('visit').textContent='Đến '+places[i][0]
  document.querySelectorAll('#places button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 }
 places.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);$('places').append(b)})
 full.onclick=e=>{
  const r=full.getBoundingClientRect(),x=(e.clientX-r.left)*515/r.width-215,z=(e.clientY-r.top)*358/r.height-150
  const distances=places.map(([,u,v])=>Math.hypot(u-x,v-z))
  if(Math.min(...distances)<36)select(distances.indexOf(Math.min(...distances)))
 }
 function open(){
  sheet.showModal();draw(full,true)
  const d=places.map(([,x,z])=>Math.hypot(x-camera.position.x,z-camera.position.z))
  select(d.indexOf(Math.min(...d)))
 }
 $('mapbtn').onclick=open;$('locate').onclick=open
 $('visit').onclick=()=>{sheet.close();free.start(...places[selected].slice(1,4))}
 $('listen').onclick=async()=>{
  if(track)return silence()
  track=new Audio(sources[selected]);track.onended=silence;$('listen').textContent='Dừng đọc'
  try{await track.play()}catch{silence();$('listen').textContent='Thử lại'}
 }
 $('closemap').onclick=()=>sheet.close();sheet.onclose=silence
 let last=-200
 return t=>{
  if(t-last<90)return
  last=t
  if(sheet.open)draw(full,true)
  if(free.active())draw(mini,false)
 }
}
