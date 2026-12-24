// Local x follows the straight section of the north bank in the OSM water polygon.
// The houses' proportions and finishes are a study of the riverfront at dusk.
import * as T from 'three'
import {at} from './sites'

export const bank=[280.14,108.99,Math.atan2(7.49,88.13)]
export const along=(u,v)=>at(bank,u,v)
export const landing=[...along(1.8,-1.22),bank[2]-.075]
export const frontage=[
 // left, width, eaves height, balcony, distance from quay
 [4,10.4,5.27,false,12.1],[14.4,10.2,8.07,true,12.02],
 [24.6,9.8,5.28,false,11.92],[34.4,7.7,7.51,true,11.83],
 [42.1,7.62,5.19,false,11.66],[49.72,9,7.32,true,11.54],
 [58.72,9.24,5.68,false,11.43],[75.1,6.71,6.95,true,11.23],[81.81,6.1,5.1,false,11.22]
].map(([u,w,h,b,d])=>[u,w,h,b,d+2.8])
export const shopLots=frontage.map(([start,w,,,d])=>[...along(start+w/2,-d-4.55),w,9.1,bank[2]])
export function waterfront({frame,put,beam,light,foliage,glass,pole,ball,gable,box,shade}){
 frame(...bank)
 const dark=0x31211c,wood=0x613620,edge=0x856247,plaster=0xd6b98f
 let seed=49517
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const choose=a=>a[Math.floor(rand()*a.length)]
 const clay=[0x534035,0x854c33,0x7f5945,0x63443b,0x674f44,0x49372c]
 const colors=[0xf32b24,0xffb02f,0x25c0c7,0xffc365,0xeb2718,0xff7528]
 function lamp(u,y,z,c,k=1){
  put(u,y,z,.58*k,.71*k,.58*k,c,0,0,shade)
  light(u,y,z,c)
  for(const j of [-1,1])put(u,y+j*.353*k,z,.184*k,.068*k,.184*k,dark,0,0,pole)
  put(u,y-.49*k,z,.018,.25*k,.018,dark)
  put(u,y-.607*k,z,.049,.184*k,.049,0xa12f24,0,0,pole)
  put(u,y-.53*k,z,.058,.042,.058,0xf29447,0,0,pole)
 }
 function roof(x,w,y,z,run,rise,both,detail){
  const len=Math.hypot(run,rise),a=Math.atan2(rise,run)
  for(const j of both?[-1,1]:[1]){
   const mid=z-run+j*run/2
   put(x,y+rise/2,mid,w,.17,len,dark,a*j)
   const count=Math.round(w/.223)
   for(let l=0;l<count;l++){
    const u=x-w/2+(l+.5)*w/count
    put(u,y+.11+rise/2,mid,.182,len,.182,choose(clay),Math.PI/2+j*a,0,pole)
    if(j===1){
     put(u,y+.11,z,.171,.064,.171,0xab9581,Math.PI/2,0,pole)
     if(detail)for(let t=.22;t<len;t+=.49)
      put(u,y+.117+t*Math.sin(a),z-t*Math.cos(a),.191,.036,.191,choose(clay),Math.PI/2+a,0,pole)
    }
   }
   for(const f of [-1,1])put(x+f*(w/2-.075),y+.14+rise/2,mid,.18,.29,len+.06,0x948478,j*a)
  }
  put(x,y-.105,z-.06,w+.035,.17,.196,edge)
  put(x,y+rise+.18,z-run,w+.07,.25,.35,0x655042)
  for(let u=x-w*.5+.25;u<x+w*.5;u+=.48)
   put(u,y+.035,z-.53,.127,.16,1.03,wood,a*.63)
 }
 function window(u,y,z,w,h,lit){
  put(u,y,z+.07,w+.17,h+.2,.17,dark)
  put(u,y,z+.16,w-.12,h-.12,.036,lit?0xd9803a:0x1e2223,0,0,lit?glass:box)
  for(let k=-3;k<=3;k++)put(u+k*w*.13,y,z+.21,.043,h,.058,dark)
  for(const j of [-1,1]){
   put(u,y+j*h*.26,z+.21,w,.055,.066,wood)
   put(u,y+j*(h*.5+.13),z+.129,w+.38,.12,.31,j===1?plaster:edge)
   const p=u+j*(w*.5+.328)
   put(p,y,z+.165,.535,h+.14,.112,0x3e2922)
   for(let k=0;k<16;k++)put(p,y-h*.47+h*k/16,z+.237,.45,.055,.071,0x291f1e,.38)
   for(let k of [-1,1])put(p+k*.26,y,z+.232,.059,h+.14,.076,wood)
  }
 }
 const vine=bougainvillea({put,beam,foliage},rand)
 for(const [n,[start,w,h,balcony,d]] of frontage.entries()){
  const x=start+w*.5,z=-d,paint=[0xe9a337,0xf4ad30,0xe6a03d,0xec9524,0xffbe47,0xcf8633][n%6]
  put(x,(h+1.2)/2,z-4.55,w-.015,h-1.2,9.1,paint)
  for(const j of [-1,1])put(x+j*(w*.5-.009),h-.021,z-4.55,.02,2.51,9.09,paint,0,0,gable)
  roof(x,w,h,z+.98,5.53,2.57,true,n<3)
  put(x,1.395,z+.09,w,.37,.23,0x756449)
  put(x,1.288,z+.41,w,.13,.86,0x987e66)
  put(x,1.38,z+.58,2.34,.117,1.02,0xb3967e)
  const eaves=balcony?4.96:h
  for(const j of [-1,1]){
   put(x+j*(w/2-.16),2.99,z+.145,.264,3.59,.27,paint)
   window(x+j*w*.317,2.994,z,1.29,1.87,n%3!==0)
  }
  // Deep jambs, stained horizontal threshold and a softly lit transom.
  put(x,2.82,z+.18,2.08,2.83,.361,dark)
  put(x,2.82,z+.38,1.78,2.54,.087,0x271911)
  put(x,3.824,z+.431,1.76,.32,.082,0xffb15c,0,0,glass)
  for(let k=-4;k<=4;k++)put(x+k*.184,3.82,z+.49,.034,.32,.033,dark)
  for(const j of [-1,1]){
   put(x+j*.91,2.82,z+.45,.104,2.78,.135,wood)
   put(x+j*.71,2.61,z+.58,.41,2.32,.117,wood,0,0,box,j*.69)
   for(let k=0;k<4;k++)put(x+j*.718,1.79+.54*k,z+.652,.294,.433,.05,dark,0,0,box,j*.69)
  }
  put(x,4.23,z+.33,2.37,.15,.55,edge)
  if(balcony){
   put(x,4.786,z+.92,w-.03,.24,2.01,0x927559)
   put(x,4.928,z+1.92,w,.162,.18,plaster)
   put(x,5.857,z+1.89,w,.145,.26,0xf2e1c2)
   for(let j=0;j<=3;j++){
    const u=start+.19+(w-.38)*j/3
    put(u,6.38,z+1.79,.266,3.1,.28,paint)
    for(const v of [5.04,5.84,7.6])put(u,v,z+1.79,.35,.156,.379,plaster)
   }
   for(let j=0;j<3;j++){
    const u=x+(j-1)*(w-.38)/3
    window(u,6.22,z,1.13,2.1,true)
    lamp(u,h-.73,z+1.94,colors[(j+n)%6],.78)
   }
   for(let u=start+.48;u<start+w-.25;u+=.25){
    put(u,5.38,z+1.87,.086,.87,.086,0xe7d5b4,0,0,pole)
    put(u,5.29,z+1.87,.157,.42,.157,0xf7e5cd,0,0,ball)
    put(u,5.04,z+1.87,.157,.12,.157,plaster)
   }
   roof(x,w,h-.38,z+2.53,2.02,.64,false,n<4)
   vine(x+w*.28,5.89,z+2.17,n===1?1.43:.87)
   if(n===1){
    vine(x+w*.043,5.73,z+2.03,.86)
    vine(x+w*.312,6.78,z+2.23,1.08)
   }
  }
  const outer=z+(balcony?1.78:.86)
  const count=Math.floor(w/1.43)
  for(let k=0;k<count;k++){
   const u=start+(k+.5)*w/count,v=eaves-.89-.12*Math.sin((k+1)*2.9/count)
   beam([u,eaves-.14,outer],[u,v+.35,outer],.016,dark)
   lamp(u,v,outer,colors[(k+2*n)%6],.9+rand()*.18)
  }
  if(n===1||n===3)for(let i=0;i<90;i++)
   put(x+.28*w+(rand()-.5)*4.3,1.238+rand()*.004,z+2.4+rand()*3.7,.058,.014,.075,choose([0xdd3078,0xf8809f,0xde184e]),0,i,foliage,i)
 }
 // Across the river, continue the silhouette beyond the clipped OSM extent.
 // No walls or lights are placed on the navigable water.
 function horizon(x,z,a,count,scale){
  frame(x,z,a)
  let u=0,previous=0
  for(let n=0;n<count;n++){
   const w=(6+rand()*4)*scale,h=(3.2+rand()*4.6)*scale
   if(n)u+=(previous+w)*.5
   previous=w
   const v=rand()*.57,y=h+1.19
   const tint=choose([0x705044,0xa48967,0x755942,0xb0805b,0x646163])
   put(u,.65,v-4,w+.25,1.56,12,0x58514a)
   put(u,(y+1.2)/2,v-4,w-.18,h,8,tint)
   for(const j of [-1,1]){
    put(u,y+1.09,v-4+j*2.26,w+.11,.28,5.23,0x403434,j*.48)
    put(u+j*w*.493,y,v-4,.1,2.32,8,tint,0,0,gable)
   }
   for(let j=-1;j<=1;j++){
    const p=u+j*w*.26
    put(p,2.67,v+.08,1.16,2.85,.21,dark)
    if(h>5)put(p,y-1.37,v+.08,1.18,1.56,.25,rand()<.5?0xff9842:0x2e2d2e,0,0,rand()<.5?glass:box)
    if(rand()>.36)lamp(p,3.48,v+.43,choose([0xffca63,0xf73819,0xff8833]),.88)
   }
   if(rand()<.52){
    put(u+w*.39,2.92,1.21,.15,3.71,.15,wood)
    for(let k=0;k<7;k++)put(u+w*.39+rand()*2-1,4.36+rand(),.97+rand(),2.8,2.17,2.71,choose([0x243a1c,0x414b23,0x39472a]),k,k,ball)
   }

  }
 }
 horizon(384,169,Math.PI+.079,15,1)
 horizon(391,172,Math.PI+.72,2,.81)
 horizon(625,221,Math.PI,22,1.45)
 horizon(656,204,Math.PI*.54,9,.94)
}

