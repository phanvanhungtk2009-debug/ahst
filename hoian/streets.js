import * as T from 'three'
import streets from './streets.json'
import {roads,route} from './itinerary'

// Render a single triangulated surface per finish. Junctions are cut once in
// streets.py. No overlapping rectangles at corners and no curb across alleys.
export function streetscape(scene,{frame,put,beam,pole,lantern}){
 const tint={gutter:0x706852,asphalt:0x756f69,concrete:0xb1a693,pavers:0x9a8971,plates:0xaaa392}
 for(const [kind,triangles] of Object.entries(streets.surfaces)){
  if(!triangles.length)continue
  const mesh=new T.BufferGeometry(),xyz=[]
  for(const tri of triangles){
   const [a,b,c]=tri
   const area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
   for(const [x,z] of area>0?[a,c,b]:[a,b,c])xyz.push(x,1.217,z)
  }
  mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  mesh.computeVertexNormals()
  const surface=new T.Mesh(mesh,new T.MeshStandardMaterial({name:'street-'+kind,color:tint[kind]}))
  surface.receiveShadow=true;scene.add(surface)
 }
 for(const [,name,w,bridge,line,typ] of roads){
  if(!bridge)continue
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[u,v]=line[i],l=Math.hypot(u-x,v-z)
   frame((x+u)/2,(z+v)/2,Math.atan2(v-z,u-x))
   put(0,1.055,0,l+.11,.33,w,0x73624c)
   const wood=typ==='timber',step=wood?.2:.48,n=Math.ceil(l/step)
   for(let k=0;k<n;k++){
    const a=(k+.5)*l/n-l/2
    if(wood)put(a,1.232,0,l/n-.006,.03,w-.08,[0x76513a,0x835e44,0x68432f][k%3])
    else for(let q=-3;q<=3;q++)put(a,1.232,q*w/7,l/n-.009,.031,w/7-.009,[0x948675,0xab9780,0xa19282][(k+q+3)%3])
   }
   for(const j of [-1,1]){
    for(const y of [1.39,1.93,2.22])put(0,y,j*w*.478,l,.096,.1,0x60352a)
    const count=Math.ceil(l/2.49)
    for(let k=0;k<count;k++){
     const a=k*l/count-l/2,b=(k+1)*l/count-l/2,v=j*w*.478
     put(a,1.779,v,.15,1.12,.15,0x582c20)
     put(a,2.36,v,.194,.078,.194,0xbd833c)
     for(let i=1;i<8;i++)put(a+(b-a)*i/8,1.666,v,.041,.543,.046,0x824931)
     if(name==='Cầu An Hội'&&k%3===0){
      put(a,3.07,v,.073,1.71,.073,0x3a2a26,0,0,pole)
      beam([a,3.88,v],[a,3.88,v-j*.48],.053,0x482823)
      lantern(a,3.554,v-j*.44,j>0?0xffc256:0xff6638)
     }
    }
    if(l>9)put(0,.54,j*w*.36,.45,1.26,.45,0x655c50)
   }
  }
 }
}

