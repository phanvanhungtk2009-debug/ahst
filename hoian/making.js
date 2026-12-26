import * as T from 'three'
import {clamp,ease} from './bench'

const tau=Math.PI*2
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,i/n))

// Thread grain, woven borders, six-petal blossoms and climbing branches.
// Light and dark threads take their dye from the shop's selected fabric.
function brocade(b,plain=false,dye='#ded6c7'){
 const map=b.texture((c,w,h)=>{
  c.fillStyle=dye;c.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=3){
   c.fillStyle=i%2?'#fff3':'#180d071c';c.fillRect(i,0,1,h)
   c.fillRect(0,i,w,1)
  }
  c.strokeStyle='#fff2c6';c.lineWidth=2
  for(const y of [16,25,h-16,h-25]){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  if(plain)return
  for(let i=0;i<5;i++){
   c.save();c.translate(i*w/5+58,i%2?196:353)
   c.rotate(-.6);c.beginPath();c.moveTo(-22,98);c.bezierCurveTo(73,31,-26,1,21,-113);c.stroke()
   for(let j=0;j<5;j++){
    c.save();c.translate(j%2?30:-8,j*41-101);c.rotate(j)
    c.fillStyle='#ffdc85'
    for(let k=0;k<6;k++){
     c.rotate(tau/6);c.beginPath();c.ellipse(0,11,5,10,0,0,tau);c.fill()
    }
    c.fillStyle='#a94f2d';c.beginPath();c.arc(0,0,4,0,tau);c.fill()
    c.restore()
   }
   c.restore()
  }
 })
 return b.material(0xffffff,{side:T.DoubleSide,roughness:.4,map,bumpMap:map,bumpScale:.003})
}
// Sweep the fabric over the ribs, one longitudinal strip at a time.
function wrap(mesh,t){
 const g=mesh.geometry
 g.setDrawRange(0,Math.floor(clamp(t)*80)*g.index.count/80)
 mesh.visible=t>0
}
function lantern(b,shop){
 const {root,brass,wood,ebony,group,lathe,line,ring,disc,ball,contact,warm}=b
 const fabrics=shop.variants.map(([,hex])=>{
  const m=brocade(b,false,'#'+hex.toString(16).padStart(6,'0'))
  m.emissiveMap=m.map
  return m
 })
 const frame=group(root),silk=fabrics[0],bamboo=b.material(0xefba6d)
 const bodies=seq(2,n=>{
  const a=group(frame)
  const curve=seq(33,i=>{
   const v=i/32
   const r=.145+Math.pow(Math.sin(v*Math.PI),.68)*(n?.49+.62*(v-.5):.692)
   return [r,.58+v*1.51]
  })
  for(const t of seq(20,(_,v)=>v*tau))line(a,bamboo,curve.map(([r,y])=>[r*Math.sin(t),y,r*Math.cos(t)]),.014,32)
  const shell=lathe(a,silk,curve.map(([r,y])=>[r+.009,y]))
  for(const [r,y] of curve){
   if(y>.68&&y<1.99)continue
   ring(a,brass,0,y,0,r+.009,.012)
  }
  return {a,shell}
 })
 for(const y of [.55,2.12]){
  disc(root,ebony,0,y,0,.174,.086)
  for(const h of [-.036,.036])ring(root,brass,0,y+h,0,.176,.012)
  disc(root,brass,0,y+(y>1?.061:-.061),0,.107,.039)
 }
 const hook=ring(root,brass,0,2.24,0,.071,.015);hook.rotation.x=0
 disc(root,wood,0,3.5,0,.008,2.4)
 const bulb=b.material(0xffc679,{emissive:0xffad43})
 ball(root,bulb,0,1.3,0,.105,.167,.105)
 disc(root,wood,0,.877,0,.021,.695)
 const tassel=group(root,0,.475,0)
 ball(tassel,brass,0,-.047,0,.049)
 const knot=b.material(0xbb251b,{roughness:.61})
 for(const theta of seq(28,(_,v)=>v*tau)){
  const x=Math.sin(theta),z=Math.cos(theta)
  line(tassel,knot,[[0,-.069,0],[.04*x,-.12,.04*z],[.06*x,-.365+x*.012,.06*z]],.009,6)
 }
 ring(tassel,brass,0,-.159,0,.044,.01)
 contact(root,0,0,0,2.74,1.72)
 return (p,c,time)=>{
  for(const [i,{a,shell}] of bodies.entries()){
   a.visible=i===c[0]
   wrap(shell,p-1)
  }
  frame.scale.x=frame.scale.z=.42+.58*ease(p)
  const fabric=fabrics[c[1]]
  bodies[c[0]].shell.material=fabric
  knot.color.setHex(c[2]?0xe7b044:0xae1815)
  tassel.scale.setScalar(ease(p-2))
  tassel.visible=p>2
  tassel.rotation.z=.14*Math.sin(time*2.7)
  const light=ease(p-3)
  fabric.emissive.setHex(c[3]?0xfff3cb:0xffbe76)
  fabric.emissiveIntensity=light*(.64+.045*Math.sin(3*time))
  warm.color.setHex(c[3]?0xffdb99:0xff8034)
  warm.intensity=light*1.61
  bulb.emissiveIntensity=light*2
  return [.13,2.69,1.23,.26*Math.sin(time*.7)-clamp(p-1)*2.95]
 }
}

