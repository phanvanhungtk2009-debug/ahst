import * as T from 'three'

// Profiles in metres, local +Z towards the street.
export function turnedSpindle(){
 const profile=[[.057,0],[.057,.047],[.042,.053],[.041,.071],[.061,.082],[.061,.101],
  [.045,.114],[.062,.142],[.068,.186],[.059,.227],[.036,.287],[.024,.333],[.024,.39],
  [.036,.405],[.036,.433],[.028,.441],[.052,.492],[.056,.516],[.047,.552],[.063,.565],[.063,.61]]
 return new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),10)
}
const ebony=0x342019,wood=0x553425,stone=0xb0a485,ivory=0xe7d9bb,brass=0xc48840
export function doorway({put,beam,box,pole,ball,lamp},w,h,col,index,open=false){
 // A real opening in the wall, with a shaded display bay 2.4 m deep.
 const half=.977,side=w/2-half
 for(const j of [-1,1]){
  put(j*(side/2+half),(h+1.21)/2,open?-.11:-3.55,side,h-1.21,open?.22:7.1,col)
  if(!open)put(j*.972,2.68,-1.18,.116,2.84,2.47,wood)
  put(j*1.01,2.68,.085,.158,2.94,.231,ebony)
  put(j*1.01,1.555,.103,.208,.376,.278,stone)
  put(j*1.01,3.991,.152,.211,.155,.284,wood)
  // Folded pairs of louvred leaves, with the leading panel angled out.
  for(let k=0;k<2;k++){
   const angle=j*(k?-.96:1.13),x=j*(.819-.031*k),z=.153+k*.277
   const panel=(u,y,v,b,t,d,c)=>put(x+u*Math.cos(angle)+v*Math.sin(angle),y,z+v*Math.cos(angle)-u*Math.sin(angle),b,t,d,c,0,0,box,angle)
   panel(0,2.55,0,.353,2.24,.068,wood)
   for(const sign of [-1,1])panel(sign*.156,2.55,.051,.033,2.23,.038,ebony)
   for(let n=0;n<14;n++)panel(0,2.498+n*.079,.054,.289,.048,.041,0x32241f)
   for(const y of [1.714,2.17])panel(0,y,.046,.264,.376,.021,0x423026)
   for(const y of [1.51,1.946,2.396,3.594])panel(0,y,.056,.313,.032,.028,ebony)
   panel(-j*.109,2.335,.078,.037,.116,.028,brass)
  }
 }
 put(0,(4+h)/2,-3.55,half*2,h-4,7.1,col)
 if(open)return
 put(0,2.646,-4.74,2*half,2.82,4.72,0x21170f)
 put(0,1.351,-.99,1.981,.138,2.86,0x81644a)
 put(0,3.972,-1.09,2.12,.088,2.6,0x493122)
 put(0,3.638,.04,2.03,.089,.189,ebony)
 for(let k=-7;k<=7;k++)put(k*.124,3.842,.016,.041,.342,.042,wood)
 lamp(0,3.169,-1.912,index%2?0xffa32e:0xffe0ac,.277)
 put(0,1.843,-1.97,1.739,.79,.496,0x3e231b)
 put(0,2.234,-1.918,1.84,.082,.576,0x805339)
 for(let i=-3;i<4;i++){
  const x=i*.213
  if(index%3){
   const paint=[0x954739,0x956328,0xd1ac76,0x3f786a,0xc59852,0x782c24,0x744669][i+3]
   put(x,2.563,-1.744,.152,.553,.182,paint,0,0,pole)
   put(x,2.838,-1.744,.133,.026,.145,ivory,0,0,pole)
   for(const h of [2.352,2.38])put(x,h,-1.744,.162,.012,.194,brass,0,0,pole)
  }else{
   const color=i%2?0x7f927f:0xc9b291
   put(x,2.36,-1.824,.189,.218,.189,color,0,0,ball)
   put(x,2.484,-1.824,.082,.113,.082,color,0,0,pole)
   put(x,2.544,-1.824,.101,.022,.101,0x43635e,0,0,pole)
  }
 }
}
export function parapet({put,beam,ball,pole,glass,leaf,bloom},w,h){
 for(const y of [4.129,4.196,4.498,5.234,5.291]){
  put(0,y,1.674,w+.065,.048,.198,y===4.196?0x807765:ivory)
 }
 for(const j of [-1,0,1]){
  const x=j*w*.308
  put(x,6.742,.188,1.587,.112,.26,ivory)
  put(x,6.806,.211,1.729,.063,.32,0xf4e8cd)
  for(const f of [-1,1]){
   const u=x+f*w*.151
   put(u,4.859,1.68,.352,.705,.088,ivory)
   put(u,4.856,1.735,.291,.624,.05,0xb2772a)
   put(u,4.863,1.773,.237,.523,.049,0xdb9e42)
   put(u,4.281,1.707,.337,.123,.062,0x8c806b)
  }
 }
 for(const x of [-w*.381,0,w*.381]){
  put(x,5.462,1.54,.069,.409,.069,ebony,0,0,pole)
  put(x,5.781,1.54,.174,.311,.174,0xffc477,0,0,glass)
  for(const j of [-1,1])for(const f of [-1,1])put(x+j*.084,5.775,1.54+f*.084,.021,.329,.02,ebony)
  for(const y of [5.616,5.945])put(x,y,1.54,.238,.034,.238,ebony)
  put(x,6.008,1.54,.173,.08,.17,ebony)
  put(x,6.063,1.54,.066,.09,.066,ebony,0,0,ball)
 }
 for(const side of [-1,1]){
  const root=side*2.37
  for(let i=0;i<11;i++){
   const a=i*2.42,u=root+.28*Math.sin(a),v=1.583+.23*Math.cos(a),y=5.711+.23*Math.sin(i*17)
   beam([root,5.454,1.57],[u,y,v],.01,0x5b712b)
   put(u,y,v,.142,.107,.326,0x4c7a2a,-.94,a,leaf,a)
   if(i%3===0)put(u,y+.086,v+.037,.109,.127,.093,0xe95e8a,.38,a,bloom)
  }
 }
}
// Masonry bands, stone jambs and timber panels of a riverside warehouse.
export function warehouse({put,ball},w){
 for(let j of [-1,1]){
  const x=j*(w/2-.174)
  put(x,3.212,.132,.297,3.824,.269,0xa59875)
  put(x,3.179,.273,.219,3.046,.064,0xbca476)
  for(const h of [1.456,3.944,4.37,5.055])put(x,h,.184,.357,.131,.356,stone)
  put(.87*j,2.623,.248,.119,2.604,.114,0x736751)
  put(j*.951,3.171,.231,.16,.191,.054,0x342922)
  for(const y of [3.752,4.45,5.164])put(j*w*.25,y,.241,w*.5,.064,.129,0x8f8063)
 }
 for(let i=-4;i<5;i++){
  put(i*.174,2.603,.258,.166,2.479,.055,[0x5e4832,0x4c3c2a,0x554230][(i+4)%3])
 }
 for(const f of [-1,1])put(f*.135,2.472,.317,.061,.069,.057,brass,0,0,ball)
 put(0,3.736,.287,1.935,.137,.219,0xbbad8b)
 put(0,4.172,.316,1.779,.512,.081,0xc7ad78)
 for(let i=-1;i<2;i++)put(i*.544,4.173,.381,.511,.422,.047,0x867254)
}
