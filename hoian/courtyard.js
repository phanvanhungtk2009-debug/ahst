// Brick octagon and timber hoist in the model house courtyard.
// Dimensions are illustrative and independent of historic well locations.
export function well({put,beam,ball,pole,leaf}){
 const cx=-.65,cz=.45,g=0xbb893f,w=0x553825,clay=[0x754c39,0x9a5843,0x945e43,0xa66c47]
 for(let k=0;k<7;k++)for(let i=0;i<16;i++){
  const a=(i+(k%2)*.5)*Math.PI/8,top=k===6
  put(cx+.681*Math.sin(a),1.29+k*.116,cz+.681*Math.cos(a),top?.298:.279,.111,top?.263:.176,top?0xb5a184:clay[(i+3*k)%4],0,0,undefined,a)
 }
 put(cx,1.4,cz,1.31,.316,1.31,0x173030,0,0,pole)
 for(let k=0;k<3;k++){
  for(let i=0;i<14;i++){
   const a=i*Math.PI/7
   put(cx+.789*Math.sin(a),1.32+.153*k,cz+.789*Math.cos(a),.16,.067,.13,k%2?0x55702d:0x36542c,i,3*k,leaf,a)
  }
 }
 for(const j of [-1,1]){
  const x=cx+.866*j
  put(x,2.494,cz,.117,2.51,.126,w)
  put(x,1.401,cz,.233,.339,.24,0x877463)
  for(const f of [-1,1])beam([x,3.16,cz],[x,3.779,cz+f*.58],.082,w)
  for(let i=-7;i<=7;i++){
   put(cx+i*.152,3.932,cz+j*.39,.151,.087,.916,clay[(i+8)%4],.42*j)
   put(cx+i*.152,4.002,cz+j*.39,.107,.921,.104,0x563930,1.57+.42*j,0,pole)
  }
 }
 put(cx,4.204,cz,2.39,.134,.121,0xab8a63)
 put(cx,3.66,cz,2.26,.131,.156,w)
 put(cx,3.012,cz,.117,2.112,.117,w,0,1.57,pole)
 for(let i=-7;i<=7;i++)put(cx+.031*i,3.012,cz,.163,.026,.163,g,0,1.57,pole)
 put(cx,2.657,cz+.074,.019,.74,.019,g,0,0,pole)
 for(const j of [-1,1])beam([cx,2.365,cz+.074],[cx+.142*j,2.203,cz+.074],.016,0x433932)
 put(cx,2.114,cz+.074,.297,.233,.297,0xa57244,0,0,pole)
 for(const y of [2.023,2.18])put(cx,y,cz+.074,.307,.021,.307,0x4b392d,0,0,pole)
 for(let i=0;i<13;i++){
  const x=1.74+.27*Math.sin(i*2.4),z=.15+.239*Math.cos(i*2.4)
  put(x,1.283,z,.257,.063,.24,0x617637,0,0,pole)
  if(i%3===0)for(let j=0;j<7;j++){
   const a=j*.897
   put(x+.048*Math.sin(a),1.382,z+.048*Math.cos(a),.059,.147,.052,0xf59aba,.62,j,ball,a)
  }
 }
}

// Inlaid frieze, carved arch braces and porcelain tea service.
export function salon({p,ball,pole}){
 for(const j of [-1,1]){
  for(const z of [-1.5,-5.5]){
   for(let n=0;n<=12;n++){
    const f=n/12
    p(j*(1.65-.86*f),3.568+.38*Math.sqrt(f),z,.09,.111,.165,n%3?0x724122:0x9f6538)
   }
   for(const y of [3.69,3.85,4.12])p(j*1.65,y,z,.309,.042,.309,0xb27f44,0,0,pole)
   p(j*1.65,2.86,z+.117,.151,1.32,.053,0x782916)
   for(let n=-3;n<=3;n++)p(j*1.65,2.86+n*.147,z+.147,.07,.07,.016,0xd09b52,0,.785)
  }
  for(let i=0;i<5;i++){
   const x=j*(.22+i*.313)
   p(x,4.049,-1.294,.208,.208,.066,0x9e6732,0,.785)
   p(x,4.049,-1.251,.136,.136,.049,0x401d10,0,.785)
   p(x,4.049,-1.216,.053,.053,.038,0xe1b36a,0,0,ball)
  }
  for(const z of [-3.7,-3.29]){
   const x=-2.36+j*.49
   p(x,2.241,z,.192,.022,.192,0xeee4c8,0,0,pole)
   p(x,2.293,z,.118,.089,.118,0xcfc5a2,0,0,pole)
   p(x,2.321,z,.12,.014,.12,0x215473,0,0,pole)
   p(x,2.339,z,.096,.009,.096,0x995623,0,0,pole)
  }
 }
}