// The front and back skirts are separate strips. Each hangs from the waist
// seam, opening at the sides to reveal the ivory trousers beneath.
function dress(b,shop){
 const {root,group,put,brass,wood,ebony,disc,lathe,ball,line,ring,contact}=b
 const silk=brocade(b,true)
 const mannequin=b.material(0xbba78b,{roughness:.92})
 const pearl=b.material(0xffe3bc,{roughness:.3,metalness:.25})
 disc(root,ebony,0,.052,0,.45,.1,.49);ring(root,brass,0,.091,0,.433,.012)
 disc(root,brass,0,1,0,.026,1.92)
 contact(root,0,0,0,1.67,1.19)
 const outline=[[.25,1.15],[.26,1.26],[.241,1.35],[.19,1.49],[.21,1.61],[.248,1.73],[.248,1.82],[.262,1.91],[.225,1.95],[.105,2],[.091,2.12],[.001,2.13]]
 lathe(root,mannequin,outline).scale.set(.967,1,.723)
 ball(root,brass,0,2.152,0,.068,.073,.068)
 const tunic=lathe(root,silk,outline.slice(0,-2).concat([[.097,2.012]]))
 tunic.scale.z=.75
 const collar=group(root,0,2.005)
 disc(collar,silk,0,.048,0,.106,.101,.112).scale.z=.85
 ring(collar,brass,0,.095,0,.106,.006).scale.z=.85
 const sleeves=[],tails=[],seams=group(root),embroidery=group(root)
 const thread=b.material(0xffc870,{metalness:.5,roughness:.53})
 for(const s of [-1,1]){
  const arm=group(root,s*.215,1.888)
  arm.rotation.z=s*.314
  ball(arm,silk,0,0,0,.098,.074,.112)
  lathe(arm,silk,[[.071,-.749],[.068,-.515],[.083,-.32],[.092,-.19],[.098,0]]).scale.z=1.09
  for(const y of [-.747,-.728])ring(arm,thread,0,y,0,.071,.004).scale.z=1.09
  sleeves.push(arm)
  lathe(root,pearl,[[.111,.139],[.127,.31],[.108,.75],[.126,1.19],[.099,1.27]],.112*s,0,0).scale.z=1.14
  const skirt=group(root,0,1.255)
  skirt.rotation.y=s<0?Math.PI:0
  tails.push(skirt)
  const g=new T.PlaneGeometry(1,1,32,27),pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const u=2*pos.getX(i),v=.5-pos.getY(i)
   const theta=u*(1.578-.375*v)
   pos.setXYZ(i,Math.sin(theta)*(.265+v*.084),-v*(1.014+.013*Math.cos(u*13)),Math.cos(theta)*(.196+.052*v)+.014*v*Math.cos(13*u)+.022*v)
  }
  g.computeVertexNormals();put(skirt,g,silk)
  line(skirt,thread,seq(33,i=>[0,1,2].map(k=>pos.array[(27*33+i)*3+k])),.004,38)
 }
 const path=[[.012,2.065,.091],[.022,2.01,.089],[.123,1.96,.101],[.203,1.882,.139],[.24,1.789,.05],[.206,1.609,.057],[.19,1.462,.044]]
 line(seams,brass,path,.005)
 for(const [x,y,z] of path)ball(seams,pearl,x,y,z,.014)
 // Little clusters of raised gold-thread flowers across the silk.
 const sprigs=seq(11,i=>{
  const y=i<7?.435+i*.121:1.57+(i-7)*.097
  const x=i<7?-.035+.127*Math.cos(i*.38):-.103
  const z=i<7?.269-i*.009:.161
  const flower=group(embroidery,x,y,z)
  flower.rotation.z=i*.91
  for(let k=0;k<6;k++){
   const a=k*tau/6
   ball(flower,k%2?pearl:thread,Math.sin(a)*.025,Math.cos(a)*.025,0,.012,.027,.007).rotation.z=-a
  }
  ball(flower,brass,0,0,.008,.013)
  return flower
 })
 const tape=group(root,0,1.52)
 ring(tape,pearl,0,0,0,.358,.014)
 for(let i=0;i<42;i++)disc(tape,i%5?ebony:brass,.358*Math.cos(i*tau/42),0,.358*Math.sin(i*tau/42),.004,.031)
 return (p,c,time)=>{
  silk.color.setHex(shop.variants[c[0]][1])
  tape.visible=p<1;tape.position.y=1.91-.48*ease(p)
  tape.scale.set(1-.41*ease(p),1,.86-.41*ease(p))
  const length=c[1]?.812:1
  for(const a of tails)a.scale.y=length*(.32+.68*ease(p-1))
  wrap(tunic,.28+.72*ease(p))
  for(const a of sleeves){
   a.visible=p>2
   a.scale.y=(c[2]?.7:1)*ease(p-2)
   a.rotation.z=Math.sign(a.position.x)*(.291+.32*(1-ease(p-2)))
  }
  collar.visible=seams.visible=p>2;collar.scale.y=ease(p-2)
  for(const [i,m] of sprigs.entries()){
   const size=ease((p-3)*12-i)
   m.visible=size>0&&(!c[3]||i<7)
   m.scale.setScalar(size*(c[3]?.62:1))
   if(i<7)m.position.y=1.255+length*(.435+i*.121-1.255)
  }
  return [.079,2.55,1.11,.215*Math.sin(time*.65)-.09]
 }
}

