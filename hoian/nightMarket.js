import {at} from './sites'

// OSM Nguyễn Hoàng runs southeast along An Hội, then changes direction
// at La Hối. Keep the gap for the junction and use both road segments.
export const axis=[-4.09,102.79,Math.atan2(39.30,-4.18)]
const turn=Math.hypot(39.3,4.18)
const lower=[-8.27,142.09,Math.atan2(65.91,-2.32)]
export function along(u,v=0){
 const site=u>turn?lower:axis
 return [...at(site,u>turn?u-turn:u,v),site[2]]
}
const goods=['ĐÈN LỤA','GỐM THANH HÀ','BÁNH MÌ','QUẠT GIẤY','CHÈ BẮP','LỤA HỘI AN']
export const booths=[]
for(const side of [-1,1]){
 for(const [k,u] of [7,12.25,17.5,23.3,28.6,34,45,50.2].entries()){
  const [x,z,a]=along(u,side*3.93)
  const type=(k+(side===1?3:0))%6
  booths.push({frame:[x,z,a+(side>0?Math.PI:0)],type,name:goods[type],side,u})
 }
}
const red=0xa7311d,gold=0xffce73,oak=0x4c281c,ink=0x241813,ivory=0xffedbc,jade=0x167267
const palette=[0xdb2716,0xff9928,0xf03767,0xffd796,0x1aa78d,0xe44b22,0x8a488f]
export const gate=[...along(5.26)]
gate[2]+=Math.PI/2
export function nightMarket({frame,put,pole,beam,ball,lantern,light,shade,foliage}){
 frame(...gate)
 for(const j of [-1,1]){
  put(3.28*j,3.35,0,.21,4.28,.23,red,0,0,pole)
  for(const y of [1.43,1.62,4.81,5.32])put(3.28*j,y,0,.29,.126,.29,gold,0,0,pole)
  for(let i=0;i<3;i++)lantern(j*3.01,4.55-i*.77,.24,i%2?0xffbd38:0xff3a1f)
  for(const d of [-1,1])beam([j*3.25,4.31,d*.08],[j*2.36,5.25,d*.08],.097,oak)
 }
 for(let i=-16;i<=16;i++){
  const x=i*.246,y=5.55+.347*(i/16)**6
  put(x,y,0,.26,.12,.97,oak)
  put(x,y+.088,0,.143,.95,.143,i%3?0x704234:0x452521,Math.PI/2,0,pole)
  put(x,y-.042,.491,.068,.068,.048,gold,Math.PI/2,0,pole)
 }
 put(0,5.12,0,8.04,.26,.26,red)
 put(0,4.938,.195,4.36,.84,.151,oak)
 for(let j of [-1,1]){
  put(0,4.938+j*.41,.29,4.43,.048,.063,gold)
  put(2.165*j,4.94,.29,.045,.81,.063,gold)
  light(j*1.35,4.75,.51,0xffbb64)
 }
 const glaze=[0x176c70,0xeddfbf,0x874528,0x353e69]
 function vase(x,y,z,s,m){
  put(x,y+.176*s,z,.286*s,.355*s,.286*s,m,0,0,ball)
  put(x,y+.34*s,z,.09*s,.166*s,.09*s,m,0,0,pole)
  for(const [v,d] of [[.409,.132],[.014,.155],[.21,.286],[.235,.279]])
   put(x,y+v*s,z,d*s,.019*s,d*s,v>.28?gold:0x26565b,0,0,pole)
 }
 function fan(x,y,z,c,w){
  for(let k=-7;k<=7;k++){
   const a=k*.172
   put(x+.55*w*Math.sin(a),y+.55*w*Math.cos(a),z+.005*k,.147*w,.87*w,.017,k%2?c:ivory,0,-a)
   beam([x,y,z+.063],[x+w*Math.sin(a),y+w*Math.cos(a),z+.063],.012,oak)
  }
  put(x,y,z+.061,.049,.047,.047,gold,0,0,ball)
 }
 for(const [i,b] of booths.entries()){
  const k=b.type
  frame(...b.frame)
  const h=3.94+.083*(i%4)
  for(let j=-10;j<=10;j++){
   const x=.206*j
   put(x,h-.531,1.297,.207,.177,.051,j%2?red:0x7b2418)
   put(x,h-.608,1.304,.205,.153,.058,j%2?red:0x7b2418,0,0,ball)
   put(x,1.464,1.173,.026,.406,.026,0xa67135,0,.69)
  }
  put(0,1.838,1.169,2.16,.401,.061,k%2?jade:red)
  for(const j of [-1,1]){
   put(0,1.838+j*.185,1.209,2.152,.023,.027,gold)
   lantern(1.766*j,h-.978,1.37,i%2?0xfb3b22:0xffac36)
   beam([1.766*j,h-.44,1.37],[1.766*j,h-.682,1.37],.017,ink)
  }
  if(k===0)continue
  for(let n=-3;n<=3;n++){
   const x=n*.526
   for(let r=0;r<3;r++){
    const y=1.585+r*.65
    if(k===1)vase(x,y,-.714,.89+.36*((n+r+5)%3)/2,glaze[(n+4+r)%4])
    else if(k===3)fan(x,y,-.676,palette[(n+r+7)%7],.258)
    else if(k===5){
     for(let m=0;m<3;m++){
      put(x,y+.096+m*.18,-.668,.48,.176,.426,palette[(n+7+r*3+m)%7])
      put(x+.141,y+.096+m*.18,-.441,.041,.17,.013,gold)
     }
    }else{
     put(x,y+.183,-.733,.276,.346,.276,glaze[(n+4+r)%4],0,0,pole)
     put(x,y+.373,-.733,.304,.071,.304,oak,0,0,pole)
    }
   }
  }
  for(let n=-2;n<=2;n++){
   const x=.699*n,c=palette[(n+3+i)%7]
   if(k===1)vase(x,2.19,.867,1.04+.116*n,glaze[(n+4)%4])
   if(k===3)fan(x,2.18,.85,c,.342)
   if(k===5){
    for(let j=-1;j<=1;j++){
     put(x+.18*j,2.428,.941,.173,.517,.173,palette[(n+j+7)%7],-.18,0,pole)
     put(x+.18*j,2.385,.949,.181,.053,.181,gold,-.18,0,pole)
    }
   }
   if(k===2){
    put(x,2.208,.874,.649,.052,.465,0xbb743b)
    for(const j of [-1,1]){
     put(x,2.314,.873+.114*j,.557,.19,.171,0xd4893e,0,0,ball)
     for(let t=-1;t<=1;t++)put(x+.13*t,2.399,.873+.114*j,.088,.025,.126,0xf2c16b,0,0,ball,.51)
    }
   }
   if(k===4){
    put(x,2.34,.87,.435,.31,.435,0x474040,0,0,pole)
    put(x,2.496,.87,.411,.02,.411,[0xb26132,0xe8c458,0x606923,0x993032,0xebd087][n+2],0,0,pole)
    put(x+.087,2.617,.87,.019,.326,.021,ivory,0,-.488,pole)
    put(x,2.24,1.158,.188,.117,.188,ivory,0,0,ball)
   }
  }
  for(let j=-2;j<=2;j++)light(.65*j,3.31,.645,0xffa248)
 }
}
