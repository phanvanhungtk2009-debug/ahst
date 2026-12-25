import {roads} from './itinerary'
import {trellis} from './trellis'
import {tiledPitch} from './ceramics'
import {at} from './sites'

// The unlabelled 2.5 m passage on OSM way 1577637551. All offsets are
// measured from its centreline. Keep the southern entrance on Trần Phú.
const line=roads.find(([id])=>id==='1577637551')[4]
const [[ax,az],[bx,bz]]=line
const axis=[ax,az,Math.atan2(bz-az,bx-ax)]
export const passagePoint=(along,across)=>at(axis,along,across)
const edges=[[-1,2.61,8.58],[1,2.74,8.34]]
export const passageLots=[
 [127.59,-22.95,2.51,.37,.005],
 [127.05,-22.54,.57,.57,0],
 ...edges.map(([side,d,l])=>[...passagePoint(8.22,d*side),l,.19,axis[2]]),
 ...[2.2,2.61,3.02,3.43].map(offset=>[...passagePoint(15.83,offset),.91,.42,axis[2]]),
 [...passagePoint(16.37,4.64),6.85,.21,axis[2]],
 ...[13.63,19.04].map(t=>[...passagePoint(t,3.42),.15,2.51,axis[2]])
]
for(const [side,d] of edges)for(const t of [5.1,10.12])passageLots.push([...passagePoint(t,side*(d-.47)),.58,.59,axis[2]])

