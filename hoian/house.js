import {salon} from './courtyard'
import {upperGallery,stair,rise} from './upstairs'
// A walkable interpretation of a two-storey riverside trading house.
const a=.414,c=Math.cos(a),s=Math.sin(a)
export const door=(u,v)=>[106+c*(u-4.1)-s*v,64+s*(u-4.1)+c*v]
export function houseLocal(x,z){return [c*(x-106)+s*(z-64)+4.1,c*(z-64)-s*(x-106)]}
export function houseFloor(x,z,height=1.43){
 const [u,v]=houseLocal(x,z),w=Math.abs(u)
 if(w>4.82||v>2.2||v< -8.1)return
 const t=(stair.front-v)/stair.run
 if(u>2.14&&t>=0&&t<=1){
  if(u<2.59||u>3.99)return null
  return rise(t)
 }
 if(height>4.29){
  if(w>4.14||v>1.59||v< -7.02)return null
  if(Math.abs(v)<.37&&w>.68)return null
  if(v< -1.45&&v> -6.48&&u>1.86&&t<0)return null
  if(Math.abs(w-2.51)<.45&&Math.abs(v+.64)<.45)return null
  if(u< -1.95&&v< -2&&v> -5.29)return null
  for(const q of [-.92,-3.87,-6.82])if(Math.abs(w-1.78)<.33&&Math.abs(v-q)<.33)return null
  return stair.high
 }
 if(v>1.45)return
 if(v>-.48)return w<.62?1.43-.21*Math.max(0,v/1.45):v>.42&&w>1.69?1.22:null
 if(v< -6.66||u< -3.56||u>4.13||u< -1.18&&v< -2.2&&v> -4.72)return null
 if(u>2.14&&v< -5.9)return null
 if(Math.abs(w-1.65)<.41&&(Math.abs(v+1.5)<.43||Math.abs(v+5.5)<.43))return null
 return stair.low
}
export function tradingHouse({put,beam,lantern,pole,ball,glass}){
 const timber=0x522c1b,dark=0x311c17,brass=0xe3aa4d,wash=0xf2bf59,ivory=0xe4cfaa
 const p=(x,...args)=>put(x-4.1,...args)
 salon({p,ball,pole})
 upperGallery({p,beam,pole,ball,glass,lantern})
 p(0,2.91,-7.85,9.6,3.18,.25,wash)
 p(0,4.17,-.13,2,.45,.26,wash)
 for(let i=-9;i<=9;i++)for(let j=0;j<16;j++)
  p(i*.5,1.32,-.25-j*.5,.494,.22,.494,[0x975338,0xb97349,0xa75a3e][Math.abs(i*5+j*7)%3])

 for(const j of [-1,1]){
  p(j*4.65,2.9,-4,.3,3.1,8,wash)
  p(j*2.87,2.9,-.14,3.86,3.11,.28,wash)
  p(j*4.29,2.1,-4,.21,1.4,7.8,timber)
  for(const z of [-1.5,-5.5]){
   p(j*1.65,2.89,z,.26,3,.26,timber,0,0,pole)
   for(const y of [1.59,3.98])p(j*1.65,y,z,.38,.22,.38,brass,0,0,pole)
   if(j<0)p(-1.21,4.11,z,6.72,.29,.32,timber)
   p(j*1.65,3.89,z,.8,.14,.36,dark)
   for(const f of [-1,1])beam([-4.1+j*1.65,3.62,z],[-4.1+j*1.65+f*.77,4.09,z],.115,timber)
  }
  p(j*1.65,4.06,-4,.21,.22,7.95,timber)
  lantern(-4.1+j*1.08,3.58,-3.55,0xff6425)
  if(j===1)continue
  for(const z of [-2.59,-4.31]){
   p(j*2.36,1.92,z,1.55,.13,.49,dark)
   p(j*2.36,2.27,z+(z<-3?-.2:.2),1.52,.61,.09,timber)
   for(const f of [-1,1])p(j*2.36+f*.62,1.67,z,.1,.5,.36,timber)
  }
  p(j*2.36,2.17,-3.45,1.83,.12,.89,timber)
  for(const f of [-1,1]){
   p(j*2.36+f*.72,1.8,-3.45,.12,.75,.68,dark)
   p(j*2.36+f*.42,2.3,-3.45,.134,.135,.134,ivory,0,0,pole)
  }
  p(j*2.36,2.37,-3.45,.34,.28,.31,0x338581,0,0,ball)
  p(j*2.36,2.51,-3.45,.2,.08,.2,brass,0,0,pole)
  for(let i=0;i<3;i++){
   const x=j*(2.06+i*.87)
   p(x,2.88,-7.66,.83,2.84,.14,dark)
   p(x,2.9,-7.55,.67,2.16,.05,0xffb350,0,0,glass)
   for(let k=-2;k<=2;k++)p(x+.129*k,2.9,-7.49,.041,2.32,.04,timber)
   for(let k=-4;k<=4;k++)p(x,2.9+.24*k,-7.48,.75,.035,.04,timber)
  }
  for(let k=0;k<4;k++){
   p(j*4.07,1.57+.68*k,-4,.71,.09,6.25,timber)
   for(let n=0;n<9;n++){
    const z=-1.4-.64*n,y=1.8+.68*k,glaze=[ivory,0x477977,0xc9723b][(k+n)%3]
    p(j*4,y,z,.34,.4,.34,glaze,0,0,ball)
    p(j*4,y+.2,z,.135,.17,.135,glaze,0,0,pole)
    p(j*4,y+.29,z,.178,.042,.178,brass,0,0,pole)
    p(j*4,y,z,.352,.036,.352,0x204e6c,0,0,pole)
   }
  }
 }
 p(0,2.84,-7.63,3.32,2.86,.18,dark)
 for(let i=-1;i<=1;i++){
  p(i*.94,2.99,-7.49,.84,1.74,.09,brass)
  p(i*.94,2.99,-7.41,.76,1.66,.08,0x932819)
  for(let k=-2;k<=2;k++)p(i*.94,3+k*.26,-7.35,.17,.17,.045,brass,0,.785)
 }
 p(0,2.09,-7.13,3.29,.16,.84,timber)
 for(const j of [-1,1]){
  p(j*1.39,1.73,-7.13,.18,.69,.55,dark)
  p(j*1.21,2.52,-7.1,.42,.73,.42,0x4c8580,0,0,ball)
  for(let h of [2.22,2.52,2.99])p(j*1.21,h,-7.1,h===2.52?.43:.28,.049,h===2.52?.43:.28,brass,0,0,pole)
  p(j*1.21,2.88,-7.1,.2,.21,.2,0x4c8580,0,0,pole)
  for(let k=-2;k<=2;k++){
   const x=j*1.21+.16*k,y=3.44+.14*Math.cos(2*k)
   beam([-4.1+j*1.21,2.98,-7.1],[-4.1+x,y,-7.1],.017,0x375328)
   for(let n=0;n<6;n++)p(x+.072*Math.sin(n),y+.074*Math.cos(n),-7.08,.109,.105,.074,0xf34254,0,0,ball)
   p(x,y,-7.03,.083,.083,.05,brass,0,0,ball)
  }
  lantern(-4.1+j*1.37,3.46,-6.71,0xffbe51)
 }
}
