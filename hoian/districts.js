import {market} from './sites'
import {bougainvillea} from './waterfront'

// All detailing uses the same instancing, axes and metre scale as the town.
export function areca({put,beam,pole,foliage},side,k){
 const height=4.46+.31*Math.sin(k*2.32+side)
 const tilt=.28*side
 for(const [y,w,h,c] of [[1.34,.58,.26,0x773920],[1.58,.71,.32,0x8f452c],[1.78,.79,.16,0xad5b36],[1.88,.86,.07,0x622d20],[1.92,.81,.017,0x33231e]])
  put(0,y,0,w,h,w,c,0,0,pole)
 for(let i=0;i<16;i++){
  const t=(i+.5)/16,r=.152-.061*t
  put(tilt*t,1.92+(height-1.92)*t,0,r,(height-1.92)/16+.008,r,i%3?0x766446:0x897251,0,-tilt/(height-1.92),pole)
 }
 // Each drooping frond has a rib and alternating tapering leaflets.
 for(let q=0;q<15;q++){
  const a=q*2.4+k*3,dx=Math.sin(a),dz=Math.cos(a),span=1.29+.39*Math.sin(q)
  const point=t=>[tilt+dx*span*t,height+(1.55+.092*q)*t-(2.32+.45*Math.sin(q))*t*t,dz*span*t]
  for(let n=0;n<10;n++){
   beam(point(n/10),point((n+1)/10),.032-.0017*n,0x59712a)
   const t=(n+.42)/10,[x,y,z]=point(t),len=.13+.52*Math.sin(t*2.94)
   for(const j of [-1,1]){
    const dir=a+j*(1.22-.58*t),b=.51+.29*t-.023*q
    put(x+Math.sin(dir)*len*.37,y-len*.41*Math.sin(b),z+Math.cos(dir)*len*.37,.10,.067,len,[0x528039,0x24471f,0x40642a,0x789437][(n+q)%4],b,j*.23,foliage,dir)
   }
  }
 }
}

