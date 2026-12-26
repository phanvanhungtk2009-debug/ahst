import {studio} from './studio'
import {gate,booths} from './nightMarket'
import {shower} from './monsoon'
import {workshop,recipe} from './craft'
import {visit} from './visit'
import {shops,insideShop} from './shops'
import {lanternField,lightRig} from './lanternLight'
import {stages} from './itinerary'
import {sunset,paving} from './afterRain'
import {chat} from './chat'
import {guidedTour} from './guide'
import {breeze} from './foliage'
import {at,tanky,market,hall} from './sites'
import frames from './frames.json'
import {door} from './house'
import {mapUI,places} from './map'
import {freeWalk,floorAt,registerTrunk} from './free'
import {axisZ,riverZ} from './oldtown'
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
const wet={value:1},night={value:1}
const sky=new T.Mesh(new T.SphereGeometry(510,32,16),new T.ShaderMaterial({uniforms:{night,overcast:{value:0}},side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:`uniform float night,overcast;varying vec3 p;
${sunset}
void main(){
 vec3 a=normalize(p);
 float h=smoothstep(-.035,.44,a.y);
 vec3 day=mix(vec3(1.,.955,.875),vec3(.395,.723,.986),h);
 vec3 dusk;
 vec2 cloud=a.xz/max(.06,a.y+.09);
 float f=clouds(cloud*.66+vec2(5.,2.));
 day=mix(day,vec3(.98,.98,1.),smoothstep(.37,.79,f)*.77);
 float sunlit=pow(max(0.,dot(a,normalize(vec3(1.,.286,.023)))),21.);
 day=mix(day,vec3(1.,.972,.878),sunlit*.94);
 dusk=evening(a);
 float nearSpan=1.-smoothstep(26.,68.,length(cameraPosition.xz-vec2(2.465,-12.975)));
 float sunSide=smoothstep(-.72,.65,a.x);
 vec3 ivory=mix(vec3(.987,.831,.675),vec3(.59,.704,.79),smoothstep(-.065,.225,a.y));
 day=mix(day,mix(ivory,vec3(1.,.958,.853),sunSide*.59+.19*f),nearSpan);
 dusk=mix(dusk,mix(vec3(.984,.722,.552),vec3(.26,.374,.609),smoothstep(-.038,.32,a.y))+.061*f,nearSpan*.93);
 vec3 dark=mix(vec3(.115,.12,.21),vec3(.018,.038,.14),h);
 vec2 st=a.xz/(.3+max(0.,a.y))*112.;
 float star=fract(sin(dot(floor(st),vec2(43.82,18.2)))*7123.);
 dark+=step(.994,star)*smoothstep(.0,.38,a.y)*max(0.,1.-length(fract(st)-.5)*3.)*.54;
 gl_FragColor=vec4(mix(mix(day,dusk,min(1.,night/.45)),dark,max(0.,(night-.45)/.55)),1.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.56,.618,.681)*(.91+.21*f)*(1.-night*.89),overcast*.8);
}`}))
// The vertex shader puts the sky around the camera even east of its original sphere.
sky.frustumCulled=false
scene.add(sky)
const bulbs=town(scene,registerTrunk)
const batches=scene.children.filter(mesh=>mesh.isInstancedMesh)
for(const mesh of batches)mesh.computeBoundingSphere()
const sight=new T.Vector3()
function detailLevel(){
 const eye=camera.position
 const facingIn=activeShop&&eye.z<activeShop.site[1]-.45&&camera.getWorldDirection(sight).z<-.54
 scene.fog.density=.004-.00123*T.MathUtils.smoothstep(eye.y,10,73)
 scene.fog.density+=.0106*(1-night.value)*(1-T.MathUtils.smoothstep(Math.hypot(eye.x-2.4,eye.z+13),22,41))
 for(const mesh of batches){
  const range=Math.max(0,eye.distanceTo(mesh.boundingSphere.center)-mesh.boundingSphere.radius)
  if(facingIn&&range>39){
   mesh.visible=false
   continue
  }
  const max=mesh.instanceMatrix.count
  // Smallest parts are last. At street level, skip detail behind distant blocks.
  const high=eye.y>32
  mesh.visible=high||range<235||mesh.userData.skyline
  if(mesh.geometry.userData.tiles&&range>68){mesh.visible=false;continue}
  if(mesh.material.name==='twig'){
   mesh.visible=range<235
   mesh.count=Math.ceil(max*(1-.78*T.MathUtils.smoothstep(range,12,116)))
  }else if(mesh.material.name==='spray'){
   mesh.visible=range<330
   mesh.count=Math.ceil(max*(1-.58*T.MathUtils.smoothstep(range,32,194)))
  }else if(mesh.material.name==='foliage'||mesh.material.name==='bracts'){
   const fraction=1-T.MathUtils.smoothstep(range,17,85)*.86
   mesh.count=Math.ceil(max*fraction)
   if(!high&&range>105)mesh.visible=false
  }else{
   mesh.count=range>85?mesh.userData.far:range>45?mesh.userData.mid:max
  }
 }
}
const sun=new T.DirectionalLight(0xffe6bb,2.35)
sun.target.position.set(78,0,24);scene.add(sun.target);sun.position.set(-89,174,132)
Object.assign(sun.shadow.camera,{left:-146,right:146,top:146,bottom:-146,near:.2,far:390})
sun.shadow.mapSize.setScalar(innerWidth<660?1024:2048);sun.shadow.bias=-.00031;sun.shadow.normalBias=.081;sun.castShadow=true
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true
const hemi=new T.HemisphereLight()
scene.add(sun,hemi)
const roomLight=new T.PointLight(0xffcb86,21,9,1.65)
const [roomX,roomZ]=door(0,-3.8)
roomLight.position.set(roomX,3.81,roomZ)
const loftLight=new T.PointLight(0xffd99b,19,8,1.6)
loftLight.position.set(roomX,6.92,roomZ)
scene.add(roomLight,loftLight)
// Reuse the two interior practicals. The historic house is in another block.
let activeShop
function shopLight(){
 const shop=insideShop(camera.position,true)
 if(shop!==activeShop){
  activeShop=shop
  const [x,z]=shop?at(shop.site,.38,-3.38):[roomX,roomZ]
  const [a,b]=shop?at(shop.site,0,-.46):[roomX,roomZ]
  roomLight.position.set(x,shop?3.46:3.81,z)
  loftLight.position.set(a,shop?3.64:6.92,b)
 }
 roomLight.intensity=shop?7+night.value*1.5:21
 loftLight.intensity=shop?9-night.value*7:19
 loftLight.color.setHex(shop?0xffeddb:0xffd99b)
}
const field=lanternField(bulbs)
const aimLight=lightRig(r,camera,sun,night)
const displayTint={value:new T.Color(shops[0].variants[0][1])}
const twilight=lighting(scene,bulbs,sky,sun,hemi,night,wet,field,displayTint)
const sign=document.createElement('canvas')
sign.width=512;sign.height=96
const ink=sign.getContext('2d')
ink.font='bold 74px serif';ink.fillStyle='#ffd37a';ink.textAlign='center'
ink.fillText('橋  遠  來',256,74)
const plaque=new T.Mesh(new T.PlaneGeometry(2.32,.345),new T.MeshBasicMaterial({map:new T.CanvasTexture(sign),transparent:true}))
plaque.position.set(2.316,5.06,-11.06);plaque.rotation.y=-.077;scene.add(plaque)
const shader={...Reflector.ReflectorShader}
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
float duskMix=1.-smoothstep(.0,.35,abs(night-.45));
vec2 ray=normalize(p-cameraPosition.xz);
float ahead=clamp(dot(ray,normalize(vec2(1.,.12))),.0,1.);
float path=pow(ahead,270.);
float ripple=sin(31.*p.x+4.*swell+p.y*2.1+sin(p.y*4.+tick)+2.*tick)*.41
   +.22*cos(p.x*57.-p.y*2.3+tick*2.+5.*a);
