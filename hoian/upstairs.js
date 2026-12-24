// Local X across the facade, Z toward the river. The flight runs away from the river.
export const stair={x:3.28,front:-1.74,run:4.48,steps:18,low:1.43,high:4.54}
export const rise=t=>stair.low+(stair.high-stair.low)*t
export function upperGallery({p,beam,pole,ball,glass,lantern}){
 const teak=0x804528,rose=0x552b1b,dark=0x321f19,gold=0xd49743,ivory=0xeee1c2,plaster=0xedac39
 const bar=(a,b,t,col)=>beam([a[0]-4.1,a[1],a[2]],[b[0]-4.1,b[1],b[2]],t,col)
 const shade=i=>[0x72432e,0x7e4a32,0x884e32,0x683e2b][Math.abs(i)%4]
 const {front,run,x,steps,high}=stair
 const pitch=run/steps
 // Floorboards stop at the stairwell.
 for(let i=0;i<32;i++){
  const z=-.125-i*.25,cut=z<front&&z>front-run
  p(cut?-1.17:0,high-.1,z,cut?6.73:9.07,.2,.247,shade(i*3))
 }
 for(let i=0;i<steps;i++){
  const y=rise((i+1)/steps),z=front-pitch*(i+.5)
  p(x,y-.056,z,1.96,.112,pitch+.024,shade(i))
  p(x,y-.156,z+pitch*.38,1.87,.108,.06,rose)
  p(x,y-.032,z+pitch*.5,1.98,.051,.042,0xb07140)
  for(const j of [-1,1]){
   const u=x+j*.932
   p(u,y+.454,z,.063,.938,.063,rose)
   p(u,y+.676,z,.112,.125,.112,teak,0,0,ball)
  }
 }
 for(const j of [-1,1]){
  const u=x+j*.932
  for(const h of [-.19,.94])bar([u,stair.low+h,front],[u,high+h,front-run],.126,rose)
  for(const [y,z] of [[stair.low,front],[high,front-run]]){
   p(u,y+.53,z,.151,1.11,.151,rose)
   p(u,y+1.12,z,.186,.184,.186,gold,0,0,ball)
  }
 }
 for(let i=0;i<19;i++)p(2.17,5,-1.81-i*.234,.064,1,.066,teak)
 p(2.17,5.5,-3.96,.122,.126,4.53,rose)
 for(let j=0;j<=9;j++)p(2.17+j*.24,5,-1.72,.063,1,.071,rose)
 p(3.34,5.5,-1.72,2.42,.111,.12,rose)
 // High, dark rafters contrast with the open gallery.
 p(0,7.58,-3.92,9.6,.21,8.17,teak)
 p(0,6.02,-7.84,9.45,3.08,.26,plaster)
 for(let j of [-1,1]){
  p(j*4.64,6,-3.93,.29,3.16,8,plaster)
  for(let i=0;i<13;i++)p(j*4.463,4.98,-.33-i*.59,.094,.94,.58,shade(i))
  p(j*4.41,5.46,-4,.143,.08,8,rose)
  for(let k=0;k<3;k++){
   const z=-.92-2.95*k
   p(j*1.78,5.9,z,.212,2.91,.212,rose,0,0,pole)
   for(const y of [4.72,7.01])p(j*1.78,y,z,.287,.19,.287,gold,0,0,pole)
   for(let f of [-1,1])bar([j*1.78,6.73,z],[j*1.78+f*.63,7.26,z],.101,teak)
   if(j===1)p(0,7.27,z,9.16,.21,.21,dark)
  }
  for(const z of [-1.93,-5.46])lantern(-4.1+j*1.34,6.81,z,j===1?0xff742c:0xffbb56)
 }
 for(let k=-11;k<=11;k++)p(k*.394,7.412,-4,.112,.12,8,dark)
 // Lattice windows, folding panels and a white balustrade.
 p(0,4.434,.97,9.54,.212,2.22,teak)
 p(0,7.19,.96,9.64,.136,2.26,dark)
 for(const j of [-1,1]){
  for(let i=0;i<4;i++){
   const u=j*(1.28+.85*i)
   p(u,5.85,-.06,.835,2.75,.126,rose)
   // Deep inner face of the shutter: thin lattice over amber silk.
   p(u,5.93,-.147,.735,1.72,.066,0x8b563a,0,0,glass)
   for(let n=-2;n<=2;n++)p(u+.131*n,5.93,-.201,.041,1.78,.063,dark)
   for(let n=-2;n<=2;n++)p(u,5.93+.375*n,-.21,.77,.048,.069,dark)
   p(u,4.814,-.171,.71,.365,.072,teak)
   p(u,4.81,-.218,.251,.25,.033,gold,0,.785)
   p(u,4.81,-.249,.192,.192,.031,rose,0,.785)
   for(const y of [5.04,6.826])p(u,y,-.229,.855,.119,.136,rose)
   for(const f of [-1,1]){
    p(u+f*.183,6.414,-.24,.201,.201,.04,teak,0,.785)
    p(u+f*.183,6.414,-.269,.126,.126,.038,gold,0,.785)
   }
   p(u,5.992,.02,.741,1.766,.084,0x543729,0,0,glass)
   for(let k=-2;k<=2;k++)p(u+k*.143,6.05,.085,.035,1.83,.085,dark)
   for(let k=-3;k<=3;k++)p(u,6+k*.261,.085,.75,.047,.095,dark)
  }
  for(const u of [.955,4.47])p(u*j,5.95,0,.143,2.89,.33,dark)
  p(j*4.58,5.98,.98,.23,3.15,2.19,plaster)
  p(j*4.57,5.09,1.05,.235,1.17,2.09,ivory)
  for(let k=0;k<2;k++){
   const u=j*(1.87+2.47*k)
   p(u,5.89,1.92,.235,2.84,.231,teak)
   p(u,5.08,1.92,.385,1.14,.4,plaster)
   p(u,5.63,1.92,.49,.125,.48,ivory)
  }
 }
 p(0,7.066,0,9.51,.32,.42,rose)
 for(const y of [4.72,5.51])p(0,y,1.96,9.54,.122,.255,ivory)
 for(let i=-20;i<=20;i++){
  const u=i*.215
  p(u,5.09,1.951,.074,.775,.077,ivory)
  p(u,5.01,1.951,.144,.42,.144,ivory,0,0,ball)
  p(u,5.33,1.951,.128,.085,.122,ivory)
 }
 for(let i=-4;i<=4;i++)lantern(i*.942-4.1,6.78,1.82,0xffeaca)
 // Wall hangings and painted ceramic jars along the tea alcove.
 for(let j of [-1,1]){
  for(let i=0;i<3;i++){
   const z=-2.48-i*1.16
   p(j*4.45,6.27,z,.12,1.53,.86,dark)
   p(j*4.36,6.27,z,.062,1.417,.77,[0x803025,0x276258,0x8c4726][i])
   for(let n=0;n<9;n++){
    const u=(n-4)*.064
    p(j*4.305,6.22+.1*Math.sin(n),z+u,.046,.37+u,.082,gold,0,0,ball)
   }
   for(let q of [-1,1])p(j*4.3,6.27+q*.709,z,.112,.074,.948,teak)
  }
  const x=j*2.51
  p(x,4.81,-.638,.55,.433,.53,0x458479,0,0,ball)
  p(x,4.98,-.638,.319,.264,.314,0x337264,0,0,pole)
  p(x,5.136,-.638,.406,.066,.406,ivory,0,0,pole)
  for(let k=0;k<17;k++){
   const a=k*2.4,r=.19+.18*Math.sin(k*.4)
   const u=x+r*Math.cos(a),v=-.68+r*Math.sin(a),y=5.51+.21*Math.sin(k*3.6)
   bar([x,5.08,-.64],[u,y,v],.012,0x597032)
   p(u,5.29,v,.109,.291,.084,0x5c8431,k,a,ball)
   for(let t=0;t<4;t++)p(u+.044*Math.cos(t*1.57),y+.052*Math.sin(t*1.57),v,.084,.084,.071,t%2?0xc72f46:0xf28573,0,0,ball)
  }
 }
 // A tea corner, silk samples and a carved screen at the back.
 p(-3.21,4.57,-3.61,2.27,.031,3.01,0x9a3c2d)
 for(let j of [-1,1]){
  p(-3.21+j*.97,4.598,-3.61,.059,.023,2.9,gold)
  p(-3.21,4.71,-3.61+j,1.3,.228,.65,0xc17b3e)
 }
 p(-3.21,4.87,-3.61,1.56,.142,.819,teak)
 for(let j of [-1,1]){
  p(-3.21+j*.56,4.71,-3.61,.149,.34,.765,rose)
  p(-3.21+j*.38,5.01,-3.61,.132,.128,.132,ivory,0,0,pole)
 }
 p(-3.21,5.117,-3.61,.36,.34,.318,0x207a76,0,0,ball)
 for(let i=-4;i<=4;i++){
  const u=i*.872
  p(u,5.96,-7.591,.853,2.8,.127,dark)
  p(u,6.06,-7.48,.757,2.01,.111,0xa15b32)
  p(u,6.06,-7.407,.63,1.87,.085,[0x672123,0x20443d,0x88391c][Math.abs(i)%3])
  for(let k=-3;k<=3;k++){
   p(u,6.06+.227*k,-7.34,.155,.155,.046,gold,0,.785)
   p(u,6.06+.227*k,-7.308,.096,.096,.027,dark,0,.785)
  }
 }
}
