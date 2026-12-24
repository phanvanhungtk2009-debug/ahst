import {landmarks} from './landmarks.js'
import supplement from './supplement.json'
import map from './han.json'
export function bank(z){const i=Math.max(0,Math.min(97,z-5));return T.MathUtils.lerp(map.trees[Math.floor(i)],map.trees[Math.floor(i)+1],i%1)}
import * as T from 'three'

// Local coordinates: +X east, -Z north. The local axes follow the Dragon Bridge centreline.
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
  if(Math.abs(x)<81&&Math.abs(z)<6.5)return
  slab(x,5.5+h*.36,z,.21,h*.72,.21,0x6e5945)
  add('tree',x,5.5+h*.83,z,h*.88,h*.74,h*.97,pick([green,0x325839,0x637e44,0x4a743f]))
  for(let k=0;k<3;k++){
   let a=k*2.094+x
   add('tree',x+Math.cos(a)*h*.31,5.5+h*(.66+.05*k),z+Math.sin(a)*h*.28,h*.56,h*.55,h*.61,k===0?0x385633:0x58713b)
  }
  slab(x-.5,5.61,z-.4,h*.86,.025,h*.91,0x364733)
 }
 // Projected OSM polygons. Keep all facade vertices in a shared buffer.
 const blocks=[null,{}]
 function polygon(ring,bottom,h,color,facade=false){
  const group=facade?1:0
  const tile=Math.floor(ring[0][0]/100)+','+Math.floor(ring[0][1]/100)
  const b=facade?(blocks[1][tile]??={v:[],n:[],c:[]}):(blocks[0]??={v:[],n:[],c:[]})
  const col=new T.Color(color)
  const path=ring.slice(0,-1).map(([x,z])=>new T.Vector2(x,z))
  if(path.length<3)return
  const top=bottom+h
  function v(i,y,nx,ny,nz){const q=path[i];b.v.push(q.x,y,q.y);b.n.push(nx,ny,nz);b.c.push(col.r,col.g,col.b)}
  for(const face of T.ShapeUtils.triangulateShape(path,[]))for(const i of face)v(i,top,0,1,0)
  if(!h)return
  const sign=T.ShapeUtils.isClockWise(path)?-1:1
  for(let i=0;i<path.length;i++){
   let j=(i+1)%path.length,u=path[j].clone().sub(path[i]).normalize()
   const side=(k,y)=>v(k,y,u.y*sign,0,-u.x*sign)
   side(i,bottom);side(j,bottom);side(i,top);side(j,bottom);side(j,top);side(i,top)
  }
 }
 for(let ring of map.land)polygon(ring,-.5,6,0xa6a793)
 for(let ring of map.green)polygon(ring,5.53,0,0x658847)
 for(let ring of map.water)polygon(ring,5.555,0,0x47869e)
 const walls=[0xeadccc,0xb3c4cb,0xe3e5de,0xc8b6a7,0xd1e5df,0x9facab,0xccc4be]
 const special=landmarks({add,beam,slab,round,polygon,tree})
 for(const [id,height,p] of map.buildings){
  if(special(id,p))continue
  const area=Math.abs(T.ShapeUtils.area(p.map(a=>new T.Vector2(...a))))
  const H=height*.2026||({295178275:34,295178280:31}[id]||Math.min(17,1.4+Math.sqrt(area)*(.32+(id%17)*.066)))
  polygon(p,5.51,H,H>13?0x708ea0:walls[id%walls.length],true)
  if(area>9){
   const x=p.slice(1).reduce((u,q)=>u+q[0],0)/(p.length-1),z=p.slice(1).reduce((u,q)=>u+q[1],0)/(p.length-1)
   if(id%3)slab(x,5.74+H,z,1,.44,1.2,0xc3c8c5)
   if(id%4===0)round(x,6.12+H,z,.57,.56,.57,0x94b2bf)
   if(area>50&&H>6)slab(x,5.89+H,z,2.95,.77,2.25,0x9cacae)
  }
 }
 for(const [id,ring] of supplement.entries()){
  const area=Math.abs(T.ShapeUtils.area(ring.map(a=>new T.Vector2(...a))))
  polygon([...ring,ring[0]],5.51,Math.min(7.5,.87+Math.sqrt(area)*(.29+id%8*.078)),walls[id%walls.length],true)
 }
 // Transition from the sculpted deck to the lower projected street surface.
 for(const sign of [-1,1]){
  const length=sign>0?3.33:2.08
  obj.position.set(sign*(77+length/2),5.984,0)
  obj.rotation.set(0,0,-sign*Math.atan2(.776,length))
  obj.scale.set(Math.hypot(length,.776),.09,8.15)
  obj.updateMatrix()
  groups.solid.push([obj.matrix.clone(),new T.Color(road)])
 }
 function strip(a,b,w,y,h,col){
  let dx=b[0]-a[0],dz=b[1]-a[1]
  add('solid',(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz)+.09,h,w,col,-Math.atan2(dz,dx))
 }
 for(const [id,name,w,bridge,path] of map.roads){
  for(let n=1;n<path.length;n++){
   const a=path[n-1],b=path[n]
   strip(a,b,w,bridge?5.8:5.59,bridge?.84:.07,w<.6?0xaaa99c:0x505561)
   if(w>1.25)strip(a,b,.038,bridge?6.24:5.64,.018,0xdfd8bd)
  }
 }
 for(const line of map.banks)for(let i=1;i<line.length;i++)strip(line[i-1],line[i],.41,4.97,1.23,0xc2b699)
 // Quay tree rows set back from the mapped water edge
 for(const line of [map.banks[0],map.banks[2]])for(let i=1;i<line.length;i++){
  let [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz)
  for(let d=1.7;d<len;d+=3.25){
   let xx=x+(dx*d+dz*1.65)/len,zz=z+(dz*d-dx*1.65)/len
   if(Math.abs(zz)<8||Math.abs(zz+248)<8||Math.abs(zz-246)<10||xx>0&&zz>0&&zz<105)continue
   tree(xx,zz,2.35+random()*1.6)
  }
 }
 for(let ring of map.green){
  for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i],dx=ring[i-1][0]-x,dz=ring[i-1][1]-z,d=Math.hypot(dx,dz)
   for(let u=1.4;u<d;u+=4.2)tree(x+dx*u/d,z+dz*u/d,2.1+random()*1.9)
  }
 }
 for(let z=6;z<100;z++){
  let a=bank(z),b=bank(z+1)
  strip([a+2,z],[b+2,z+1],4.3,5.59,.11,0x9d9083)
  strip([a+.22,z],[b+.22,z+1],.07,6.12,.06,stone)
  slab(a+.22,5.86,z,.07,.54,.07,stone)
  if(z%8===0)tree(a+3.6,z,3.1)
 }
 // Main spans use OSM centreline positions with schematic superstructures.
 for(let x=-32;x<100;x+=22)slab(x,2.85,249.1-.107*x,2.1,5.7,6,stone)
 for(let x=-28;x<69;x+=12)slab(x,2.85,229.2-.106*x,1.2,5.7,2.6,stone)
 beam([1,6,249],[-9,41,250],1.7,0x4c6879)
 for(let i=0;i<27;i++){
  let x=78-2.78*i
  for(let j of [-1,1])beam([-9+i*.16,41-i*.56,250],[x,6.35,249.1-.107*x+j*3],.096,0x87959d)
  beam([-9+i*.16,41-i*.56,250],[-36+i*1.28,6.35,253-i*.137],.1,0xcf8853)
 }
 for(let x=-50;x<41;x+=14)slab(x,2.8,-248.6-x*.1,1.4,5.6,4,stone)
 round(-15,4,-247,5.5,8,5.5,0x8e978a)
 for(let j of [-1,1]){
  beam([-15,6,-247+j*2.4],[-15,19,-247],.55,0x245677)
  for(let i=1;i<=9;i++)beam([-15,18,-247],[-15+j*i*2.6,6.2,-247-j*i*.26],.09,0x466987)
 }
 for(let i=-12;i<=12;i++){
  add('tree',i*39,0,-536,180,39+random()*69,154,0x6386a4)
  add('tree',i*39,0,488,175,27+random()*44,142,0x728da5)
  add('tree',-540,0,i*40,180,41+random()*67,151,0x718da5)
 }
 for(const [kind,items] of [...Object.entries(groups),['ground',blocks[0]],...Object.values(blocks[1]).map(a=>['buildings',a])]){
  const merged=!Array.isArray(items)
  const shape=merged?new T.BufferGeometry():kind==='tree'?new T.IcosahedronGeometry(.5,1):kind==='round'?new T.CylinderGeometry(.5,.5,1,28):new T.BoxGeometry()
  const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{day},defines:{FACADE:kind==='buildings'?1:kind==='panel'?2:0},
   vertexShader:`attribute vec3 pigment;varying vec3 p,n,tint;varying float range;
   void main(){
    #ifdef USE_INSTANCING
    vec4 world=instanceMatrix*vec4(position,1.);
    n=normalize(mat3(instanceMatrix)*normal);tint=instanceColor;
    #else
    vec4 world=vec4(position,1.);n=normal;tint=pigment;
    #endif
    p=world.xyz;range=distance(cameraPosition,p);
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
     float variant=hash(floor(tint.xy*73.));
     float gap=mix(.11,.25,variant);
     float glass=step(gap,uv.x)*step(.24,uv.y)*step(uv.y,.89);
     float frame=step(.9,uv.y)+.4*step(uv.x,.035);
     col*=.85+.15*uv.y+.12*frame;
     if(variant>.69)glass=step(.042,uv.x)*step(.25,uv.y);
     if(p.y<6.42){glass=step(.075,uv.x);col*=.78;}
     #if FACADE==2
     glass=step(.043,uv.x)*step(.135,uv.y);
     #endif
     vec3 ray=reflect(normalize(p-cameraPosition),normalize(n));
     vec3 reflection=mix(vec3(.024,.052,.077),vec3(.25,.45,.61),smoothstep(-.31,.58,ray.y+.074*sin(23.*ray.x)));
     // Reflected skyline, curtains behind the glass and recessed frames
     float horizon=hash(vec2(floor(atan(ray.z,ray.x)*31.),4.))*.23;
     reflection*=.52+.48*smoothstep(horizon-.09,horizon+.02,ray.y);
     float edge=pow(1.-clamp(abs(dot(normalize(n),ray)),0.,1.),4.);
     float blinds=step(.67,r)*step(uv.y,.51+r*.25);
     float mullion=1.-smoothstep(.009,.035,abs(uv.x-.52));
     vec3 pane=reflection*(.63+.45*r)*(.68+.49*light)+edge*vec3(.14,.19,.23);
     pane=mix(pane,vec3(.33,.32,.27)*light,blinds*.48);
     col=mix(col,pane*(1.-.56*mullion),glass);
     col*=.77+.23*smoothstep(.01,.21,1.-uv.y);
     if(p.y<6.52 && variant>.31){
      float awning=step(6.24,p.y)*step(p.y,6.47);
      vec3 trim=mix(vec3(.035,.24,.22),vec3(.65,.15,.043),step(.63,variant));
      col=mix(col,trim*(.72+.28*step(.46,fract(uv.x*6.))),awning);
      night+=trim*awning*.46;
     }
     if(uv.y>.88&&variant>.32)col*=.74;
     night=mix(night,vec3(.005,.009,.024),glass);
     if(r>.61)night+=glass*(1.-.8*mullion)*(1.-.53*blinds)*(r>.91?vec3(.29,.58,.9):vec3(.83,.49,.19))*(.32+r*.46);
     col*=.52+.48*smoothstep(5.5,9.,p.y);
    }
    #endif
    #if FACADE==0
    if(abs(n.y)<.6&&distance(p.xz,vec2(-100.1,-360.))<5.2&&p.y>8.55){
     vec3 r=reflect(normalize(p-cameraPosition),normalize(n));
     float rim=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-p))),3.);
     col+=vec3(.115,.19,.21)*(.25+.75*smoothstep(-.52,.14,r.y+.1*sin(r.x*9.)))+.22*rim;
     night+=vec3(.006,.04,.065);
    }
    if(p.y>=5.48&&p.y<5.68&&n.y>.8){
     vec2 u=p.xz-vec2(-100.5,-360.);
     vec2 v=p.xz-vec2(-81.9,-366.);
     float a=length(u+vec2(19.,10.)*clamp(-dot(u,vec2(19.,10.))/461.,0.,1.));
     float b=length(v+vec2(16.,8.)*clamp(-dot(v,vec2(16.,8.))/320.,0.,1.));
     col*=.61+.39*smoothstep(3.6,5.2,min(a,b));
    }
    #endif
    float haze=smoothstep(220.,920.,distance(cameraPosition,p));
    gl_FragColor=vec4(mix(mix(night,col,day),mix(vec3(.006,.012,.04),vec3(.61,.75,.89),day),haze*.72),1.);
   }`})
  if(merged){
   for(const [k,a] of [['position',items.v],['normal',items.n],['pigment',items.c]])shape.setAttribute(k,new T.Float32BufferAttribute(a,3))
   scene.add(new T.Mesh(shape,material));continue
  }
  const mesh=new T.InstancedMesh(shape,material,items.length)
  items.forEach(([m,col],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,col)})
  scene.add(mesh)
 }
}
