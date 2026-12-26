import {architraves,coping,louvre,streetCornice} from './conservation'
import {passage,screen} from './passage'
import {doorway,turnedSpindle,parapet,warehouse} from './joinery'
import {trellis} from './trellis'
import {tiledPitch} from './ceramics'
import {shopLots} from './waterfront'
import {merchantDetail} from './carving'
import {facade} from './facade'
// Photo studies. Dimensions in metres are inferred from doors and handrails.
// Centres follow the direction of Trần Phú, not individual cadastral lots.
import {retainSite,tanky} from './sites'
import {axisZ,shops} from "./shops"
import {workshop} from "./workshop"
export {axisZ}
export const riverZ=x=>87.51+.12242*(x-127.1)
export const rows=[]
for(const side of [-1,1]){
 for(const [x,w,type,h] of [[93,7,'awning',6.94],[100,7,'veranda',7.21],[108,9,'terrace',6.49],[116.5,8,'terrace',6.9],[123.5,6,'lime',4.7],[137,9,'white',7.33],[145,7,'awning',5.17],[152,7,'veranda',7.1],[159,7,'lime',4.7],[166,7,'terrace',6.96]]){
  const south=side===1
  rows.push({x,z:axisZ(x)+side*(south?4.58:4.42),a:-.04956+(south?Math.PI:0),w,h:south?h-.34:h,type:south?({timber:'veranda',awning:'lime',veranda:'white',white:'terrace',terrace:'awning',lime:'lime'})[type]:type})
 }
}
for(const [x,w,h,type] of [[157,9,6.42,'veranda'],[165,7,4.38,'lime'],[173,9,5.3,'old'],[181,7,7.16,'white'],[188,7,4.95,'terrace']]){
 rows.push({x,z:riverZ(x)-7.45,a:.12182,w:w*1.007,h,type,bank:true})
}
rows.push({x:tanky[0],z:tanky[1],a:tanky[2],w:9,h:6.49,type:'timber'})
export const lots=rows.map(({x,z,w,a})=>[x+3.55*Math.sin(a),z-3.55*Math.cos(a),w,7.1,a])
lots.push(...shopLots)
export function retain(entry){
 const [,x,z,w,d,a]=entry
 return retainSite(entry)&&!lots.some(([u,v,b,l,r])=>{
  const s=(x-u)*Math.cos(r)+(z-v)*Math.sin(r),t=(z-v)*Math.cos(r)-(x-u)*Math.sin(r)
  return Math.abs(s)<b*.5+Math.min(w,d)*.38&&Math.abs(t)<l*.5+Math.min(w,d)*.38
 })
}
export function oldtown({tree,frame,put,beam,pole,ball,box,leaf,silk,glass,light,gable,bloom}){
 const ebony=0x2a201b,wood=0x4f372a,ivory=0xf1e5c8,iron=0x252c26,green=0x366555
 let seed=879
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const paint=[0xefad30,0xf5bd46,0xdb8f1d,0xe4a236,0xf1b53f]
 const tile=[0x634538,0x493930,0x8b5740,0x6d4736,0x504237,0x493533]
 function roof(w,h,d,front,depth){
  const slope=Math.atan2(h,d)
  for(let j of [-1,1]){
   const y=depth+h/2,z=front-d+j*d/2,len=Math.hypot(h,d)
   put(0,y,z,w,.12,len,0x4e3830,j*slope)
   tiledPitch(put,0,y+.076,z,w,len,j*slope,()=>pick(tile))
   if(j>0){
    const n=Math.round(w/.277)
    coping({put,pole},w,depth,front,n)
   }
   for(const f of [-1,1])put(f*w*.5,y+.18,z,.17,.34,len+.15,0xa59981,j*slope)
  }
  put(0,depth+h+.17,front-d,w+.29,.32,.38,0x897a65)
  put(0,depth-.072,front,w+.2,.145,.19,0x65594c)
  for(let k=-w/2+.19;k<w/2;k+=.45)put(k,depth-.134,front-.42,.115,.136,.84,wood,.2)
 }
 function lamp(x,y,z,color,size=.37,cord=.45){
  put(x,y,z,size*1.16,size,size*1.16,color,0,0,silk)
  for(const f of [-1,1])put(x,y+f*.46*size,z,size*.35,.063,size*.35,0xa57a39,0,0,pole)
  put(x,y-.83*size,z,.038,.55*size,.038,0xa32c1c)
  put(x,y+size*.413+cord*.5,z,.012,cord,.012,iron)
  light(x,y,z,color)
 }
 function fret(x,y,z,n,step,col){
  put(x,y,z,n*step,n*step,.064,0x262821)
  for(let i=0;i<n;i++)for(let k=0;k<n;k++){
   const u=x+(i-(n-1)/2)*step,v=y+(k-(n-1)/2)*step
   put(u,v,z+.047,step*.69,step*.69,.063,col,0,.785)
   put(u,v,z+.086,step*.46,step*.46,.024,iron,0,.785)
   put(u,v,z+.101,step*.23,step*.23,.02,col,0,.785)
  }
 }
 function shutters(x,y,width,h){
  put(x,y,.07,width+.12,h+.13,.14,ebony)
  put(x,y,.16,width,h,.062,0x2f3030,0,0,glass)
  for(let i=-3;i<=3;i++)put(x+i*width/7,y,.215,.042,h,.062,ebony)
  for(let j of [-1,1]){
   put(x,y+j*h*.33,.22,width,.072,.056,ebony)
   const u=x+j*(width*.5+.206)
   louvre({put,ball},u,y,h,j)
   put(u,y,.164,.407,h,.085,wood,0,0,box,j*.13)
   for(let k=.13;k<h-.09;k+=.088)put(u,y-h/2+k,.241,.354,.054,.074,ebony,.42,0,box,j*.13)
   put(x,y+j*(h/2+.126),.128,width+.39,.126,.256,ivory)
  }
 }
 function flowers(x,y,z,n,tones){
  for(let i=0;i<n;i++){
   const u=x+(random()-.5)*2.34,b=y-.68*random(),v=z+random()*.59
   for(let k=0;k<8;k++)put(u+random()*.49,b+random()*.49,v+.31*random(),.132,.234,.135,pick([0x344c19,0x69862e,0x617325,0x233f16]),i,k,leaf,k)
   for(let k=0;k<4;k++)put(u+random()*.31,b+.23*random(),v+.34,.083,.095,.102,pick(tones),k,i,leaf)
  }
 }
 const petals=[0xc81f61,0xed4c91,0xbe1260,0xf18497]
 const spindle=turnedSpindle()
 function balcony(w,h,white){
  const rail=white?ivory:wood
  put(0,4.31,.79,w,.22,1.67,0x978362)
  for(const y of [4.47,5.18])put(0,y,1.53,w,.119,.23,rail)
  for(let x=-w/2+.15;x<w/2;x+=.212){
   if(white)put(x,4.513,1.54,1,1.031,1,ivory,0,0,spindle)
   else put(x,4.82,1.54,.064,.672,.073,rail)
  }
  if(white)parapet({put,beam,ball,pole,glass,leaf,bloom},w,h)
  for(let j of [-1,0,1]){
   const u=j*w*.31
   shutters(u,(h+4.45)/2,1.25,h-4.75)
   for(let f of [-1,1]){
    const x=u+f*w*.15
    put(x,4.85,1.54,.28,.89,.28,0xd79531)
    put(x,5.32,1.54,.35,.093,.34,ivory)
   }
  }
  for(let k=0;k<9;k++)lamp((k-4)*w/9,h-.54,1.48,white?0xfff4db:[0xcb2514,0x833326,0xe69625][k%3])
  if(white){
   for(let j of [-1,1]){
    const u=j*2.37
    put(u,5.39,1.55,.321,.33,.32,ivory,0,0,pole)
    for(let n=0;n<22;n++)put(u+random()*.41-.21,5.62+random()*.21,1.55+random()*.31,.17,.19,.19,0x466419,n,n,leaf)
   }
   for(let k=0;k<95;k++){
    const px=(k/94-.5)*w
    put(px,h-.18-.065*Math.cos(k*.21),1.51,.19,.175,.21,k%13?0x365520:0xe92741,k,k,leaf)
   }
  }
  if(!white)for(let q=0;q<18;q++){
   const x=(q/18-.49)*w,z=1.74+random()*.28,l=.4+random()**2*1.37
   beam([x,5.09,z],[x+.12,5.09-l,z+.09],.014,0x4e5a20)
   for(let k=0;k<13;k++){
    const green=k%4!==1
    put(x+.09*Math.sin(4*k)+k*.01,5.09-l*k/13,z+.11,.13,.087,.21,green?0x528129:0xdb226d,1.24,k,leaf,k*.53)
   }
  }
  if(!white)for(let i=-1;i<=1;i++)flowers(i*w*.29,5.15,1.5,24,petals)
 }
 function timber(w,h){
  merchantDetail({put,beam,ball,pole})
  // Carved lintel, capstones and low threshold under the recessed doors.
  put(0,3.553,.4,2.047,.15,.231,0x34241f)
  for(const side of [-1,1]){
   for(let k=0;k<4;k++){
    put(side*(1.015+k*.034),2.474,.448-.017*k,.027,2.157,.055,k%2?0x462f24:0x785338)
    put(side*4.321,4.058-.076*k,.465,.44-.043*k,.081,.68-.031*k,0xbe812d)
   }
   for(let k=0;k<12;k++){
    const y=1.623+k*.219
    put(side*2.574,y,.342,3.031,.014,.016,0x231916)
    for(let j=0;j<2;j++)put(side*(1.3+2.54*j),y+.074,.352,.023,.024,.013,0x80593a,0,0,ball)
   }
   for(let i=0;i<7;i++){
    put(side*4.09,4.717+i*.162,.25,.146,.094,.38,i%2?0x725e42:0xa4825a)
    put(side*4.217,4.823+i*.162,.25,.144,.085,.38,0x544638)
   }
  }
  for(const f of [-1,1]){
   const x=f*2.57
   for(let i=0;i<12;i++)put(x,1.73+i*.219,.24,3.12,.212,.21,pick([0x302623,0x41342e,0x372d28,0x42352e]))
   for(const u of [1.013,4.11])put(f*u,2.85,.36,.159,3.22,.215,ebony)
   put(f*4.31,2.89,.38,.36,3.22,.58,0xcd8729)
   put(x,5.37,.085,1.16,1.21,.16,0xdb922a)
   screen({put,beam},x,5.37,.21,2,.44,0x5c8870)
   for(let j of [-1,1])put(x,5.37+j*.488,.21,1.03,.065,.167,0xb68338)
   for(let y of [3.59,5.82]){
    const u=y<4?x:f*1.23
    put(u,y,.65,.239,.41,.22,0xffad3b,0,0,silk)
    light(u,y,.65,0xffad3b)
    for(const j of [-1,1]){
     put(u+j*.168,y,.65,.04,.53,.29,wood)
     put(u,y+j*.234,.65,.45,.051,.39,wood)
    }
    put(u,y-.431,.65,.036,.35,.036,0x943521)
   }
   for(let k=0;k<2;k++){
    const u=f*(k*.49+.245)
    put(u,5.36,.12,.474,1.94,.22,ebony)
    for(let y of [4.97,5.71])put(u,y,.25,.36,.61,.063,wood)
   }
  }
  for(let k=1;k<=4;k++){
   const x=k*.056
   beam([-8.71,5.11+x,1.11+x],[-.67,4.833+x,.868+x],.012,0x241e1b)
   beam([-.67,4.833+x,.868+x],[8.37,5.122+x,.981+x],.012,0x241e1b)
  }
  put(0,2.73,-2.9,2.23,3.12,.16,0x231716)
  for(const j of [-1,1]){
   put(j*1.03,2.76,-1.35,.15,3.2,3.11,ebony)
   for(let k=0;k<3;k++)put(j*.81,2.61,-.68-k*.87,.135,2.77,.14,0x442214)
  }
  put(0,1.36,-1.31,2.1,.11,3.21,wood)
  put(0,3.64,-1.46,2.18,.11,3.16,wood)
  lamp(0,3.19,-2.34,0xffad22,.26)
  for(let n=-3;n<=3;n++)put(n*.235,2.32,-2.73,.19,1.73,.08,0x422417)
  for(let i=0;i<4;i++)put(0,4.183+i*.061,.23,8.23,.055,.22,wood)
  put(0,3.88,.39,2.14,.64,.25,ebony)
  put(0,3.93,.533,1.12,.425,.075,0x995919)
  for(let f of [-1,1])put(f*.369,3.56,.516,.17,.17,.085,0x9a6c47,0,0,ball)
  put(-2.67,2.56,.386,1.04,1.36,.14,0x893e21)
  for(let f of [-1,1])beam([-2.67,3.53,.46],[-2.67+f*.78,3.07,.46],.103,wood)
  tiledPitch(put,0,4.492,.54,8.91,1.52,.22,()=>pick(tile))
  for(let k=0;k<72;k++){
   const x=(k-36)*.124
   put(x,4.39,.54,.14,.132,1.52,pick(tile),.22)
   for(let j=0;j<3;j++)put(x+random()*.08,4.41-random()*.077,1.22-random()*.4,.15,.095,.19,pick([0x6a812b,0x3a591e,0x4e6525]),k,j,leaf)
  }
 }
 passage({frame,tree,put,beam,box,ball,pole,lamp,leaf,bloom,glass})
 for(const {x,z,a,w,h,type,bank} of rows){
  frame(x,z,a)
  facade({put,beam,pole,ball,leaf},w,h,type)
  streetCornice({put,beam,pole,ball},w,h,type)
  if([93,100,116.5,123.5,145,152,166,165,188].includes(x)&&type!=='white'&&type!=='lime'){
   trellis({put,beam,leaf,bloom},w,type==='veranda'?5.26:4.49,type==='veranda'?1.83:1.29,Math.floor(x*13+Math.abs(z)*7),x%2?1:-1)
  }
  const old=type==='old',col=old?0xcfa958:pick(paint)
  const isShop=['white','veranda','lime','awning'].includes(type)
  const shop=!bank&&a<0&&shops.find(s=>s.x===x)
  if(isShop){
   doorway({put,beam,box,pole,ball,lamp},w,h,col,Math.round(x),!!shop)
   if(shop)workshop({put,beam,pole,ball,lamp,leaf,bloom,light},shop,h,col)
  }
  else if(type==='timber'){
   put(0,(h+4.11)/2,-3.55,w,h-4.11,7.1,col)
   for(const j of [-1,1])put(j*2.813,2.67,-3.55,3.374,2.94,7.1,col)
   put(0,2.68,-5.1,w,2.97,3.96,col)
  }else put(0,(h+1.21)/2,-3.55,w,h-1.21,7.1,col)
  if(isShop||type==='timber')for(const j of [-1,1])put(j*(w*.25+.51),1.422,.03,w/2-1.02,.38,.18,0xb79a67)
  else put(0,1.422,.03,w,.38,.18,old?0xaf9b75:0xb79a67)
  put(0,1.251,.43,w,.105,.87,0x918368)
  put(0,1.338,.283,2.34,.14,.54,0xa09a87)
  const front=['veranda','white'].includes(type)?1.79:.88
  for(const f of [-1,1])put(f*(w*.5-.028),h-.059,front*.5-3.99,1,1.77,7.98+front,col,0,0,gable)
  roof(w,1.66,3.99+front/2,front,h)
  if(type==='timber'){timber(w,h);continue}
  if(old){
   warehouse({put,ball},w)
   put(0,4.86,.23,w,1.14,.18,0x544637)
   for(const y of [3.88,4.34])put(0,y,.157,w,.118,.38,0xa49679)
   for(let j of [-1,1])for(let n=0;n<4;n++)fret(j*(1.1+n*.88),4.12,.198,2,.146,0xb56d45)
   for(let j of [-1,1])put(j*.98,3.09,.092,.176,.176,.052,iron)
  }else{
   if(type==='white'||type==='veranda')balcony(w,h,type==='white')
   else if(type==='terrace'&&h>6.2){
    architraves({put,beam},w)
    put(0,4.22,.47,w,.21,1.07,wood)
    for(let j of [-1,0,1])shutters(j*w*.308,5.66,1.16,1.71)
    for(let y of [4.39,h-.24])put(0,y,.082,w,.138,.29,ivory)
    for(let n=0;n<7;n++)lamp((n-3)*w*.14,3.68,.98,n%2?0xc9291e:0xffc541)
   }else if(h>5.4){
    shutters(0,5.58,1.18,1.55)
    for(let f of [-1,1])fret(f*w*.31,5.59,.08,3,.284,green)
   }
   for(const j of [-1,1]){
    const u=j*w*.317
    if(type==='lime'){
     put(u,2.89,.08,1.45,.87,.15,ebony)
     put(u,2.9,.196,1.23,.64,.1,0x292828,0,0,glass)
     put(u,1.49,.48,1.41,.45,.67,0x353733)
     for(let i=0;i<30;i++)put(u+random()*1.3-.65,1.8+random()*.22,.51+random()*.29,.28,.33,.27,0x476122,i,i,leaf)
    }else shutters(u,2.73,1.27,1.86)
   }
  }
  if(!isShop){
   put(0,2.68,.1,1.69,2.78,.189,0x231914)
   for(let i=-4;i<=4;i++)put(i*.161,2.63,.211,.154,2.49,.085,pick([wood,ebony,0x453023]))
  }
  put(0,3.995,.17,1.98,.138,.41,old?0x907b61:ivory)
  if(bank&&x===165)trellis({put,beam,leaf,bloom},w,4.38,1.08,17111,-1)
  if(!bank&&type==='lime'){
   put(0,4.179,.143,1.324,.281,.119,wood)
   for(const j of [-1,1])put(j*.574,4.176,.223,.049,.251,.041,0xc28e50)
  }
  if(type!=='old'&&type!=='lime'){
   for(let j of [-1,1])lamp(j*1.11,3.58,.64,0xd82414)
   if(type!=='white'){
    beam([-w*.45,1.31,.55],[-w*.42,4.46,.74],.119,wood)
    for(let j=0;j<3;j++)flowers(-w*.38+.53*j,4.19+.28*j,.79,32,petals)
   }
  }
 }
 // Paving joints, curbs and narrow gutter on each side of Trần Phú.
 for(let f of [-1,1]){
  for(let i=0;i<160;i++){
   const x=89.5+i*.5
   if(Math.abs(x-129.38)<2.5)continue
   frame(x,axisZ(x)+f*3.6,-.04956)
   put(0,1.224,0,.495,.079,1.89,pick([0x968977,0x817764,0x928a81]))
   put(0,1.226,-f*.996,.49,.074,.166,0xb8aa97)
   put(0,1.215,-f*1.09,.502,.014,.102,0x645d54)
  }
 }
 for(const x of [93,104,122,141,151,164]){
  frame(x,axisZ(x),-.04956)
  tree(0,3.28,5.16+.19*(x%4),x*9871,2.46)
  if(x===93)tree(2.72,2.96,5.48,413,2.05)
  if(x!==104){
   for(let i=0;i<10;i++){
    const point=k=>[.49*k,5.57-.644*Math.sin(Math.PI*k/10),-4.42+.894*k]
    beam(point(i),point(i+1),.019,iron)
    const [u,y,v]=point(i+.5)
    lamp(u,y-.532,v,i%4?0xc72818:0xf7ab2e,.318,.405)
   }
  }
 }
 for(let j=0;j<3;j++)for(let i=0;i<40;i++){
  const at=k=>[89+k*2,6.27+.171*j-.73*Math.abs(Math.sin(.31416*k)),axisZ(89+k*2)-2.61-.14*j]
  beam(at(i),at(i+1),.013,iron)
 }
 frame(168.39,riverZ(168.39)-2.34,.12182)
 tree(0,0,4.97,312,1.74,true)
 tree(-8.25,-.35,5.08,4672,2.34)
 for(let k=-20;k<20;k++){
  put(k,1.225,1.74,.995,.076,.65,0x9e9587)
  if(k%4===0){
   put(k,1.446,1.59,.39,.42,.39,0xc5bda1,0,0,pole)
   put(k,1.623,1.59,.53,.15,.53,0xe0d7c3,0,0,pole)
  }
 }
}
