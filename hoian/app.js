import {door} from './house'
import {mapUI} from './map'
import {freeWalk} from './free'
import {life} from './life'
import {experience} from './experience'
import {journey} from './journey'
import {lighting} from './light'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {town} from './town'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.12,900),r=new T.WebGLRenderer({antialias:true})
document.body.prepend(r.domElement)
const orbit=new OrbitControls(camera,r.domElement)
orbit.maxPolarAngle=1.54;orbit.minDistance=3;orbit.maxDistance=185
scene.background=new T.Color(0xffedc9);scene.fog=new T.FogExp2(0xffedce,.004)
const night={value:1}
const sky=new T.Mesh(new T.SphereGeometry(510,32,16),new T.ShaderMaterial({uniforms:{night},side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:`uniform float night;varying vec3 p;
void main(){
 vec3 a=normalize(p);
 float h=smoothstep(-.035,.44,a.y);
 vec3 day=mix(vec3(1.,.91,.77),vec3(.32,.69,.88),h);
 vec3 dusk=mix(vec3(1.,.56,.34),vec3(.36,.26,.5),h);
 vec2 cloud=a.xz/max(.06,a.y+.09);
 float f=sin(cloud.x*2.+sin(cloud.y*4.))+.5*cos(5.*cloud.x+cloud.y*3.)+.2*sin(cloud.y*13.+cloud.x*7.);
 dusk=mix(dusk,vec3(1.,.74,.42),smoothstep(.16,1.42,f)*.59);
 day=mix(day,vec3(.98,.98,1.),smoothstep(.26,1.52,f)*.52);
 vec3 dark=mix(vec3(.115,.12,.21),vec3(.018,.038,.14),h);
 vec2 st=a.xz/(.3+max(0.,a.y))*112.;
 float star=fract(sin(dot(floor(st),vec2(43.82,18.2)))*7123.);
 dark+=step(.994,star)*smoothstep(.0,.38,a.y)*max(0.,1.-length(fract(st)-.5)*3.)*.54;
 gl_FragColor=vec4(mix(mix(day,dusk,min(1.,night/.45)),dark,max(0.,(night-.45)/.55)),1.);
}`}))
scene.add(sky)
const bulbs=town(scene)
const sun=new T.DirectionalLight(0xffe6bb,2.35)
sun.target.position.set(43,0,24);scene.add(sun.target);sun.position.set(-89,174,132)
Object.assign(sun.shadow.camera,{left:-146,right:146,top:146,bottom:-146,near:.2,far:390})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00031;sun.shadow.normalBias=.081;sun.castShadow=true
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
const hemi=new T.HemisphereLight()
scene.add(sun,hemi)
const roomLight=new T.PointLight(0xffcb86,21,9,1.65)
const [roomX,roomZ]=door(0,-3.8)
roomLight.position.set(roomX,3.81,roomZ)
scene.add(roomLight)
const twilight=lighting(scene,bulbs,sky,sun,hemi,night)
const sign=document.createElement('canvas')
sign.width=512;sign.height=96
const ink=sign.getContext('2d')
ink.font='bold 74px serif';ink.fillStyle='#ffd37a';ink.textAlign='center'
ink.fillText('橋  遠  來',256,74)
const plaque=new T.Mesh(new T.PlaneGeometry(2.39,.46),new T.MeshBasicMaterial({map:new T.CanvasTexture(sign),transparent:true}))
plaque.position.set(2.29,5.48,-10.735);plaque.rotation.y=-.077;scene.add(plaque)
const shader=Reflector.ReflectorShader
const wakes=Array.from({length:9},()=>new T.Vector4())
shader.vertexShader='varying vec2 riverXZ;\n'+shader.vertexShader.replace('vUv = textureMatrix','riverXZ=(modelMatrix*vec4(position,1.)).xz; vUv = textureMatrix')
shader.fragmentShader='varying vec2 riverXZ;uniform vec4 wakes[9];uniform float tick,night;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
vec2 uv=vUv.xy/vUv.w;
vec2 p=riverXZ;
float dist=length(vec3(p.x,0.,p.y)-cameraPosition);
float grazing=pow(1.-clamp(cameraPosition.y/dist,0.,1.),3.);
float swell=sin(dot(p,vec2(.82,2.13))+tick*.89)+.51*sin(dot(p,vec2(-1.74,3.5))-tick*1.22);
float a=.62*sin(p.y*10.+p.x*2.+swell*2.+tick*2.3)+.38*cos(p.x*5.-p.y*16.+swell-tick*3.2);
a+=.26*sin(p.y*35.+p.x*8.+3.*a+tick*4.)*(1.-smoothstep(18.,65.,dist));
float foam=0.;
for(int k=0;k<9;k++){
 vec2 delta=riverXZ-wakes[k].xy,dir=wakes[k].zw;
 float behind=-dot(delta,dir);
 if(behind>1.3&&behind<10.){
  float lateral=abs(dot(delta,vec2(-dir.y,dir.x)));
  float crest=lateral-.32-.23*behind;
  float strength=(1.-smoothstep(3.,10.,behind))*smoothstep(1.3,3.,behind);
  foam+=strength*exp(-abs(crest)*4.)*(.65+.35*sin(crest*19.+tick*4.+a));
 }
}
uv+=vec2(.0028*(a+swell*.34),(.009+.016*grazing)*(a+foam*1.7+swell*.31));
vec2 blur=vec2(.00055,.0018+.004*abs(a)+.002*night);
vec4 base=texture2D(tDiffuse,uv)*.44;
base.rgb+=foam*mix(vec3(.21,.25,.19),vec3(.035,.059,.065),night);
for(int j=1;j<=3;j++){
 vec2 offset=float(j)*blur;
 base+=(texture2D(tDiffuse,uv+offset)+texture2D(tDiffuse,uv-offset))*(.13-.01833*float(j));
}
`).replace('blendOverlay( base.rgb, color )','mix(mix(vec3(.033,.105,.082),vec3(.002,.009,.028),night)*(1.+a*.09),base.rgb*mix(vec3(.83,.86,.89),vec3(1.15,.96,.81),night),.36+.37*grazing+.17*night)')
const river=new Reflector(new T.PlaneGeometry(850,850),{textureWidth:1024,textureHeight:768})
river.material.uniforms.wakes={value:wakes};river.material.uniforms.night=night;river.rotation.x=-Math.PI/2;river.material.uniforms.tick={value:0};scene.add(river)
// The sky, town and lanterns are static within each lighting preset.
// Only the ripples need updating while the camera is still.
const traffic={distance:5}
const updateLife=life(scene,wakes,traffic)
const mirror=river.onBeforeRender
let lastLight=-1,lastMirror=0
const lastView=new T.Matrix4(),lastProjection=new T.Matrix4()
river.onBeforeRender=function(renderer,world,eye,...rest){
 if(lastLight===night.value&&lastView.equals(eye.matrixWorld)&&lastProjection.equals(eye.projectionMatrix)&&performance.now()-lastMirror<95)return
 lastMirror=performance.now()
 mirror.call(this,renderer,world,eye,...rest)
 lastLight=night.value;lastView.copy(eye.matrixWorld);lastProjection.copy(eye.projectionMatrix)
}
const views=[
 ['Chùa Cầu',3.84,2.04,5.78,2.4,4.54,-13],
 ['Trần Phú',23,2.74,-10.05,33,3.06,-14.8],
 ['Sông Hoài',16,3.44,64,42,2.68,51],
 ['Toàn cảnh',33,92,146,8,0,9],['Bờ phố',92,3.75,95,106,3.24,64],['Mái ngói',22,12,-12,66,6,-9],['Gánh hàng',97.44,4.34,72.28,100.51,1.84,65.81]]
let current=0
let extras,free
const trip=journey(scene,camera,orbit,r.domElement,go,()=>lastLight=-1,traffic)
function go(i){
 document.body.classList.remove("photo");free?.stop();extras?.stop();trip.exit();current=i;const [name,x,y,z,u,v,w]=views[i]
 camera.position.set(x,y,z);orbit.target.set(u,v,w)
 if(camera.aspect<1)camera.position.sub(orbit.target).multiplyScalar(Math.min(1.8,1/camera.aspect)).add(orbit.target)
 orbit.update()
 document.querySelectorAll('nav button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
views.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>go(i);document.querySelector('nav').append(b)})
extras=experience(scene,camera,orbit,trip,go,twilight)
free=freeWalk(camera,orbit,r.domElement,trip,go)
const updateMap=mapUI(camera,free)
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.45));r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(orbit.enabled)go(current)}
onresize()
r.setAnimationLoop(t=>{if(!document.getElementById("atlas").open){trip.tick(t);extras.tick(t);free.tick(t)}updateMap(t);updateLife(t*.001);river.material.uniforms.tick.value=t*.001;r.render(scene,camera)})
// Keep the map attribution visible even in photo mode.
r.domElement.addEventListener('dblclick',()=>{
 if(orbit.enabled)document.body.classList.toggle('photo')
})
addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('photo')})