function coffee(b){
 const {root,group,disc,ring,lathe,contact,line,material,brass,ball}=b
 const porcelain=material(0xf2e6ce,{roughness:.26}),cobalt=material(0x12476a)
 const steel=material(0xbec2c0,{metalness:.93,roughness:.215,side:T.DoubleSide})
 const glass=material(0xdfede9,{opacity:.19,transparent:true,roughness:.09,metalness:.34,depthWrite:false})
 const dark=material(0x361709,{roughness:.22})
 const water=material(0xafdbed,{transparent:true,opacity:.66,roughness:.12,metalness:.5})
 const foam=material(0xb26729)
 lathe(root,porcelain,[[0,.026],[.54,.026],[.84,.137],[.852,.163],[.807,.162],[.502,.075],[0,.075]])
 for(const r of [.791,.826])ring(root,cobalt,0,.155,0,r,.009)
 contact(root,0,0,0,2.9,2.9)
 const cup=group(root,0,.076)
 lathe(cup,glass,[[.01,0],[.358,0],[.38,.048],[.447,.972],[.452,1.003],[.425,1.003],[.401,.958],[.346,.095],[.01,.092]]).castShadow=false
 for(const [y,r] of [[.04,.37],[1,.434]])ring(cup,porcelain,0,y,0,r,.014)
 line(cup,glass,[[.416,.843,0],[.665,.809,0],[.705,.488,0],[.379,.23,0]],.058)
 const milk=disc(cup,porcelain,0,.177,0,.348,.184,.336)
 const liquid=group(cup),pool=disc(liquid,dark,0,.5,0,.395,1,.344)
 disc(liquid,foam,0,.997,0,.389,.018)
 seq(48,(i,v)=>ball(liquid,i%3?dark:porcelain,.357*Math.sin(tau*v),1.008,.357*Math.cos(tau*v),.004+(i%6)*.0037))
 const phin=group(root,0,1.093)
 disc(phin,steel,0,.022,0,.585,.045)
 ring(phin,steel,0,.041,0,.576,.015)
 lathe(phin,steel,[[.365,.036],[.45,.59],[.464,.603],[.47,.629],[.431,.623],[.354,.047]])
 ring(phin,steel,0,.62,0,.465,.017)
 line(phin,steel,[[-.414,.508,0],[-.62,.457,0],[-.616,.305,0],[-.401,.247,0]],.038)
 function holes(a,y){
  for(let k=1;k<=4;k++)seq(k*9,(_,t)=>disc(a,0x211511,.075*k*Math.cos(t*tau),y,.075*k*Math.sin(t*tau),.013,.004))
 }
 holes(phin,.046)
 const ground=disc(phin,0x361b0e,0,.15,0,.382,.207,.35)
 const press=group(phin)
 disc(press,steel,0,0,0,.385,.031)
 holes(press,.017)
 disc(press,brass,0,.067,0,.032,.123)
 ball(press,brass,0,.147,0,.061,.043,.061)
 const scoop=group(root)
 ball(scoop,steel,0,0,0,.199,.08,.249)
 ball(scoop,0x482310,0,.044,0,.179,.075,.228)
 line(scoop,steel,[[.114,.011,0],[.38,.05,0],[.94,.152,0]],.038)
 const powder=seq(68,()=>ball(root,0x492210,0,0,0,.013))
 const spout=group(root)
 line(spout,steel,[[0,0,0],[.18,.08,0],[.73,-.165,0],[.939,0,0]],.071)
 ball(spout,steel,.99,.136,0,.279,.507,.35)
 const stream=disc(root,water,0,1.91,0,.027,1)
 const bloom=disc(phin,0x69351a,0,.293,0,.37,.024)
 const drip=seq(3,()=>ball(root,dark,0,0,0,.021,.044,.021))
 const steam=seq(4,(i,v)=>line(root,material(0xffebd5,{opacity:.18,transparent:true,depthWrite:false}),seq(12,(j,t)=>[.05*Math.sin(6*t+v*14),t*.48,.043*Math.cos(t*6)]),.009))
 return (p,c,time)=>{
  const base=c[0]?.083:.269
  milk.visible=!c[0]
  const fill=ease(p-3)
  liquid.visible=p>3
  liquid.scale.y=.002+fill*((c[3]?.84:.668)-base)
  liquid.position.y=base
  pool.material.color.setHex(c[0]?0x321406:0x622708)
  const level=liquid.scale.y+base+.076
  ground.scale.y=.08+.92*ease(p);ground.position.y=.047+.104*ground.scale.y
  scoop.visible=p<1;scoop.rotation.z=.18+ease(p)*1.05
  scoop.position.set(.325-.2*ease(p)+ease((p-.8)*5),2.026,0)
  powder.forEach((bean,i)=>{
   bean.visible=p>.02&&p<.93
   bean.position.set(.105*Math.cos(5*i),1.41+.62*((i/68+p*4)%1),.111*Math.sin(14*i))
  })
  press.position.y=.274+.67*(1-ease(p-1))
  press.visible=p>=1
  steel.color.setHex(c[1]?0xe5a568:0xc5cacc)
  spout.visible=p>=2&&p<3
  spout.position.set(.09+.11*Math.cos(12*p),2.245,.09*Math.sin(12*p))
  stream.visible=p>2&&p<3
  bloom.visible=p>2
  bloom.position.y=.31+.247*ease(p-2)*(1-fill)
  stream.scale.y=2.25-1.093-bloom.position.y
  stream.position.set(spout.position.x,2.25-stream.scale.y/2,spout.position.z)
  const lift=ease((p-3.8)*5)
  root.position.x=.69*lift
  phin.position.set(-1.48*ease(lift*1.68),1.093-1.087*ease((lift-.57)/.43)+Math.sin(lift*Math.PI)*.27,0)
  bloom.scale.x=bloom.scale.z=1+.097*ease(p-2)*(1-fill)
  drip.forEach((m,i)=>{
   m.visible=p>=3&&p<3.812
   m.position.set(.142*(i-1),1.073-(1.073-level)*Math.pow((i/3+time*(c[2]?2.8:1.7))%1,2),.091*Math.sin(i))
  })
  steam.forEach((m,i)=>{
   m.visible=p>2.14
   m.rotation.y=time*1.27+i*3.7
   m.position.set((i-1.5)*.099,(lift>.5?level:1.67)+.09+.049*Math.sin(i+time*3),0)
   m.material.opacity=.101+.063*Math.sin(i+time*3)
  })
  return [.47+.18*Math.sin(Math.PI*clamp(p/3))-.135*ease(p-3),2.75-.54*lift,1.063-.48*lift,.23]
 }
}
export function makePiece(b,shop){
 return [lantern,dress,coffee][shop.view-21](b,shop)
}
