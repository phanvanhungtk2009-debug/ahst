import {answer} from './answer'
const labels={0:'Chùa Cầu',1:'Trần Phú',2:'Sông Hoài',3:'Toàn cảnh',6:'Nhà cổ',7:'Phố hoa giấy',8:'Tấn Ký',11:'Mái ngói',13:'Đèn lồng',14:'Sân trời',15:'Phúc Kiến',16:'Chợ Hội An',17:'Bến Bạch Đằng',18:'Áo dài bên hiên',19:'Kiệt nhỏ Trần Phú',20:'Quạt lụa',21:'Tiệm đèn lồng',22:'Tiệm may',23:'Quán cà phê',24:'Chợ đêm',25:'Giếng sân trời'}
const prompts={0:'Cầu thờ ai?',1:'Vì sao nhà hẹp ngang?',2:'Cách thả hoa đăng?',8:'Mắt cửa có ý nghĩa gì?',15:'Hội quán thờ ai?',16:'Chợ nằm ở đâu?',17:'Cách dạo bến?'}
export function chat({guided,go,getView}){
 const $=id=>document.getElementById(id)
 const dialog=$('chat'),log=$('conversation'),input=$('question'),quick=$('suggestions')
 let view,context
 function bubble(text,visitor=false){
  const item=document.createElement('div')
  item.className=visitor?'visitor':'anReply'
  item.textContent=text;log.append(item)
  return item
 }
 function suggestions(){
  quick.replaceChildren()
  for(const question of [prompts[context]||'Ở đây có gì?',context===0?'Tấn Ký ở đâu?':'Ai xây Chùa Cầu?',context===16?'Đi thuyền thế nào?':'Đường đến chợ?']){
   const b=document.createElement('button')
   b.type='button';b.textContent=question;b.onclick=()=>send(question);quick.append(b)
  }
 }
 function send(text){
  if(!text.trim())return
  bubble(text.trim(),true)
  const result=answer(text,context)
  const item=bubble(result.text)
  if(result.reference){
   const a=document.createElement('a')
   a.textContent=result.reference[0]+' ↗'
   a.href=result.reference[1];a.rel='noopener noreferrer';a.target='_blank'
   item.append(a)
  }
  if(result.view!=null){
   const place=result.view
   context=place
   const b=document.createElement('button')
   b.textContent='Đến '+labels[place]+' →'
   b.onclick=()=>{
    dialog.close()
    guided.close()
    if(place===6)$('ground').click()
    else if(place===17)document.querySelector('#spots button:last-child').click()
    else if(place===24)$('marketBtn').click()
    else go(place)
   }
   item.append(b)
  }
  input.value=''
  suggestions()
  log.scrollTop=log.scrollHeight
 }
 $('ask').onclick=()=>{
  guided.pause()
  const here=getView()
  if(here!==view){
   context=view=here
   log.replaceChildren()
   bubble('Mình là An. Bạn muốn tìm hiểu gì về '+(labels[here]||'phố Hội')+'?')
  }
  suggestions()
  dialog.showModal()
  log.scrollTop=log.scrollHeight
 }
 $('closeChat').onclick=()=>dialog.close()
 $('askForm').onsubmit=e=>{e.preventDefault();send(input.value)}
}
