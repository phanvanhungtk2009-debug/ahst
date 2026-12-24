import {drone} from './fly.js'
import {district,bank} from './district.js'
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
const $=id=>document.getElementById(id),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),s=new T.Scene(),c=new T.PerspectiveCamera(44,1,.1,1800),o=new OrbitControls(c,r.domElement)
document.body.prepend(r.domElement)
o.enableDamping=true;o.enablePan=false;o.maxPolarAngle=1.558;o.minDistance=14;o.maxDistance=170
let seed=72
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const daylight={value:0}
const sky=new T.Mesh(new T.SphereGeometry(900,48,32),new T.ShaderMaterial({uniforms:{dusk:{value:0},daylight},side:T.BackSide,vertexShader:'varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 pos;
uniform float dusk;uniform float daylight;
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
 vec3 blueSky=mix(vec3(.84,.906,.961),vec3(.24,.58,.90),smoothstep(0.,.73,y))+smoothstep(.43,.86,h)*.21*smoothstep(.01,.15,y);
 gl_FragColor=vec4(pow(mix(mix(night,mix(sunset,dawn,max(0.,dusk-1.)),min(1.,dusk)),blueSky,daylight),vec3(2.2)),1.);
}`}))
s.add(sky)
let stars=[]
for(let i=0;i<2100;i++)stars.push(rand()*620-310,rand()*210+25,rand()*620-310)
s.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({size:.45,opacity:.18,transparent:true})))
let shader=Reflector.ReflectorShader
shader.vertexShader='varying vec3 riverPos;\n'+shader.vertexShader.replace('vUv = textureMatrix','riverPos=(modelMatrix*vec4(position,1.)).xyz; vUv = textureMatrix')
shader.fragmentShader=`
varying vec3 riverPos;
uniform float daylight,time;
float grain(vec2 p){
 vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float swell(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y)-.5;
}
`+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 uv=vUv.xy/vUv.w;
 vec2 q=riverPos.xz;
 float d=length(cameraPosition-riverPos);
 float grazing=1.-clamp(cameraPosition.y/max(d,.01),0.,1.);
 float fres=.12+.68*pow(grazing,3.);
 float large=swell(q*.19+vec2(.08,-.21)*time);
 vec2 p=q*vec2(.95,3.9)+large*2.;
 float a=swell(p+vec2(.33,-1.17)*time);
 float b=swell(p.yx*vec2(2.34,3.15)+vec2(1.6,-.73)*time);
 float n=(a+.52*b)*(1.-.74*smoothstep(35.,270.,d));
 uv+=vec2(.004*(large+b),(.029+.018*grazing)*n+.009*large);
 vec2 blur=vec2(.00038,.002+.014*abs(n)+.004*grazing);
 vec3 mirror=texture2D(tDiffuse,uv).rgb*.38;
 for(int k=1;k<=3;k++){
  vec2 off=float(k)*blur;
  mirror+=(texture2D(tDiffuse,uv+off).rgb+texture2D(tDiffuse,uv-off).rgb)*(.17-.033333*float(k));
 }
 vec3 deep=mix(vec3(.016,.075,.105),vec3(.065,.171,.215),.51+large*.58+n*.35);
 float glitter=pow(max(0.,dot(reflect(normalize(riverPos-cameraPosition),normalize(vec3(.12*b,1.,n*.31))),normalize(vec3(.62,.89,.35)))),190.);
 vec3 daylightColor=mix(deep,mirror*vec3(.79,.91,.98),fres)+vec3(1.,.91,.73)*glitter*.65;
 vec3 nightColor=mirror*vec3(.85,.75,.92)*(.69+.52*fres)+vec3(.0006,.002,.008)*(1.+n);
 vec4 base=vec4(mix(nightColor,mix(daylightColor,vec3(.636,.762,.89),smoothstep(420.,775.,d)),daylight),1.);
`).replace('blendOverlay( base.rgb, color )','base.rgb')
const water=new Reflector(new T.PlaneGeometry(1540,1540),{textureWidth:innerWidth<700?768:1152,textureHeight:640})
water.material.uniforms.daylight=daylight;water.material.uniforms.time={value:0};water.rotation.x=-Math.PI/2;s.add(water)
const cube=new T.BoxGeometry(),mat=color=>new T.MeshBasicMaterial({color})
function block(x,y,z,w,h,d,m){let b=new T.Mesh(cube,m);b.scale.set(w,h,d);b.position.set(x,y,z);s.add(b);return b}
let lights=['#ffc16c','#52deff','#e656ff','#ff587f','#a196ff'].map(mat)
district(s,rand,daylight)
s.add(new T.HemisphereLight(0xffeee2,0xb77afe,1.42))
let sun=new T.DirectionalLight(0xffecbc,2.4);sun.position.set(40,70,40);s.add(sun)
const optics=finish(r,s,sky,sun)
new GLTFLoader().load('MODEL',g=>{g.scene.traverse(b=>{if(b.isMesh){let m=b.material;if(m.name==='gold'||m.name==='amber'){optics.coat(m)}else if(['road','paving'].includes(m.name)){
 m.roughness=.76
 m.onBeforeCompile=sh=>{
  sh.uniforms.daylight=daylight;sh.uniforms.dusk=sky.material.uniforms.dusk
  sh.vertexShader='varying vec3 roadPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroadPos=position;')
  sh.fragmentShader='uniform float daylight;uniform float dusk;varying vec3 roadPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 p=roadPos.xz;
   float pool=exp(-.11*pow(abs(mod(p.x,10.)-5.),2.)-.18*pow(abs(abs(p.y)-3.3),2.));
   float grain=fract(sin(dot(floor(p*120.),vec2(23.189,16.345)))*4651.37);
   diffuseColor.rgb*=(.43+.38*dusk+.30*grain)*(1.-.63*daylight);
   totalEmissiveRadiance+=vec3(.18,.156,.104)*pool*(1.-.45*dusk);
  `)
 }
}else if(!['steel','dark'].includes(m.name))b.material=mat(m.color)}});s.add(g.scene)})
let cv=document.createElement('canvas');cv.width=cv.height=64
let ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32)
grad.addColorStop(0,'white');grad.addColorStop(.36,'#ffffff80');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
const tex=new T.CanvasTexture(cv)
function glow(x,y,z,size,color){let b=new T.Sprite(new T.SpriteMaterial({map:tex,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));b.userData.lamp=true;b.scale.setScalar(size);b.position.set(x,y,z);s.add(b)}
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
const fly=drone(c,r.domElement)
for(let z=7;z<101;z+=10){
 const x=bank(z)+3.5
 block(x,7.4,z,.12,3.6,.12,mat(0x37434d));block(x,9.28,z,.5,.65,.5,lights[0]);glow(x,9.3,z,3,0xffc576)
}
const hints=['Kéo để xoay · Cuộn hoặc chụm hai ngón để thu phóng','Giữ − / + hoặc S / W để đi · Kéo để nhìn','Giữ − / + hoặc S / W để đi · Kéo để nhìn','Kéo để nhìn quanh · Thuyền tự di chuyển','WASD di chuyển · Q xuống / E lên · Kéo để nhìn']
function enter(i){
 clock(0);o.maxPolarAngle=1.558
 fly.toggle(i===4);tour=i;hold=yaw=pitch=0;auto=false;dist=[0,45,36,0,0][i]
 o.enabled=!tour;boat.visible=i===3
 c.fov=tour?(c.aspect<.8?85:65):44;c.updateProjectionMatrix()
 document.querySelectorAll('#routes button').forEach((b,n)=>b.classList.toggle('selected',i===n))
 $('hint').textContent=hints[i];$('angles').hidden=!!tour;$('walk').hidden=i!==1&&i!==2
 $('go').textContent='Tự đi';document.querySelector('main').hidden=!!tour
 if(i===4)clock(3);if(!tour)reset()
}
document.querySelectorAll('#routes button').forEach((b,i)=>b.onclick=()=>enter(i))
$('go').onclick=()=>{auto=!auto;$('go').textContent=auto?'Dừng':'Tự đi'}
function move(n){auto=false;$('go').textContent='Tự đi';hold=n}
for(let k of ['back','forward']){
 let b=$(k);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);move(k==='back'?-1:1)}
 b.onlostpointercapture=()=>hold=0
}
onkeydown=e=>{if(tour!==4&&!e.repeat&&['KeyW','KeyS','ArrowUp','ArrowDown'].includes(e.code))move(['KeyW','ArrowUp'].includes(e.code)?1:-1)}
onkeyup=()=>hold=0;onblur=()=>{hold=0;drag=null}
r.domElement.onpointerdown=e=>{if(tour&&tour!==4){r.domElement.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}}
r.domElement.onpointermove=e=>{if(tour&&tour!==4&&drag){yaw-=(e.clientX-drag[0])*.005;pitch=T.MathUtils.clamp(pitch+(e.clientY-drag[1])*.004,-1,1);drag=[e.clientX,e.clientY]}}
r.domElement.onlostpointercapture=()=>drag=null
function travel(t){
 let dt=Math.min(.2,t-last);last=t
 if(!tour){o.update();return}
 if(tour===4){fly.frame(dt);return}
 let v=auto?1:hold
 if(tour===3){
  boat.position.set(22+14*Math.sin(t*.09),.11*Math.sin(t*1.3),38+5*Math.sin(t*.14))
  boat.rotation.y=Math.atan2(boat.position.x-62,boat.position.z)
  c.position.copy(boat.position).y+=2.38
 }else{
 let lo=tour===1?-75:8,hi=tour===1?75:94
 dist=T.MathUtils.clamp(dist+dt*v*2.8,lo,hi)
 if(auto&&dist>=hi)$('go').click()
 let bob=.048*Math.sin(dist*6)
 if(tour===1)c.position.set(dist,7.112+bob,4.46)
 else c.position.set(bank(dist)+1.85,6.84+bob,dist)
 }
 c.rotation.order='YXZ'
 c.lookAt(tour===2?25:64,tour===1?10:11,0)
 c.rotation.y+=yaw;c.rotation.x=T.MathUtils.clamp(c.rotation.x+pitch,-1.5,1.5)
}
function reset(){
 if(tour){enter(tour);return}
 const [x,y,z,u,v,fov,dusk,name,focusZ=0]=[
 [11,6.35,118,4,8,43,0,'Đêm sông Hàn'],
 [97,46,-68,27,8,51,0,'Từ trên cao'],
 [76,8.5,10,56,12.8,50,2,'Nắng chiều'],
 [71,8,12.5,56,13.2,51,1,'Hoàng hôn'],
 [69,14.6,15,60,14,43,0,'Đầu rồng'],
 [221,76,-52,-12,7,28,3,'Từ bờ đông'],
 [-214,46,28,21,8,26,3,'Hướng biển'],
 [21,126,462,0,5,36,3,'Trần Thị Lý',26],
 [-178,144,-422,-24,5,47,3,'Cầu Sông Hàn',-132],
 [-139,48,-422,-89,21,43,3,'Trung tâm hành chính',-355],
 [-16,40,-315,-10,17,49,3,'Hai bờ sông Hàn',-234],
 [-49,20,-35,-86,10,48,3,'Đầu cầu phía tây',-5],
 [-7,33,-165,44,17,48,3,'Bờ đông',-221]
 , [66,10.8,2.7,75,8.1,43,3,'Đèn đầu cầu',2.5]
 ][view]
 const tall=c.aspect<.86
 c.fov=tall?(view>=5?54:68):fov;c.updateProjectionMatrix()
 o.maxPolarAngle=2.28;o.minDistance=8;o.maxDistance=590
 clock(dusk)
 o.target.set(u,v,focusZ)
 if(tall&&view<2){o.target.x=32;c.position.set(49,view?51:24,(view?-1:1)*Math.min(136,85/c.aspect))}
 else c.position.set(x,y,z)
 o.update()
 $('view').textContent=name
}
$('prev').onclick=()=>{view=(view+13)%14;reset()};$('next').onclick=()=>{view=(view+1)%14;reset()};$('reset').onclick=reset
const hour=$('hour')
function clock(value){
 hour.value=value
 $('hourText').textContent=['Đêm','Hoàng hôn','Chiều','Ban ngày'][Math.round(value)]
 sky.material.uniforms.dusk.value=Math.min(2,+value)
 daylight.value=Math.max(0,value-2)
 for(const b of s.children)if(b.userData.lamp||b.isPoints&&b!==fx)b.material.opacity=(b.isPoints?.18:1)*(1-daylight.value)
}
hour.oninput=()=>clock(hour.value)
clock(0)
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.35,1500/innerWidth));r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();reset()};onresize();enter(0)
$('info').onclick=()=>$('dialog').showModal()
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
if(!document.fullscreenEnabled)$('full').hidden=true
$('photo').onclick=()=>{let a=document.createElement('a');a.href=r.domElement.toDataURL();a.download='Cau-Rong.png';a.click()}
const shot=cinema(c,enter,show)
r.setAnimationLoop(ms=>{
 let t=ms*.001,d=(ms-start)*.001
 water.material.uniforms.time.value=t
 animateStreet(t)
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
 if(!film)travel(t);else clock(0);optics.render(c)
})
