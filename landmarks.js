// Footprint anchors from OSM. Elevations and facade details are visual approximations.
export function landmarks({add,beam,slab,round,polygon,tree}){
 const ivory=0xf0e7d5,stone=0xaab2b7,blue=0x386684,steel=0x6a8895
 const panel=(...args)=>add('panel',...args)
 function civic(){
  const x=-100.5,z=-360
  for(let i=0;i<6;i++){
   const rim=[]
   for(let a=0;a<48;a++){
    const phi=a*Math.PI/24,radius=8.1-.26*i+2.75*Math.pow(Math.max(0,Math.cos(phi-2.45)),4)
    rim.push([x+radius*Math.cos(phi),z+radius*Math.sin(phi)])
   }
   rim.push(rim[0]);polygon(rim,5.55+i*.47,.49,i%2?0xb0bfc5:0x516a77)
   polygon(rim,5.92+i*.47,.12,0xdcded9)
  }
  for(let a=0;a<18;a++){
   let phi=1.45+a*.192
   tree(x+11.7*Math.cos(phi),z+11.75*Math.sin(phi),2.3+.4*Math.sin(a*3))
  }
  slab(x-11.9,5.545,z,5,.05,16,0x82916f)
  for(let k=0;k<6;k++)slab(x-10,5.606,z+k*1.2-3,3,.035,.73,0xb7af99)

  slab(x,8.38,z,10,.32,10,0x405461)
  function corner(a,t){
   const size=4.36+.91*Math.sin(t*Math.PI)-.56*t
   return [x+.9*t+size*Math.cos(a),8.4+t*(31+1.68*Math.sin(a)),z+size*.91*Math.sin(a)]
  }
  // Sloping elliptical crown, 36 vertical bays and a continuous curtain wall

  for(let j=0;j<36;j++){
   let a=j*Math.PI/18
   const A=corner(a,0),B=corner(a,1)

   for(let k=0;k<9;k++)beam(corner(a,k/9),corner(a,(k+1)/9),.076,j%6?steel:ivory)
   beam(B,corner(a+Math.PI/18,1),.19,ivory)
   beam(corner(a,.975),corner(a+Math.PI/18,.975),.105,blue)
  }
  for(let i=0;i<38;i++){
   let t=(i+.5)/38,size=4.36+.91*Math.sin(t*Math.PI)-.56*t
   round(x+.9*t,8.4+t*29.1,z,size*2,.8,size*1.82,i%3===0?0x28506b:0x1e425d)
   round(x+.9*t,8.75+t*29.1,z,size*2+.04,.045,size*1.82+.04,steel)
  }
  round(x+.9,37.65,z,7.72,.48,7.04,0x203745)
  round(x+.9,38.45,z,3.1,1.42,3.1,stone)
  round(x+.9,39.18,z,1.94,.12,1.94,0x284554)
  for(let j=0;j<36;j++){
   let a=j*Math.PI/18,b=a+Math.PI/18
   const A=corner(a,1),B=corner(b,1),h=(A[1]+B[1])*.5-37.5
   slab((A[0]+B[0])/2,37.5+h/2,(A[2]+B[2])/2,.71,h,.12,0x264e65,Math.PI/2-a-.087)
  }
 }
 function hotel(x,z,w,d,H,shell,angle=0,balcony=false){
  const floor=H/Math.round(H/.8)
  function box(fn,u,y,v,a,h,b,c){
   fn(x+u*Math.cos(angle)+v*Math.sin(angle),y,z-u*Math.sin(angle)+v*Math.cos(angle),a,h,b,c,angle)
  }
  box(slab,0,6.65,0,w+1,2.26,d+.9,stone)
  box(panel,0,7.1+H/2,0,w,H,d,blue)
  for(let side of [-1,1]){
   box(slab,side*(w/2-.21),7.3+H/2,0,.52,H+.52,d+.36,shell)
   box(slab,side*(w/2+.055),7.14+H/2,0,.13,H,.5,steel)
   for(let k of [-1,1]){
    box(panel,side*(w/2+.06),7.14+H/2,k*d*.28,.08,H,d*.24,blue)
    box(slab,side*(w/2+.14),7.14+H/2,k*d*.28,.08,H,.08,shell)
   }
   for(let j=1;j<10;j++)box(slab,w*(j/10-.5),7.16+H/2,side*(d/2+.04),j%3?.07:.16,H,.18,shell)
  }
  for(let i=0;i<=Math.round(H/.8);i++)
   box(slab,0,7.15+i*floor,0,w+.08,.115,d+(balcony?.91:.4),shell)
  box(slab,0,7.26+H,0,w+.18,.31,d+.6,shell)
  box(slab,0,7.44+H,0,w-.44,.09,d-.4,0x435c6c)
  box(slab,.06*w,7.98+H,.1*d,w*.56,1.12,d*.66,stone)
  for(let j=-1;j<=1;j++)box(slab,j*w*.14,8.7+H,.1*d,.6,.4,.61,0x6d747c)
 }
 return (id,ring)=>{
  switch(id){
   case 295178275:civic();break
   case 295178280:
    polygon(ring,5.51,2.62,stone,true)
    hotel(-81.9,-366.3,9,5.5,29.6,ivory,-.14,true)
    slab(-81.9,37.65,-366,7,.19,2.7,0x276480,-.14)
    break
   case 302904473:
    hotel(-88.6,-14.4,5.1,4.35,7.1,ivory,.18)
    round(-86.43,8.75,-13.2,2.05,6.4,1.93,ivory)
    for(let i=0;i<7;i++)round(-86.43,6.42+i*.83,-13.2,2.1,.34,2,blue)
    for(let s of [-1,1]){
     beam([-91+s*.72,5.51,-19],[-91,21,-19],.094,0xad432b)
     for(let i=0;i<17;i++)beam([-91+s*(.72-i*.04),5.6+.87*i,-19],[-91-s*(.68-i*.04),6.47+.87*i,-19],.036,i%2?ivory:0xaa392d)
    }break
   case 1050249359:polygon(ring,5.51,2.12,stone,true);hotel(41.2,-220,8.35,5.18,30.2,ivory,.43,true);break
   case 655921406:polygon(ring,5.51,3.3,stone,true);hotel(-67.6,-258.4,10,5,16.7,ivory,.25);break
   case 754677605:hotel(-66.7,-249.8,14,4.3,28.1,steel,-.06);break
   case 1101377093:hotel(-117,-123.5,7.8,6.7,19.8,steel);break
   case 302770813:hotel(-89.5,-55,8,5.7,14.2,0xcadad3,.12,true);break
   case 1128027681:
    polygon(ring,5.51,2.88,stone,true)
    for(let side of [-1,1])hotel(-66+side*4,-200,6.12,4.2,14.75,ivory,.04,true)
    break
   case 693393717:
    polygon(ring,5.51,5.07,0xe6ceb7,true)
    slab(59,10.7,-227,13,.25,16,stone)
    break
   default:return false
  }
  return true
 }
}