// Turned silk panels. The same outline is used in the mirror and shadow passes.
export function silkProfile(){
 return new T.LatheGeometry([[-.50,.134],[-.38,.232],[-.12,.439],[.01,.497],[.13,.5],[.27,.456],[.39,.353],[.47,.232],[.5,.106]]
   .map(([v,r])=>new T.Vector2(r,v)),24)
}
export function sampan({frame,put,beam,light,pole,shade}){
 const x=15.66,z=2.26,a=-.51
 frame(...along(x,z),bank[2]+a)
 const dark=0x351f17,rim=0xb2773d
 const half=t=>.068+.688*(1-Math.abs(t)**2.1)
 const lift=t=>.343*Math.abs(t)**3
 const p=(t,j,h)=>[3.22*t,lift(t)+h,j*half(t)*(.81+.39*h)]
 for(let i=0;i<32;i++){
  const t=i/16-1,u=t+1/16,mid=(t+u)/2
  put(3.22*mid,lift(mid)+.034,0,.222,.153,half(mid)*1.76,0x663e24,0,Math.atan((lift(u)-lift(t))/.201))
  for(let j of [-1,1]){
   for(let k=0;k<4;k++){
    const h=.071+k*.092
    beam(p(t,j,h),p(u,j,h),.103,[0x401f14,0x5c2c1b,0x78462c,0x512a1a][k])
   }
   beam(p(t,j,.419),p(u,j,.419),.061,rim)
   if(i%3===1)beam(p(t,j*.81,.081),p(t,j*.92,.4),.046,0x93582e)
  }
 }
 for(let i of [-1,1])put(i*3.21,.566,0,.088,.443,.183,dark,0,-.14*i)
 for(const t of [-.68,-.37,.05,.51,.69])put(3.22*t,lift(t)+.346,0,.282,.074,half(t)*1.95,0xad7044)
 beam([-.45,.41,.19],[-1.85,-.078,1.87],.048,rim)
 beam([2.45,.56,-.06],[2.19,1.88,-.06],.066,dark)
 beam([2.21,1.84,-.06],[1.58,1.84,-.06],.049,dark)
 put(1.68,1.755,-.06,.027,.17,.027,dark)
 put(1.68,1.412,-.06,.323,.474,.328,0xffca57,0,0,shade)
 for(const y of [1.158,1.69])put(1.68,y,-.06,.41,.066,.41,dark)
 for(const j of [-1,1])for(const k of [-1,1])put(1.68+k*.16,1.412,-.06+j*.16,.031,.5,.031,dark)
 light(1.68,1.41,-.06,0xffac45)
 frame(...bank)
 const bow=[x+3.16*Math.cos(a),.77,z+3.16*Math.sin(a)]
 beam(bow,[x+3.06,.81,.091],.024,rim)
 beam([x+3.06,.81,.091],[x+3.47,1.34,-.19],.024,rim)
 put(x+3.47,1.29,-.19,.163,.257,.163,dark,0,0,pole)
 put(x+3.47,1.43,-.19,.233,.059,.233,dark,0,0,pole)
}

