import {insideShop} from './shops'
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {market,at} from './sites'
import {bank} from './waterfront'

const noise=`
 float hash21(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
 }
 float hazeNoise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
 }
`
// Values in the sky are display colours. Mirror render targets store linear light.
export const sunset=`
 ${noise}
 float clouds(vec2 uv){
  float n=0.,amp=.53;
  for(int i=0;i<6;i++){
   n+=amp*hazeNoise(uv);
   uv=mat2(1.58,1.3,-1.3,1.58)*uv+31.49; amp*=.51;
  }
  return n;
 }
 vec3 evening(vec3 dir){
  vec3 toward=normalize(vec3(1.,.027,.136));
  float y=max(0.,dir.y),d=length(dir-toward);
  float rim=exp(-7.*d*d);
  vec2 p=dir.xz/(.07+y);
  float cover=clouds(p*.61+1.38);
  float cloud=smoothstep(.29,.75,cover)*smoothstep(.001,.24,y);
  vec3 high=mix(vec3(.25,.445,.73),vec3(.075,.168,.321),smoothstep(.12,.83,y));
  vec3 base=mix(vec3(.91,.589,.515),high,smoothstep(.0,.339,y));
  vec3 c=mix(vec3(.76,.503,.56),vec3(.127,.245,.427),smoothstep(.0,.32,y));
  base=mix(base,c*(1.32-cover*.53),cloud);
  base=mix(base,vec3(1.,.646,.455),rim*(.84-.49*cloud));
  base+=vec3(.203,.229,.164)*exp(-24.*d*d)+vec3(.31,.277,.215)*exp(-350.*d*d);
  return base+vec3(.89,.834,.69)*(1.-smoothstep(.007,.011,d));
 }
`

