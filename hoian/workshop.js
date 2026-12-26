import * as T from 'three'
import {tailoringMesh} from './portraits'
import {display,teaTables} from './shops'

const rosewood=0x533123,ebony=0x321c19,brass=0xc68a39,cream=0xffe9bd,teal=0x215554
const cloth=[0xca2819,0xe9911e,0x267981,0xe8c28b,0x7d294a,0x294258,0xd8583c,0xfbc13b,0x276450,0xb92335]
const profile=points=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),28)
const porcelain=profile([[0,0],[.082,0],[.087,.044],[.147,.179],[.145,.256],[.092,.35],[.096,.385],[.111,.403],[.081,.409],[.081,.35]])
const cup=profile([[0,0],[.034,0],[.054,.083],[.049,.085],[.046,.01],[0,.01]])
const curve=new T.TorusGeometry(.027,.005,6,18)
const tile=new T.BoxGeometry()
tile.userData.finish='encaustic'
const dress=tailoringMesh(true).rotateY(-Math.PI/2)
const sleeve=profile([[.048,-.56],[.05,-.51],[.061,-.27],[.067,-.05],[.052,.012],[.011,.039]])
for(const g of [dress,sleeve])g.userData={finish:'brocade',tint:22}
const lantern=profile([[.1,-.31],[.185,-.243],[.238,-.13],[.251,.01],[.22,.155],[.166,.24],[.095,.274]])
lantern.userData={finish:'silk',tint:21}
const metal=new T.CylinderGeometry(.5,.5,1,32)
metal.userData.finish='pewter'
const apron=new T.CylinderGeometry(.5,.5,1,28)
export function workshop({put,beam,pole,ball,lamp,leaf,bloom,light},shop,h,col){
 const w=shop.width,b=w/2,lights=shop.view===21,tailor=shop.view===22
 const disc=(x,y,z,d,h,c)=>put(x,y,z,d,h,d,c,0,0,apron)
 const flowerpot=(x,y,z)=>{
  put(x,y,z,1,1,1,cream,0,0,porcelain)
  for(const [dy,d] of [[.036,.187],[.195,.304],[.355,.2],[.413,.225]])disc(x,y+dy,z,d,.017,teal)
  for(let i=0;i<11;i++){
   const a=i*2.4,X=x+.27*Math.cos(a),Z=z+.27*Math.sin(a),Y=y+.65+.24*Math.sin(1.6*a)
   beam([x,y+.35,z],[X,Y,Z],.008,0x466236)
   put(X,Y,Z,.132,.036,.286,i%2?0x31562b:0x718233,-.46,.4,leaf,1.57-a)
   if(i%3)put(X,Y+.065,Z,.142,.126,.12,i%2?0xdf3765:0xe67737,i,.6,bloom)
  }
 }
 // Cut through the shopfront into a timber bay. Planks stop short of the
 // doorway so free walking and the outdoor pavement meet at one sill.
 put(0,(4.11+h)/2,-3.645,w,h-4.11,6.85,col)
 put(0,2.66,-6.965,w,2.91,.23,col)
 put(0,1.303,-3.456,w,.214,6.93,0xc7b48b,0,0,tile)
 put(0,4.033,-3.56,w,.13,6.82,rosewood)
 put(0,3.832,.161,2.09,.41,.173,rosewood)
 put(0,3.955,-.26,2.33,.28,.23,ebony)
 for(let i=-8;i<=8;i++)put(i*(w-.5)/16,3.919,-3.56,.084,.115,6.92,ebony)
 for(const v of [-.48,-3.14,-6.58]){
  put(0,3.82,v,w,.153,.131,ebony)
  for(const j of [-1,1]){
   const x=j*(b-.38)
   disc(x,2.61,v,.192,2.57,rosewood)
   disc(x,1.523,v,.255,.23,0x958879)
   beam([x,3.17,v],[x-j*.71,3.815,v],.1,rosewood)
   for(const y of [1.647,3.62,3.72])disc(x,y,v,.229,.038,brass)
  }
 }
 for(const j of [-1,1]){
  put(j*(b-.125),2.66,-3.55,.236,2.9,6.72,col)
  put(j*(b-.27),1.84,-3.55,.074,.88,6.72,rosewood)
  put(j*(b-.31),2.28,-3.55,.092,.073,6.72,ebony)
  for(let k=0;k<27;k++)put(j*(b-.32),1.83,-.32-.241*k,.046,.82,.031,ebony)
  // Shutter backs, pegged braces and transom with an inset fret panel.
  const panel=j*w*.317
  put(panel,2.714,-.242,1.24,1.792,.055,ebony)
  for(let k=-3;k<=3;k++)put(panel+.169*k,2.734,-.286,.159,1.656,.033,rosewood)
  for(const y of [1.983,3.419]){
   put(panel,y,-.319,1.21,.076,.054,ebony)
   for(const t of [-1,1])put(panel+t*.463,y,-.355,.034,.034,.018,brass,0,0,ball)
  }
  for(let i=0;i<4;i++){
   const x=j*(1.327+i*.23)
   put(x,3.786,.104,.144,.144,.134,teal,0,.785)
   put(x,3.786,.177,.109,.109,.02,brass,0,.785)
   put(x,3.786,.191,.078,.078,.021,ebony,0,.785)
  }
  for(const u of [.95,1.04])put(j*u,2.645,-.218,.092,2.57,.173,rosewood)
  // Display cabinets and deep shelves for rolls of silk and porcelain.
  for(const v of [-1.72,-4.82]){
   const x=j*(b-.506)
   put(x,1.613,v,.435,.418,2.49,rosewood)
   for(let k=0;k<5;k++){
    const y=1.84+.43*k
    put(x,y,v,.545,.052,2.54,ebony)
    put(x-j*.264,y,v,.023,.014,2.509,brass)
    if(k===4)break
    for(let n=-4;n<=4;n++){
     if(!lights&&(n+4+k+Math.sign(j))%5===0)continue
     const z=v+n*.264,shade=cloth[(k*23+n+9+(v<-3?3:1)+j)%10]
     if(lights){
      if(n%2===0)lamp(x,y+.223,z,shade,.24,.086)
     }else if(tailor){
      for(let t=0;t<2+((k+n+5)%2);t++)put(x-j*.014*t,y+.076+.091*t,z,.426,.086,.249,cloth[(k*5+t*3+n+10)%10])
     }else{
      disc(x,y+.19,z,.17,.296,n%2?0xefe5bd:0x896044)
      disc(x,y+.34,z,.176,.035,ebony)
      disc(x,y+.18,z,.173,.081,shade)
     }
    }
   }
   for(const k of [-1,1])put(x,2.55,v+k*1.25,.51,2.14,.059,rosewood)
  }
 }
 // Rear counter and wall frieze.
 put(0,2.582,-6.787,w-.52,2.45,.081,ebony)
 for(let i=-9;i<=9;i++)put(i*(w-.81)/18,2.558,-6.723,.074,2.41,.122,rosewood)
 put(0,3.437,-6.524,1.956,.48,.118,brass)
 put(0,3.437,-6.452,1.917,.418,.046,rosewood)
 put(0,1.856,-4.86,2.53,.899,.627,rosewood)
 put(0,2.306,-4.86,2.68,.103,.742,0x925736)
 for(const x of [-.94,-.313,.313,.94]){
  put(x,1.866,-4.537,.557,.67,.043,ebony)
  put(x,1.866,-4.509,.505,.596,.044,0x85442b)
  put(x,1.866,-4.479,.226,.226,.032,brass,0,.785)
  put(x,1.866,-4.459,.188,.188,.031,rosewood,0,.785)
 }
 for(const j of [-1,1]){
  lamp(j*1.51,3.357,-4.2,lights?0xff5427:0xffd887,.41,.296)
  lamp(j*1.93,3.44,-.96,0xffce7e,.319,.29)
  flowerpot(j*(b-1.18),1.41,-5.933)
 }
 flowerpot(-1.018,2.363,-4.844)
 if(lights){
  for(let k=0;k<3;k++){
   const v=-1.36-k*1.98
   put(0,3.828,v,w-.71,.06,.068,rosewood)
   for(let i=-5;i<=5;i++){
    if(!i&&k>0)continue
    const size=.298+.14*(.5+.5*Math.sin(13*i+k*7))
    const y=3.58-(Math.abs(i)>=3?.48:0)-.128*Math.sin(i*2+k*5)
    lamp(i*.648,y,v,cloth[(i+10+3*k)%10],size,3.84-y-.41*size)
   }
  }
  for(const [u,v] of display){
   disc(u,1.85,v,.18,.88,rosewood)
   for(const [y,d] of [[1.467,.66],[1.56,.39],[2.18,.51],[2.27,.731]])disc(u,y,v,d,.088,rosewood)
   put(u,2.675,v,1.28,1.13,1.28,shop.variants[0][1],0,0,lantern)
   for(const y of [2.332,2.983])disc(u,y,v,.249,.067,brass)
   disc(u,3.42,v,.016,.856,ebony)
   for(let i=0;i<18;i++){
    // Gilt edging follows the changing radius of the silk globe.
    const a=i*Math.PI/9
    for(const [y,r] of [[2.49,.282],[2.858,.277]])put(u+r*Math.cos(a),y,v+r*Math.sin(a),.019,.039,.019,brass,0,.4,ball)
   }
   light(u,2.69,v,0xff7623,true)
  }
  for(let n=0;n<6;n++)lamp(-1.925+.77*n,2.537,-6.27,cloth[n],.417,1.03)
 }else if(tailor){
  for(const [u,v] of display){
   const c=shop.variants[0][1]
   disc(u,1.46,v,.556,.091,rosewood)
   disc(u,2.315,v,.053,1.738,brass)
   disc(u,3.021,v,.119,.214,0xc39164)
   disc(u,3.128,v,.155,.042,ebony)
   put(u,2.365,v,1,1,1,c,0,0,dress)
   for(const j of [-1,1]){
    put(u+j*.186,2.88,v,.91,1,.97,c,0,j*.129,sleeve)
    disc(u+j*.253,2.337,v,.092,.024,brass)
   }
   for(let k=0;k<6;k++)put(u-.025*k,2.941-k*.026,v+.101,.018,.016,.022,cream,0,0,ball)
  }
  for(let k=0;k<6;k++)put(.87,2.39+k*.056,-4.85,.58,.053,.438,cloth[k])
  for(let k=0;k<17;k++){
   const u=.345*(k-8)
   disc(u,2.102,-6.179,.283,1.33,cloth[k%10])
   disc(u,2.79,-6.179,.138,.116,cream)
   for(const y of [1.58,2.61])disc(u,y,-6.179,.289,.025,brass)
  }
  // Hand-wheel sewing machine.
  for(const [u,y,x,r] of [[.386,2.566,.158,.132],[.242,2.678,.437,.138],[.029,2.633,.122,.162]]){
   put(u,y,-4.828,x,r,.127,0x1a2921,0,0,ball)
  }
  put(.206,2.388,-4.828,.601,.051,.269,0x192325)
  put(.205,2.417,-4.769,.522,.005,.094,brass)
  put(.222,2.684,-4.743,.394,.014,.011,brass)
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   beam([.526,2.664,-4.828],[.526,2.664+.105*Math.cos(a),-4.828+.105*Math.sin(a)],.008,brass)
  }
  disc(.173,2.804,-4.829,.053,.119,0x9c2341)
  for(const y of [2.755,2.859])disc(.173,y,-4.829,.065,.009,cream)
  beam([.162,2.829,-4.815],[.008,2.753,-4.802],.003,cream)
  put(-.226,2.371,-4.757,.352,.019,.475,0x296456,0,0)
  put(.405,2.55,-4.828,.124,.314,.153,0x192325)
  put(.207,2.69,-4.828,.513,.109,.153,0x192325)
  put(.016,2.548,-4.828,.014,.249,.014,brass)
  put(.529,2.664,-4.828,3.87,3.87,2,brass,0,0,curve,Math.PI/2)
 }else{
  function phin(x,y,z){
   disc(x,y+.007,z,.186,.014,cream)
   put(x,y+.012,z,1,1,1,cream,0,0,cup)
   put(x+.059,y+.065,z,1,1,1,cream,0,0,curve)
   for(const [dy,d,h] of [[.103,.146,.01],[.15,.098,.093],[.197,.121,.011],[.182,.104,.004],[.12,.104,.004]]){
    put(x,y+dy,z,d,h,d,0xc3c0b4,0,0,metal)
   }
   disc(x,y+.063,z,.108,.007,teal)
   disc(x,y+.073,z,.11,.004,teal)
   disc(x,y+.013,z,.169,.003,teal)
   disc(x,y+.211,z,.021,.017,ebony)
  }
  // Fern basket by the eaves and a glazed vase behind the counter.
  flowerpot(1.501,1.41,-.55)
  for(const [u,v] of teaTables){
   for(const [y,d,h] of [[1.445,.534,.064],[1.75,.116,.635],[2.04,.75,.059],[2.108,.926,.083]])disc(u,y,v,d,h,rosewood)
   for(const j of [-1,1]){
    const z=v+j*.79
    disc(u,1.851,z,.431,.084,0x955727)
    for(const k of [-1,1]){
     for(const a of [-1,1])put(u+k*.146,1.625,z+.146*a,.044,.427,.044,rosewood)
     put(u+k*.163,2.064,z+.165*j,.039,.51,.042,rosewood)
    }
    for(const y of [2.15,2.31])put(u,y,z+.165*j,.438,.062,.042,rosewood)
    phin(u+.121*j,2.151,v+.213*j)
   }
   lamp(u,3.349,v,0xffd898,.437,.35)
   const h=2.157
   const x=u-.296
   disc(x,h+.049,v,.107,.094,teal)
   disc(x,h+.096,v,.111,.013,brass)
   for(let i=0;i<11;i++){
    const a=2.4*i
    put(x+.049*Math.sin(a),h+.132+.027*Math.sin(i),v+.049*Math.cos(a),.062,.019,.139,0x637d38,-.61,.37,leaf,a)
   }
  }
  for(let k=0;k<3;k++)phin(.287*k+.312,2.361,-4.769)
  put(0,2.342,-6.35,3.31,.113,.414,rosewood)
  for(let k=-3;k<=3;k++){
   disc(.405*k,2.593,-6.35,.256,.395,k%2?teal:0x996338)
   disc(.405*k,2.615,-6.35,.261,.086,cream)
   disc(.405*k,2.79,-6.35,.276,.057,brass)
  }
 }
}
