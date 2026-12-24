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
sun.position.set(-44,58,36)
Object.assign(sun.shadow.camera,{left:-74,right:74,top:74,bottom:-74,near:.2,far:210})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;sun.castShadow=true
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
const hemi=new T.HemisphereLight()
scene.add(sun,hemi)
lighting(scene,bulbs,sky,sun,hemi,night)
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
vec2 p=uv*vec2(66.,380.);
float a=sin(p.y*2.+sin(p.x+tick)*2.+tick*1.5)+.53*sin(p.y*4.2+p.x*.52-tick*2.1)+.31*cos(p.y*8.+sin(p.x*2.)*4.+tick);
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
uv+=vec2(.0016,.008)*(a+foam*2.);
vec2 blur=vec2(.0004,.007+.005*abs(a));
vec4 base=texture2D(tDiffuse,uv)*.44;
base.rgb+=foam*mix(vec3(.21,.25,.19),vec3(.035,.059,.065),night);
for(int j=1;j<=3;j++){
 vec2 offset=float(j)*blur;
 base+=(texture2D(tDiffuse,uv+offset)+texture2D(tDiffuse,uv-offset))*(.13-.01833*float(j));
}
`).replace('blendOverlay( base.rgb, color )','mix(mix(vec3(.233,.13,.046),vec3(.0008,.0017,.005),night)*(1.+a*.09),base.rgb*mix(vec3(.83,.86,.89),vec3(.83,.65,.43),night),.58+.19*night)')
const river=new Reflector(new T.PlaneGeometry(850,850),{textureWidth:768,textureHeight:512})
river.material.uniforms.wakes={value:wakes};river.material.uniforms.night=night;river.rotation.x=-Math.PI/2;river.material.uniforms.tick={value:0};scene.add(river)
// The sky, town and lanterns are static within each lighting preset.
// Only the ripples need updating while the camera is still.
const updateLife=life(scene,wakes)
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
 ['Chùa Cầu',3,2.01,8.25,2.4,3.94,-13],
 ['Trần Phú',23,2.74,-10.05,33,3.06,-14.8],
 ['Sông Hoài',16,3.44,64,42,2.68,51],
 ['Toàn cảnh',33,92,146,8,0,9],['Bờ phố',92,2.5,95,106,4.45,64],['Mái ngói',22,12,-12,66,6,-9]]
let current=4
let extras,free
const trip=journey(scene,camera,orbit,r.domElement,go,()=>lastLight=-1)
function go(i){
 free?.stop();extras?.stop();trip.exit();current=i;const [name,x,y,z,u,v,w]=views[i]
 camera.position.set(x,y,z);orbit.target.set(u,v,w)
 if(camera.aspect<1)camera.position.sub(orbit.target).multiplyScalar(Math.min(1.8,1/camera.aspect)).add(orbit.target)
 orbit.update()
 document.querySelectorAll('nav button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
views.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>go(i);document.querySelector('nav').append(b)})
extras=experience(scene,camera,orbit,trip,go)
free=freeWalk(camera,orbit,r.domElement,trip,go)
const updateMap=mapUI(camera,free)
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.45));r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(orbit.enabled)go(current)}
onresize()
r.setAnimationLoop(t=>{if(!document.getElementById("atlas").open){trip.tick(t);extras.tick(t);free.tick(t)}updateMap(t);updateLife(t*.001);river.material.uniforms.tick.value=t*.001;r.render(scene,camera)})