// Split a triangle along each roof fold. Concave yards, notches and angled
// street walls all retain their OSM plan instead of filling the bounding box.
function cut(p,h,side){
 const out=[]
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],inside=side*(a[2]-h)>=0
  if(inside)out.push(a)
  if(inside!==(side*(b[2]-h)>=0)){
   const t=(h-a[2])/(b[2]-a[2])
   out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),h])
  }
 }
 return out
}
export function shopHouses(scene,houses,{frame,put,lantern,glass,pole,flowers}){
 const nearRoute=(x,z)=>route.some(([u,v],i)=>{
  if(!i)return false
  const dx=route[i-1][0]-u,dz=route[i-1][1]-v
  const k=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-u-k*dx,z-v-k*dz)<9.6
 })
 const batches=new Map(),color=new T.Color()
 const wall=[0xca9039,0xe6ac43,0xe6be72,0xc88e38,0xe3c689,0xc3ad83,0xc88c32,0xaca999,0xe3d9bd,0xcebb99,0x9c917a,0xd5ae64]
 const clay=[0x574536,0x6c4937,0x744d3e,0x855a42,0x66483b]
 const wood=0x523427,dark=0x302320
 for(const [id,x,z,w,d,a,levels] of houses){
  // The two deep parcels continue behind the new open timber bays.
  // Keep the back wings and replace only the overlapping street-facing ends.
  const [outline,fronts]=streets.lots[id]
  const shared=id==='636069603'||id==='636069604'
  const ring=shared?outline.map(([u,v])=>[u,Math.min(v,-22.3-.0496*(u-129.38))]):outline
  const faces=shared?[]:fronts
  const cell=Math.floor(x/54)+','+Math.floor(z/54)
  if(!batches.has(cell))batches.set(cell,{xyz:[],rgb:[],uv:[]})
  const {xyz,rgb,uv}=batches.get(cell)
  let kind=2
  let mapping=p=>[(p[0]-x)*Math.cos(a)+(p[2]-z)*Math.sin(a),(p[1]-height)*2.272]
  function triangle(p,q,r,c){
   color.setHex(c)
   xyz.push(...p,...q,...r)
   for(const pt of [p,q,r]){
    rgb.push(color.r,color.g,color.b)
    uv.push(...mapping(pt),height,kind)
   }
  }
  const n=+id,twice=Number(levels)>=2||(!levels&&n%7<4)
  const height=(twice?7.32:4.39)+.091*((n%9)-4)
  const plaster=wall[(n*17)%wall.length],tint=clay[n%clay.length]
  const pts=ring.map(([u,v])=>[u,v,(v-z)*Math.cos(a)-(u-x)*Math.sin(a)])
  const ds=pts.map(v=>v[2]),low=Math.min(...ds),length=Math.max(...ds)-low
  const span=length/Math.max(1,Math.round(length/9)),half=span/2
  const roof=([u,v,b])=>[u,height+.49*(half-Math.abs((b-low)%span-half)),v]
  const ridge=[]
  for(const tri of T.ShapeUtils.triangulateShape(ring.map(v=>new T.Vector2(...v)),[])){
   const p=tri.map(i=>pts[i])
   for(let t=low;t<low+length-.001;t+=half){
    const poly=cut(cut(p,t,1),t+half,-1)
    if(Math.round((t-low)/half)%2===0){
     const line=poly.filter(p=>Math.abs(p[2]-t-half)<.00001)
     if(line.length===2)ridge.push(line.map(roof))
    }
    for(let j=2;j<poly.length;j++)triangle(roof(poly[0]),roof(poly[j]),roof(poly[j-1]),tint)
   }
  }
  function crown(s,e,size,col){
   const dx=e[0]-s[0],dz=e[2]-s[2],len=Math.hypot(dx,dz)
   if(len<.01)return
   const side=(p,f)=>[p[0]+dz*f*size/len,p[1]+.032,p[2]-dx*f*size/len]
   const up=p=>[p[0],p[1]+size*1.33,p[2]]
   kind=3
   for(const f of [-1,1]){
    triangle(side(s,f),up(s),side(e,f),col)
    triangle(side(e,f),up(s),up(e),col)
   }
  }
  for(const [s,e] of ridge)crown(s,e,.164,n%3?0x726355:0x887b69)
  for(let i=0;i<pts.length;i++){
   const p=pts[i],q=pts[(i+1)%pts.length],edge=[p]
   for(let h=low+half;h<low+length-.001;h+=half){
    const t=(h-p[2])/(q[2]-p[2])
    if(t>0&&t<1)edge.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),h])
   }
   edge.push(q);edge.sort((u,v)=>(u[2]-v[2])*Math.sign(q[2]-p[2]))
   const width=Math.hypot(q[0]-p[0],q[1]-p[1])
   const count=Math.max(1,Math.round(width/2.74))
   mapping=pt=>[Math.hypot(pt[0]-p[0],pt[2]-p[1])*count/Math.max(.01,width),pt[1]]
   const isFront=faces.some(([idx])=>idx===((i+1)%pts.length))
   for(let k=1;k<edge.length;k++){
    const s=roof(edge[k-1]),e=roof(edge[k]),l=[s[0],1.18,s[2]],r=[e[0],1.18,e[2]]
    kind=isFront||width<1.52?0:1
    triangle(l,s,r,plaster);triangle(s,e,r,plaster)
    if(Math.abs(e[1]-s[1])>.21)crown(s,e,.101,n%2?0x917e69:0x817870)
   }
  }
  for(const [i,clear] of faces){
   const [u,v]=ring[i],[h,b]=ring[(i+ring.length-1)%ring.length],width=Math.hypot(h-u,b-v)
   frame((h+u)/2,(b+v)/2,Math.atan2(b-v,h-u))
   const count=Math.max(1,Math.round(width/2.67)),bay=width/count
   const deep=clear>3.28,over=Math.min(.88,clear*.19)
   const detail=nearRoute((h+u)/2,(b+v)/2)
   if(detail){
    const ltd=twice?height:4.23
    put(0,ltd-.037,.25,width,.105,.57,wood)
    put(0,ltd,.498,width,.133,.098,0x47382d)
    for(let r=.16;r<width;r+=.29)put(r-width/2,ltd+.075,.289,.157,.537,.158,tint,1.47,0,pole)
    for(const j of [-1,1]){
     const end=j*(width*.5-.118)
     put(end,ltd-.21,.32,.168,.328,.54,0xb49469)
     put(end,(ltd+1.23)/2,.095,.221,ltd-1.23,.206,n%3?plaster:0xb49263)
     put(end,1.55,.11,.25,.58,.26,0x78644e)
    }
    if(twice&&n%3!==1){
     put(0,4.48,over*.56,width,.178,over+.15,0xb19778)
     put(0,5.31,over,width,.111,.143,n%3?0xe1cb9e:wood)
     for(let r=.16;r<width;r+=.214)put(r-width/2,4.906,over,.064,.72,.063,n%3?0xd6c69b:wood)
    }
    if(width>3.8&&deep&&n%3){
     const side=n%2?-1:1,cx=side*(width*.5-.74)
     put(cx,1.513,.59,.59,.587,.59,0x844628,0,0,pole)
     put(cx,1.786,.59,.677,.148,.677,0xc4704d,0,0,pole)
     flowers(cx,2.026,.58)
    }
   }
   put(0,1.432,.04,width,.468,.105,0x796951)
   put(0,4.054,.203,width,.143,.52,wood)
   put(0,4.22,over/2,width,.109,over+.11,tint,.236)
   if(twice)put(0,height-.18,.111,width,.19,.265,0xcdb590)
   for(let k=0;k<count;k++){
    const cx=bay*(k+.5)-width/2,wide=Math.min(2.08,bay*.735),entry=k===Math.floor(count/2)
    const y=entry?2.628:2.99,high=entry?2.61:1.68
    put(cx,y,.097,wide,high,.148,dark)
    const lit=(k+n)%4!==0
    if(lit)put(cx,3.249,.182,wide*.83,1.08,.036,0xe79243,0,0,glass)
    for(const j of [-1,1]){
     put(cx+j*wide*.467,y,.191,.078,high,.079,wood)
     if(entry)put(cx+j*wide*.211,2.046,.195,wide*.38,1.15,.049,wood)
     put(cx+j*wide*.213,3.252,.217,.048,1.16,.048,wood)
    }
    put(cx,3.06,.206,wide,.049,.064,wood)
    put(cx,3.61,.205,wide,.049,.064,wood)
    put(cx,3.253,.217,.057,1.16,.062,wood)
    put(cx,y-high/2,.18,wide+.22,.124,.36,0x99866c)
    if(detail){
     const accent=n%4?wood:0x30504b
     put(cx,3.974,.215,wide+.18,.091,.219,n%3?0xd4b587:wood)
     if(!entry&&bay>2.31)for(const j of [-1,1]){
      const sx=cx+j*wide*.52
      put(sx,y,.264,.424,high,.095,accent)
      for(let r=0;r<12;r++)put(sx,2.28+r*.127,.323,.345,.052,.07,dark,.37)
     }
     if(twice&&deep&&n%3===1&&k%2===0)lantern(cx,6.546,.49,n%4?0xe6341c:0xffdd96)
     if(twice&&k%2===1&&n%4===2)flowers(cx,4.79,over+.11)
    }
    if(entry&&deep){
     put(cx,1.277,.29,wide+.32,.132,.578,0x9f9077)
     lantern(cx-wide*.36,3.65,over*.86,[0xe53b1b,0xffb332,0xffcd79][n%3])
    }
    if(twice){
     put(cx,5.634,.093,wide*.754,1.79,.132,dark)
     put(cx,6.63,.152,wide*.91,.105,.231,0xe4d1a8)
     if(lit)put(cx,5.649,.175,wide*.435,1.49,.036,0xdd9856,0,0,glass)
     for(let j=-2;j<=2;j++)put(cx+j*wide*.095,5.642,.199,.047,1.67,.058,wood)
     for(let j of [-1,1])put(cx+j*wide*.345,5.67,.211,wide*.218,1.73,.093,n%4?wood:0x30433b)
     if(k===0&&n%9===0&&deep)flowers(cx,4.74,.49)
    }
   }
   if(deep&&n%4===0){
    for(const j of [-1,1])put(j*(width*.5-.105),2.69,.267,.167,2.935,.176,plaster)
    put(0,3.994,.433,Math.min(2.31,width*.7),.386,.085,dark)
    for(let j=-2;j<=2;j++)put(j*.239,3.995,.49,.104,.104,.022,0xd9a053,0,.785)
   }
  }
 }
 const material=new T.MeshStandardMaterial({name:'district',side:T.DoubleSide,vertexColors:true})
 for(const {xyz,rgb,uv} of batches.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('detail',new T.Float32BufferAttribute(uv,4))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,material)
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
 }
}
