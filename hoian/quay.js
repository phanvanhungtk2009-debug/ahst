// Local +Z faces the water. The elevations are interpretations of the supplied river photos.
export function quay({frame,put,beam,lantern,flowers,leaf,pole,ball,glass,silk,box,light}){
 const black=0x291e17,teal=0x31544b,ochre=0xf5b729,wood=0x684734,stone=0xc6ad7a
 let seed=517
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 frame(106,64,.414)
 const clay=[0x644938,0x684632,0x895d40,0x583f32,0x4b3a31,0x9d714b]
 function tiles(x,y,z,w,d,slope){
  const dz=d*Math.cos(slope),dy=d*Math.sin(slope)
  put(x,y,z,w,.18,d,0x513e34,slope)
  for(let u=-w/2;u<w/2;u+=.225){
   const c=clay[Math.floor(rand()*clay.length)]
   put(x+u,y+.108,z,.143,d,.143,c,Math.PI/2+slope,0,pole)
   for(let k=-2;k<=2;k++){
    const a=k*.18
    put(x+u,y+.12-dy*a,z+dz*a,.163,.045,.163,0x372d25,Math.PI/2+slope,0,pole)
   }
  }
  for(let j of [-1,1])put(x+j*w*.5,y+.18,z,.2,.29,d+.13,0xa58b6e,slope)
  put(x,y+.13+Math.abs(dy)*.5,z-Math.sign(slope)*dz*.5,w+.22,.22,.29,0x58493e)
 }
 for(const [x,w,h,c] of [[-20,7.8,7.46,0xc6832b],[-12.5,7.1,5.17,0xeeb73e],[-4.1,9.6,7.61,ochre],[4.1,6.74,4.53,0xeaa21c],[11.8,8.5,7.2,0xd4a450],[20,7.7,7.66,0xbc7621]]){
  const tall=h>6
  put(x,(h+1.19)/2,-4,w,h-1.19,8,c)
  put(x,1.42,.03,w,.43,.23,0x987b53)
  for(let j of [-1,1])tiles(x,h+1.19,j*2.25-4,w+.04,5.33,j*.51)
  if(tall){
   put(x,5.92,.1,w-.6,2.56,.27,black)
   put(x,4.59,.81,w,.28,1.75,0x946f43)
   for(let i=0;i<=4;i++){
    const u=x+w*(i/4-.5)
    put(u,5.94,1.31,.31,2.95,.34,c)
    for(const y of [4.94,6.93])put(u,y,1.31,.42,.13,.44,stone)
    if(i<4){
     const m=u+w/8
     put(m,5.14,1.28,w/4-.29,.68,.1,teal)
     for(let k=-2;k<=2;k++)for(let j of [-1,1])put(m+k*.25,5.14,1.35,.044,.77,.044,0xabb78b,0,j*.59)
     put(m,6.04,.24,w/4-.47,1.82,.09,wood)
     for(let j of [-1,1])put(m+j*.29,6.16,.3,.45,1.25,.06,0xffc46c,0,0,glass)
     lantern(m,6.63,1.68,0xe83319)
    }
   }
   put(x,5.53,1.33,w,.12,.24,c)
   put(x,4.75,1.37,w,.15,.29,stone)
   tiles(x,7.43,1.08,w,2.5,.34)
   put(x,4.63,1.57,1.78,.49,.11,0x574334)
  }else tiles(x,h-.07,.68,w,1.76,.26)

  for(let j of [-1,0,1]){
   const m=x+j*w*.315
   put(m,j?3.03:2.8,.14,1.61,j?1.34:3.11,.14,black)
   put(m,j?3.03:2.8,.23,1.47,j?1.18:2.97,.048,0xffc469,0,0,glass)
   for(let k=-2;k<=2;k++)put(m+k*.23,j?3.03:2.8,.28,.06,j?1.29:3,.06,wood)
   for(let k=-1;k<=1;k++)put(m,(j?3.03:2.8)+k*.41,.29,1.56,.065,.07,black)
   for(let k of [-1,1])put(m+.84*k,j?3.03:2.8,.22,.107,j?1.39:3.13,.19,teal)
   if(j)put(m,2.34,.23,1.95,.11,.44,stone)
  }
  for(let n=0;n<8;n++){
   const u=x+w*((n+.5)/8-.5)
   put(u,4.23-.25*Math.sin(n*Math.PI/7),1.26,.234,.23,.22,[0xf64721,0x50b896,0xffdd63,0xf7972a][n%4],0,0,silk)
  }
  for(let j of [-1,1]){
   put(x+j*(w*.5-.2),2.91,.1,.32,3.45,.41,c)
   put(x+j*1.13,1.56,.54,.56,.68,.56,0xb27546,0,0,pole)
  }
 }
 for(const x of [-16.2,-8.7,.54,7.68,16.7]){
  beam([x,1.21,1.77],[x+.41,4.91,1.31],.113,wood)
  for(let i=0;i<13;i++){
   const u=x+(rand()-.5)*3.65,y=4.1+rand()*2.24
   beam([x+.41,4.65,1.31],[u,y,1.9],.043,wood)
   flowers(u,y,1.91)
   for(let k=0;k<16;k++)put(u+rand()-.5,y-rand()*.88,2.04+rand()*.25,.18,.185,.23,k%2?0xd5177a:0x42721d,k,k*.5,leaf)
  }
 }
 for(let x of [-18,-11,-5,2,11,18]){
  put(x,1.99,2.79,.85,.1,.85,0xdac6a3,0,0,pole)
  put(x,1.55,2.79,.09,.79,.09,black)
  for(let j of [-1,1]){
   put(x+j*.76,1.52,2.79,.51,.62,.52,0xf0e8d8)
   put(x+j*.96,1.96,2.79,.12,.55,.52,0xf0e8d8)
  }
 }
 for(let x of [-15.6,-1,14.5]){
  put(x,3.42,11.1,.126,4.5,.126,teal,0,0,pole)
  put(x,1.75,11.1,.34,1.13,.34,teal,0,0,pole)
  put(x,5.82,11.1,.39,.59,.39,0xffe4a1,0,0,silk)
  put(x,6.16,11.1,.61,.13,.61,teal)
  put(x,6.29,11.1,.38,.17,.38,teal)
  light(x,5.86,11.1,0xffbc74)
 }
 for(let i=0;i<68;i++){
  const x=(rand()-.5)*34,z=15.9+rand()*13
  put(x,.055,z,.36,.08,.36,0xc42b18)
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3
   put(x+.15*Math.cos(a),.138,z-.15*Math.sin(a),.096,.272,.19,i%4?0xff3319:0xffac28,0,-.52,leaf,a)
  }
  put(x,.2,z,.199,.26,.2,0xffcb49,0,0,silk)
  light(x,.23,z,0xff9c2d)
 }
}