a+=ripple*(1.-smoothstep(14.,65.,dist));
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
uv+=vec2(.0015*(a+swell*.34),(.003+.009*grazing)*(a+foam*1.7+swell*.31));
vec2 blur=vec2(.00055,.0018+.004*abs(a)+.002*night);
vec4 base=texture2D(tDiffuse,uv)*.44;
base.rgb+=foam*mix(vec3(.21,.25,.19),vec3(.035,.059,.065),night);
for(int j=1;j<=3;j++){
 vec2 offset=float(j)*blur;
 base+=(texture2D(tDiffuse,uv+offset)+texture2D(tDiffuse,uv-offset))*(.13-.01833*float(j));
}
`).replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',`

 vec3 lake=mix(vec3(.055,.088,.044),vec3(.003,.01,.027),night)*(1.+a*.088);
 vec3 reflected=base.rgb*mix(vec3(.73,.86,.89),vec3(1.12,.96,.85),night);
 vec3 rgb=mix(lake,reflected,.32+.4*grazing+.19*night);
 vec3 cool=vec3(.018,.042,.092)*(.91+.09*a)+reflected*vec3(.28,.33,.52)*(.53+.42*grazing);
 float shine=smoothstep(.44,1.22,a+swell*.21);
 cool+=vec3(1.,.472,.23)*path*(.15+.86*shine);
 cool+=vec3(.51,.326,.21)*pow(ahead,42.)*grazing*.36;
 cool+=max(vec3(0.),base.rgb-.67)*.57;
 // At grazing angles, reflect the warm lanterns along the distant bank.
 float quay=max(0.,1.-smoothstep(20.,102.,length(cameraPosition.xz-vec2(304.,110.))));
 float sparkle=pow(.5+.5*sin(ray.y*122. + a*.94 + sin(28.*ray.y)),16.)*smoothstep(.22,.53,ray.y);
 float reach=smoothstep(8.,47.,dist)*smoothstep(.12,.84,a*.68+.52);
 vec3 streaks=vec3(1.,.43,.11)*quay*night*sparkle*reach*.84;
 vec3 haze=mix(mix(vec3(1.,.86,.63),vec3(.86,.318,.185),min(1.,night/.45)),vec3(.006,.008,.021),max(0.,(night-.45)/.55));
 gl_FragColor=vec4(mix(mix(rgb,cool,duskMix)+streaks,haze,smoothstep(191.,493.,dist)),1.);
