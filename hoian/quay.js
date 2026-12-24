import {tradingHouse} from './house'
import {TorusGeometry} from "three"
// Local +Z faces the water. The elevations are interpretations of the supplied river photos.
export function quay({frame,put,beam,lantern,flowers,leaf,pole,ball,glass,silk,box,light}){
 const black=0x291e17,teal=0x31544b,ochre=0xf5b729,wood=0x684734,stone=0xc6ad7a
 let seed=517
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 frame(106,64,.414)
 // Parked cycles facing along the quay, with separate rims and spokes.
 const tyre=new TorusGeometry(.32,.022,6,32),rim=new TorusGeometry(.294,.009,5,32)
 function cycle(x,z,c,cab=false){
  const rod=(a,b,r=.035,color=c)=>beam([x+a[0],1.22+a[1],z+(a[2]||0)],[x+b[0],1.22+b[1],z+(b[2]||0)],r,color)
  function wheel(u,v){
   for(const g of [tyre,rim])put(x+u,1.56,z+v,1,1,1,g===rim?0xc5c0ad:0x181819,0,0,g)
   for(let k=0;k<10;k++){
    const a=k*Math.PI/10,h=.29*Math.sin(a),w=.29*Math.cos(a)
    rod([u-w,.34-h,v],[u+w,.34+h,v],.007,0xb9b6a7)
   }
  }
  wheel(-.59,0)
  const seat=[-.24,.91],pedal=[-.1,.31],rear=[-.59,.34],front=[.39,.85]
  for(const [a,b] of [[seat,rear],[rear,pedal],[seat,pedal],[pedal,front],[front,seat],[front,[.34,1.03]]])rod(a,b)
  rod([.34,1.03,-.29],[.34,1.03,.29],.034,black)
  put(x-.24,2.15,z,.27,.087,.18,black,0,0,ball)
  if(!cab){
   wheel(.56,0);rod(front,[.56,.34])
   put(x+.57,2.12,z,.32,.23,.39,0xb58a50,0,0,pole)
   return
  }
  for(const j of [-1,1]){
   wheel(1.05,j*.48)
   rod([1.05,.34,j*.48],pedal,.052)
   rod([.62,.43,j*.41],[.72,1.67,j*.41],.031,black)
   rod([.68,1.64,j*.41],[1.44,1.53,j*.41],.03,black)
   rod([.66,.79,j*.41],[1.18,.79,j*.41],.05)
  }
  put(x+.93,1.76,z,.63,.16,.81,0xa02318)
  put(x+.69,2.11,z,.13,.74,.81,0xb92b20,0,.12)
  put(x+1.3,1.43,z,.55,.065,.83,black)
  for(let k=-5;k<=5;k++)put(x+1.05,2.91-.005*k*k,z+k*.091,1.02,.056,.099,k%2?0x145c56:0x247e72,0,-.09)
 }
 for(const x of [-19,-7.2,-1.45,6,14,21])cycle(x,4.52,x<0?0x2a7377:0x92342b)
 for(const x of [-14,-5.95,9])cycle(x,5.61,0xc48b38,true)
 for(const x of [-3.45,18]){
  const z=5.39
  beam([x-1,2.42,z+.19],[x+1,2.42,z+.19],.041,wood)
  for(const j of [-1,1]){
   const u=x+j*.79
   for(let k of [-1,1])beam([u,2.42,z+.19],[u+k*.28,1.44,z+.19],.013,wood)
   put(u,1.36,z+.19,.66,.21,.66,0xbc873e,0,0,pole)
   for(let k=0;k<32;k++){
    const a=k*2.4,r=.046*Math.sqrt(k)
    put(u+r*Math.cos(a),1.59-r*.45,z+.19+r*Math.sin(a),.116,.11,.119,j>0?k%3?0xf99515:0xe13b13:0x82aa37,0,0,ball)
   }
  }
 }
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
  const open=x===-4.1
  if(open)tradingHouse({put,beam,lantern,pole,ball,glass})
  else put(x,(h+1.19)/2,-4,w,h-1.19,8,c)
  if(!open)put(x,1.42,.03,w,.43,.23,0x987b53)
  for(let j of [-1,1])tiles(x,h+1.19,j*2.25-4,w+.04,5.33,j*.51)
  if(open)tiles(x,7.54,1.1,w,2.55,.27)
  else if(tall){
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
   if(open&&!j)continue
   const m=x+j*w*.315
   put(m,j?3.03:2.8,.14,1.61,j?1.34:3.11,.14,black)
   put(m,j?3.03:2.8,.23,1.47,j?1.18:2.97,.048,0xffc469,0,0,glass)
   for(let k=-2;k<=2;k++)put(m+k*.23,j?3.03:2.8,.28,.06,j?1.29:3,.06,wood)
   for(let k=-1;k<=1;k++)put(m,(j?3.03:2.8)+k*.41,.29,1.56,.065,.07,black)
   for(let k of [-1,1])put(m+.84*k,j?3.03:2.8,.22,.107,j?1.39:3.13,.19,teal)
   if(j)put(m,2.34,.23,1.95,.11,.44,stone)
  }
  // Deep folding doors, carved transoms and shaded thresholds
  const trim=x<0?0x452a1b:0x273d32
  put(x,1.26,.71,2.53,.105,1.12,0xaa926e)
  put(x,1.37,.53,2.17,.13,.86,0x856852)
  if(!open)put(x,2.85,.365,1.62,2.86,.084,0x251914)
  for(let j of [-1,1]){
   const a=j*(tall?.98:.56),u=x+j*.96
   put(u,2.63,.65,.74,2.42,.091,trim,0,0,box,a)
   for(let k=-2;k<=2;k++){
    const dx=k*.128
    put(u+dx*Math.cos(a)+.057*Math.sin(a),2.64,.65-dx*Math.sin(a)+.057*Math.cos(a),.099,2.17,.026,wood,0,0,box,a)
   }
   for(const v of [1.62,2.53,3.65])put(u,v,.65,.76,.075,.19,trim,0,0,box,a)
   lantern(x+j*1.32,3.57,.95,x>5?0xfca027:0xed3514)
  }
  for(let k=-3;k<=3;k++){
   put(x+k*.21,4,.44,.149,.146,.05,0xb77c35,0,.785)
   put(x+k*.21,4,.48,.081,.081,.036,trim,0,.785)
  }
  if(tall&&!open){
   for(let j of [-1,1])for(let k=0;k<4;k++){
    const u=x+j*(1.43+k*.43)
    put(u,5.65,1.5,.34,.24,.32,0x975434,0,0,pole)
    for(let n=0;n<9;n++)put(u+.17*Math.cos(n),5.84+.13*Math.sin(n*4),1.55+.14*Math.sin(n),.13,.29,.15,n%4?0x527323:0xdc2464,n,n,leaf)
   }
  }
  // Lantern stall, coffee counter and bowl stand
  if(x===4.1||x===11.8||x===-12.5){
   const u=x+1.97
   put(u,1.71,1.33,2.24,.97,.77,wood)
   for(let n=-6;n<=6;n++)put(u+n*.166,1.71,1.73,.136,.87,.045,trim)
   put(u,2.23,1.33,2.38,.094,.89,black)
   if(x===4.1){
    for(let j of [-1,1])put(u+j*1.09,2.97,1.33,.072,1.53,.072,wood)
    put(u,3.76,1.33,2.28,.09,.09,wood)
    for(let k=0;k<5;k++)lantern(u-.84+k*.42,3.34-.27*(k%2),1.33,[0xf74128,0xffab27,0x38b4a3,0xef406b,0xffbe31][k])
   }else for(let n=0;n<5;n++){
    const p=u-.8+n*.4
    put(p,2.36,1.49,x>0?.31:.154,.19,x>0?.31:.154,0xe8dcc3,0,0,pole)
    put(p,2.46,1.49,x>0?.26:.12,.018,x>0?.26:.12,x>0?0xd68734:0x402318,0,0,pole)
   }
  }
  // Brick fanlights and pale balcony balusters of the riverside shophouses.
  if(x>7||x===-20){
   for(const j of [-1,0,1]){
    const u=x+j*w*.315
    for(let n=-8;n<=8;n++){
     const a=n*.085
     put(u+1.59*Math.sin(a),2.58+1.59*Math.cos(a),.48,.13,.23,.093,n%2?0xc3703d:0xd48b55,0,-a)
     put(u+1.76*Math.sin(a),2.58+1.76*Math.cos(a),.48,.155,.065,.14,stone,0,-a)
    }
   }
   for(let i=0;i<4;i++){
    const u=x+w*((i+.5)/4-.5)
    put(u,5.14,1.42,w*.25-.31,.68,.07,0x3b3427)
    for(let k=-3;k<=3;k++){
     const v=u+k*(w/4-.48)/7
     put(v,5.15,1.51,.076,.72,.076,0xf8e3be,0,0,pole)
     put(v,5.06,1.51,.16,.38,.16,0xffefce,0,0,ball)
    }
   }
   put(x,5.54,1.5,w,.14,.23,0xe7d8b7)
  }
  // Recessed timber shutters, layered cornices and weathered stone skirting.
  for(let i=0;i<14;i++)if(!open||Math.abs(i-6.5)>1.5)put(x+w*((i+.5)/14-.5),1.43,.157,w/14-.016,.32,.074,[0x70644f,0x796949,0x897752][i%3])
  for(let j of [-1,1]){
   const u=x+j*w*.315
   put(u,3.79,.32,1.96,.14,.49,stone)
   for(let k of [-1,1]){
    put(u+k*.62,3.02,.35,.44,1.31,.105,teal)
    for(let n=0;n<11;n++)put(u+k*.62,2.49+n*.106,.421,.39,.065,.047,0x183730,.34)
   }
  }
  for(let n=0;n<18;n++)put(x+w*((n+.5)/18-.5),4.41,.67,.1,.14,1.33,wood)
  if(tall){
   for(let n=0;n<7;n++)put(x+(n-3)*.22,4.63,1.64,.13,.13,.032,0xdcb46e,0,.785)
   for(let j of [-1,1])beam([x+j*(w/2-.21),3.8,.29],[x+j*(w/2-.21),4.48,1.53],.12,wood)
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
 for(let x of [-18,-11,-6.7,2,11,18]){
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
