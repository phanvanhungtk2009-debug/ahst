import {hall,market,at} from './sites'
// Only the model courtyard is outside the street map.
export function studies({frame,put,beam,pole,ball,leaf,glass,lantern}){
 const jade=0x257061,red=0x9c2e1e,sand=0xeeb344,white=0xf1dfbb,ink=0x392318,gold=0xeaba62
 let seed=44
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 function garden(x,z,y=1.22,size=1){
  put(x,y+.25,z,.71,.54,.71,0x94502e,0,0,pole)
  put(x,y+.49,z,.78,.113,.78,0xb1643a,0,0,pole)
  for(let i=0;i<23;i++){
   const a=i*2.4,h=size*(.45+.77*rnd()),d=size*(.11+.47*rnd())
   const u=x+Math.sin(a)*d,v=z+Math.cos(a)*d
   beam([x,y+.42,z],[u,y+h+.42,v],.022,0x355324)
   put(u,y+h+.42,v,.22,.13,.62,i%2?0x5e842d:0x284b23,-.37,0,leaf,a)
  }
 }
 function eaves(w,y,z,temple=false){
  const n=Math.round(w/.19)
  put(0,y,z-.91,w,.22,2.14,ink,.34)
  put(0,y+.58,z-1.9,w,.31,.32,temple?jade:ink)
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,x=w*(t-.5),up=temple?.58*Math.pow(Math.abs(2*t-1),9):0
   put(x,y+.13+up,z-.89,.205,2.19,.202,temple?(i%2?0x386653:0x287165):[0x593e32,0x765043,0x854f33][i%3],1.91,0,pole)
   put(x,y-.21+up,z+.136,.17,.11,.17,temple?gold:0x443530,1.57,0,pole)
   if(i%2===0)put(x,y-.33+up,z-.32,.112,.153,.8,red,.33)
  }
  if(temple)for(const j of [-1,1]){
   const curve=i=>[j*(w*.41+.104*i),y+.61+.008*i*i,-1.9+z]
   for(let i=0;i<11;i++)beam(curve(i),curve(i+1),.125,white)
   for(let k=0;k<7;k++)put(j*(w*.36+k*.14),y+.85+.011*k*k,z-1.9,.11,.5,.14,gold,0,-j*.63,pole)
  }
 }
 function base(site){
  frame(...site)
  if(site[0]===1100)put(0,1,0,62,.42,56,0x918070)
  else put(0,1,-5,site===hall?25:19,.418,30,0x998b77)
  for(const j of [-1,1]){
   put(12*j,4,-10,14,6,12,sand)
   for(let i=0;i<6;i++)put((6+2*i)*j,4,-3.95,1,3,.18,ink)
   garden(j*5,-3,1.22,2.6)
  }
  if(site===hall){
   for(const j of [-1,1]){
    const u=7.68*j
    beam([u,1.21,-3],[u+.4,7.3,-3],.38,0x483421)
    for(let i=0;i<44;i++){
     const a=i*2.4,r=3.6*rnd(),v=u+r*Math.cos(a),z=-3+r*Math.sin(a),h=7.48+2*rnd()-.44*r
     beam([u+.21,4.63,-3],[v,h,z],.071,0x46362a)
     for(let k=0;k<28;k++)put(v+1.4*rnd()-.7,h+rnd(),z+1.4*rnd()-.7,.26,.19,.48,[0x6c8d31,0x375621,0x315620,0x788737][k%4],rnd(),i,leaf,k)
    }
   }
  }
  put(0,4,-16,16,6,5,0xd19a46)
  eaves(16,7,-13)
 }
 base([1100,0,0])
 for(let x=-9;x<=9;x++)for(let z=-9;z<11;z++)put(x*.49,1.21,z*.49,.478,.039,.478,[0xbd6a48,0xa75735,0xb75a38][Math.floor(3*rnd())])
 for(const j of [-1,1]){
  put(j*4.5,5,0,.42,7.6,14,0xdd9b33)
  put(j*3.57,4.57,0,1.95,.27,14,ink)
  for(let i=-2;i<4;i++){
   const z=i*1.92
   put(j*2.86,4.17,z,.244,5.9,.244,ink,0,0,pole)
   put(j*2.86,1.42,z,.4,.44,.4,0x94897a)
   lantern(j*2.61,4.05,z,0xe4471e)
   for(let k=0;k<8;k++)put(j*2.72,5.1,z+k*.24,.081,.83,.074,ink)
  }
  put(j*2.72,5.54,0,.13,.13,14,ink)
  put(j*3.37,7,0,2.45,.21,14,ink,0,j*.35)
  garden(j*2.14,-1)
  garden(j*2.13,2.41,1.22,1.46)
 }
 put(0,4.34,-4.55,9,6.4,.5,sand)
 for(const x of [-2.55,0,2.55]){
  for(let i=0;i<9;i++)put(x+(i-4)*.225,2.72,-4.16,.21,2.98,.18,ink)
  for(let j=0;j<5;j++)put(x,2.04+j*.43,-4.04,2.04,.067,.087,0x73412b)
  put(x,5.66,-4.15,1.55,1.42,.12,ink,0,0,glass)
  for(let i=-4;i<=4;i++)put(x+i*.175,5.66,-4.02,.05,1.46,.13,ink)
  lantern(x,3.86,-3.29,0xf1a31b)
 }
 eaves(8.8,4.68,-3.15);eaves(9,7.4,-3.3)
 put(0,1.42,0,2.6,.44,1.56,0x645c4e)
 put(0,1.648,0,2.4,.02,1.38,0x265350)
 for(let i=0;i<17;i++)put(rnd()*2-1,1.67,rnd()-.5,.31,.024,.31,0x64882d,0,0,pole)
 for(let i=0;i<6;i++)put(.48+.09*Math.sin(i),1.814,.15+.09*Math.cos(i),.096,.259,.095,0xff91a1,.42,i,leaf,i)
 // Three portals and tiered glazed ridges.
 base(hall)
 for(let j of [-1,1]){
  put(j*10,2.7,0,8,3,.53,0xde7863)
  put(j*10,4.2,0,8,.21,.85,jade)
  garden(j*6.45,1,1.22,2.31)
  garden(j*4.97,1.84)
 }
 for(let j of [-1,0,1]){
  const x=j*4.03,h=j?4.46:5.74
  frame(...at(hall,x,0),hall[2])
  for(let k of [-1,1]){
   const u=k*(j?1.5:1.99)
   put(u,(h+1.2)/2,0,.79,h-1.2,1.67,0xec8872)
   put(u,1.61,0,1,.84,1.85,0x928477)
   put(u,(h+1.57)/2,.884,.345,h-2.17,.12,red)
   for(let i=0;i<7;i++)put(u,2.38+i*(h-2.73)/7,.971,.14,.14,.045,gold,0,.785)
   put(u,h-.41,0,.98,.31,1.85,white)
   lantern(u*.67,h-1.31,.71,0xcd2011)
   for(let i=0;i<14;i++){
    const a=i*Math.PI/28
    put(k*1.52*Math.sin(a)*(j?.73:1),h-1.7+.89*Math.cos(a),0,.28,.31,1.22,white,0,-k*a)
   }
  }
  put(0,h-.41,0,4.15,.91,1.71,0xe48165)
  for(const k of [-1,1]){
   for(let n=0;n<15;n++){
    const a=n*Math.PI/28
    const span=(j?1.107:1.52),y=h-1.7+.89*Math.cos(a)
    put(k*span*Math.sin(a),(h+y)/2,.13,.21,h-y,.86,0xe48165)
   }
  }
  put(0,h-.48,.901,2.16,.64,.11,red)
  eaves(j?4.39:5.57,h+.11,1.14,true)
  if(!j){
   put(0,h+1,0,3.73,1,1.41,0xe5896b)
   for(let i=-5;i<=5;i++)put(.29*i,h+.99,.734,.21,.21,.123,jade,0,.785)
   eaves(4.21,h+1.61,1,true)
   put(0,h+2.54,-.88,.67,.67,.67,gold,0,0,ball)
  }
 }
 frame(...market)
 put(0,4.13,-18,18,5.84,22,sand)
 put(0,7.26,-18,18.6,.51,22.5,0x663927)
 put(0,4.26,-4,18,6.1,6,sand)
 for(let j=-3;j<=3;j++){
  put(j*2.42,3,-.94,2.1,3.5,.25,ink)
  put(j*2.42,5.8,-.85,1.56,1,.14,ink)
  for(let i=-3;i<=3;i++)put(j*2.42+i*.21,5.8,-.74,.05,1,.1,white)
 }
 eaves(18,7.26,-.21);eaves(18,4.66,.35)
 put(0,5.7,-.47,5.06,1.39,.24,0xf9ce7b)
 for(const j of [-1,1])for(const z of [1.58,5.79]){
  const x=j*3.53
  for(const k of [-1,1]){
   put(x+k*1.74,2.57,z,.11,2.71,.13,ink)
   lantern(x+k*1.58,3.25,z+1.16,0xe34a19)
  }
  for(let i=-6;i<=6;i++)put(x+i*.32,3.78,z,.319,.085,3.2,i%2?(j===1?0x226353:0x894028):0xf2dba0,.17)
  put(x,1.64,z,3.49,.74,1.47,0x945324)
  for(let k=-1;k<=1;k++){
   put(x+k*1.12,2.07,z,1.08,.18,1.46,0x69401c)
   for(let n=0;n<32;n++)put(x+k*1.12+rnd()*.79-.41,2.21+rnd()*.19,z+rnd()*1.18-.6,.174,.179,.165,[0xe46e14,0x97ae37,0xc13431][k+1],0,0,ball)
  }
 }
 for(const k of [-1,1]){
  frame(...at(market,2.18,1.45),market[2])
  const u=1.03*k
  for(let n=0;n<8;n++)put(u,1.29+n*.041,6,.57+.025*n,.035,.57+.025*n,0xb4813a,0,0,pole)
  for(let n=0;n<12;n++)put(u+rnd()*.41-.21,1.68,5.81+rnd()*.35,.14,.135,.14,0xf79a16,0,0,ball)
  for(const j of [-1,1])beam([u,1.56,6+j*.34],[u,2.45,6],.02,ink)
 }
 beam([-1.3,2.45,6],[1.3,2.45,6],.055,0xa6642a)
}