`)
const river=new Reflector(new T.PlaneGeometry(1550,1400),{shader,textureWidth:innerWidth<700?576:1024,textureHeight:innerWidth<700?640:768,multisample:0})
river.material.uniforms.wakes={value:wakes};river.material.uniforms.night=night;river.rotation.x=-Math.PI/2;river.material.uniforms.tick={value:0};scene.add(river)
// The sky, town and lanterns are static within each lighting preset.
// Only the ripples need updating while the camera is still.
const traffic={night,field,distance:5,eye:camera.position,cull:true}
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
const updatePaving=paving(scene,river,night,wet)
const rain=document.getElementById('wet')
const drops=document.getElementById('shower')
drops.onchange=()=>{if(drops.checked)weather(true)}
function weather(enabled){
 wet.value=enabled?1:0
 rain.checked=enabled
 if(!enabled)drops.checked=false
 lastLight=-1
}
rain.onchange=()=>weather(rain.checked)
weather(true)
const views=[
 ['Chùa Cầu',5.51,2.61,5.4,2.43,3.97,-13],
 ['Trần Phú',22.52,2.71,-10.48,33,3.33,-13.61],
 ['Sông Hoài',16,3.44,64,42,2.68,51],
 ['Toàn cảnh',33,92,146,8,0,9],['Bờ phố',92,3.75,95,106,3.24,64],['Mái ngói',22,12,-12,66,6,-9],['Gánh hàng',97.44,4.34,72.28,100.51,1.84,65.81]]
// Warm, low sun over the trees. The glow falls off when looking away.
const glow=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{night},depthWrite:false,depthTest:false,transparent:true,
 vertexShader:`varying vec3 direction;
 void main(){
 vec4 ray=inverse(projectionMatrix)*vec4(position.xy,1.,1.);
 direction=vec3(vec4(ray.xyz,0.)*viewMatrix);
 gl_Position=vec4(position.xy,0.,1.);
 }`,
 fragmentShader:`varying vec3 direction;uniform float night;
 void main(){
 float d=distance(normalize(direction),normalize(vec3(1.,.285,.009)));
 float v=smoothstep(85.,92.,cameraPosition.x)*(1.-smoothstep(116.,122.,cameraPosition.x))*(1.-smoothstep(2.,9.,abs(cameraPosition.z+10.)));
 float bloom=.05+.3*exp(-d*d*8.)+.42*exp(-d*d*62.)+.22*exp(-d*d*400.);
 gl_FragColor=vec4(1.,.898,.681,bloom*v*(1.-smoothstep(.0,.42,night)));
 }`
}))
glow.renderOrder=999;glow.frustumCulled=false;scene.add(glow)
const drizzle=shower(scene,camera,sky,sun,hemi,glow)
const picker=document.getElementById('perspective')
const standard=views.length
frames.forEach(([name],i)=>picker.add(new Option(name,i+standard)))
const label=(txt,x,y,z,w,h,bg,fg)=>{
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=288
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,768,288)
 ctx.strokeStyle=fg;ctx.lineWidth=7;ctx.strokeRect(12,12,744,264)
 ctx.fillStyle=fg;ctx.font='bold 143px Georgia';ctx.textAlign='center';ctx.fillText(txt,384,194,675)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
 sign.rotation.y=-tanky[2]
 const [u,v]=at(tanky,x,z)
 sign.position.set(u,y,v)
 scene.add(sign)
}
label('TẤN KÝ',0,3.93,.58,1.09,.398,'#92491e','#ffe098')
label('101',-1.089,3.14,.637,.232,.14,'#b08355','#2d1d11')
label('NHÀ CỔ',-2.67,2.79,.466,.83,.28,'#7b3819','#eeb976')
label('TẤN KÝ',-2.67,2.42,.466,.84,.295,'#7b3819','#eeb976')
labelStudy('PHỐ HỘI',[173,riverZ(173)-7.45,.12182],4.174,.427,1.59,.385)
labelStudy('HỘI QUÁN PHÚC KIẾN',hall,5.26,.975,2.06,.52)
labelStudy('CHỢ HỘI AN',market,5.7,-.335,4.81,1.22)
for(const j of [-1,1])for(let i=-1;i<=1;i++){
 const produce=j===1?['Cam','Dứa','Táo']:['Quýt','Ổi','Mận']
 labelStudy(produce[i+1],market,1.77,6.69,.704,.229,j*3.53+i*1.12)
}
function labelStudy(text,site,y,z,w,h,x=0){
 label(text,0,0,0,w,h,'#8f231b','#ffe4a1')
 const o=scene.children.at(-1)
 const [u,v]=at(site,x,z)
 o.position.set(u,y,v);o.rotation.y=-site[2]
}
labelStudy('CHỢ ĐÊM  ·  HỘI AN',gate,4.94,.283,4.159,.667)
for(const b of booths)labelStudy(b.name,b.frame,1.838,1.207,1.981,.326)
for(const s of shops){
 labelStudy(s.sign,s.site,3.839,.255,1.826,.359)
 labelStudy(['ĐÈN LỤA','LỤA HỘI AN','CÀ PHÊ PHIN'][s.view-21],s.site,3.437,-6.416,1.85,.372)
}
picker.onchange=()=>{
 if(!picker.value)return
 const i=Number(picker.value)
 go(i)
 document.querySelectorAll('aside button')[frames[i-standard][8]].click()
}
views.push(...frames)
const bankView=views.findIndex(v=>v[0]==='Bến Bạch Đằng')
const shortcuts=[...Array(standard).keys(),views.findIndex(v=>v[0]==='Chợ Hội An'),bankView]
const postcards=new Map([
 ...shops.map(s=>[recipe(s)[1],[s.view,s.light]]),
 ...shops.map(s=>['#'+s.key,[s.view,s.light]]),
 ['#kiet-tran-phu',[19,0]],['#quat-lua',[20,0]],['#tan-ky',[8,0]],
 ['#ao-dai',[18,0]],['#ban-cong-trang',[9,0]],['#pho-ven-song',[10,0]],['#toan-canh',[3,0]],
 ['#mac-ao-dai',[24,2]],['#cho-dem-nguyen-hoang',[24,2]],['#gieng-co',[25,0]],
 ['#mua-pho-co',[13,1]],['#sau-mua',[13,1]],['#mai-ngoi',[11,0]],['#hoa-giay',[7,0]],
 ['#ao-dai-chua-cau',[26,0]],['#chua-cau',[26,0]],['#chua-cau-dem',[0,2]],['#tran-phu',[1,1]],['#cho-hoi-an',[shortcuts[standard],1]],['#bach-dang',[bankView,1]]
])
const [firstView,firstLight]=postcards.get(location.hash)??[bankView,1]
let current=firstView
if(firstLight===0)weather(false)
drops.checked=location.hash==='#mua-pho-co'
document.querySelectorAll('aside button')[firstLight].click()

let extras,free,stores
stages.forEach((s,i)=>document.getElementById('stage').add(new Option((i+1)+' / 8   '+s.name,i)))
const trip=journey(scene,camera,orbit,r.domElement,go,()=>lastLight=-1,traffic)
function go(i){
 stores?.reset()
 document.body.classList.remove("photo","leftRoute");free?.stop();extras?.stop();trip.exit();current=i;const [name,x,y,z,u,v,w]=views[i]
 const study=x>1000,shop=shops.find(s=>s.view===i)
 if(i===10)traffic.riverside=performance.now()*.001
 traffic.quay=i===bankView
 document.body.classList.toggle('atQuay',traffic.quay)
 document.getElementById('free').textContent=traffic.quay?'Dạo bến':'Tự do'
 orbit.minDistance=shop ? .08 : i===20?1.31:3
 orbit.enablePan=!study&&!shop
 orbit.minAzimuthAngle=study?-.41:-Infinity;orbit.maxAzimuthAngle=study?.41:Infinity
 orbit.minPolarAngle=study?1.18:0
 orbit.maxDistance=shop ? .08 : study?Math.hypot(x-u,y-v,z-w)*1.07:i===bankView?74:185
 picker.value=i>=standard?String(i):''
 const framing=i>=standard
 orbit.maxPolarAngle=i===bankView?1.65:study?1.88:framing?2.12:i<2?1.81:1.54
 camera.fov=framing?Math.min(91,views[i][7]*Math.max(1,1.15/camera.aspect)):48
 if(i===bankView)camera.fov=2*Math.atan(Math.min(1.12,.81/Math.max(.6,Math.min(camera.aspect,1.78))))*180/Math.PI
 if(i<2)camera.fov=i===0?Math.min(88,46*Math.max(1,1.25/camera.aspect)):camera.aspect<1?77:55
 camera.updateProjectionMatrix()
 camera.position.set(x,y,z);orbit.target.set(u,v,w)
 if(shop){
  // In portrait orientation frame a sample and its maker, instead of
  // cropping both interactive displays off the sides of the screen.
  if(camera.aspect<1.25&&shop.variants){
   const [tx,tz]=at(shop.site,-1.5,-2.76)
   const fit=T.MathUtils.smoothstep(1.25-camera.aspect,0,.99)
   orbit.target.lerp(new T.Vector3(tx,2.548,tz),.77*fit)
  }
  orbit.target.sub(camera.position).setLength(.08).add(camera.position)
 }
 if(i===bankView&&camera.aspect<1.2){
  const portrait=T.MathUtils.smoothstep(1.2-camera.aspect,.0,.78)
  orbit.target.z+=2.53*portrait
  camera.position.x-=1.33*portrait
  camera.position.z-=.114*portrait
 }
 if(framing)document.getElementById('hint').textContent=i===standard+1?'Tấn Ký · Nguyễn Thái Học':'Phối cảnh theo ảnh · Nhấp đúp để ẩn bảng điều khiển'

 if(i===bankView)document.getElementById('hint').textContent=''
 if(shop)document.getElementById('hint').textContent='Kéo để nhìn quanh · Chọn Tự do để đi bộ'
 if(i===26)document.getElementById('hint').textContent='Chùa Cầu · Kéo để nhìn quanh, cuộn để đến gần'
 if(i===24)document.getElementById('hint').textContent='Chợ đêm Nguyễn Hoàng · Chọn Tự do để dạo chợ'
 if(i===19)document.getElementById('hint').textContent='Kiệt Trần Phú · Chọn Tự do để đi vào sân bên phải'
 if(!framing&&i>1&&camera.aspect<1)camera.position.sub(orbit.target).multiplyScalar(Math.min(1.8,1/camera.aspect)).add(orbit.target)
 if(study)document.getElementById('hint').textContent=name+' · Phối cảnh minh họa ngoài bản đồ'
 orbit.update()
 stores?.update()
 document.querySelectorAll('#spots button').forEach((b,k)=>b.setAttribute('aria-pressed',shortcuts[k]===i||i===26&&k===0))
}
shortcuts.forEach(i=>{
 const b=document.createElement('button')
 b.textContent=i===bankView?'Bạch Đằng':views[i][0]
 b.onclick=()=>{
  if(i===0&&night.value<.95){go(26);weather(false);return}
  go(i)
  if(i>=standard)document.querySelectorAll('aside button')[views[i][8]].click()
 }
 document.getElementById('spots').append(b)
})
extras=experience(scene,camera,orbit,trip,go,twilight)
free=freeWalk(camera,orbit,r.domElement,trip,go)
const portrait=studio({scene,camera,orbit,traffic,night,weather,refresh:()=>{
 lastLight=-1;r.shadowMap.needsUpdate=true
},capture:()=>snapshot.click()})
const craft=workshop(r,portrait)
document.getElementById('marketBtn').onclick=()=>{
 go(24);weather(true)
 document.querySelectorAll('aside button')[2].click()
}
stores=visit({craft,camera,orbit,go,free,batches,night,roomLight,displayTint})
const freeButton=document.getElementById('free')
freeButton.addEventListener('click',e=>{
 if(free.active()||(!orbit.enabled&&current!==bankView))return
 // Step into a street photograph facing the same direction. From the
 // rooftop overlook, descend to the centre of Trần Phú below the camera.
 if([5,7,8,9,10,11,12,13,18,19,20,21,22,23,24].includes(current)){
  const [,x,,z,u,,v]=views[current],groundZ=current===11?axisZ(x):current===10?riverZ(x)-3:z
  if(floorAt(x,groundZ,1.43)!=null){
   e.stopImmediatePropagation()
   free.start(x,groundZ,Math.atan2(v-z,u-x),1.43,current>=21?-.09:.034,current)
   return
  }
 }
 const site=places.find(([name])=>name===(current===bankView?'Bạch Đằng':views[current][0]))
 if(site&&current!==0){
  e.stopImmediatePropagation()
  free.start(...site.slice(1,4),1.43,-.04,current)
 }
},true)
function follow(d=0,auto=false){
 guided.close();go(0);trip.seek(d,auto)
}
let resumeDistance=null
document.getElementById('leaveRoute').onclick=()=>{
 const p=trip.atStreet()
 resumeDistance=trip.position()
 free.start(p.x,p.z,p.yaw,p.height,p.pitch,0)
 if(free.active())document.body.classList.add('leftRoute')
}
document.getElementById('resumeWalk').onclick=()=>follow(resumeDistance??0)
const updateMap=mapUI(camera,free,trip,follow)
for(const id of ['walk','cyclo'])document.getElementById(id).addEventListener('click',()=>{
 if(id==='walk'||!trip.active())go(0)
},true)
const guided=guidedTour(go,views,traffic,camera,orbit)
for(const btn of document.querySelectorAll('#trips button,#mapbtn'))btn.addEventListener('click',()=>{if(current===14||current===25)go(standard)},true)
chat({guided,go,getView:()=>{
 const shop=insideShop(camera.position)
 if(shop)return shop.view
 if(orbit.enabled)return current===26?0:current
 const {x,z}=camera.position
 if(!document.getElementById('levels').hidden)return 6
 if(x>543&&z<0)return 16
 if(x>459&&x<536&&z<0)return 15
 if(Math.hypot(x-196,z-55)<17)return 8
 if(x>274&&x<370&&z>83)return 17
 if(z>101&&z<157&&booths.some(({frame:[u,v]})=>Math.hypot(u-x,v-z)<8))return 24
 if(z>20)return 2
 return x<12?0:1
}})
onresize=()=>{r.setPixelRatio(Math.min(devicePixelRatio,1.45));r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(orbit.enabled&&!craft.active()){go(current);guided.anchor()}}
function openRoute(){
 if(location.hash==='#cho-dem'){
  follow(stages[7].end-33.17)
  document.querySelectorAll('aside button')[2].click()
  return true
 }
 const found=location.hash.match(/^#chang-([1-8])$/)
 if(!found&&location.hash!=='#tuyen-pho-co')return false
 follow(found?stages[Number(found[1])-1].begin:0,!found)
 return true
}
function enterCraft(){
 if(location.hash==='#ao-dai-chua-cau')portrait.festival()
 if(location.hash==='#mac-ao-dai')portrait.open()
 if(shops.some(s=>recipe(s)[1]===location.hash))document.getElementById('make').click()
}
onresize()
openRoute()
enterCraft()
addEventListener('hashchange',()=>{
 portrait.close();craft.close()
 if(!document.querySelector('dialog[open]')&&openRoute())return
 const visit=postcards.get(location.hash)
 if(!visit||document.querySelector('dialog[open]'))return
 guided.close()
 drops.checked=location.hash==='#mua-pho-co'
 if(drops.checked||location.hash==='#sau-mua')weather(true)
 go(visit[0])
 document.querySelectorAll('aside button')[visit[1]].click()
 enterCraft()
})
let sceneTime=0
function renderTown(t){
 const showering=drizzle.before(t)
 if(portrait.active())glow.visible=false
 try{r.render(scene,camera)}finally{drizzle.after(showering)}
}
r.setAnimationLoop(t=>{
 if(craft.draw(t))return
 sceneTime=t
 breeze.value=t*.001*(drops.checked?1.68:1)
 if(!document.querySelector('dialog[open]')){trip.tick(t);extras.tick(t);free.tick(t)}
 if(portrait.active())portrait.frame(t*.001)
 else{stores.update();updateMap(t)}
 shopLight();aimLight();updateLife(t*.001)
 river.material.uniforms.tick.value=t*.001
 detailLevel();updatePaving(camera,t);renderTown(t)
})
// Keep the map attribution visible even in photo mode.
r.domElement.addEventListener('dblclick',()=>{
 if(document.body.classList.contains('guided'))return
 if(orbit.enabled||trip.walking())document.body.classList.toggle('photo')
})
addEventListener('keydown',e=>{if(e.key==='Escape')document.body.classList.remove('photo')})

// Copy the rendered buffer in this event so WebGL can discard it between frames.
const snapshot=document.getElementById('snapshot')
snapshot.onclick=()=>{
 renderTown(sceneTime)
 const inStudio=portrait.active()
 const canvas=document.createElement('canvas')
 canvas.width=r.domElement.width;canvas.height=r.domElement.height
 const ctx=canvas.getContext('2d')
 ctx.drawImage(r.domElement,0,0)
 const font=Math.max(11,Math.round(canvas.width*.012))
 ctx.fillStyle='#10221fb0'
 ctx.fillRect(0,canvas.height-font*2,canvas.width,font*2)
 ctx.font=font+'px system-ui';ctx.fillStyle='#ffecd0'
 ctx.fillText('Hội An 3D  ·  © OpenStreetMap contributors',font,canvas.height-.66*font)
 guided.save(canvas)
 canvas.toBlob(blob=>{
  if(!blob)return
  const a=document.createElement('a')
  a.href=URL.createObjectURL(blob)
  a.download=(inStudio?'Dang-pho-Hoi-':'Hoi-An-')+Date.now()+'.jpg'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 },'image/jpeg',.95)
}

// The optional Firefly reference is loaded only on request. The right half is
// the same live WebGL scene, so the river keeps moving behind the divider.
const compare=document.getElementById('comparison')
const divider=compare.querySelector('input')
const source=document.getElementById('reference')
const loadStatus=document.getElementById('imageState')
divider.oninput=()=>compare.style.setProperty('--divider',divider.value+'%')
document.getElementById('sourceBtn').onclick=()=>{
 go(bankView)
 document.querySelectorAll('aside button')[1].click()
 divider.value='50';divider.oninput()
 compare.showModal()
 divider.focus()
 if(!source.naturalWidth){
  loadStatus.hidden=false
  loadStatus.textContent='Đang tải ảnh mẫu…'
  source.onload=()=>loadStatus.hidden=true
  source.onerror=()=>loadStatus.textContent='Không tải được ảnh. Hãy thử lại.'
  source.src=source.dataset.source
 }
}
document.getElementById('backToTown').onclick=()=>compare.close()
