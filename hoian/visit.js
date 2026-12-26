import {recipe} from './craft'
import {shops,insideShop,seat} from './shops'
import {at} from './sites'

export function visit({camera,orbit,go,free,batches,night,roomLight,displayTint,craft}){
 const el=id=>document.getElementById(id)
 const menu=el('workshops'),panel=el('shopping'),actions=el('samples'),label=el('sampleName')
 // The matching pair always shares one colour. Update the material uniform
 // directly, even if Three already uploaded instance data in a shadow pass.
 const selection=new Map(),finishes=new Map()
 for(const m of batches){
  const id=m.geometry.userData.tint
  if(!id)continue
  if(!finishes.has(id))finishes.set(id,new Set())
  finishes.get(id).add(m.material)
  m.getColorAt(0,m.material.color)
  m.instanceColor=null
 }
 let current=null,seated=false
 for(const [i,s] of shops.entries()){
  const button=document.createElement('button')
  button.dataset.shop=s.key
  const title=document.createElement('strong'),note=document.createElement('span')
  title.textContent=s.name
  note.textContent=recipe(s)[0]
  button.append(title,note)
  button.onclick=()=>{
   menu.close()
   go(s.view)
   document.querySelectorAll('aside button')[s.light].click()
   el('nextShop').focus({preventScroll:true})
  }
  el('addresses').append(button)
 }
 el('shopsBtn').onclick=el('nextShop').onclick=()=>menu.showModal()
 el('closeShops').onclick=()=>menu.close()
 el('toStreet').onclick=()=>{
  const s=current
  free.start(...at(s.site,0,3.89),s.site[2]-Math.PI/2,1.22,.12,1)
 }
 function colour(s,k){
  const [name,hex]=s.variants[k]
  selection.set(s,k)
  label.textContent=s.legend+' · '+name
  for(const [i,b] of Array.from(actions.children).entries())b.setAttribute('aria-pressed',i===k)
  if(s.view===21)displayTint.value.setHex(hex)
  for(const material of finishes.get(s.view))material.color.setHex(hex)
 }
 function selectShop(s){
  el('make').textContent=recipe(s)[0]
  el('make').onclick=()=>craft.open(s,selection.get(s)??0,k=>colour(s,k))
  actions.replaceChildren()
  el('shopTitle').textContent=s.name
  if(s.variants){
   for(const [k,[name,hex]] of s.variants.entries()){
    const b=document.createElement('button')
    b.style.setProperty('--paint','#'+hex.toString(16).padStart(6,'0'))
    b.title=name
    b.setAttribute('aria-label',s.legend+' màu '+name.toLocaleLowerCase('vi'))
    b.onclick=()=>colour(s,k)
    actions.append(b)
   }
   colour(s,selection.get(s)??0)
  }else{
   label.textContent=s.legend
   const b=document.createElement('button')
   b.id='sit'
   b.textContent='Ngồi ngắm phố'
   b.onclick=()=>{
    const sit=!seated
    go(s.view)
    if(!sit)return
    seated=true
    b.textContent='Đứng dậy'
    camera.position.set(seat[0],2.534,seat[1])
    const [x,z]=at(s.site,-.201,.28)
    orbit.target.set(x,1.916,z).sub(camera.position).setLength(.08).add(camera.position)
    camera.fov=camera.aspect<1?88:66
    camera.updateProjectionMatrix()
    orbit.update()
   }
   actions.append(b)
  }
 }
 function reset(){
  seated=false
  if(el('sit'))el('sit').textContent='Ngồi ngắm phố'
 }
 function update(){
  const s=(free.active()||orbit.enabled)&&insideShop(camera.position)
  if(s!==current){
   current=s
   panel.hidden=!s
   document.body.classList.toggle('inShop',!!s)
   if(s)selectShop(s)
  }
  if(s?.view===21){
   roomLight.color.setHex(0xffcb86).lerp(displayTint.value,.18+night.value*.28)
  }else roomLight.color.setHex(0xffcb86)
 }
 return {update,reset}
}
