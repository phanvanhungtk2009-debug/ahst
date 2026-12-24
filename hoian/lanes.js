import {at} from './sites'

// Metre offsets along the mapped road axes. Leave the La Hối junction open.
const silks=[-4.09,102.79,Math.atan2(39.3,-4.18)]
const produce=[580.47,-51.05,Math.atan2(75.72,7.09)]
const promenade=[40.5,113.8,Math.atan2(-11.01,-44.59)]
export const marketPaths=[silks,produce,promenade]
const shops=[]
for(const side of [-1,1]){
 for(const u of [7,12.25,17.5,23.3,28.6,34,45,50.2])shops.push([silks,u,side*3.93])
}
for(const u of [7,12,18,23,28,33.5,38.5,44,55.5,61,67])shops.push([produce,u,3.61])
for(const u of [7,14.3,27,34])shops.push([promenade,u,-4.12])
export const kiosks=shops.map(([site,u,v])=>[...at(site,u,v),4.24,2.21,site[2]])
export const merchants=shops.flatMap(([site,u,v],i)=>i%3===1?[]:[[...at(site,u-.57,v-.22*Math.sign(v)),Math.sign(v)*Math.PI/2-site[2]]])
export function lanes({frame,put,pole,beam,ball,foliage,light,lantern,shade,festoon,flowers}){
 const palette=[0xed442a,0xffb638,0xdf2253,0xffd496,0x29b59c,0xf67221,0x934090]
 const awning=[0x96452d,0x486d67,0xc67c28,0x773441,0x344845]
 const wood=0x523222,bamboo=0xa06535
 function silk(x,y,z,c,w,t){
  put(x,y,z,w,t,w,c,0,0,shade)
  for(const j of [-1,1])put(x,y+j*t*.49,z,w*.38,.036,w*.38,bamboo,0,0,pole)
  put(x,y-t*.5-.078,z,.034,.15,.034,0xb32e17,0,0,pole)
 }
 for(const [k,[site,u,v]] of shops.entries()){
  const [x,z]=at(site,u,v),s=Math.sign(v)
  frame(x,z,site[2]+(s>0?Math.PI:0))
  const color=awning[k%5],h=3.94+.083*(k%4)
  for(const j of [-1,1]){
   put(j*2.04,2.551,0,.083,2.72,.089,wood)
   for(const m of [-1,1])put(j*2.04,2.48,m,.079,2.57,.079,wood)
   put(0,h-.21,j*.63,4.49,.079,1.38,color,j*.32)
   put(0,h-.44,j*1.29,4.47,.156,.062,color)
   put(0,h-.51,j*1.29,4.47,.041,.073,0xdcb166)
  }
  for(const y of [1.54,2.18,2.86,3.44])put(0,y,-.87,4.13,.077,.32,bamboo)
  put(0,2.39,-1.05,4.14,2.31,.06,wood)
  put(0,1.69,.86,4.21,.88,.52,wood)
  put(0,2.15,.86,4.35,.064,.62,bamboo)
  for(let i=-9;i<=9;i++)put(i*.219,1.71,1.13,.163,.78,.04,i%2?0x835031:0x694026)
  if(site===silks){
   for(let i=0;i<9;i++){
    const cx=(i-4)*.438
    for(let l=0;l<3;l++)silk(cx,1.829+.633*l,-.57,palette[(i+3*l+2*k)%7],.27+(i+l)%3*.057,.38+.084*((i+k)%2))
    if(i%2===0){
     const y=3.08-.104*((i/2+k)%3)
     beam([cx,h-.23,1.14],[cx,y,1.14],.016,wood)
     silk(cx,y,1.14,palette[(k+i)%7],.48,.6)
     light(cx,y,1.14,0xff9734)
    }
   }
  }else{
   for(let n=-2;n<=2;n++){
    const x=.81*n
    put(x,2.21,.85,.72,.142,.6,0xb77e41,0,0,pole)
    for(let f=0;f<14;f++){
     const a=f*2.4,r=.073*Math.sqrt(f)
     put(x+r*Math.cos(a),2.44-r*.61,.84+r*Math.sin(a),.172,.172,.16,[0xe8aa1d,0xa9b731,0xc53922,0x83a72f][(n+k+2)%4],0,0,ball)
    }
   }
   for(const j of [-1,1])lantern(j*1.61,3.09,1.15,k%2?0xffc858:0xff4921)
  }
 }
 frame(...silks)
 for(let i=0;i<7;i++){
  const x=5.53+i*7.21
  for(const j of [-1,1])put(x,3.25,j*3.31,.077,4.1,.077,wood,0,0,pole)
  festoon([x,5.3,-3.31],[x,5.3,3.31],7,.78)
 }
 function tree(x,z,k){
  frame(x,z,.41*k)
  put(0,1.461,0,.98,.52,.98,0x65564c,0,0,pole)
  put(0,1.733,0,1.07,.09,1.07,0xac9270,0,0,pole)
  beam([0,1.73,0],[.156,3.65,0],.165,wood)
  for(let b=0;b<5;b++){
   const a=b*2.4,x=Math.sin(a)*1.16,z=Math.cos(a)*1.16,y=4.06+.38*Math.sin(k+2*b)
   beam([.13,3.19,0],[x,y,z],.072,wood)
   put(x,y,z,1.61,1.15,1.54,0x314222,0,0,ball)
   for(let i=0;i<148;i++){
    const f=i*2.4,l=.58+.39*Math.sin(f*.19)
    put(x+l*Math.sin(f),y+.51*Math.sin(i*7),z+l*Math.cos(f),.28,.28,.49,[0x324d25,0x90a744,0x618736,0x749332][(i+k)%4],i,b,foliage,f)
   }
  }
  if(k%2)flowers(.33,1.94,0)
 }
 for(const [i,u] of [4,17,29,41].entries())tree(...at(promenade,u,4.6),i)
 for(const [i,u] of [4,17,29,47,54,73].entries())tree(...at(produce,u,-3.58),i)
 // Lamps follow the bend on Bạch Đằng. Skip access roads to the piers.
 for(const [i,[x,z]] of [[391,115],[407,115],[428,113],[446,112],[465,110],[481,108],[498,106],[514,104],[537,101],[552,99],[572,97],[589,94]].entries()){
  tree(x,z,i)
  frame(x-4,z,-.1)
  put(0,2.7,0,.098,3.04,.098,0x293831,0,0,pole)
  beam([-.6,4.16,0],[.6,4.16,0],.059,0x293831)
  for(const j of [-1,1])lantern(j*.53,3.81,0,i%2?0xf13728:0xffc654)
 }
}
