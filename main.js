import {street} from './street.js'
import {finish} from './finish.js'
import {city} from './city.js'
import {cinema} from './cinema.js'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {createIcons,Flame,Waves,Play,Info,Maximize,Camera,RotateCcw,MapPin,ChevronLeft,ChevronRight,X,Pause} from 'lucide'
createIcons({icons:{Flame,Waves,Play,Info,Maximize,Camera,RotateCcw,MapPin,ChevronLeft,ChevronRight,X,Pause}})
const $=id=>document.getElementById(id),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),s=new T.Scene(),c=new T.PerspectiveCamera(44,1,.1,1000),o=new OrbitControls(c,r.domElement)
document.body.prepend(r.domElement)
o.enableDamping=true;o.enablePan=false;o.maxPolarAngle=1.558;o.minDistance=14;o.maxDistance=170
let seed=72
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const sky=new T.Mesh(new T.SphereGeometry(490,48,32),new T.ShaderMaterial({uniforms:{dusk:{value:0}},side:T.BackSide,vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 pos;
uniform float dusk;
float hash(vec2 p){return fract(sin(dot(p,vec2(13.715,78.39)))*43758.5);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 vec3 d=normalize(pos-cameraPosition);float y=max(0.,d.y);
 vec2 uv=d.xz/(.22+y)*3.;
 float h=noise(uv)*.52+noise(uv*2.7)*.25+noise(uv*7.)*.16+noise(uv*17.)*.07;
 vec3 night=mix(vec3(.09,.09,.17),vec3(.008,.02,.095),smoothstep(0.,.37,y)) + vec3(.01,.05,.14)*h;
 vec3 sky=mix(vec3(1.,.56,.24),vec3(.16,.16,.44),smoothstep(.04,.75,y));
 vec3 sunset=mix(sky,mix(vec3(1.,.16,.18),vec3(.25,.09,.34),smoothstep(.33,.74,h)),smoothstep(.33,.55,h));
 vec3 dawn=mix(vec3(1.,.83,.56),vec3(.32,.57,.86),smoothstep(.07,.84,y))+vec3(.28,.22,.13)*smoothstep(.4,.62,h);
 gl_FragColor=vec4(pow(mix(night,mix(sunset,dawn,max(0.,dusk-1.)),min(1.,dusk)),vec3(2.2)),1.);
}`}))
s.add(sky)
let stars=[]
for(let i=0;i<2100;i++)stars.push(rand()*620-310,rand()*210+25,rand()*620-310)
s.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({size:.45,opacity:.18,transparent:true})))
let shader=Reflector.ReflectorShader
shader.fragmentShader='uniform float time;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`vec2 uv=vUv.xy/vUv.w;vec2 p=uv*vec2(160.,650.);float a=sin(p.x+sin(p.y*.3)+time)+sin(p.y+sin(p.x*.21)+time*2.)+sin(p.y*2.7+time*1.7+p.x*.3);float n=fract(sin(dot(floor(p*vec2(.25,2.)),vec2(12.9898,78.233)))*43758.5453);uv+=vec2(.00058,.006)*(a+n-.5);
float ripple=sin(p.y*4.21+sin(p.x*.71+time)*3.+time*2.4);
uv.y+=.003*ripple;
vec2 spread=vec2(0.,.009*(.6+n));
vec4 base=texture2D(tDiffuse,uv)*.54+.16*(texture2D(tDiffuse,uv+spread)+texture2D(tDiffuse,uv-spread))+.07*(texture2D(tDiffuse,uv+spread*2.)+texture2D(tDiffuse,uv-spread*2.));`).replace('blendOverlay( base.rgb, color )','base.rgb*vec3(.65,.57,.67)+vec3(.0003,.001,.005)*(1.+a*.25)')
const water=new Reflector(new T.PlaneGeometry(650,650),{textureWidth:768,textureHeight:384})
water.material.uniforms.time={value:0};water.rotation.x=-Math.PI/2;s.add(water)
const cube=new T.BoxGeometry(),mat=color=>new T.MeshBasicMaterial({color})
function block(x,y,z,w,h,d,m){let b=new T.Mesh(cube,m);b.scale.set(w,h,d);b.position.set(x,y,z);s.add(b);return b}
let lights=['#ffc16c','#52deff','#e656ff','#ff587f','#a196ff'].map(mat)
for(let j=0;j<8;j++){
 let el=document.createElement('canvas');el.width=96;el.height=256;let g=el.getContext('2d')
 g.fillStyle=['#171636','#242251','#12142d','#282047'][j%4];g.fillRect(0,0,96,256)
 for(let x=4;x<96;x+=9)for(let y=6;y<256;y+=9)if(rand()<.53){g.fillStyle=rand()<.2?'#ffe7a5':['#717acc','#67c5ed','#c985c3','#f7ac67'][j%4];g.globalAlpha=rand()*.85+.15;g.fillRect(x,y,5,4)}
 let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:t})
 for(let i=0;i<16;i++){
 let a=rand()*6.28,R=135+rand()*65,x=R*Math.cos(a),z=R*Math.sin(a),h=6+rand()**3*33,w=5+rand()*7
 if(Math.abs(x)<85||z>110&&Math.abs(x)<130)continue;block(x,h/2,z,w,h,w,m)
 if(h>17){block(x,h,z,w+.1,.36,w+.1,lights[i%5]);block(x+w*.5,h/2,z+w*.5,.24,h,.24,lights[i%5])}
 }}
for(let j of [-1,1]){
 block(j*119,2.76,0,85,5.52,230,mat(0x242135))
 for(let i=-110;i<111;i+=3)block(j*76.5,5.6,i,.5,.35,1.15,lights[0])
}
s.add(new T.HemisphereLight(0xffeee2,0xb77afe,1.42))
let sun=new T.DirectionalLight(0xffecbc,2.4);sun.position.set(40,70,40);s.add(sun)
const optics=finish(r,s,sky,sun)
new GLTFLoader().load('MODEL',g=>{g.scene.traverse(b=>{if(b.isMesh){let m=b.material;if(m.name==='gold'||m.name==='amber'){optics.coat(m)}else if(['road','paving'].includes(m.name)){
 m.roughness=.76
 m.onBeforeCompile=sh=>{
  sh.uniforms.dusk=sky.material.uniforms.dusk
  sh.vertexShader='varying vec3 roadPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadPos=position;')
  sh.fragmentShader='uniform float dusk;varying vec3 roadPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=roadPos.xz;
   float pool=exp(-.11*pow(abs(mod(p.x,10.)-5.),2.)-.18*pow(abs(abs(p.y)-3.3),2.));
   float grain=fract(sin(dot(floor(p*120.),vec2(23.189,16.345)))*4651.37);
   diffuseColor.rgb*=.43+.38*dusk+.30*grain;
   totalEmissiveRadiance+=vec3(.18,.156,.104)*pool*(1.-.45*dusk);
  `)
 }
}else if(!['steel','dark'].includes(m.name))b.material=mat(m.color)}});s.add(g.scene)})
const cars=Array.from({length:24},(_,i)=>{
 const car=new T.Group()
 function part(x,y,z,w,h,d,color){
  const b=new T.Mesh(cube,mat(color));b.scale.set(w,h,d);b.position.set(x,y,z);car.add(b)
 }
 part(0,.15,0,1.15,.22,.48,[0x99392b,0xacb5be,0x31364b,0x657783][i%4])
 part(-.05,.31,0,.68,.14,.43,0x242b3d)
 for(const side of [-1,1]){
  part(.58,.16,side*.16,.035,.067,.12,0xfff1b3)
  part(-.58,.18,side*.16,.035,.066,.12,0xff2404)
  for(const dx of [-.36,.36])part(dx,.09,side*.22,.19,.18,.07,0x101123)
 }
 car.rotation.y=i%2?0:Math.PI
 car.position.set(0,6.43,(i%2?1:-1)*[1.85,2.66][Math.floor(i/2)%2]);s.add(car)
 return car
})
let cv=document.createElement('canvas');cv.width=cv.height=64
let ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32)
grad.addColorStop(0,'white');grad.addColorStop(.36,'#ffffff80');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
const tex=new T.CanvasTexture(cv)
function glow(x,y,z,size,color){let b=new T.Sprite(new T.SpriteMaterial({map:tex,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));b.scale.setScalar(size);b.position.set(x,y,z);s.add(b)}
for(let i=-75;i<=75;i+=10)for(let j of [-1,1])glow(i,10.5,j*3.3,1.75,0x90532d)
city(s,rand,glow)
const animateStreet=street(s,rand)
for(let i=-52;i<53;i+=2){
 let u=Math.abs(i),y=4.6+(u<=23?11.35*(1-(u/23)**2):7.15*(1-((u-38)/15)**2))
 glow(i,y,0,6,0x4a2200)
}
for(const j of [-1,1]){
 for(let x=-74;x<76;x+=5)glow(x,5.38,j*4.76,4.6,0x0028ff)
 for(let x of [-69,-53,-23,23,53,69])glow(x,3.5,j*5.1,7,0xff6506)
 glow(60.2,15.14,j*2.5,4,0xb17906)
}
const fireLight=new T.PointLight(0xff7624,0,22)
fireLight.position.set(67,14,0);s.add(fireLight)
let geo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3600),3),rgb=pos.clone();geo.setAttribute('position',pos);geo.setAttribute('color',rgb)
let fx=new T.Points(geo,new T.PointsMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));fx.frustumCulled=false;s.add(fx)
let mode='',start=0,view=0
function show(id){mode=id;start=performance.now();for(let k of ['fire','water','play'])$(k).classList.toggle('on',id===k);$('label').textContent=id==='play'?'Dừng diễn':'Trình diễn';$('play').firstElementChild.innerHTML=$(id==='play'?'stopIcon':'playIcon').innerHTML}
for(let k of ['fire','water','play'])$(k).onclick=()=>show(mode===k?'':k)
let tour=0,dist=0,yaw=0,pitch=0,hold=0,last=0,drag=null,auto=false
const boat=new T.Group()
s.add(boat)
function deck(x,y,z,w,h,d,color){
 const mesh=new T.Mesh(cube,mat(color))
 mesh.position.set(x,y,z);mesh.scale.set(w,h,d);boat.add(mesh)
}
deck(0,.38,0,8,1,13,0x19395b)
deck(0,.94,0,8,.12,13,0x965936)
for(let j=-7;j<=7;j++)deck(j*.5,1,0,.024,.01,13,0x513026)
for(let j=-4;j<=4;j++)deck(j,1.46,-6.3,.055,.92,.055,0xd6b78c)
for(let j of [1.35,1.65,1.94])deck(0,j,-6.3,8,.052,.065,j>1.9?0xffc371:0xb2c7d2)
for(let j of [-1,1]){
 deck(j*3.94,1.46,0,.09,1,13,0x465872)
 deck(j*3.94,2,0,.11,.08,13,0xffbd77)
 deck(j*2.65,1.35,-1,1.35,.7,5,0x205776)
 deck(j*3.26,1.95,-1,.17,.85,5,0x357f99)
}
const pavement=mat(0x5b5066),metal=mat(0x484565)
block(80,5.58,53,7,.13,96,pavement)
for(let i=6;i<=100;i+=4){
 block(76.65,5.96,i,.09,.68,.08,metal)
 block(80,5.65,i,7,.01,.035,metal)
 if(i%12===6){
 block(82,7.7,i,.15,4.2,.15,metal);block(82,9.9,i,.52,.76,.52,lights[0]);glow(82,10,i,4,0xffb554)
 block(81,6,i+3,1,.65,2.8,mat(0x95513a))
 }
}
for(let y of [5.87,6.08,6.29])block(76.65,y,53,.07,.06,96,y>6.25?lights[0]:metal)
const hints=['Kéo để xoay · Cuộn hoặc chụm hai ngón để thu phóng','Giữ − / + hoặc S / W để đi · Kéo để nhìn','Giữ − / + hoặc S / W để đi · Kéo để nhìn','Kéo để nhìn quanh · Thuyền tự di chuyển']
function enter(i){
 clock(0);o.maxPolarAngle=1.558
 tour=i;hold=yaw=pitch=0;auto=false;dist=[0,45,36,0][i]
 o.enabled=!tour;boat.visible=i===3
 c.fov=tour?(c.aspect<.8?85:65):44;c.updateProjectionMatrix()
 document.querySelectorAll('#routes button').forEach((b,n)=>b.classList.toggle('selected',i===n))
 $('hint').textContent=hints[i];$('angles').hidden=!!tour;$('walk').hidden=i!==1&&i!==2
 $('go').textContent='Tự đi';document.querySelector('main').hidden=!!tour
 if(!tour)reset()
}
document.querySelectorAll('#routes button').forEach((b,i)=>b.onclick=()=>enter(i))
$('go').onclick=()=>{auto=!auto;$('go').textContent=auto?'Dừng':'Tự đi'}
function move(n){auto=false;$('go').textContent='Tự đi';hold=n}
for(let k of ['back','forward']){
 let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(k==='back'?-1:1)}
 b.onlostpointercapture=()=>hold=0
}
onkeydown=e=>{if(!e.repeat&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))move(['KeyW','ArrowUp'].includes(e.code)?1:-1)}
onkeyup=()=>hold=0;onblur=()=>{hold=0;drag=null}
r.domElement.onpointerdown=e=>{if(tour){r.domElement.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}}
r.domElement.onpointermove=e=>{if(tour&&drag){yaw-=(e.clientX-drag[0])*.005;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.004,-1,1);drag=[e.clientX,e.clientY]}}
r.domElement.onlostpointercapture=()=>drag=null
function travel(t){
 let dt=Math.min(.2,t-last);last=t
 if(!tour){o.update();return}
 let v=auto?1:hold
 if(tour===3){
  boat.position.set(46+17*Math.sin(t*.09),.11*Math.sin(t*1.3),38+5*Math.sin(t*.14))
  boat.rotation.y=Math.atan2(boat.position.x-62,boat.position.z)
  c.position.copy(boat.position).y+=2.38
 }else{
 let lo=tour===1?-75:8,hi=tour===1?75:94
 dist=T.MathUtils.clamp(dist+dt*v*2.8,lo,hi)
 if(auto&&dist>=hi)$('go').click()
 let bob=.048*Math.sin(dist*6)
 if(tour===1)c.position.set(dist,7.112+bob,4.46)
 else c.position.set(78.65,6.84+bob,dist)
 }
 c.rotation.order='YXZ'
 c.lookAt(tour===2?42:64,tour===1?10:11,0)
 c.rotation.y+=yaw;c.rotation.x=T.MathUtils.clamp(c.rotation.x+pitch,-1.5,1.5)
}
function reset(){
 if(tour){enter(tour);return}
 const [x,y,z,u,v,fov,dusk,name]=[
 [67,4.6,83,20,7,41,0,'Đêm sông Hàn'],
 [97,46,-68,27,8,51,0,'Từ trên cao'],
 [76,8.5,10,56,12.8,50,2,'Nắng chiều'],
 [71,8,12.5,56,13.2,51,1,'Hoàng hôn'],
 [78,16,29,64,14,43,0,'Đầu rồng']
 ][view]
 const tall=c.aspect<.86
 c.fov=tall?68:fov;c.updateProjectionMatrix()
 o.maxPolarAngle=2.28;o.minDistance=8;o.maxDistance=360
 clock(dusk)
 o.target.set(u,v,0)
 if(tall&&view<2){o.target.x=32;c.position.set(49,view?51:24,(view?-1:1)*Math.min(136,85/c.aspect))}
 else c.position.set(x,y,z)
 o.update()
 $('view').textContent=name
}
$('prev').onclick=()=>{view=(view+4)%5;reset()};$('next').onclick=()=>{view=(view+1)%5;reset()};$('reset').onclick=reset
const hour=$('hour')
function clock(value){
 hour.value=value
 $('hourText').textContent=['Đêm','Hoàng hôn','Chiều'][Math.round(value)]
 sky.material.uniforms.dusk.value=+value
}
hour.oninput=()=>clock(hour.value)
clock(0)
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.6));r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();reset()};onresize();enter(0)
$('info').onclick=()=>$('dialog').showModal()
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('full').hidden=true
$('photo').onclick=()=>{let a=document.createElement('a');a.href=r.domElement.toDataURL();a.download='Cau-Rong.png';a.click()}
const shot=cinema(c,enter,show)
r.setAnimationLoop(ms=>{
 let t=ms*.001,d=(ms-start)*.001
 water.material.uniforms.time.value=t
 animateStreet(t)
 cars.forEach((b,i)=>b.position.x=((Math.floor(i/4)*25.66+t*6+(i%4)*5.12)%154-77)*(i%2?1:-1))
 if(mode&&d>(mode==='play'?14:7))show('')
 let [film,action,elapsed]=shot(ms,mode,d)
 d=elapsed
 let f=action==='fire'||action==='play'&&d<7
 fireLight.intensity=f?135+35*Math.sin(36*t):0
 fx.visible=!!action
 if(action){
 let age=Math.max(0,d%7);fx.material.size=f?2.9:1.05
 for(let i=0;i<1200;i++){
 let a=(i/1200+t*(f?1.15:.65))%1,b=i*43.7+t*3,w=a*(f?3:2.3)*Math.sin(i*17.1),x=a*(19+3*Math.sin(i*3.1))
 if(a>age*(f?1.15:.65)||a<(age-(f?6:5.4))*(f?1.15:.65))x=-999
 pos.setXYZ(i,65+x,14+(f?4*a*a+Math.sin(a*7-t*5)*a:14*a-23*a*a)+w*Math.sin(b),w*Math.cos(b))
 let l=(1-a)*.63;rgb.setXYZ(i,f?l:l*.045,f?.065*l*l:l*.45,f?.0003:l*1.7)
 }pos.needsUpdate=rgb.needsUpdate=true}
 if(!film)travel(t);else sky.material.uniforms.dusk.value=0;optics.render(c)
})
