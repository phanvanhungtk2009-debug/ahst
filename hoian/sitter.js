import * as T from 'three'
import {headGeometry} from './anatomy'
import {hairCap,shoe} from './portraits'
import {brocade,festivalFace,portraitFinish} from './festival'
import {shops} from './shops'

const V=(...a)=>new T.Vector3(...a)
const tau=2*Math.PI,step=T.MathUtils.smoothstep
// Bind pose faces +Z. Joint centres and garment measurements are in metres.
export function sitter(style='braid'){
 const male=style==='crop'
 const root=new T.Group(),rig=[],limbs=[],tail=[],skinParts=[]
 function group(parent,x=0,y=0,z=0){
  const o=new T.Group()
  parent.add(o);o.position.set(x,y,z);return o
 }
 function bone(parent,name,x,y,z){
  const o=new T.Bone()
  o.name=name;o.position.set(x,y,z);parent.add(o);rig.push(o)
  return o
 }
 const pelvis=bone(root,'Pelvis',0,.856,0)
 const spine=bone(pelvis,'Spine',0,.229,0)
 const chest=bone(spine,'Chest',0,.196,0)
 const neck=bone(chest,'Neck',0,.152,0)
 const head=bone(neck,'Head',0,.132,0)
 const wash={value:0},lit={value:1},small={value:0}
 const mat=(color,roughness=.51)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide})
 const skin=mat(male?0xcf8a61:0xedaa83,.551),hair=mat(male?0x281918:0x35201e,.457),gold=mat(0xe6b55b,.31)
 gold.metalness=.4;gold.emissive.setHex(0x583515)
 const pearl=mat(0xffe8ce,.35),shoeMat=mat(male?0x39271d:0x75321c),straw=mat(0xeac488)
 const silk=mat(0xac1634,.39),thread=mat(male?0x352b2a:0xffead6),face=skin.clone()
 const expression={value:new T.Vector4(1,.8,0,male?0:1)}
 for(const [i,m] of [skin,hair,gold,pearl,shoeMat,straw,silk,thread,face].entries()){
  m.customProgramCacheKey=()=> 'sitter'+i
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{expression,nightPortrait:wash,tiny:small,lit})
   s.vertexShader='varying vec3 localPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPoint=position;')
   let motif=''
   if(m===face)motif='vec3 p=localPoint;\n'+festivalFace
   if(m===hair)motif='float phi=atan(localPoint.x,localPoint.z);diffuseColor.rgb*=.78+.23*cos(121.*phi+localPoint.y*16.)+.16*sin(57.*phi+localPoint.y*29.);'
   if(m===straw)motif='float r=length(localPoint.xz);diffuseColor.rgb*=.93+.095*sin(872.*r)-.31*smoothstep(.72,.998,sin(r*280.))-.15*smoothstep(.93,1.,sin(atan(localPoint.z,localPoint.x)*38.));'
   if(m===silk)motif=brocade
   s.fragmentShader='varying vec3 localPoint;uniform vec4 expression;uniform float nightPortrait,tiny,lit;\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+motif)
    .replace('#include <emissivemap_fragment>',[
     '#include <emissivemap_fragment>',
     m===face?'diffuseColor.rgb*=1.18;totalEmissiveRadiance+=diffuseColor.rgb*vec3(.197,.141,.138);':'',
     m===silk?'totalEmissiveRadiance+=diffuseColor.rgb*.061+vec3(.134,.082,.039)*pow(1.-abs(dot(normal,normalize(vViewPosition))),1.53);':'',
     'float soft=clamp(dot(normal,normalize(vec3(-.47,.62,.84))),0.,1.);',
     'float glow=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.6);',
     'totalEmissiveRadiance+=diffuseColor.rgb*(.092+.16*soft+nightPortrait*(.14+.42*soft))*vec3(1.,.81,.69);',
     'totalEmissiveRadiance+=vec3(.21,.112,.052)*glow*(.22+.44*nightPortrait);',
     'totalEmissiveRadiance+=diffuseColor.rgb*lit*vec3(.214,.109,.033)*max(0.,normal.x);'
    ].join('\n'))
   portraitFinish(s,i)
  }
 }
 function put(o,g,m,x=0,y=0,z=0){
  const v=new T.Mesh(g,m);o.add(v);v.position.set(x,y,z);return v
 }
 const bead=new T.SphereGeometry(1,24,18)
 function oval(o,m,x,y,z,s,h=s,d=s){
  const v=put(o,bead,m,x,y,z);v.scale.set(s,h,d);return v
 }
 function tube(o,m,pts,r=.002,n=14){
  const path=new T.CatmullRomCurve3(pts.map(q=>V(...q)))
  return put(o,new T.TubeGeometry(path,n,r,7),m)
 }
 function ring(o,m,x,y,z,r,w=.003){
  const obj=put(o,new T.TorusGeometry(r,w,7,64),m,x,y,z)
  obj.rotation.x=Math.PI/2;return obj
 }
 function cyl(o,m,x,y,z,r,h,base=r){return put(o,new T.CylinderGeometry(r,base,h,36),m,x,y,z)}
 function skinMesh(g,m,influence){
  const ids=[],weights=[],pos=g.attributes.position
  for(let i=0;i<pos.count;i++){
   const [a,b=a,k=0]=influence(pos.getY(i))
   ids.push(rig.indexOf(a),rig.indexOf(b),0,0);weights.push(1-k,k,0,0)
  }
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4))
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  const v=new T.SkinnedMesh(g,m)
  v.frustumCulled=false;root.add(v);skinParts.push(v)
  return v
 }
 function fabric(rows,x,n,fold,split=false){
  // Sew the two half-circumferences together above the side slits.
  // Below the hip, each panel has its own free edge and an even hem.
  const p=[],idx=[],stride=split?n+2:n,half=n/2+1
  for(const [i,[y,w,d]] of rows.entries()){
   const slit=.58*(1-step(y,.15,.91))
   for(let j=0;j<stride;j++){
    const a=split?(j>=half?Math.PI:0)+(j%half/(half-1)-.5)*(Math.PI-2*slit):tau*j/n
    const [r,lift,bow]=fold(y,a)
    p.push(x+Math.sin(a)*(w+r),y+lift,(d+r)*Math.cos(a)+bow)
    if(split&&j%half===half-1)continue
    const m=i*stride+j,k=i*stride+(j+1)%stride
    if(i)idx.push(m-stride,k-stride,m,m,k-stride,k)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals()
  return g
 }
 const panels=[[.157,.226,.168],[.173,.23,.17],[.264,.227,.162],[.415,.215,.156],[.63,.198,.144],[.769,.176,.138],[.849,.171,.134],[.91,.164,.127],[1.018,.131,.095],[1.065,.124,.091],[1.146,.142,.103],[1.215,.159,.128],[1.262,.164,.133],[1.299,.166,.119],[1.351,.192,.096],[1.38,.19,.085],[1.402,.136,.068],[1.427,.063,.055],[1.474,.056,.05]]
 for(const short of [0,1]){
  const g=fabric(panels.map(([y,w,d])=>[y,male&&y<1.4?Math.max(w,.169):w,d]),0,64,(y,a)=>{
   const slack=1-step(y,.31,.887)
   const fold=(.0022+.011*slack)*Math.sin(a*11+y*2.75)+.0031*Math.sin(7*a-6*y)
   const lift=.021*slack*Math.abs(Math.sin(a))**6
   return [fold,lift+short*slack*.151+.005*Math.sin(a*5)*slack,.01*Math.sin(y*6)]
  },true)
  const obj=skinMesh(g,silk,y=>y<1.15?[pelvis,spine,step(y,.87,1.144)]:[spine,chest,step(y,1.15,1.34)])
  tail.push({obj,bind:g.attributes.position.array.slice()})
 }
 const collar=ring(chest,gold,0,.191,.006,.057,.002)
 collar.scale.y=.9
 const knots=[[0,.18,.056],[.018,.147,.061],[.066,.122,.066],[.117,.089,.074],[.162,.041,.043]]
 tube(chest,gold,knots,.0016)
 for(const p of knots)oval(chest,pearl,...p,.0049)
 cyl(neck,skin,0,.055,.001,.052,.114,.048)
 const model=group(head,0,-.003,0)
 model.rotation.y=-Math.PI/2
 model.scale.set(1.074,1.094,male?1.054:1.119)
 const scalp=group(model,.003,-.812,0)
 const skull=headGeometry()
 const cheeks=skull.attributes.position
 for(let i=0;i<cheeks.count;i++){
  const x=cheeks.getX(i),y=cheeks.getY(i),z=cheeks.getZ(i)
  const cheek=Math.exp(-(((y-.778)/.048)**2))
  const d=(Math.abs(z)-.038)/.029
  const sockets=Math.exp(-d*d-((y-.817)/.019)**2)*step(x,.031,.073)
  cheeks.setXYZ(i,x-.004*sockets,y+.005*cheekd(y),z*(1+cheek*.051))
 }
 function cheekd(y){return 1-step(y,.695,.744)}
 skull.computeVertexNormals()
 put(scalp,skull,face,.014).name='Festival face'
 const hairline=hairCap(male?1:-1)
 const fringe=hairline.attributes.position
 for(let i=0;i<fringe.count;i++){
  const x=fringe.getX(i),y=fringe.getY(i),z=fringe.getZ(i)
  const part=Math.abs(z+(male?.048:.017))
  const front=step(x,.018,.097)
  fringe.setXYZ(i,x*(1-.076*front),y+front*(.017+.011*Math.cos(37*part))*(1-step(y,.855,.991)),z*1.016)
 }
 hairline.computeVertexNormals()
 put(scalp,hairline,hair)
 // Combed locks meet at a curved part instead of a straight fringe.
 for(const side of [-1,1])for(let i=0;i<13;i++){
  const f=i/12,offset=male?-.045:-.026
  const sweep=male&&side>0?.021:0
  tube(scalp,hair,[[.121-.072*f,.891+.069*f,offset],[.119-.056*f,.893+.063*f+sweep,offset+.036*side],
    [.089-.056*f,.862+.068*f+sweep,.077*side],[.03-.051*f,.823+.066*f,.104*side],[-.073,.797+.047*f,.082*side]],.0125,28)
 }
 if(style==='loose'){
  for(let i=0;i<19;i++){
   const a=(i-9)/9
   tube(scalp,hair,[[-.07,.861,.074*a],[-.105,.746,.114*a],[-.138,.57,.147*a],[-.174,.33+.048*Math.cos(i),.157*a]],.022,17)
  }
 }
 if(!male){
 oval(scalp,hair,-.114,.786,0,.09,.102,.113)
 oval(scalp,hair,-.182,.764,0,.088,.095,.083)
 for(let i=0;i<17;i++){
  const q=(i-8)/8
  tube(scalp,hair,[[.069,.912,.062*q],[.009,.977-.028*q*q,.057*q],[-.102,.889,.057*q],[-.154,.811,.044*q]],.0029,16)
 }
 }
 for(const j of [-1,1]){
  oval(scalp,skin,.002,.801,.098*j,.02,.037,.014)
  if(male)continue
  oval(scalp,gold,.013,.777,.112*j,.006)
  oval(scalp,pearl,.014,.758,.113*j,.009,.014,.009)
  tube(scalp,hair,[[.013,.91,.075*j],[.054,.858,.093*j],[.046,.805,.094*j],[.062,.762,.084*j]],.003)
  tube(scalp,hair,[[.017,.925,.081*j],[.062,.857,.089*j],[.04,.817,.093*j],[.041,.789,.101*j]],.004)
 }
 const hat=group(scalp,.014,1.031,0)
 hat.rotation.z=.084
 put(hat,new T.ConeGeometry(.334,.218,72),straw)
 for(let j=0;j<13;j++)ring(hat,j%4?straw:gold,0,-.109+.016*j,0,.332-.02455*j,.0026)
 for(const j of [-1,1])tube(hat,silk,[[.018,-.108,.183*j],[.014,-.201,.117*j],[.041,-.304,.077*j],[.06,-.343,0]],.007)
 const pin=group(scalp,.079,.87,.089)
 pin.rotation.y=1.02;pin.scale.setScalar(.76)
 pin.visible=!male
 for(let i=0;i<6;i++)oval(pin,pearl,.017*Math.sin(i*1.047),.017*Math.cos(i*1.047),0,.012)
 oval(pin,gold,0,0,-.007,.012)
 if(style==='braid'){
  // The braid falls across the right shoulder, anchored to the upper body.
  for(let j=0;j<3;j++){
   const strand=[[-.014,.301,-.124],[.089,.246,-.081],[.149,.175,.021],[.142,.139,.105]]
   for(let i=0;i<=56;i++){
    const t=i/56,a=t*24+j*tau/3
    strand.push([.125-.04*t+.017*Math.sin(a),.127-.344*t,.136+.014*Math.sin(4.12*t)+.012*Math.cos(a)])
   }
   tube(chest,hair,strand,.0155,92)
  }
  ring(chest,gold,.087,-.216,.125,.0245,.004)
  oval(chest,hair,.084,-.245,.121,.023,.045,.019)
  for(let k=0;k<3;k++){
   const t=.15+k*.274
   for(let j=0;j<5;j++)oval(chest,pearl,.138-.041*t+.009*Math.sin(j*1.257),.12-.344*t+.009*Math.cos(j*1.257),.182,.005,.006,.004)
   oval(chest,gold,.138-.041*t,.12-.344*t,.185,.004)
  }
 }
 const down=V(0,-1,0),sleeves=[]
 for(const j of [-1,1]){
  const hip=bone(pelvis,'Hip '+j,.086*j,.01,0)
  const knee=bone(hip,'Knee '+j,0,-.405,0)
  const ankle=bone(knee,'Ankle '+j,0,-.377,0)
  const foot=bone(ankle,'Foot '+j,0,-.025,.021)
  const trousers=fabric([[.062,.085,.108],[.137,.089,.105],[.29,.077,.087],[.469,.071,.081],[.64,.066,.079],[.765,.061,.082]],.086*j,36,(y,a)=>[.006*Math.cos(7*a+y*4),0,0])
  skinMesh(trousers,thread,y=>y<.34?[ankle,knee,step(y,.113,.328)]:[knee,hip,step(y,.34,.632)])
  const slipper=put(foot,shoe(),shoeMat)
  slipper.rotation.y=-Math.PI/2+j*.19
  slipper.scale.set(.943,.876,.88)
  oval(foot,gold,0,.024,.089,.017,.008,.011)
  const shoulder=bone(chest,'Shoulder '+j,.177*j,.061,0)
  const elbow=bone(shoulder,'Elbow '+j,0,-.278,0)
  const wrist=bone(elbow,'Wrist '+j,0,-.256,0)
  const hand=bone(wrist,'Palm '+j,0,0,0)
  limbs.push({j,shoulder,elbow,wrist,hip,knee,ankle,hand})
  const arm=[[.803,.042],[.818,.043],[.867,.045],[.957,.051],[1.012,.049],[1.041,.046],[1.058,.049],[1.079,.048],[1.095,.05],[1.109,.05],[1.129,.048],[1.151,.055],[1.217,.057],[1.301,.062],[1.335,.061],[1.36,.054],[1.378,.041],[1.389,.024],[1.394,.002]]
  const weights=y=>y<.942?[wrist,elbow,step(y,.789,.839)]:[elbow,shoulder,step(y,1.029,1.131)]
  for(let n=0;n<2;n++){
   const g=fabric(arm.slice(n?3:0).map(([y,r])=>[y,r,r*1.04]),.177*j,32,(y,a)=>[.0033*Math.sin(a*5+y*13)+.002*Math.sin(162*y+3*Math.cos(a*2)),0,0])
   sleeves.push([skinMesh(g,silk,weights),n])
  }
  skinMesh(fabric(arm.slice(0,6).map(([y,r])=>[y,r*.84,r*.89]),.177*j,20,()=>[0,0,0]),skin,weights)
  ring(wrist,gold,0,-.004,0,.032,.0038)
  oval(hand,skin,0,-.049,.009,.037,.059,.024)
  for(let n=0;n<4;n++){
   const x=j*(.023-.0154*n)
   const tip=-.121+.005*Math.abs(n-1)
   const finger=bone(hand,'Finger '+j+' '+n,x,-.081,.015)
   const line=j===1||style==='braid'?[[0,.008,0],[0,tip+.082,.012],[0,tip+.078,.034],[0,-.022,.039]]:
    [[0,.008,0],[0,-.032,0],[.002,-.057,.006],[.004,tip+.041,.012]]
   tube(finger,skin,line,.0078,10)
   oval(finger,skin,...line.at(-1),.0079)
  }
  tube(hand,skin,[[-.027*j,-.029,.013],[-.039*j,-.05,.029],[-.025*j,-.075,.051],[-.01*j,-.079,.04]],.011)
 }
 const skeleton=new T.Skeleton(rig)
 root.updateMatrixWorld(true);skeleton.calculateInverses()
 for(const m of skinParts)m.bind(skeleton)
 // A handle parented to the grasp, with gravity resolved in the root frame.
 const palmHat=group(chest,.012,-.466,.254)
 palmHat.visible=style==='loose'
 palmHat.rotation.x=1.4
 put(palmHat,new T.ConeGeometry(.251,.147,56),straw)
 ring(palmHat,gold,0,-.073,0,.249,.004)
 const pivot=group(limbs[1].hand,0,-.087,.042)
 const lantern=group(pivot)
 const paper=mat(0xdf2211,.42),cord=mat(0x981834)
 paper.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float cosView=abs(dot(normal,normalize(vViewPosition)));
   totalEmissiveRadiance*=.19+1.13*pow(cosView,3.);
   totalEmissiveRadiance+=vec3(.72,.44,.171)*pow(cosView,5.);
   diffuseColor.rgb*=.36;
  `)
 }
 tube(lantern,gold,[[-.023,-.189,0],[-.078,-.066,0],[-.061,-.004,0],[0,0,0],[.061,-.004,0],[.078,-.066,0],[.023,-.189,0]],.004)
 for(const y of [-.184,-.512]){
  cyl(lantern,hair,0,y,0,.043,.021)
  for(const s of [-1,1])ring(lantern,gold,0,y+s*.009,0,.044,.003)
 }
 const globes=[]
 for(const taper of [0,1]){
  const body=group(lantern)
  globes.push(body)
  const outline=Array.from({length:31},(_,i)=>{
   const v=i/30
   return new T.Vector2(.033+(.135-taper*.042+taper*.12*(v-.5))*Math.sin(Math.PI*v)**.7,-.504+.312*v)
  })
  put(body,new T.LatheGeometry(outline,64),paper)
  for(let i=0;i<16;i++){
   const a=tau*i/16
   tube(body,shoeMat,outline.map(v=>[Math.sin(a)*v.x,v.y,Math.cos(a)*v.x]),.00225,22)
  }
  // Gold-thread plum blossoms, wrapped to the fitted silk.
  for(let k=0;k<6;k++){
   const a=.75*Math.sin(k*.86),v=outline[k*4+5]
   const bloom=group(body,(v.x+.002)*Math.sin(a),v.y,(v.x+.002)*Math.cos(a))
   bloom.rotation.y=a
   for(let j=0;j<5;j++){
    const phi=j*tau/5
    oval(bloom,pearl,.009*Math.sin(phi),.009*Math.cos(phi),0,.005,.009,.003).rotation.z=-phi
   }
   oval(bloom,gold,0,0,.003,.004)
  }
 }
 oval(lantern,gold,0,-.537,0,.011,.016,.011)
 for(let i=0;i<17;i++){
  const x=Math.cos(i*2.4),z=Math.sin(i*2.4)
  tube(lantern,cord,[[0,-.543,0],[.009*x,-.568,.009*z],[.018*x,-.648+.007*x,.018*z]],.0026,7)
 }
 ring(lantern,gold,0,-.57,0,.009,.0025)
 const shadow=put(root,new T.PlaneGeometry(1.27,.74),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.035,.013,.009,.72*pow(max(0.,1.-dot(v,v)*4.),2.));}'
 }),0,.012,.013)
 shadow.rotation.x=-Math.PI/2
 const warm=new T.Color(),rotation=new T.Quaternion(),arm=new T.Quaternion()
 const colors=[...shops[1].variants,['Đỏ son',0xb31435],['Hồng đào',0xe79488]]
 const bulbs=shops[0].variants
 function pose(t,state,dusk){
  const {dress,lamp,hatOn,pose:mode,yaw}=state
  const sway=Math.sin(t*1.56)
  wash.value=dusk
  small.value=dress[3]
  hat.visible=hatOn
  lantern.visible=state.carry
  lit.value=state.carry?.56+dusk:0
  paper.color.setHex(bulbs[lamp[1]][1])
  paper.emissive.copy(paper.color).lerp(warm.setHex(lamp[3]?0xffd467:0xff5713),.21)
  paper.emissiveIntensity=(.57+.6*dusk)*(1+.032*sway)
  cord.color.setHex(lamp[2]?0xf5ab38:0xb6191a)
  cord.emissive.copy(cord.color).multiplyScalar(.26)
  globes.forEach((g,i)=>g.visible=i===lamp[0])
  silk.color.setHex(male?0xe3bf95:style==='loose'?0x0c8296:colors[dress[0]][1])
  for(const [o,i] of sleeves)o.visible=i===dress[2]
  for(const [i,{obj,bind}] of tail.entries()){
   obj.visible=i===dress[1]
   if(!obj.visible)continue
   const pos=obj.geometry.attributes.position
   for(let k=0;k<pos.count;k++){
    const x=bind[k*3],y=bind[k*3+1],z=bind[k*3+2]
    const f=1-step(y,.08,.861)
    pos.setXYZ(k,x+f*(.025*sway+.017*Math.sin(8*y+t)),y,z+f*(.019*Math.sin(27*x+2*t)+.027))
   }
   pos.needsUpdate=true
  }
  pelvis.rotation.y=yaw
  spine.rotation.z=.016*sway+(mode===1?-.042:.012)
  chest.rotation.y=.031*Math.cos(t*.89)
  head.rotation.set(mode===2?.126:-.004,-yaw*.81+(male?-.148:style==='loose'?.218:mode===1?-.167:mode===2?.37:.224),.043+.026*sway)
  expression.value.set(1-.94*Math.exp(-(((t%4.35)-3.93)**2)/.001),mode===1?1.18:1.02,.00115*sway,male?0:1)
  for(const {j,shoulder,elbow,wrist,hip,knee,ankle} of limbs){
   hip.rotation.x=j*.095;knee.rotation.x=.049;ankle.rotation.x=-.049-j*.095
   const front=mode===0&&!male
   const raised=j===1&&state.carry
   const upper=front?V(j*.031,-.264,.073):raised?V(.121,-.243,.082):V(j*.041,-.268,.055)
   const lower=front?V(-j*(style==='loose'?.087:.177),style==='loose'?-.023:.044,.212):raised?[V(.096,.125,.18),V(.13,.194,.057),V(-.045,.076,.244)][mode]:
     mode===1?V(.009,-.23,.097):V(-j*.164,-.045,.141)
   lower.y+=sway*(front?.005:.019)
   shoulder.quaternion.setFromUnitVectors(down,upper.normalize())
   arm.setFromUnitVectors(down,lower.normalize())
   elbow.quaternion.copy(shoulder.quaternion).invert().multiply(arm)
   wrist.quaternion.copy(arm).invert().multiply(rotation.setFromEuler(new T.Euler(front?-.49:raised?-.58:-.18,front?-.11*j:raised?.13:.26,front?-j*.21:raised?.21:-j*(mode===1?.33:1.18))))
  }
  // Cancel the hand's roll so the pendant always hangs from the handle.
  lantern.position.x=mode===0?-.037:0
  pivot.parent.getWorldQuaternion(rotation)
  pivot.quaternion.copy(rotation).invert().multiply(root.quaternion)
  pivot.rotateZ((mode===0?.019:.071)*Math.sin(t*2.36))
 }
 return {root,pose,colors,bulbs,rig}
}