// A single flat reflector covers the actual triangulated streets, rather
// than extending wet rectangles through buildings or over the river.
function pavement(scene){
 const xy=[],uv=[],finish=[]
 function point(x,z,u,v,k){
  xy.push(x,-z,0);uv.push(u,v);finish.push(k)
 }
 const materials={'street-asphalt':0,'street-gutter':1,'street-plates':2,'street-concrete':3,'street-pavers':4}
 for(const o of scene.children){
  const k=materials[o.material?.name]
  if(k===undefined)continue
  const a=o.geometry.attributes.position
  for(let i=0;i<a.count;i++)point(a.getX(i),a.getZ(i),a.getX(i),a.getZ(i),k)
 }
 function quay(site,cx,cz,w,d){
  for(const [i,j] of [[-1,1],[1,1],[1,-1],[1,-1],[-1,-1],[-1,1]]){
   const u=i*w*.5,v=j*d*.5
   point(...at(site,cx+u,cz+v),u,v,5)
  }
 }
 quay(bank,44,-3.34,87.7,6.28)
 quay(market,0,4.48,19.15,10.86)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xy,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
 return geo
}
export function paving(scene,river,night,wet){
 const look=new T.Vector3()
 const shader={
  uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null}},
  vertexShader:`
   attribute float finish;
   uniform mat4 textureMatrix;
   varying vec4 mirrorCoord;
   varying vec2 p;
   varying float kind;
   void main(){
    p=uv;kind=finish;
    mirrorCoord=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec4 mirrorCoord;
   varying vec2 p;
   varying float kind;
   uniform sampler2D tDiffuse;
   uniform float night,elapsed;
   ${noise}
   // A residual drop from the eaves spreads out into a damped ripple.
   vec2 drops(vec2 x){
    vec2 cell=floor(x),f=fract(x)-.5;
    float seed=hash21(cell);
    vec2 q=f+.137*sin(seed*vec2(72.,151.));
    float t=mod(elapsed+9.13*seed,3.26);
    float d=length(q)-.36*t;
    return q*sin(159.*d)*exp(-28.*abs(d))*(1.-smoothstep(.35,.96,t));
   }
   void main(){
    vec2 tiles=p*(kind>4.5?vec2(1.12,1.87):kind>3.5?vec2(2.36,4.85):vec2(.524,.66));
    if(kind>3.5)tiles.x+=.5*mod(floor(tiles.y),2.);
    float paving=float(kind>3.5||abs(kind-2.)<.4);
    float block=mix(.49,hash21(floor(tiles)),paving);
    vec2 edge=.5-abs(fract(tiles)-.5);
    float dist=min(edge.x,edge.y*.63);
    float aa=min(.022,max(.002,fwidth(dist)));
    float grit=hazeNoise(p*37.)*.62+hazeNoise(p*113.)*.38;
    float bevel=mix(1.,smoothstep(.001,.017+aa,dist+grit*.01),paving);
    float wetness=hazeNoise(p*vec2(.5,.74))*.51+.28*hazeNoise(p*1.86)+.15*hazeNoise(p*5.65)+.06*grit;
    float puddle=smoothstep(.46,.605,wetness);
    float relief=grit*.021+block*.012+bevel*.042;
    vec2 delta=vec2(dFdx(relief),dFdy(relief));
    vec2 coord=mirrorCoord.xy/mirrorCoord.w;
    float depth=max(1.,mirrorCoord.w);
    vec2 rings=drops(p*.87)*puddle*(1.-smoothstep(4.,18.,depth));
    vec2 uv=coord+delta*vec2(.087,.61)*(1.15-.85*puddle)+.006*(block-.5)+.089*rings;
    vec2 fuzz=vec2(.0015,.012)*(.34+.56*grit)*(1.24-.96*puddle);
    vec3 ref=texture2D(tDiffuse,uv).rgb*.31;
    for(int i=1;i<=3;i++){
     vec2 shift=fuzz*float(i);
     ref+=(texture2D(tDiffuse,uv+shift).rgb+texture2D(tDiffuse,uv-shift).rgb)*.115;
    }
    float grazing=1.-clamp(abs(cameraPosition.y-1.225)/depth,.0,1.);
    float fresnel=.14+.53*pow(grazing,3.);
    vec3 base=mix(vec3(.163,.144,.121),vec3(.014,.016,.03),min(1.,night*1.77));
    if(kind<.5)base*=vec3(.55,.62,.69);
    base*=.52+block*.35+.39*grit;
    float film=clamp(fresnel*(.38+.87*puddle)*(.43+.57*bevel),.04,.91);
    vec3 col=mix(base,ref,film);
    col+=min(vec3(.35),max(vec3(0.),ref-.54))*.41;
    col*=mix(.47,1.,bevel);
    gl_FragColor=vec4(col,clamp(.57+.32*puddle+.14*night+.12*paving,0.,.99));
    #include <colorspace_fragment>
   }`
 }
 const mobile=innerWidth<700
 const floor=new Reflector(pavement(scene),{shader,textureWidth:mobile?432:840,textureHeight:mobile?560:508,multisample:0})
 floor.material.uniforms.night=night
 floor.material.uniforms.elapsed={value:0}
 floor.material.transparent=true
 floor.material.depthWrite=false
 floor.renderOrder=-1
 floor.position.set(0,1.225,0)
 floor.rotation.x=-Math.PI/2
 scene.add(floor)
 const mirror=floor.onBeforeRender,water=river.onBeforeRender
 const lastView=new T.Matrix4(),projection=new T.Matrix4()
 let preset=-1,when=-Infinity
 floor.onBeforeRender=function(renderer,world,eye,...args){
  if(eye===river.camera)return
  const t=performance.now()
  if(preset===night.value&&lastView.equals(eye.matrixWorld)&&projection.equals(eye.projectionMatrix)&&t-when<115)return
  when=t;preset=night.value;lastView.copy(eye.matrixWorld);projection.copy(eye.projectionMatrix)
  const show=river.visible
  river.visible=false
  try{mirror.call(this,renderer,world,eye,...args)}finally{river.visible=show}
 }
 river.onBeforeRender=function(renderer,world,eye,...args){
  const show=floor.visible
  floor.visible=false
  try{water.call(this,renderer,world,eye,...args)}finally{floor.visible=show}
 }
 return (eye,t)=>{
  const {x,y,z}=eye.position
  river.visible=!(x>16&&x<620&&z<-.31&&y<6.4)
  floor.material.uniforms.elapsed.value=t*.001
  floor.visible=wet.value>0&&y>1.227&&y<60&&x<900&&!(insideShop(eye.position)&&eye.getWorldDirection(look).z<-.25)
 }
}
