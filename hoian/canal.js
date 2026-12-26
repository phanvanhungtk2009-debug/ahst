import {bougainvillea} from './waterfront'
import {tiledPitch} from './ceramics'

// The east and west walks follow the local slopes of the OSM canal banks.
export const walkHouses=[[15.871,-4.78,7.51,1.633],[15.393,2.93,7.85,1.633],[14.975,9.64,5.57,1.633],[-7.17,-5.98,7.18,-1.495]]
export function embankment({frame,put,beam,lantern,pole,ball,foliage,bloom,light,glass}){
 const wood=0x613b2b,black=0x382720,brass=0xb78952,plaster=0xe9cb95
 let seed=159
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const choose=a=>a[Math.floor(rand()*a.length)]
 const vine=bougainvillea({put,beam,foliage,bloom},rand)
 function lamp(x,z){
  const trim=0x3e3832
  for(const [y,w,h] of [[1.33,.52,.1],[1.43,.408,.11],[1.63,.29,.35],[1.83,.21,.134],[2.99,.094,2.32],[3.89,.19,.092],[4.02,.245,.09],[4.129,.409,.051],[4.696,.49,.07],[4.78,.31,.1],[4.87,.15,.086]])put(x,y,z,w,h,w,trim,0,0,pole)
  put(x,4.975,z,.102,.13,.102,trim,0,0,ball)
  put(x,4.409,z,.314,.513,.314,0xffdf98,0,0,glass)
  for(const j of [-1,1])for(const f of [-1,1])beam([x+j*.157,4.112,z+f*.157],[x+j*.197,4.7,z+f*.197],.028,trim)
  light(x,4.413,z,0xffcd70)
 }
 for(const side of [-1,1]){
  const east=side===1
  frame(east?6.135:-2.493,0,east?1.6066:1.6462)
  const rock=[0x84735f,0x9e8266,0xb1967e,0x7e6753,0x948673]
  for(let k=0;k<43;k++){
   const x=k*.52-9.7
   for(let i=0;i<5;i++)put(x+.26*(i%2),.119+i*.221,side*.148,.514,.21,.193,choose(rock),0,rand()*.027)
   put(x,1.158,.084*side,.519,.181,.431,choose(rock))
   for(let i=0;i<11;i++)put(x,1.216,-side*(i*.346+.305),.513,.048,.339,choose(i<5?[0x9f7454,0xc08c69,0xaf7857,0xab785c]:rock))
  }
  lamp(east?-6.03:-6.4,-1.312*side)
  lamp(13.36,-.71*side)
  for(let k=0;k<5;k++){
   const z=(.36+.271*k)*side
   put(east?-4.28:1.72,1.12-.216*k,z,1.88, .23,.298,rock[k])
  }
 }
 // Narrow clinker-built boats moored to the two banks.
 for(const j of [-1,1]){
  frame(j<0?-.442:4.182,j<0?-4.216:-5.916,j<0?1.069:1.275)
  const hull=(u,h,s)=>[u*2.113,.213*u**4+h,s*(.505-.454*u*u)*(.72+h)]
  for(let i=0;i<24;i++){
   const u=i/12-1,v=u+1/12,m=(u+v)/2
   put(m*2.113,.213*m**4+.072,0,.18,.112,.829-.768*m*m,i%3?wood:0x7d5132,0,Math.atan(.404*m**3))
   for(let s of [-1,1]){
    for(let k=0;k<4;k++)beam(hull(u,.115+.084*k,s),hull(v,.115+.084*k,s),.096,[0x35251e,0x633d28,0x442a21,0x99653f][k])
    if(i%3===0)beam(hull(u,.088,s*.87),hull(u,.362,s*.91),.048,0x966441)
   }
  }
  for(let u of [-.72,-.39,.054,.38,.69])put(u*2.113,.322+.213*u**4,0,.208,.066,.98-.815*u*u,0xa47750)
  for(let s of [-1,1]){
   put(s*1.38,.847,.025,.038,1.053,.038,wood,0,0,pole)
   put(s*1.205,1.342,.025,.469,.034,.033,brass)
   lantern(s*1.039,.981,.025,0xffdd96)
  }
 }
 // The short shophouse row frames the view looking back toward the bridge.
 for(const [i,[x,z,w,a]] of walkHouses.entries()){
  frame(x,z,a)
  const tint=[0xdfa445,0xe7ae4e,0xdeb876,0xe4a543][i],h=i===2?5.03:i===0?8.45:7.72
  put(0,(h+1.21)*.5,-2.47,w,h-1.21,4.94,tint)
  put(0,1.35,.017,w,.27,.21,0x867360)
  for(const j of [-1,1]){
   for(let k=0;k<29;k++){
    const e=2.06*(1-Math.abs(k-14)/15)
    put(j*(w/2-.089),h+e/2,-4.854+.17*k,.177,e,.174,tint)
   }
   const y=h+1.07
   put(0,y-.114,-2.47+j*1.374,w+.41,.18,3.498,black,.614*j)
   tiledPitch(put,0,y,-2.47+j*1.374,w+.448,3.475,.614*j,()=>choose([0x984d2e,0x844832,0xa96740,0x995235]))
   for(const f of [-1,1])beam([w*.5*f,h+2.312,-2.47],[w*.5*f,h+.229,-2.47+j*2.831],.22,0x968775)
   put(j*w*.465,(h+1.21)/2,.117,.262,h-1.21,.24,tint)
  }
  put(0,h+2.219,-2.47,w+.27,.249,.308,0x847567)
  for(let k=-1;k<=1;k++){
   const u=k*w*.312
   for(let f=0;f<=(h>6?1:0);f++){
    const y=f?h-1.591:2.648
    put(u,y,.033,1.36,2.64,.126,0x251c18)
    for(let s of [-1,1]){
     put(u+s*.713,y,.111,.096,2.77,.18,wood)
     put(u+s*.911,y,.109,.331,2.63,.081,wood)
     for(let t=0;t<19;t++)put(u+s*.911,y-1.132+t*.127,.18,.314,.072,.059,0x4b3024,.33)
    }
    put(u,y+1.423,.124,1.84,.099,.356,plaster)
    if(f||k)for(let t=-4;t<=4;t++)put(u+.136*t,y,.143,.024,2.51,.055,wood)
    lantern(u+.65,y+1.063,.67,k?0xf44026:0xffdd96)
   }
  }
  if(h>6){
   put(0,4.654,.412,w+.079,.19,1.16,wood)
   for(let k=0;k<31;k++){
    const u=(k/30-.5)*w
    put(u,5.23,.899,.058,1.036,.068,wood)
    put(u,5.21,.899,.078,.51,.078,0x865139,0,0,ball)
   }
   put(0,5.751,.899,w+.12,.091,.133,wood)
   put(0,4.572,.52,w+.27,.135,1.63,black,.326)
   tiledPitch(put,0,4.657,.52,w+.34,1.65,.326,()=>choose([0xac6943,0x875239,0x904926]))
   vine(.59,4.782,1.245,1.31)
   vine(-2.21,4.55,1.216,.816)
  }
 }
 // A small lantern display under the shophouse eaves.
 frame(13.507,2.19,1.633)
 for(const j of [-1,1]){
  put(1.632*j,2.777,0,.094,3.113,.092,black)
  put(0,4.312,.552*j,3.834,.102,1.253,wood,j*.334)
  tiledPitch(put,0,4.363,.552*j,3.875,1.241,.334*j,()=>choose([0x925535,0xaa684a,0xaf7845]))
 }
 put(0,1.684,0,3.519,.92,1.16,wood)
 put(0,2.15,0,3.58,.126,1.32,black)
 for(let i=0;i<7;i++){
  const x=(i-3)*.493
  lantern(x,3.424+.143*Math.sin(i*4),.336,i%3?0xee4412:0xffdd96)
  put(x,3.867,.336,.014,.64,.014,black)
  put(x,2.283,.122,.445,.21,.512,brass,0,0,pole)
  put(x,2.431,.113,.343,.235,.367,choose([0xf57233,0xd23a27,0xe2993f]),0,0,ball)
 }
 // Lamp strings suspended over the promenade. Keep the centre of the canal clear.
 let last
 for(let k=0;k<5;k++){
  const z=7.04-k*3.47
  frame(6.457-.03575*z,z,-.051)
  const sag=t=>[(8.78-.026*z)*t,5.929-.727*Math.sin(t*Math.PI)+.23*Math.cos(k*3),0]
  for(let i=0;i<9;i++){
   beam(sag(i/9),sag((i+1)/9),.016,black)
   if(i>0){
    const [x,y]=sag(i/9)
    lantern(x,y-.379,0,choose([0xe45227,0xf7aa38,0xffdf98,0xd92759]))
   }
  }
  const end=[6.457-.03575*z,sag(0)[1],z]
  if(!k||k===4)put(0,(end[1]+1.2)/2,0,.048,end[1]-1.2,.048,wood,0,0,pole)
  frame()
  if(last)beam(last,end,.015,black)
  last=end
 }
 frame()
}