export function bougainvillea({put,beam,foliage},rand){
 const choose=a=>a[Math.floor(rand()*a.length)]
 // Branches follow the weight of clusters of papery bracts.
 return function vine(x,y,z,size){
  for(let k=0;k<16*size;k++){
   let a=[x,y,z-.24]
   const dx=(rand()-.5)*4.15*size,dy=(rand()-.61)*3.21*size,b=rand()*6
   for(let i=1;i<=8;i++){
    const t=i/8
    const u=x+dx*t+.13*Math.sin(b+4*t),v=y+dy*t+1.44*t*(1-t)-.69*t*t,w=z+rand()*.3+.39*Math.sin(t*2+b)
    beam(a,[u,v,w],.027,0x674227);a=[u,v,w]
    for(let q=0;q<9;q++){
     const f=q*2.4+b,rx=u+.29*Math.sin(f),ry=v+.35*rand()-.17,rz=w+.25*Math.cos(f)
     put(rx,ry,rz,.16,.134,.268,choose([0x254d21,0x567522,0x3e5926,0x769136]),rand()*3,f,foliage,f)
     if(q%2===0&&rand()>.17)for(let m=0;m<3;m++)
      put(rx+.04*Math.sin(m*2.09),ry+.041*Math.cos(m*2.09),rz+.139,.122,.117,.158,choose([0xf80c8d,0xfd3ea1,0xff88c0,0xc41063,0xee25a1]),1.15+rand(),m*2.09,foliage,f)
    }
   }
  }
 }
}
