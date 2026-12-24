import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {town} from './town'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.12,900),r=new T.WebGLRenderer({antialias:true})
document.body.prepend(r.domElement)
const orbit=new OrbitControls(camera,r.domElement)
orbit.maxPolarAngle=1.54;orbit.minDistance=3;orbit.maxDistance=185
scene.background=new T.Color(0xffedc9);scene.fog=new T.FogExp2(0xffedce,.004)
const sky=new T.Mesh(new T.SphereGeometry(510,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:`varying vec3 p;void main(){vec3 a=normalize(p);gl_FragColor=vec4(mix(vec3(1.,.91,.77),vec3(.32,.69,.88),smoothstep(0.,.54,a.y)),1.);}`}))
scene.add(sky)
town(scene)
const sun=new T.DirectionalLight(0xffe6bb,2.35)
sun.position.set(-44,58,36)
Object.assign(sun.shadow.camera,{left:-74,right:74,top:74,bottom:-74,near:.2,far:210})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;sun.castShadow=true
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
scene.add(sun,new T.HemisphereLight(0xfffaff,0xe4b992,1.63))
const shader=Reflector.ReflectorShader
shader.fragmentShader='uniform float tick;\n'+shader.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
vec2 uv=vUv.xy/vUv.w;
vec2 p=uv*vec2(66.,380.);
float a=sin(p.y*2.+sin(p.x+tick)*2.+tick*1.5)+.53*sin(p.y*4.2+p.x*.52-tick*2.1)+.31*cos(p.y*8.+sin(p.x*2.)*4.+tick);
uv+=vec2(.0016,.008)*a;
vec4 base=texture2D(tDiffuse,uv);
`).replace('blendOverlay( base.rgb, color )','mix(vec3(.027,.123,.098)*(1.+a*.09),base.rgb*vec3(.72,.89,.84),.62)')
const river=new Reflector(new T.PlaneGeometry(850,850),{textureWidth:768,textureHeight:512})
river.rotation.x=-Math.PI/2;river.material.uniforms.tick={value:0};scene.add(river)
const views=[
 ['Chùa Cầu',-1,3.1,9,2.4,3.55,-13],
 ['Trần Phú',21,2.91,-11.84,67,3.35,-8.95],
 ['Sông Hoài',15,3.7,59,52,3.35,54],
 ['Toàn cảnh',33,92,146,8,0,9]]
let current=0
function go(i){
 current=i;const [name,x,y,z,u,v,w]=views[i]
 camera.position.set(x,y,z);orbit.target.set(u,v,w)
 if(camera.aspect<1)camera.position.sub(orbit.target).multiplyScalar(Math.min(1.8,1/camera.aspect)).add(orbit.target)
 orbit.update()
 document.querySelectorAll('button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
views.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>go(i);document.querySelector('nav').append(b)})
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.45));r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();go(current)}
onresize()
r.setAnimationLoop(t=>{river.material.uniforms.tick.value=t*.001;r.render(scene,camera)})
