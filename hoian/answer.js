import {stories,references} from './stories'

// A small supervised multiclass linear classifier with word, bigram and
// character features. Fit on first use, entirely in the visitor's browser.
function normalize(text){
 return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d')
  .replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()
}
function features(q){
 const words=q.split(' ').filter(w=>!['minh','toi','nhe','vay','nao','la','tai','xin','gi','cua','o','ve','nay','muon','biet','duoc','vui','long','co','ban','mot','cai','do','cac','hay','ke','them','chut'].includes(w))
 const x=new Map()
 for(let i=0;i<words.length;i++){
  const w=words[i]
  x.set(w,1)
  if(i)x.set(words[i-1]+' '+w,1.55)
  const s='_'+w+'_'
  for(let j=0;j<s.length-2;j++)x.set('#'+s.slice(j,j+3),.22)
 }
 return x
}
function classifier(){
 const examples=[],docs=new Map(),n=stories.length
 const weights=stories.map(()=>new Map())
 stories.forEach(([,,, ,list],label)=>{
  for(const sentence of list.split('|')){
   const x=features(normalize(sentence))
   for(const f of x.keys())docs.set(f,1+(docs.get(f)||0))
   examples.push([x,label])
  }
 })
 function encode(x){
  let size=0
  for(const [f,v] of x){
   const a=v*(1+Math.log((1+examples.length)/(1+(docs.get(f)||0))))
   x.set(f,a);size+=a*a
  }
  for(const [f,v] of x)x.set(f,v/Math.sqrt(size))
  return x
 }
 function scores(x){
  return weights.map(w=>{
   let y=0
   for(const [f,v] of x)y+=v*(w.get(f)||0)
   return y
  })
 }
 examples.forEach(([x])=>encode(x))
 // Hinge loss on the correct class against its highest scoring rival.
 for(let epoch=0;epoch<12;epoch++)for(const [x,label] of examples){
  const y=scores(x),good=y[label]
  y[label]=-Infinity
  const rival=y.indexOf(Math.max(...y)),loss=1-good+y[rival]
  if(loss<=.001)continue
  for(const [f,v] of x){
   const d=Math.min(.5,loss/2)*v
   weights[label].set(f,(weights[label].get(f)||0)+d)
   weights[rival].set(f,(weights[rival].get(f)||0)-d)
  }
 }
 return q=>scores(encode(features(q)))
}
let predict
const mainTopic={0:2,1:9,2:10,3:0,4:10,5:12,6:15,7:13,8:5,9:13,10:10,11:12,12:14,13:14,14:11,15:7,16:8,17:23,18:25,19:26,20:25,21:27,22:28,23:29,24:30,25:31}
function reply(i){
 const [title,view,ref,text]=stories[i]
 return {title,text,view,reference:references[ref]}
}
export function answer(message,view){
 const q=normalize(message.slice(0,260))
 if(/\b(gia ve|gia tien|gia bao|bao gia|ve vao|ve tham|mua ve|tam bao nhieu|bao nhieu tien|gio (mo|dong|ban)|may gio|luc nao mo|hom nay|ngay mai|thoi tiet|nhiet do|du bao|dat phong|dat cho|so dien thoai|lich (le|bieu)|mo cua|dong cua|chi phi|bao nhieu dong|dang mo|mien phi|co mat phi|cho o|khach san|mua ve|mat bao nhieu tien|tam dong|phu thu)\b/.test(q)){
  return {text:'Mình chưa có thông tin cập nhật về giá, lịch, dịch vụ hoặc thời tiết. Bạn nên kiểm tra với điểm tham quan trước khi đi.',reference:references[1]}
 }
 if(/\b(bao xa|bao nhieu met|khoang cach|may cay so|bao nhieu km)\b/.test(q)){
  const fromGate=/phu(o)?c kien/.test(q),toMarket=/\bcho\b/.test(q)
  if(fromGate||toMarket)return {title:'Dọc Trần Phú',view:toMarket?16:15,text:'Theo tim đường Trần Phú trong mô hình, từ đầu đông Chùa Cầu đến lối vào Phúc Kiến khoảng 480 m, rồi đi thêm khoảng 77 m tới trước chợ. Các khoảng cách này chỉ dùng để tham quan 3D.'}
 }
 if(/^(o day|day la cho nao|day la noi nao|minh o dau|vi tri hien tai|day la dau|toi dang o dau|minh dang o dau|cho nay|gioi thieu (diem|cho) nay|noi nay co gi|day la gi|ke them|con gi nua|o do co gi|co gi dac biet|no o dau|o dau|dia chi|diem nay co gi|o day co gi|diem nay|noi nay)$/.test(q))return reply(mainTopic[view]??0)
 if(view===15&&/^(o day |o do |ho |noi nay |hoi quan )?tho ai$/.test(q)){
  return {...reply(7),reference:references[1],text:'Hội quán thờ Thiên Hậu Thánh Mẫu. Theo tín ngưỡng dân gian, bà che chở cho người đi biển. Với những thương nhân từng vượt biển đến Hội An, lời cầu bình an gắn liền với mỗi chuyến đi xa.'}
 }
 if(view===0&&/^(o day |o do |ho |noi nay )?tho ai$/.test(q))return reply(3)
 if(view===0&&/^(xay (dung )?(khi nao|nam nao)|ai xay|co ten (khac )?la gi)$/.test(q))return reply(2)
 if(/\b(bao nhieu tuoi|bao nhieu nam|co tu bao gio)\b/.test(q)&&(/tan k[iy]/.test(q)||view===8&&!q.includes('cau')))return reply(5)
 if(/^(cam on|cam on an|cam on ban|thanks)$/.test(q))return {text:'Rất vui được đồng hành cùng bạn. Bạn muốn ghé đâu tiếp theo?'}
 predict??=classifier()
 const scores=predict(q)
 const best=Math.max(...scores),index=scores.indexOf(best)
 if(best>.41)return reply(index)
 return {text:'Mình chưa đủ thông tin để trả lời câu này. Bạn thử hỏi về Chùa Cầu, nhà Tấn Ký, Hội quán Phúc Kiến, chợ hoặc cách tham quan nhé.'}
}