export function districts(kit,[[x,z],[u,v]],deck){
 const {frame,put,beam,light,foliage,glass,pole,ball,shade,lantern}=kit
 const wood=0x502c1e,brass=0xcb8c3f,cream=0xebcf9f
 let seed=389
 const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const vine=bougainvillea(kit,rnd)
 frame((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
 for(const j of [-1,1]){
  // Glazed roll tiles on the flanking portals, ochre surrounds and timber braces.
  for(let n=0;n<26;n++){
   const t=4.91+n*.182,h=4.78+.69*(Math.abs(t-7.26)/2.52)**8
   put(j*t,h,3.12,.154,.081,.154,cream,Math.PI/2,0,pole)
   put(j*t,h,3.171,.094,.024,.094,0x345889,Math.PI/2,0,pole)
  }
  for(const t of [5.01,8.92]){
   put(j*t,3.44,2.57,.18,2.17,.149,0xbc4c25)
   put(j*t,4.41,2.67,.28,.21,.31,wood)
   beam([j*t,4.12,2.68],[j*t,4.66,2.98],.092,wood)
  }
  for(const t of [1.65,4.9]){
   const y=deck(t)
   for(let i=0;i<3;i++)put(j*t,y+2.19+i*.14,2.32,.34+i*.14,.065,.24,i===1?brass:wood)
   put(j*t,y-.45,2.42,1.28,.16,.19,0xab906d)
   for(let i=0;i<9;i++)put(j*t+(i-4)*.113,y-.457,2.529,.066,.066,.028,0x554338,0,.785)
  }
  for(let i=0;i<16;i++){
   const t=j*(.13+.287*i),y=5.64+.69*(Math.abs(t)/5.275)**8
   beam([t,y,3.1],[t,y+.162,2.21],.092,wood)
   put(t,y,3.129,.069,.065,.031,brass)
  }
 }
 // Folded, translucent paper on the water south of the stone piers.
 for(const [a,b] of [[1.7,5.9],[1.28,6.2],[-1.45,7.3],[-1.78,7.9],[-2.6,9.4],[.28,10.75],[.76,10.58],[2.43,12.2],[-1.36,12.8],[-.94,13],[1.62,14.4]]){
  const c=rnd()>.6?0xffab27:0xf53135
  put(a,.049,b,.238,.063,.238,0x8e2220,0,0,pole)
  for(let k=0;k<6;k++){
   const ang=k*Math.PI/3+b
   put(a+.112*Math.sin(ang),.111,b+.112*Math.cos(ang),.154,.207,.025,c,.45,.38,glass,ang)
  }
  put(a,.17,b,.081,.157,.081,0xffdf7c,0,0,shade)
  light(a,.163,b,0xff9333)
 }
 frame(30.55,-16.35,.058)
 vine(-2.84,4.67,1.31,.64)
 vine(2.76,4.71,1.27,.71)
 // A little pool of light from the transom falls on the shop threshold.
 put(0,1.287,.48,4.51,.145,.94,0x8a7362)
 put(0,1.354,.42,2.56,.12,.92,0xbba186)
 put(0,2.69,.25,1.87,2.42,.075,0x211716)
 for(let j of [-1,1]){
  put(.78*j,2.64,.34,.283,2.52,.14,wood)
  for(let k=0;k<13;k++)put(.78*j,1.84+k*.134,.427,.22,.071,.056,0x351f17,.26)
  put(j*1.47,2.29,.796,.047,2.21,.05,wood)
  put(2.76*j,3.81,.36,1.09,.138,.23,cream)
  for(let i=0;i<4;i++)put(j*1.45,1.39+i*.5,.804,1,.023,.035,brass)
  for(let a=0;a<19;a++){
   const b=a*2.4
   put(j*3+Math.sin(b)*.31,2.15+Math.sin(a)*.16,.72+Math.cos(b)*.31,.16,.082,.62,0x386326,-.65+a*.073,0,foliage,b)
  }
 }
 for(let i=-4;i<=4;i++)put(i*.149,3.474,.339,.126,.26,.03,0xffae52,0,0,glass)
 for(const [a,b,c] of [[40,-15.12,.055],[50,-13.5,.055],[44.2,-6.33,3.20],[63.55,-5.59,3.2]]){
  frame(a,b,c)
  vine(2.35,4.55,1.52,.78)
  vine(-2.64,4.44,1.58,.64)
 }
 // Market portico, gallery and flower baskets. Keep the centre aisle open.
 frame(...market)
 for(const j of [-1,1]){
  vine(j*6.86,4.86,.45,.93)
  for(const p of [1.22,3.64,6.05,8.54]){
   const t=p*j
   put(t,3.09,-.71,.242,3.76,.31,0xcd7625)
   put(t,1.49,-.71,.334,.54,.44,0x695044)
   put(t,4.184,-.71,.393,.22,.379,cream)
   put(t,5.93,-.79,.192,2.26,.244,0xffbf5d)
   put(t,6.99,-.65,.342,.164,.421,cream)
  }
  for(const p of [3.1,5.54,7.92]){
   put(j*p,4.21,.19,.019,.45,.021,wood)
   lantern(j*p,3.82,.19,0xffbd62)
  }
 }
 for(let n=-3;n<=3;n++){
  const px=n*2.42
  put(px,3.864,-.76,2.04,.51,.057,0xfbbc69,0,0,glass)
  for(let q=-5;q<=5;q++)put(px+q*.183,3.864,-.68,.057,.55,.074,wood)
  for(const j of [-1,1])put(px+j*.736,2.4,-.707,.474,2.34,.173,0x6c3821)
  put(px,6.531,-.71,1.93,.143,.34,cream)
 }
 for(const j of [-1,1])for(const z of [1.58,5.79]){
  const cx=j*3.53,edge=z+1.57
  // Scalloped woven valance and split bamboo slats.
  for(let i=-6;i<=6;i++){
   const c=i%2?(j===1?0x226353:0x894028):0xf2dba0
   put(cx+i*.32,3.454,edge,.318,.155,.042,c)
   put(cx+i*.32,3.39,edge,.318,.164,.043,c,0,0,ball)
  }
  for(let i=-21;i<=21;i++){
   put(cx+i*.081,1.632,z+.748,.072,.713,.054,i%3?0xae6732:0x82421d)
  }
  for(const h of [1.366,1.91,2.034])put(cx,h,z+.78,3.52,.071,.096,wood)
  for(let i=-1;i<=1;i++){
   const px=cx+i*1.12
   for(let r=0;r<5;r++){
    put(px,2.062+.046*r,z+.739+r*.008,1.07,.033,.047,r%2?0xb5763c:0xd99447)
   }
   for(let k=-2;k<=2;k++)put(px+.214*k,2.143,z+.781,.036,.232,.045,0x875024)
   for(let k=0;k<13;k++){
    const a=k*2.4,dx=Math.sin(a)*.349,dz=Math.cos(a)*.543
    put(px+dx,2.361+rnd()*.064,z+dz,.084,.064,.174,0x587725,rnd(),0,foliage,a)
   }
   if(j===1&&i===0)for(let k=-2;k<=2;k++){
    const px2=px+.185*k
    put(px2,2.432,z+.12,.179,.295,.168,0xd29931,0,.18,ball)
    for(let m=0;m<9;m++)put(px2,2.609,z+.12,.071,.05,.295,0x466120,1.32-m*.097,0,foliage,m*2.4)
   }
   put(px,1.771,z+.862,.744,.259,.065,0x38251f)
  }
  for(let q=0;q<4;q++){
   const a=cx+(q-1.5)*.61,b=edge-.49,h=3.15-.103*(q%2)
   put(a,3.396,b,.018,.48,.022,wood)
   put(a,h,b,.224,.256,.224,[0xffbe37,0xff642a,0xffbfd0,0xffcf86][q],0,0,shade)
   light(a,h,b,0xff9e42)
   for(const j of [-1,1])put(a,h+j*.13,b,.085,.024,.085,wood,0,0,pole)
   put(a,h-.207,b,.029,.139,.029,0xab3624,0,0,pole)
  }
 }
}
