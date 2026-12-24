import * as T from 'three'

// Local coordinates: +X east, -Z north. Distances outside the bridge are compressed.
export function district(scene,random,day){
 const groups={},obj=new T.Object3D()
 function add(type,x,y,z,w,h,d,color,rot=0){
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,rot,0);obj.updateMatrix()
  ;(groups[type]??=[]).push([obj.matrix.clone(),new T.Color(color)])
 }
 const slab=(...a)=>add('solid',...a),round=(...a)=>add('round',...a)
 const green=0x416847,stone=0xbbb8a7,road=0x444c55,white=0xf9eee0
 const palette=[0xe8e7da,0xebe4d6,0xd5dbe1,0xc3cfce,0xd6bd9d,0x94b4b7,0xeddbb4,0xb9c8ca,0xd8d8cc]
 const pick=a=>a[Math.floor(random()*a.length)]
 function beam(a,b,r,color){
  let p=new T.Vector3(...a),q=new T.Vector3(...b)
  obj.position.lerpVectors(p,q,.5);obj.scale.set(r,p.distanceTo(q),r)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),q.sub(p).normalize());obj.updateMatrix()
  ;(groups.solid??=[]).push([obj.matrix.clone(),new T.Color(color)])
 }
 function tree(x,z,h){
  slab(x,5.5+h*.36,z,.21,h*.72,.21,0x6e5945)
  add('tree',x,5.5+h*.83,z,h*.88,h*.74,h*.97,pick([green,0x325839,0x637e44,0x4a743f]))
  for(let k=0;k<3;k++){
   let a=k*2.094+x
   add('tree',x+Math.cos(a)*h*.31,5.5+h*(.66+.05*k),z+Math.sin(a)*h*.28,h*.56,h*.55,h*.61,k===0?0x385633:0x58713b)
  }
  slab(x-.5,5.61,z-.4,h*.86,.025,h*.91,0x364733)
 }
 function tower(x,z,w,h,d,col,glass=false){
  const top=h+5.52
  add(glass?'glass':'wall',x,5.52+h/2,z,w,h,d,col)
  slab(x,top,z,w+.15,.19,d+.15,glass?0x627e8e:pick([stone,0xdbdcdb,0x979da0,0xb66449,0x718e9e]))
  if(h>4)slab(x+.14*w,top+.43,z,w*.46,.85,d*.51,0xd1cdc2)
  if(h>14){
   for(let side of [-1,1])slab(x+side*(w*.5-.12),5.52+h/2,z,.33,h+.65,.66,glass?0x496478:white)
   round(x,top+1.13,z,1,.9,1,0x8395a1)
  }
 }
 // Quays and dense blocks of narrow frontage houses.
 for(let j of [-1,1]){
  slab(j*205,2.75,0,257,5.5,720,0x646866)
  slab(j*80,5.51,0,7,.04,717,stone)
  slab(j*87,5.52,0,6.8,.05,720,road)
  slab(j*205,5.58,0,258,.1,9.9,road)
  slab(j*205,5.66,0,258,.09,.9,green)
  for(let n=0;n<85;n++)for(let k of [-3,-1,1,3])
   slab(j*(79+n*3),5.65,k,1.4,.03,.062,white)
  for(let k=-347;k<350;k+=4){
   if(Math.abs(k)<10||Math.abs(k-174)<7||Math.abs(k+160)<7)continue
   tree(j*(82.8+random()*.45),k,2.6+random()*2.1)
   slab(j*87,5.58,k,.07,.02,2,white)
   if(k%8===1)tree(j*90.5,k,3.3)
  }
  for(let i=0;i<31;i++){
   const X=94+i*7.75
   if(i%5===4){slab(j*X,5.515,0,5,.02,714,road);continue}
   for(let k=-57;k<58;k++){
    let z=k*6.08
    if(Math.abs(z)<10||Math.abs(z+160)<8||Math.abs(z-174)<8||k%7===0)continue
    if(X<119&&(Math.abs(z)<31||Math.abs(z+213)<24))continue
    if(Math.abs(z)<34&&X<200&&random()<.27)continue
    if(i===0&&Math.abs(z)<90&&random()<.34){tree(j*X,z,4);continue}
    const high=random()<.019&&Math.abs(z)>35
    let h=high?13+random()*14:2.3+random()**1.4*6.2
    tower(j*(X+random()*.56),z+random()*.48,5.2+random()*1.6,h,4.2+random()*1.45,high?0x88a8bb:pick(palette),high)
   }
  }
  for(let side of [-1,1])for(let x=93;x<315;x+=4.7)tree(x*j,side*6.1,2.8+random()*1.6)
  for(let z of [-160,174])slab(j*206,5.58,z,256,.13,7,road)
  // Ramp towards the two junctions
  for(let side of [-1,1])beam([j*76.8,6.09,side*2.5],[j*84,5.3,side*2.5],.65,road)
  for(let n=0;n<14;n++)slab(j*(77+n*.51),6.36-n*.055,0,.53,.1,9.75,road)
 }
 round(-87,5.67,0,15,.1,15,road);round(-87,5.78,0,5.9,.12,5.9,white);round(-87,5.85,0,5.45,.1,5.45,green)
 // Distant inland blocks and foothills west of the city
 slab(-497,2.5,0,330,5,780,0x58694e)
 for(let i=0;i<36;i++){
  add('tree',-475-random()*110,2,(i-18)*29,170,42+random()*69,114,0x65869b)
 }
 for(let j of [-1,1]){
  // Receding river bends, wooded spits and parks
  for(let n=0;n<80;n++){
   const z=116+n*3,edge=76-(1-Math.cos(n*.081))*9
   slab(j*(edge+12),2.1,-z,25,4.2,3.05,0x54784b)
   slab(j*(edge+1),3.99,-z,2,.61,3.1,stone)
   if(n>12&&n<19)continue
   add('tree',j*(edge+4),5.06,-z,3.8,3.5,4.4,0x436638)
  }
  for(let i=0;i<140;i++){
   const x=j*(92+random()*23),z=(random()-.5)*66
   if(Math.abs(z)>7)tree(x,z,1.8+random()*3)
  }
  for(let k=0;k<100;k++){
   const x=j*(83+random()*220),z=(random()>.5?1:-1)*(1+random()*3)
   slab(x,5.89,z,1.22,.47,.56,pick([white,road,0x293645,0xa44635]))
  }
 }
 for(let i=0;i<52;i++){
  let z=191+i*2.8,w=15*Math.sin(i*Math.PI/52)
  slab(-72,1.65,z,w+8,3.3,3.1,0x536f43)
  add('tree',-71,3.45,z,w+4,4,4,0x45673c)
 }
 // Distant coastal hotels and hillside silhouettes
 for(let i=-17;i<18;i++){
  if(Math.abs(i)<2)continue
  tower(316,i*18,6,13+random()*13,7,0xc5d6d7)
 }
 for(let i=-10;i<11;i++){
  add('tree',i*36,0,-525,168,61+random()*50,158,0x668aa0)
  add('tree',i*41,0,449,157,52+random()*54,142,0x648298)
 }
 // West approach: broadcast building, antenna and hotel slabs.
 tower(-97,-25,8,16,13,0xfff5dc)
 tower(-97,-33,6,9,3,0xfff8dc)
 for(let j of [-1,1])beam([-101+j*1.5,6,-29],[-101,29,-29],.21,0xb24132)
 for(let n=0;n<14;n++)beam([-101-1.48+n*.10,6+n*1.58,-29],[-101+1.48-n*.10,7.6+n*1.58,-29],.1,white)
 tower(-111,38,9,27,8,0x607989,true)
 tower(-105,48,8,18,6,white)
 tower(99,-39,7,23,7,0x599caa,true)
 tower(96,42,8,25,6,white)
 tower(106,14,8,12,5,0xe4d196)
 tower(-113,-205,10,44,11,0xf4e3ce)
 tower(-98,-233,9,28,11,0x759bb2,true)
 // Tapered glass civic centre with sloping roof and terraced podium
 for(let i=0;i<54;i++){
  let w=11+2.6*Math.sin(i/54*Math.PI)-.027*i
  round(-97+i*.028,6+i*.84,-210,w,.85,w*.75,0x215572)
  round(-97+i*.028,6.37+i*.84,-210,w+.08,.075,w*.75+.1,0x87a4aa)
 }
 for(let i=0;i<5;i++)round(-98,6+i*.69,-211,22-i,.68,28-i,0xc7cccb)
 // Tran Thi Ly inclined mast, fan cables and parallel lower bridge
 slab(0,6,174,165,.75,6.9,0xabadb5)
 slab(0,5.19,181,163,.64,3.7,0x94583c)
 for(let i=-70;i<=70;i+=14)slab(i,2.52,181,1,5,3.8,stone)
 for(let x of [-69,-29,50,71])slab(x,3,174,2.3,6,7,stone)
 beam([-29,6,174],[-38,41,174],1.62,0x3a5369)
 for(let i=0;i<29;i++){
  const p=[-38+i*.145,41-i*.57,174]
  for(let j of [-1,1])beam(p,[47-i*2.43,6.35,174+j*3.2],.092,0x6f8d9e)
  beam(p,[-74+i*1.36,6.45,174],.127,0xd38e62)
 }
 // Swing bridge north of Dragon Bridge
 slab(0,6,-160,162,.77,6,0xc1b9ad)
 for(let i=-70;i<=70;i+=14)slab(i,3,-160,1.22,6,4.3,stone)
 round(0,4,-160,6,8,6,0x8e978a)
 for(let j of [-1,1]){
  beam([0,6,-160+j*2.4],[0,19,-160],.56,0x245677)
  for(let i=1;i<=9;i++)beam([0,18,-160],[j*i*2.6,6.2,-160],.089,0x466987)
 }
 // Sea, distant mountain ridges and coastal strip
 slab(331,1,0,5,2,715,0xe6d5ab)
 for(let i=-11;i<12;i++){
  add('tree',i*39,0,-471,133,38+random()*64,117,0x6386a4)
  add('tree',i*39,0,443,142,27+random()*44,105,0x728da5)
 }
 for(const [kind,items] of Object.entries(groups)){
  const shape=kind==='tree'?new T.IcosahedronGeometry(.5,1):kind==='round'?new T.CylinderGeometry(.5,.5,1,28):new T.BoxGeometry()
  const material=new T.ShaderMaterial({uniforms:{day},defines:{FACADE:kind==='wall'?1:kind==='glass'?2:0},
   vertexShader:`varying vec3 p,n,tint;varying float range;
   void main(){
    vec4 world=instanceMatrix*vec4(position,1.);
    p=world.xyz;n=normalize(mat3(instanceMatrix)*normal);tint=instanceColor;range=distance(cameraPosition,p);
    gl_Position=projectionMatrix*viewMatrix*world;
   }`,fragmentShader:`uniform float day;varying vec3 p,n,tint;varying float range;
   float hash(vec2 a){return fract(sin(dot(a,vec2(4.421,83.74)))*43758.54);}
   void main(){
    float light=.34+.7*max(0.,dot(n,normalize(vec3(.62,.89,.35))));
    vec3 col=tint*light,night=col*.044+vec3(.003,.006,.018);
    #if FACADE>0
    if(abs(n.y)<.5){
     vec2 q=vec2(abs(n.x)>.5?p.z:p.x,p.y-5.54)*vec2(.86,1.);
     vec2 uv=fract(q);float r=hash(floor(q));
     float glass=step(.13,uv.x)*step(.32,uv.y)*step(uv.y,.89);
     #if FACADE==2
     glass=step(.043,uv.x)*step(.135,uv.y);
     #endif
     col=mix(col,vec3(.055,.105,.155)*(.52+r)*light,glass);
     night=mix(night,vec3(.005,.009,.024),glass);
     if(r>.61)night+=glass*(r>.91?vec3(.29,.58,.9):vec3(.83,.49,.19))*(.32+r*.46);
     col*=.52+.48*smoothstep(5.5,9.,p.y);
    }
    #endif
    float haze=smoothstep(165.,860.,distance(cameraPosition,p));
    gl_FragColor=vec4(mix(mix(night,col,day),mix(vec3(.006,.012,.04),vec3(.61,.75,.89),day),haze*.72),1.);
   }`})
  const mesh=new T.InstancedMesh(shape,material,items.length)
  items.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)})
  scene.add(mesh)
 }
}
