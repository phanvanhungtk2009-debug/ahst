// Small relief work based on the supplied street-level views.
export function merchantDetail({put,beam,ball,pole}){
 const dark=0x311f19,brown=0x613927,gold=0xd7a469
 for(let k of [-1,1]){
  for(let y of [3.59,5.82]){
   const u=y<4?k*2.57:k*1.23
   for(let n=-2;n<=2;n++)put(u+n*.061,y,.781,.012,.423,.024,brown)
   for(let s of [-1,1]){
    const curl=t=>[u+s*(.191+.137*t+.041*Math.cos(t*8)),y+.32-.63*t,.857]
    for(let i=0;i<15;i++)beam(curl(i/15),curl((i+1)/15),.022,0x833e25)
    put(u,y+s*.229,.831,.42,.026,.029,gold)
   }
   for(let i=0;i<6;i++)put(u+.016*Math.sin(i),y-.33-i*.042,.686,.04,.048,.039,i===0?gold:0xa63c1c,0,0,pole)
  }
  for(const h of [2.12,3.1])for(let q=0;q<4;q++)put(k*.801,h+.071*q,-.157,.07,.061,.86,dark,0,0,undefined,k*.41)
  put(k*.83,2.42,-.17,.244,2.08,.261,brown,0,0,undefined,k*.41)
  for(let j=0;j<6;j++){
   put(k*(.62+j*.028),3.97,.523,.025,.36,.049,dark)
   put(k*1.14,1.64+j*.464,.472,.058,.057,.029,gold,0,0,ball)
  }
  for(let n=0;n<19;n++)put(k*(.046+n*.046),6.096,.293,.016,.421,.03,brown)
  for(let q=0;q<5;q++)put(k*.99,4.19+q*.038,.373,.173+q*.078,.033,.54,brown)
  for(let h of [2.15,5.23]){
   const v=h<4?3.41:3.87
   put(k*v,h,.371,.024,1.45,.026,0x201e19)
  }
 }
 // Scroll work over the carved heritage plaque, and the street number.
 for(let j=-1;j<=1;j+=2){
  const sweep=t=>[-2.67+j*(.57+.198*t*Math.cos(t*6.8)),3.218+.199*t*Math.sin(t*6.8),.547]
  for(let n=0;n<17;n++)beam(sweep(n/17),sweep((n+1)/17),.054,brown)
  put(-2.67+j*.48,2.5,.506,.082,1.29,.082,brown,0,0,pole)
 }
 put(-1.089,3.14,.617,.254,.217,.035,0xa77144)
 for(let i=0;i<2;i++)put(0,1.27+.051*i,.52-.146*i,2.1,.092,.84-.194*i,0x867b67)
}
