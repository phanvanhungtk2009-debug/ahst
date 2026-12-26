import {makeBench,clamp} from './bench'
import {makePiece} from './making'

const lessons=[
 ['Làm đèn lồng','#lam-den-long','Đèn lụa đã lên đèn',[
  ['Uốn nan tre','Chọn dáng đèn rồi mở đều các nan quanh trục.','Mở khung',['Tròn','Quả trám']],
  ['Bọc lụa','Chọn màu lụa và căng vải quanh khung tre.','Căng lụa'],
  ['Kết tua rua','Chọn màu chỉ và buộc tua vào đế đèn.','Buộc tua',['Chỉ son','Chỉ vàng']],
  ['Thắp sáng','Thử ánh đèn xuyên qua lớp lụa.','Bật đèn',['Cam ấm','Vàng nhạt']]
 ]],
 ['May áo dài','#may-ao-dai','Áo dài đã hoàn thành',[
  ['Đo và ráp thân áo','Chọn lụa rồi ôm đường may theo eo.','Ráp thân'],
  ['May hai tà','Chọn độ dài và buông hai tà từ đường xẻ.','May tà',['Dài','Lửng']],
  ['Tra tay và dựng cổ','Chọn kiểu tay áo rồi ghép với thân.','Tra tay',['Tay dài','Tay lỡ']],
  ['Thêu hoa','Thêu từng cụm hoa dọc theo tà lụa.','Thêu hoa',['Hoa lớn','Hoa nhỏ']]
 ]],
 ['Pha cà phê phin','#pha-ca-phe','Cà phê đã sẵn sàng',[
  ['Đong cà phê','Chọn kiểu uống rồi cho cà phê xay vào phin.','Đong bột',['Sữa đặc','Đen']],
  ['Đặt nắp gài','Chọn phin rồi ép nhẹ để dàn đều bột.','Gài nắp',['Inox','Màu đồng']],
  ['Ủ và châm nước','Rót một ít cho bột nở rồi châm thêm nước nóng.','Rót nước',['Chậm','Nhanh']],
  ['Hứng từng giọt','Chọn lượng cà phê, chờ nhỏ giọt rồi nhấc phin.','Chờ pha',['Ly nhỏ','Ly đầy']]
 ]]
]
export const recipe=s=>lessons[s.view-21]
export function workshop(renderer,studio){
 const el=id=>document.getElementById(id)
 const panel=el('craft'),slider=el('finishStep'),start=el('work'),options=el('swatches')
 let bench,piece,shop,lesson,step,choices,apply,auto,spin,drag,last=0
 const stage=el('turnPiece')
 function controls(){
  const done=step===4
  el('how').hidden=done;el('souvenir').hidden=!done
  el('stageLabel').textContent=done?'Hoàn tất':'Bước '+(step+1)+' / 4'
  for(const [i,o] of Array.from(el('fourSteps').children).entries())o.className=i<step?'past':i===step?'now':''
  const data=lesson[3][step]
  el('stepTitle').textContent=done?lesson[2]:data[0]
  el('instruction').textContent=done?'Kéo ngang để ngắm thành phẩm từ các phía.':data[1]
  options.replaceChildren()
  if(done){el('saveWork').focus({preventScroll:true});return}
  start.textContent=data[2]+' →'
  start.disabled=false
  slider.value=0;slider.disabled=false
  slider.setAttribute('aria-label',data[0])
  function select(i){
   choices[step]=i
   for(const [k,o] of Array.from(options.children).entries())o.setAttribute('aria-pressed',k===i)
  }
  const palette=data[3]||shop.variants.map(x=>x[0])
  palette.forEach((name,i)=>{
   const o=document.createElement('button')
   o.textContent=name
   if(!data[3])o.style.setProperty('--dye','#'+shop.variants[i][1].toString(16).padStart(6,'0'))
   o.onclick=()=>select(i)
   options.append(o)
  })
  select(choices[step])
  start.focus({preventScroll:true})
 }
 function next(){
  auto=null
  step++
  if(step===4){
   el('tryOn').hidden=!shop.variants
   if(shop.variants){
    apply(choices[shop.view===21?1:0])
    studio.complete(shop,choices)
    el('tryOn').textContent=shop.view===21?'Cầm đèn':'Mặc thử'
   }
  }
  controls()
 }
 // Commit only on release. Holding a pointer beyond the right edge
 // must not skip the following step when the slider returns to zero.
 // A single touch tap on Chromium can emit click without change.
 slider.onclick=slider.onchange=()=>{if(slider.valueAsNumber===100&&!auto&&step<4)next()}
 start.onclick=()=>{
  if(step>=4||auto)return
  const ms=shop.view===23?[1800,1600,choices[2]?1700:3200,5300][step]:1800
  auto={from:slider.valueAsNumber/100,ms:matchMedia('(prefers-reduced-motion:reduce)').matches?1:ms}
  start.disabled=slider.disabled=true
  for(const o of options.children)o.disabled=true
 }
 stage.onpointerdown=e=>{
  drag={x:e.clientX,angle:spin}
  stage.setPointerCapture(e.pointerId)
 }
 stage.onpointermove=e=>{if(drag)spin=drag.angle+(e.clientX-drag.x)*.012}
 stage.onlostpointercapture=()=>drag=null
 stage.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')spin+=e.key==='ArrowLeft'?-.2:.2
 }
 panel.onkeydown=e=>e.stopPropagation()
 el('again').onclick=()=>{step=spin=0;controls()}
 function open(s,colour,onFinish){
  if(panel.open)return
  shop=s;apply=onFinish;lesson=recipe(s)
  bench=makeBench();piece=makePiece(bench,s)
  choices=[0,0,0,0]
  if(s.variants)choices[s.view===21?1:0]=colour
  step=spin=0;auto=drag=null
  el('craftName').textContent=lesson[0]
  panel.showModal()
  controls()
 }
 function close(){
  if(!panel.open)return
  panel.close()
  bench.dispose()
  bench=piece=auto=drag=null
  renderer.shadowMap.needsUpdate=true
 }
 panel.oncancel=e=>{e.preventDefault();close()}
 el('backShop').onclick=close
 el('tryOn').onclick=()=>{close();studio.open()}
 function draw(t,photo=false){
  if(!panel.open)return false
  last=t
  if(auto){
   auto.begin??=t
   const v=clamp(auto.from+(t-auto.begin)/auto.ms)
   slider.value=Math.min(99,100*v)
   if(v>=1)next()
  }
  const progress=step===4?4:step+slider.valueAsNumber/100
  const [tilt,height,y,angle]=piece(progress,choices,t*.001)
  const top=photo?0:el('craftBar').offsetHeight
  const side=!photo&&matchMedia('(max-height:510px) and (min-width:560px)').matches
  const bottom=photo||side?0:innerHeight-el('recipe').getBoundingClientRect().top
  bench.frame(renderer,top,bottom,tilt,height,y,angle+spin,side)
  return true
 }
 el('saveWork').onclick=()=>{
  draw(last,true)
  const a=document.createElement('a')
  a.href=renderer.domElement.toDataURL('image/jpeg',.96)
  a.download='Hoi-An-'+lesson[1].slice(1)+'.jpg'
  a.click()
  draw(last)
 }
 return {open,close,draw,active:()=>panel.open}
}
