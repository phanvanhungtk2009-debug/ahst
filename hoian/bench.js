import * as T from 'three'

// A second scene on the existing WebGL context. The town is paused during
// a close-up. All lengths here are in the same display scale per craft.
const tau=Math.PI*2
export const clamp=x=>Math.max(0,Math.min(x,1))
export const ease=x=>{const f=clamp(x);return f*f*(3-2*f)}
export function makeBench(){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(38,1,.06,35)
 const cache=new Map(),owned=new Set()
 function keep(item){owned.add(item);return item}
 function material(color,settings={}){
  return keep(new T.MeshStandardMaterial({color,...settings}))
 }
 function texture(draw,w=512,h=512){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const map=keep(new T.CanvasTexture(canvas))
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
 }
 const sky=texture((c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [p,col] of [[0,'#ffe3bb'],[.39,'#605446'],[.54,'#191c1f'],[.63,'#ffd89e'],[1,'#241918']])g.addColorStop(p,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<6;i++){
   c.fillStyle=i%2?'#ffedbd':'#fdfaff';c.fillRect(26+i*82,61,13+i%3*14,91)
  }
 },512,256)
 sky.mapping=T.EquirectangularReflectionMapping
 scene.environment=sky
 function put(parent,geo,mat,x=0,y=0,z=0){
  keep(geo)
  if(typeof mat==='number'){
   if(!cache.has(mat))cache.set(mat,material(mat,{roughness:.73}))
   mat=cache.get(mat)
  }
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true
  parent.add(m)
  return m
 }
 function group(parent,x=0,y=0,z=0){
  const obj=new T.Group();parent.add(obj);obj.position.set(x,y,z);return obj
 }
 const cube=new T.BoxGeometry(),unit=new T.SphereGeometry(1,24,16)
 function box(a,m,x,y,z,w,h,d){
  const o=put(a,cube,m,x,y,z);o.scale.set(w,h,d);return o
 }
 function ball(a,m,x,y,z,w,h=w,d=w){
  const o=put(a,unit,m,x,y,z);o.scale.set(w,h,d);return o
 }
 function disc(a,m,x,y,z,r,h,base=r){
  return put(a,new T.CylinderGeometry(r,base,h,64),m,x,y,z)
 }
 function lathe(a,m,pts,x=0,y=0,z=0,n=80){
  return put(a,new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n),m,x,y,z)
 }
 function ring(a,m,x,y,z,r,t){
  const o=put(a,new T.TorusGeometry(r,t,7,64),m,x,y,z)
  o.rotation.x=Math.PI/2;return o
 }
 function line(a,m,pts,r=.015,n=22){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
  return put(a,new T.TubeGeometry(path,n,r,7),m)
 }
 const brass=material(0xe2a555,{metalness:.74,roughness:.285})
 const ebony=material(0x311d16,{roughness:.44})
 const woodMap=keep(new T.TextureLoader().load(window.hoiAnMaps?.dark_wood_Diffuse||'/hoian/textures/dark_wood_Diffuse.jpg'))
 woodMap.colorSpace=T.SRGBColorSpace;woodMap.wrapS=woodMap.wrapT=T.RepeatWrapping
 woodMap.repeat.set(3.7,2.5);woodMap.rotation=1.57;woodMap.anisotropy=4
 const wood=material(0xffcb98,{map:woodMap,roughness:.49,bumpMap:woodMap,bumpScale:.016})
 const backdrop=group(scene)
 const table=box(backdrop,wood,0,-.107,0,18,.21,9)
 table.castShadow=false
 const jade=material(0x10342f,{roughness:.96})
 box(backdrop,jade,0,2,-3.66,20,8,.14)
 const shadowMap=texture((c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  g.addColorStop(0,'#1c0901c9');g.addColorStop(.49,'#190a044d');g.addColorStop(1,'#11090000')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },128,128)
 function contact(a,x,y,z,w,d){
  const o=put(a,new T.PlaneGeometry(w,d),keep(new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false})),x,y,z)
  o.rotation.x=-Math.PI/2;o.castShadow=o.receiveShadow=false
  return o
 }
 const inner=group(scene)
 const honey=material(0xffba53,{emissive:0xff8d2a,emissiveIntensity:.76})
 const red=material(0xb92915,{emissive:0xda2713,emissiveIntensity:.51})
 for(const j of [-1,1]){
  const high=j===1
  // Fretwork, ceiling pendants and a brass-edged skirting board.
  box(backdrop,wood,j*4.15,1.85,-3.51,4.9,4.26,.095)
  for(const x of [1.59,1.69,1.81,2.49,3.62])box(backdrop,ebony,j*x,1.66,-3.39,.094,4.24,.128)
  for(const y of [.15,.24,3.51])box(backdrop,brass,j*1.33,y,-3.413,2.66,.018,.04)
  for(let k=0;k<8;k++)box(backdrop,ebony,2.11*j,.41+k*.429,-3.38,.29,.29,.05).rotation.z=.785
  for(let k=0;k<2;k++){
   const a=group(backdrop,j*(2.92+.88*k),(high?2.47:1.956)-k*.64,-2.65)
   box(a,ebony,0,.92,0,.016,1.67,.016)
   const silk=ball(a,(k===0)===high?honey:red,0,0,0,.378,.415,.378)
   silk.castShadow=false
   for(let i=0;i<12;i++){
    const theta=i*tau/12
    line(a,0xb47137,Array.from({length:9},(_,i)=>{
     const phi=(i/8-.5)*2.71
     return [.381*Math.cos(phi)*Math.sin(theta),.419*Math.sin(phi),.381*Math.cos(phi)*Math.cos(theta)]
    }),.006,10)
   }
   for(const s of [-1,1])disc(a,brass,0,s*.396,0,.109,.059)
   disc(a,0xb63219,0,-.57,0,.036,.29,.065)
   const bulb=new T.PointLight((k===0)===high?0xffab4b:0xff471f,2.11,2.94)
   a.add(bulb)
  }
 }
 // Decorative fan of rays cut into the wall behind the workbench.
 for(let i=0;i<2;i++){
  const o=ring(backdrop,brass,0,1.71,-3.54,1.32+.067*i,.011)
  o.rotation.x=0
 }
 const lamp=new T.DirectionalLight(0xffeccd,2.08)
 lamp.position.set(-2.78,5,3.7);lamp.castShadow=true
 lamp.shadow.mapSize.setScalar(innerWidth<650?512:1024)
 Object.assign(lamp.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.25,far:14})
 lamp.shadow.normalBias=.003;lamp.shadow.bias=-.00032;lamp.shadow.radius=3
 lamp.shadow.camera.updateProjectionMatrix()
 const rim=new T.DirectionalLight(0xffcb86,1.71)
 rim.position.set(1.6,2,-2.6)
 scene.add(lamp,rim,new T.HemisphereLight(0xffead7,0x966145,.88))
 const warm=new T.PointLight(0xffac4b,0,3.1)
 warm.position.set(0,1.32,.08);scene.add(warm)
 const root=group(inner)
 function frame(renderer,top,bottom,tilt,zoom,y,spin,side=false){
  const aspect=innerWidth/innerHeight
  const safe=Math.max(.26,1-(top+bottom)/innerHeight)
  const field=Math.max(zoom/safe,3.37/(aspect*(side?.48:1)))
  eye.aspect=aspect
  eye.fov=2*Math.atan(field/12)*180/Math.PI
  eye.position.set(0,y+Math.sin(tilt)*6,Math.cos(tilt)*6)
  eye.lookAt(0,y,0)
  eye.updateProjectionMatrix()
  eye.projectionMatrix.elements[8]=side?.512:0
  eye.projectionMatrix.elements[9]=(top-bottom)/innerHeight
  eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
  inner.rotation.y=spin
  renderer.shadowMap.needsUpdate=true
  renderer.render(scene,eye)
 }
 function dispose(){
  for(const o of owned)o.dispose()
  lamp.shadow.dispose()
  scene.clear()
 }
 return {scene,frame,dispose,root,group,put,box,disc,ball,line,lathe,ring,material,texture,brass,ebony,wood,warm,contact}
}
