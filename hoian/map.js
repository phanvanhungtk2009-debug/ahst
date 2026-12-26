import {shops} from './shops'
import {at} from './sites'
import {kiosks} from './lanes'
import {landing} from './waterfront'
import {walls} from './sites'
import {stages,route,blocks,roads} from './itinerary'
import {retain,lots} from './oldtown'
import * as T from 'three'
import data from './osm.json'
export const recordings=['HA_GUIDE_0','HA_GUIDE_1','HA_GUIDE_2','HA_GUIDE_3','HA_GUIDE_4','HA_GUIDE_5','HA_GUIDE_6','HA_GUIDE_7']
export const places=[
 ['Chùa Cầu',-10,-13.95,.077,'Chùa Cầu còn được gọi là Lai Viễn Kiều. Cầu gắn với cộng đồng thương nhân Nhật Bản ở Hội An. Hãy nhìn lên mái ngói để thấy những chi tiết trang trí bằng gốm.'],
 ['Trần Phú',29,-11,.06,'Nhà phố truyền thống thường hẹp ngang và sâu. Gian ngoài là nơi buôn bán, còn sân trời đưa ánh sáng vào bên trong.'],
 ['Sông Hoài',12,23,.86,'Từ bờ sông Hoài, hãy hình dung Hội An khi còn là thương cảng sầm uất, nơi thuyền buôn từ nhiều vùng đến trao đổi hàng hóa.'],
 ['Tấn Ký',196.12,49.12,1.57,'Nhà cổ trên đường Nguyễn Thái Học. Tìm đôi mắt cửa phía dưới biển hiệu.',4],
 ['Phúc Kiến',492.5,-42,-1.48,'Lối vào Hội quán Phúc Kiến trên đường Trần Phú. Qua cổng giữa để ngắm sân.',6],
 ['Chợ Hội An',567.9,-49.45,1.66,'Mặt chợ phía Trần Phú. Đi giữa hai dãy sạp, qua đôi quang gánh bên tay phải.',7],
 ['Bạch Đằng',...landing,'Dọc bờ sông Hoài có dãy nhà vàng và thuyền gỗ. Chọn Hoàng hôn để xem ánh đèn phản chiếu trên nền đá ướt.',2],
 ['Chợ đêm',-8.27,142.09,-1.465,'Chợ đêm Nguyễn Hoàng ở bờ An Hội. Chọn Đêm để ngắm hai dãy sạp đèn lồng rồi đi về phía sông Hoài.',-1],
 ['Dãy cửa tiệm',...at(shops[1].site,0,3.89),shops[1].site[2]-Math.PI/2,'Trên đường Trần Phú, đi thẳng vào tiệm may. Bên trái là tiệm đèn lồng, bên phải là quán cà phê. Cả ba đều là không gian minh họa.',-1]
]
export function mapUI(camera,free,trip,follow){
 const $=id=>document.getElementById(id)
 const sheet=$('atlas'),mini=$('mini'),full=$('fullmap')
 const base=document.createElement('canvas');base.width=2610;base.height=1074
 const g=base.getContext('2d')
 g.scale(3,3);g.translate(215,150);g.fillStyle='#28636b';g.fillRect(-215,-150,870,358)
 function line(p){g.beginPath();p.forEach(([x,z])=>g.lineTo(x,z))}
 g.fillStyle='#decda6'
 for(const ring of data.land){line(ring);g.fill()}
 g.fillStyle='#ac8965'
 for(const [id] of data.houses.filter(retain)){
  if(id==='632362940')continue
  line(blocks[id][0]);g.closePath();g.fill()
 }
 for(const [x,z,w,d,a] of [...walls,...lots,...kiosks]){
  g.save();g.translate(x,z);g.rotate(a);g.fillRect(-w/2,-d/2,w,d);g.restore()
 }
 g.lineCap='round';g.strokeStyle='#fff1cf'
 for(const [,,w,,p] of roads){line(p);g.lineWidth=w;g.stroke()}
 line(route);g.strokeStyle='#a64720';g.lineWidth=2.3;g.setLineDash([4,2]);g.stroke();g.setLineDash([])
 line(data.axis);g.strokeStyle='#ac4430';g.lineWidth=5;g.stroke()
 const choose=$('mapStage')
 stages.forEach((s,i)=>choose.add(new Option((i+1)+' · '+s.name,i)))
 $('startStage').onclick=()=>{sheet.close();follow(stages[Number(choose.value)].begin,true)}
 const v=new T.Vector3()
 function draw(el,large){
  const c=el.getContext('2d'),w=el.width,h=el.height,x=camera.position.x,z=camera.position.z
  const scale=large?w/870:w/128,cx=large?220:x,cz=large?29:z
  const px=u=>w/2+(u-cx)*scale,py=u=>h/2+(u-cz)*scale
  c.fillStyle='#17393c';c.fillRect(0,0,w,h)
  c.drawImage(base,px(-215),py(-150),870*scale,358*scale)
  if(large||trip.walking()){
   const k=Number(large?choose.value:$('stage').value)
   c.beginPath()
   stages[k].path.forEach(([a,b],i)=>i?c.lineTo(px(a),py(b)):c.moveTo(px(a),py(b)))
   c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fff0c1';c.lineWidth=11;c.stroke()
   c.strokeStyle='#ba4619';c.lineWidth=6;c.stroke()
  }
  c.font='bold '+(large?30:19)+'px system-ui';c.textAlign='center'
  for(const [i,[name,u,y]] of places.entries()){
   c.fillStyle='#ae4523';c.beginPath();c.arc(px(u),py(y),large?10:7,0,7);c.fill()
   c.lineWidth=5;c.strokeStyle='#fff1cc';c.fillStyle='#372820'
   const tx=px(u)+(large?[-75,70,-76,0,-54,55,0,0,30][i]:0),ty=py(y)+([2,3,5,6,7].includes(i)?37:-24)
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
  $('listen').hidden=$('listen').nextElementSibling.hidden=places[i][5]===-1
  $('visit').textContent='Đến '+places[i][0]
  document.querySelectorAll('#places button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 }
 places.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);$('places').append(b)})
 full.onclick=e=>{
  const r=full.getBoundingClientRect(),x=(e.clientX-r.left)*870/r.width-215,z=(e.clientY-r.top)*358/r.height-150
  const distances=places.map(([,u,v])=>Math.hypot(u-x,v-z))
  if(Math.min(...distances)<36)select(distances.indexOf(Math.min(...distances)))
 }
 function open(){
  choose.value=trip.walking()?$('stage').value:'0'
  sheet.showModal();draw(full,true)
  const d=places.map(([,x,z])=>Math.hypot(x-camera.position.x,z-camera.position.z))
  select(d.indexOf(Math.min(...d)))
 }
 $('mapbtn').onclick=open;$('locate').onclick=open
 $('visit').onclick=()=>{sheet.close();free.start(...places[selected].slice(1,4))}
 $('listen').onclick=async()=>{
  if(track)return silence()
  track=new Audio(sources[places[selected][5]??selected]);track.onended=silence;$('listen').textContent='Dừng đọc'
  try{await track.play()}catch{silence();$('listen').textContent='Thử lại'}
 }
 $('closemap').onclick=()=>sheet.close();sheet.onclose=silence
 let last=-200
 return t=>{
  if(t-last<90)return
  last=t
  if(sheet.open)draw(full,true)
  if(free.active()||trip.walking())draw(mini,false)
 }
}