// Four-lobed glazed ceramic ventilation blocks.
export function screen({put,beam},x,y,z,count,size,glaze){
 const w=size*count
 put(x,y,z,w+.059,w+.059,.087,0x222620)
 for(let i=0;i<=count;i++){
  const u=i*size-w/2
  put(x+u,y,z+.052,.028,w+.032,.039,glaze)
  put(x,y+u,z+.052,w+.032,.028,.039,glaze)
 }
 for(let i=0;i<count;i++)for(let j=0;j<count;j++){
  const u=x+(i+.5)*size-w/2,v=y+(j+.5)*size-w/2
  function petal(t){
   const a=t*Math.PI/12,r=size*(.351-.116*Math.cos(a*4))
   return [u+Math.sin(a)*r,v+Math.cos(a)*r,z+.072]
  }
  for(let n=0;n<24;n++)beam(petal(n),petal(n+1),size*.091,glaze)
  for(let n=0;n<4;n++){
   const a=n*Math.PI/2
   beam(petal(n*6),[u+Math.sin(a)*size*.5,v+Math.cos(a)*size*.5,z+.058],size*.082,glaze)
  }
 }
}
export function passage({frame,tree,put,beam,ball,pole,lamp,leaf,bloom,glass}){
 const wood=0x48291a,ebony=0x282320,clay=0xa95734
 const pots=(x,z,scale)=>{
  put(x,1.42,z,scale,.387,scale,clay,0,0,pole)
  put(x,1.61,z,scale+.059,.066,scale+.059,0x8d4830,0,0,pole)
  put(x,1.652,z,scale-.04,.024,scale-.04,0x392f1c,0,0,pole)
  for(let k=0;k<35;k++){
   const a=k*2.4,h=.26+Math.sin(k*4.13)*.11
   const stem=[x+.21*Math.sin(a),1.79+h*.72+.14*Math.sin(k),z+.22*Math.cos(a)]
   beam([x,1.64,z],stem,.013,0x3f521b)
   put(...stem,.145,.143,.507,k%3?0x567328:0x36542a,-.47-.86*Math.cos(a*7),a,leaf,a)
  }
 }
 for(const [side,d,l] of edges){
  frame(...passagePoint(8.22,side*d),axis[2]+(side>0?Math.PI:0))
  const ochre=side>0?0xe6a62a:0xf9bd45
  put(0,3.002,0,l,3.58,.193,ochre)
  put(0,1.408,.102,l,.366,.23,0x8e7355)
  put(0,4.757,.091,l,.158,.366,0x775745)
  for(let k=0;k<4;k++){
   const x=(k-1.5)*l/4
   put(x,4.52,.32,.123,.142,.75,wood)
   beam([x,4.012,.123],[x,4.504,.617],.086,wood)
  }
  tiledPitch(put,0,4.692,.415,l,.969,.337,()=>wood)
  for(let k=-1;k<=1;k+=2){
   const x=k*2.51
   screen({put,beam},x,3.274,.138,3,.306,side===1?0xcbb888:0x537764)
   put(x,3.84,.15,1.214,.092,.285,0xcab88f)
  }
  put(0,2.569,.17,1.873,2.677,.178,ebony)
  for(let k=-3;k<=3;k++){
   const x=k*.222
   put(x,2.57,.27,.218,2.416,.08,k%2?0x493123:0x392920)
   for(const h of [1.715,3.639])put(x,h,.324,.167,.327,.033,0x594033)
   if(k!==0)continue
   for(const j of [-1,1])put(j*.168,2.416,.348,.083,.071,.065,0xc58437,0,0,ball)
  }
  put(0,1.299,.376,2.037,.16,.614,0x9f9278)
  for(const j of [-1,1]){
   put(j*1.125,2.947,.137,.243,3.433,.348,ochre)
   put(j*1.125,4.162,.193,.339,.15,.443,0xd6bf91)
   lamp(j*1.126,3.758,.752,side===1?0xbc2323:0xffd57e,.384)
  }
  for(const t of [5.1,10.12])pots((t-8.22)*-side,.47,.46)
  if(side===1)trellis({put,beam,leaf,bloom},l,4.754,.785,4939,1)
 }
 // Finish the exposed south wall of OSM footprint 632030497.
 frame(127.541,-23.116,.005)
 put(0,4.39,.035,2.612,6.342,.148,0xc98d2e)
 for(const side of [-1,1]){
  put(side*1.208,4.309,.128,.161,6.205,.212,0xdfb044)
  for(const h of [1.472,4.263,7.26])put(side*1.206,h,.178,.242,.134,.29,0xc4ae83)
 }
 put(0,1.508,.128,2.58,.56,.127,0x8e8463)
 for(const y of [2.662,5.771]){
  put(0,y,.155,1.32,1.68,.105,wood)
  put(0,y,.222,1.21,1.512,.054,0x78603a,0,0,glass)
  for(let i=-3;i<=3;i++)put(i*.155,y,.26,.036,1.536,.049,ebony)
  for(const j of [-1,1]){
   put(.832*j,y,.22,.332,1.683,.123,0x2c4842)
   for(let i=0;i<16;i++)put(.832*j,y-.682+.091*i,.309,.294,.061,.042,0x273732,.26)
   put(0,y+j*.821,.196,1.562,.114,.184,wood)
  }
  put(0,y-.934,.216,1.771,.139,.378,0xbba27b)
 }
 for(const y of [4.147,7.421]){
  put(0,y,.34,2.661,.152,.885,ebony,.297)
  tiledPitch(put,0,y+.103,.34,2.684,.914,.297,()=>0x604432)
  for(let i=-2;i<=2;i++)put(i*.533,y-.09,.45,.081,.117,.833,wood,.297)
 }
 pots(-.492,.598,.472)
 trellis({put,beam,leaf,bloom},2.47,4.367,.669,2711,-1)
 lamp(.85,3.5,.748,0xd02515,.338)
 frame(...axis)
 for(const t of [4.66,10.93,17.9]){
  const strand=k=>[t+.047*k,4.53-.46*Math.sin(k*Math.PI/16),-2.6+.327*k]
  for(let k=0;k<16;k++)beam(strand(k),strand(k+1),.014,ebony)
  for(let k=2;k<16;k+=3){
   const [x,y,z]=strand(k)
   lamp(x,y-.35,z,[0xeec67b,0xc02925,0xd6442a][k%7%3],.333,.25)
  }
 }
 // The courtyard behind the shop opens to the passage. Its furnishings
 // are a design study rather than surveyed features.
 put(16.37,2.877,4.64,6.85,3.335,.209,0xe6ab38)
 for(const t of [13.63,19.04])put(t,2.225,3.42,.15,2.037,2.51,0xe3ab37)
 for(let k=0;k<10;k++)put(13.494+k*.625,1.237,3.32,.619,.035,2.459,0xb07551)
 put(16.37,4.42,4.236,7.03,.201,1.224,wood,-.325)
 for(let k=-1;k<=1;k++){
  const x=16.37+k*1.865
  put(x,2.818,4.529,1.381,2.051,.088,ebony)
  put(x,2.818,4.46,1.251,1.731,.086,0x9d834e,0,0,glass)
  for(let m=-3;m<=3;m++)put(x+m*.177,2.82,4.369,.049,1.843,.077,wood)
  lamp(x,3.894,3.77,0xffb450)
 }
 for(let j=0;j<4;j++)put(15.83,1.335,2.219+j*.41,.91,.231,.404,0x8f7554)
 pots(14.33,2.18,.584)
 tree(18.29,3.13,5.037,67891,1.425)
}
