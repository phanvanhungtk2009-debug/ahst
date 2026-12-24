import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'
import {market,at} from './sites'
import {bank,along} from './waterfront'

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

// A separate planar reflection for damp stone, at the height of the quay.
// Never render two mirrors into one another. Reuse the pavement pass at rest.
export function paving(scene,river,night){
 const shader={
  uniforms:{color:{value:null},textureMatrix:{value:null},tDiffuse:{value:null}},
  vertexShader:`
   uniform mat4 textureMatrix;
   varying vec4 mirrorCoord;
   varying vec2 p;
   void main(){
    p=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
    mirrorCoord=textureMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec4 mirrorCoord;
   varying vec2 p;
   uniform sampler2D tDiffuse;
   uniform float night, asphalt;
   ${noise}
   void main(){
    vec2 tiles=p*vec2(1.12,1.87);
    tiles.x+=.5*mod(floor(tiles.y),2.);
    float block=mix(hash21(floor(tiles)),.46,asphalt);
    vec2 edge=.5-abs(fract(tiles)-.5);
    float dist=min(edge.x,edge.y*.63);
    float aa=min(.025,max(.002,fwidth(dist)));
    float grit=hazeNoise(p*34.)*.63+hazeNoise(p*94.)*.37;
    float wet=hazeNoise(p*.51)*.48+.33*hazeNoise(p*1.31)+.19*grit;
    float bevel=mix(smoothstep(.001,.024+aa,dist+grit*.012),1.,asphalt);
    float puddle=smoothstep(.27,.63,wet);
    float relief=grit*.013+block*.012+bevel*.042;
    vec2 delta=vec2(dFdx(relief),dFdy(relief));
    vec2 coord=mirrorCoord.xy/mirrorCoord.w;
    vec2 uv=coord+delta*vec2(.133,.54)+.009*(block-.5)+.005*(grit-.5);
    vec2 fuzz=vec2(.001,.005)*(.7+grit+.51*(1.-puddle));
    vec3 ref=texture2D(tDiffuse,uv).rgb*.3;
    for(int i=1;i<=3;i++){
      vec2 offset=fuzz*float(i);
      ref+=(texture2D(tDiffuse,uv+offset).rgb+texture2D(tDiffuse,uv-offset).rgb)*.1166667;
    }
    float grazing=1.-clamp(abs(cameraPosition.y-1.225)/max(1.,mirrorCoord.w),.0,1.);
    float fresnel=.105+.56*pow(grazing,3.);
    vec3 stone=mix(vec3(.256,.219,.171),vec3(.022,.023,.04),min(1.,night*1.84));
    stone*=.46+block*.39+.41*grit;
    stone*=mix(1.,.62+.13*grit,asphalt);
    fresnel*=mix(1.,.54+.37*puddle,asphalt);
    float seam=mix(.39,1.,bevel);
    vec3 lit=mix(stone,ref,fresnel*(.42+.57*puddle)*(.38+.62*bevel));
    lit+=vec3(1.,.59,.265)*max(0.,-delta.y)*.54;
    lit*=mix(.56,1.,1.-smoothstep(3.9,6.,p.y));
    gl_FragColor=vec4(lit*seam,1.);
    #include <colorspace_fragment>
   }`
 }
 const mobile=innerWidth<700
 const floor=new Reflector(new T.PlaneGeometry(87.7,11.3),{shader,textureWidth:mobile?400:768,textureHeight:mobile?512:492,multisample:0})
 floor.material.uniforms.night=night
 floor.material.uniforms.asphalt={value:0}
 // Only one of the distant quarters can be seen at street level. Move
 // the same target between them instead of allocating four extra mirrors.
 const areas=[
  [...along(44,-3.53),bank[2],87.7,6.81,87,82],
  [49,-10.164,.05594,62,4.58,33,9],
  [129.38,-10.78,-.04956,80,4.58,46,10],
  [...at(market,0,5.51),market[2],18.99,12.35,17,18]
 ]
 let active=-1
 scene.add(floor)
 const mirror=floor.onBeforeRender,water=river.onBeforeRender
 const lastView=new T.Matrix4(),projection=new T.Matrix4()
 let preset=-1,when=-Infinity
 floor.onBeforeRender=function(renderer,world,eye,...args){
  if(eye===river.camera)return
  const t=performance.now()
  if(preset===night.value&&lastView.equals(eye.matrixWorld)&&projection.equals(eye.projectionMatrix)&&t-when<650)return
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
 return eye=>{
  const i=areas.findIndex(([x,z,a,w,d,xr,zr])=>Math.abs(eye.position.x-x)<xr&&Math.abs(eye.position.z-z)<zr)
  // Streets inside the block are fully occluded from the water below.
  river.visible=!(i>=1&&eye.position.y<6.4)
  floor.visible=i>=0
  if(!floor.visible||active===i)return
  const [x,z,a,w,d]=areas[i]
  floor.position.set(x,1.224,z)
  floor.rotation.set(-Math.PI/2,-a,0,'YXZ')
  floor.scale.set(w/87.7,d/11.3,1)
  floor.material.uniforms.asphalt.value=i===1||i===2?1:0
  active=i;when=-Infinity
 }
}
