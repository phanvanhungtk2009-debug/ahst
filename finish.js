import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

export function finish(r,s,sky,sun){
 const pm=new T.PMREMGenerator(r),room=new RoomEnvironment()
 s.environment=pm.fromScene(room,.045).texture
 room.dispose();pm.dispose()
 const dusk=sky.material.uniforms.dusk
 const gold=[]
 function coat(m){
  gold.push(m);m.metalness=.56;m.roughness=.275;m.envMapIntensity=.66
  m.emissive.set(0xff8606)
  m.onBeforeCompile=shader=>{
   shader.uniforms.dusk=dusk
   shader.vertexShader='varying vec3 steelPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsteelPos=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='uniform float dusk; varying vec3 steelPos;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    float spot=pow(abs(cos(steelPos.x*.785)),8.);
    float eye=exp(-.45*length(steelPos.xy-vec2(60.,14.)));
    totalEmissiveRadiance *= .48+spot*1.9+eye*1.4;
    totalEmissiveRadiance+=vec3(1.,.46,.085)*pow(max(0.,dot(normal,normalize(vec3(.28,-.68,.73)))),8.)*.48*(1.-.45*dusk);
   `)
  }
 }
 const stage=new T.WebGLRenderTarget(1,1,{type:r.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,samples:0})
 const bloom=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const pass=new T.Mesh(new T.PlaneGeometry(2,2))
 pass.frustumCulled=false
 const vertexShader='varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const pixel=new T.Vector2()
 const uniforms={image:{value:stage.texture},blur:{value:bloom.texture},px:{value:pixel},dusk}
 const extract=new T.ShaderMaterial({vertexShader,uniforms:{image:uniforms.image,px:uniforms.px},fragmentShader:`
 varying vec2 st;uniform sampler2D image;uniform vec2 px;
 void main(){
  vec3 sum=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec3 a=texture2D(image,st+vec2(float(i),float(j))*px*1.45).rgb;
   sum+=a*smoothstep(.47,.98,max(max(a.r,a.g),a.b));
  }
  gl_FragColor=vec4(sum/9.,1.);
 }`})
 const mix=new T.ShaderMaterial({vertexShader,uniforms,fragmentShader:`
 varying vec2 st;uniform sampler2D image,blur;uniform vec2 px;uniform float dusk;
 void main(){
 vec3 base=texture2D(image,st).rgb;
 vec3 glow=vec3(0.);
 for(int j=0;j<8;j++){
  vec2 dir=vec2(cos(float(j)*.785398),sin(float(j)*.785398))*px;
  glow+=texture2D(blur,st+dir*3.).rgb+.45*texture2D(blur,st+dir*9.).rgb;
 }
 vec3 col=base+glow*(.039-.014*dusk);
 col*=1.-.43*dot(st-.5,st-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 const res=new T.Vector2()
 function render(c){
  r.getDrawingBufferSize(res)
  if(stage.width!==res.x||stage.height!==res.y){
   stage.setSize(res.x,res.y);bloom.setSize(Math.ceil(res.x/4),Math.ceil(res.y/4));pixel.set(1/res.x,1/res.y)
  }
  sun.intensity=1.3+dusk.value*1.02
  for(const m of gold)m.emissiveIntensity=(m.name==='gold'?.28:.10)*(1-.44*dusk.value)
  r.setRenderTarget(stage);r.render(s,c)
  pass.material=extract;r.setRenderTarget(bloom);r.render(pass,camera)
  pass.material=mix;r.setRenderTarget(null);r.render(pass,camera)
 }
 return {coat,render}
}
