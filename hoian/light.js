import {craftLight} from './craftLight'
import {contactMap,contactFinish} from './contact'
import {lightFromLanterns} from './lanternLight'
import {groveFinish} from './trees'
import {districtFinish} from './roofscape'
import {flowerSilk} from './trellis'
import {fireClay} from './ceramics'
import {patinaFinish,pavingFinish} from './patina'
import {photoMaps,photoFinish} from './photometry'
import {limewash} from './materials'
import {leaves} from './foliage'
import * as T from 'three'

export function lighting(scene,bulbs,sky,sun,hemi,night,wet,field,displayTint){
 const plaster=limewash()
 const ground=contactMap(scene)
 const photos=photoMaps()
 const seen=new Set()
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial||seen.has(o.material))return
  const mat=o.material;seen.add(mat)
  if(mat.name==='pewter')mat.metalness=.61
  mat.customProgramCacheKey=()=>mat.name
  mat.onBeforeCompile=s=>{
   if(['bark','spray','twig'].includes(mat.name)){
    groveFinish(s,night,mat.name==='bark',mat.name==='twig')
    return lightFromLanterns(s,field,night)
   }
   if(mat.name==='district')return districtFinish(s,night,wet)
   s.uniforms.night=night;s.uniforms.plaster={value:plaster}
   s.vertexShader='varying vec3 site,localP;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    localP=position;
    #ifdef USE_INSTANCING
     site=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
    #else
     site=(modelMatrix*vec4(position,1.)).xyz;
    #endif`)
   s.fragmentShader=`varying vec3 site,localP;
    uniform float night;uniform sampler2D plaster;
    float grain(vec2 q){vec3 a=fract(q.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float wash(vec2 q){
     vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
     return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
    }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 original=diffuseColor.rgb;
    vec2 q=abs(normalize(cross(dFdx(site),dFdy(site))).y)>.65?site.xz:vec2(site.x+site.z,site.y);
    vec3 stucco=texture2D(plaster,q*.33).rgb;
    float patina=wash(q*2.)*.55+wash(q*9.)*.33+.12*grain(floor(q*85.));
    diffuseColor.rgb*=.68+.54*patina;
    float streetZ=site.z+10.78+.0496*(site.x-129.38);
    if(site.x>88.&&site.x<170.&&abs(streetZ)<2.49&&site.y<1.219&&site.y>1.205){
     diffuseColor.rgb=vec3(.244,.233,.209)*(.81+.36*patina);
     diffuseColor.rgb*=.8+.2*smoothstep(0.,.31,2.49-abs(streetZ));
    }
    if(${mat.name==="surface"?"true":"false"}&&site.y>1.25&&site.y<8.9){
     if(original.r>.39&&original.g>.16)diffuseColor.rgb*=.96+.12*stucco.r;
     if(site.x>88.&&site.x<196.&&site.z<100.&&site.y>1.3){
      float shade=exp(-3.*abs(site.y-4.2))*.21+exp(-1.6*abs(site.y-6.84))*.25;
      diffuseColor.rgb*=1.-shade;
     }
    }
    if(site.y<2.13)diffuseColor.rgb*=mix(vec3(.48,.49,.42),vec3(1.),smoothstep(.96,1.99,site.y+.83*patina));
    if(site.y>1.18&&site.y<1.25){
     vec2 tile=site.xz*vec2(1.22,2.3);
     tile.x+=.5*mod(floor(tile.y),2.);
     vec2 f=fract(tile);
     diffuseColor.rgb*=(.73+.21*grain(floor(tile))+.12*wash(site.xz*31.))*(.72+.28*smoothstep(.0,.032,min(f.x,f.y)));
    }
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(.78+.25*stucco.b-.22*patina-.18*(1.-smoothstep(1.2,1.48,site.y)),.43,.98);
    // finish roughness
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 uvRelief=q*vec2(9.,13.);
    float relief=stucco.r*.0045+wash(uvRelief)*.011+wash(q*3.)*.019;
    vec3 vx=dFdx(vViewPosition),vy=dFdy(vViewPosition);
    vec3 sx=cross(vy,normal),sy=cross(normal,vx);
    float det=dot(vx,sx);
    normal=normalize(normal-sign(det)*(sx*dFdx(relief)+sy*dFdy(relief))/max(abs(det),.00001));
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    ${mat.name==='lantern'?`
     float seam=abs(sin(atan(localP.x,localP.z)*8.));
     float rib=mix(.53,1.,smoothstep(.0,.21,seam))*(.83+.17*seam);
     float belly=1.-smoothstep(.05,.56,abs(localP.y-.07));
     vec3 cloth=diffuseColor.rgb;
     diffuseColor.rgb*=rib;
     totalEmissiveRadiance+=rib*(.095+min(night,.61)*3.52)*(cloth+vec3(.094,.039,.004))*(.27+belly);
     totalEmissiveRadiance+=rib*vec3(.95,.43,.096)*night*.56*pow(belly,5.);
    `:mat.name==='silk'?`
     float phi=atan(localP.x,localP.z);
     float rib=.82+.18*cos(phi*14.);
     float satin=1.-smoothstep(.66,.997,cos(phi*14.));
     rib*=.79+.21*satin;
     float core=exp(-21.*localP.y*localP.y);
     float weft=sin(localP.y*243.+.4*cos(phi*9.));
     diffuseColor.rgb*=rib*(.94+.06*weft);
     totalEmissiveRadiance+=rib*(.094+night*1.21)*(diffuseColor.rgb+vec3(.051,.023,.004))*(1.-2.7*localP.y*localP.y);
     totalEmissiveRadiance+=core*night*rib*vec3(.38,.134,.031);
    `:mat.name==='glass'?`
     diffuseColor.rgb*=.22;
     float pane=.8-.53*smoothstep(.18,.49,abs(localP.x))-.11*smoothstep(.29,.49,abs(localP.y));
     float curtain=.43+.53*wash(vec2(site.x+site.z,site.y*.21)*11.);
     if(site.y<.33&&abs(site.x)<6.)totalEmissiveRadiance+=night*diffuseColor.rgb*2.18;
     else totalEmissiveRadiance+=vec3(1.,.39,.091)*(.018+night*(.42+.57*wash(floor(site.xz))))*(.92+.6*localP.y)*pane*curtain;
    `:`
     if(site.x>281.&&site.x<372.&&site.z>86.&&site.z<118.){
      float bx=dot(site.xz-vec2(280.14,108.99),vec2(.9964,.08469));
      float bz=dot(site.xz-vec2(280.14,108.99),vec2(-.08469,.9964));
      if(diffuseColor.r>.34&&diffuseColor.g>.10&&bz< -9.6){
       float flake=.32*wash(q*4.91)+.18*wash(q*18.71)+.5*wash(q*1.18);
       float wetEdge=1.-smoothstep(1.63,2.79,site.y);
       float wear=smoothstep(.69,.82,flake+.185*wetEdge);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.414,.35)*(.74+.51*stucco.r),wear*.92);
       diffuseColor.rgb*=1.-.28*wetEdge;
      }
      float spill=exp(-.82*abs(site.y-4.12)-.36*abs(bz+14.42-.013*bx));
      float pool=.72+.53*pow(.5+.5*cos((bx-.86)*3.72),2.);
      float porch=exp(-1.3*abs(site.y-6.71)-.42*abs(bz+12.8));
      totalEmissiveRadiance+=min(.6,night)*(spill*pool*2.79+porch*1.2)*vec3(1.,.52,.15)*(diffuseColor.rgb+vec3(.044,.019,.002));
     }
     // Work in bridge coordinates so that pools of light line up with the piers.
     vec2 span=site.xz-vec2(2.465,-12.975);
     vec2 br=vec2(dot(span,vec2(.997,.0773)),dot(span,vec2(-.0773,.997)));
     float bridge=exp(-.009*dot(span,span));
     if(abs(br.x)<10.4&&abs(br.y)<4.1){
      float x=abs(br.x),z=abs(br.y);
      float base=1.-smoothstep(2.42,2.85,site.y);
      if(site.y>4.67&&site.y<7.34&&z<3.22&&z>.38)diffuseColor.rgb*=vec3(1.37,1.48,1.47);
      float pier=min(abs(x-1.89),min(abs(x-3.63),abs(x-5.54)));
      float lamp=min(abs(x-1.89),abs(x-3.63));
      float wet=1.-smoothstep(.13,1.+.21*patina,site.y);
      float moss=wash(q*vec2(6.1,2.9))*.26+.54*patina+.2*wash(q*1.74);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.081,.022),base*.74*smoothstep(.54,.72,moss+wet*.154));
      diffuseColor.rgb*=1.-wet*.49;
      // Mineral streaks collect in the lime coat above the stone base.
      if(x>5.5&&x<9.22&&z>2.56&&site.y>1.5&&site.y<4.8){
       vec2 face=vec2(br.x,site.y);
       float damp=wash(face*vec2(3.5,1.1))*.38+.23*wash(face*vec2(12.,3.1))+.22*patina+.17*stucco.r;
       float edge=.127*exp(-2.8*(site.y-1.54))+.15*step(4.12,site.y);
       float crust=smoothstep(.48,.63,damp+edge);
       diffuseColor.rgb=mix(vec3(.71,.235,.131),vec3(.37,.119,.071),damp);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.153,.088,.044),crust*.73);
       diffuseColor.rgb+=vec3(.082,.07,.058)*(1.-smoothstep(.012,.054,abs(damp-.354)));
       diffuseColor.rgb*=.72+.56*stucco.r;
      }
      float archShade=1.-smoothstep(1.76,2.52,z);
      diffuseColor.rgb*=1.-archShade*(.61+.21*base);
      if(site.y<2.88)diffuseColor.rgb*=.62+.55*patina+.22*stucco.r;
      float foot=exp(-2.4*abs(z-2.5)-2.96*pier*pier-.52*abs(site.y-1.06));
      float altar=exp(-.9*abs(z-1.98)-.88*lamp-.67*abs(site.y-4.97+.02*x*x));
      float portal=exp(-.77*abs(x-6.82)-.74*abs(site.y-2.25)-1.9*abs(z-2.61));
      float eaves=exp(-2.58*abs(site.y-5.92)-.63*abs(z-3.12));
      float ridge=smoothstep(6.2,7.9,site.y);
      float indoors=exp(-.48*z-1.4*abs(site.y-5.45));
      vec3 bounce=vec3(1.,.806,.349)*base*(.46+4.65*foot)
         +vec3(1.,.517,.202)*(3.98*altar+2.44*portal+2.1*indoors)
         +vec3(1.,.84,.61)*eaves*(.35+.8*abs(cos(x)))+vec3(.74,1.28,2.31)*ridge;
      totalEmissiveRadiance+=night*bounce*(diffuseColor.rgb+vec3(.035,.022,.009));
     }
     // Warm indirect light from the eaves, lantern strings and stall interiors.
     float tp=site.z+12.18-.056*(site.x-13.);
     if(site.x>16.&&site.x<81.&&abs(tp)<6.){
      float edge=abs(tp),h=site.y;
      float stall=exp(-.74*abs(h-3.54)-.71*abs(edge-3.98));
      float spot=pow(.5+.5*cos((site.x-28.57)*1.59),2.);
      float bounce=(2.97*spot+.84)*stall;
      float grove=exp(-.32*abs(h-5.2)-.28*abs(edge-3.51));
      vec3 indirect=vec3(1.,.534,.151)*(diffuseColor.rgb+vec3(.047,.023,.005));
      totalEmissiveRadiance+=min(.64,night)*bounce*indirect;
      diffuseColor.rgb*=1.-.32*grove*(.35+.65*wash(site.xz*2.83+site.y));
     }
     if(abs(site.x-567.)<12.&&abs(site.z+39.)<12.){
      vec2 offset=site.xz-vec2(566.9,-36.94);
      float u=abs(dot(offset,vec2(-.99647,.0839)));
      float v=dot(offset,vec2(-.0839,-.99647));
      float dz=min(abs(v-6.8),abs(v-2.59));
      float stand=exp(-.78*dz-.69*abs(site.y-2.83)-.43*abs(u-3.54));
      float shop=exp(-.68*abs(v+.44)-.49*abs(site.y-4.28));
      float points=.66+.54*pow(.5+.5*cos(2.57*u),3.);
      totalEmissiveRadiance+=min(.72,night)*(stand*3.8+shop*points*2.56)
        *vec3(1.,.674,.31)*(diffuseColor.rgb+vec3(.062,.038,.014));
     }
     if(site.z>104.&&site.z<161.&&abs(site.x+6.)<14.){
      float crossStreet=abs(site.x+4.09+.1064*(site.z-102.79));
      float lightPool=exp(-.47*abs(site.y-3.2)-.39*abs(crossStreet-3.13));
      float flicker=.66+.38*cos((site.z-109.5)*1.047);
      totalEmissiveRadiance+=night*vec3(1.,.487,.128)*(diffuseColor.rgb+vec3(.046,.017,.01))*lightPool*flicker*2.36;
     }
     float lamps=pow(.5+.5*cos((site.x+site.z)*1.71),3.)*exp(-.41*abs(site.y-3.2));
     totalEmissiveRadiance+=night*diffuseColor.rgb*vec3(1.,.51,.18)*(.013+.32*lamps+bridge*(.11+.29*lamps));
    `}
   `)
   if(mat.name==='clay')fireClay(s,wet)
   if(mat.name==="foliage")leaves(s)
   if(mat.name==="bracts")flowerSilk(s)
   if(mat.name==="surface"){photoFinish(s,photos);patinaFinish(s,wet)}
   if(mat.name==='pewter')s.fragmentShader=s.fragmentShader.replace('// finish roughness','roughnessFactor=.24+.06*patina;')
   craftLight(s,mat.name)
   if(mat.name.startsWith('street-'))pavingFinish(s,mat.name.slice(7))
   if(mat.name==='surface'||mat.name.startsWith('street-'))contactFinish(s,ground)
   if(!['lantern','silk'].includes(mat.name))lightFromLanterns(s,field,night)
  }
 })
 const points=new T.BufferGeometry()
 points.setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(([p])=>p.toArray()),3))
 points.setAttribute('color',new T.Float32BufferAttribute(bulbs.flatMap(([,c])=>c.toArray()),3))
 points.setAttribute('sampleLamp',new T.Float32BufferAttribute(bulbs.map(b=>b[2]?1:0),1))
 const haze=new T.ShaderMaterial({uniforms:{night,displayTint},transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
 vertexShader:`attribute float sampleLamp;uniform vec3 displayTint;varying vec3 tint;void main(){
  tint=mix(color,displayTint,sampleLamp);vec4 p=modelViewMatrix*vec4(position,1.);
  p.xyz-=normalize(p.xyz)*mix(.32,.414,sampleLamp);
  gl_Position=projectionMatrix*p;gl_PointSize=clamp(1290./max(1.,-p.z),1.,220.);
 }`,fragmentShader:`varying vec3 tint;uniform float night;void main(){
  float d=length(gl_PointCoord-.5);
  gl_FragColor=vec4(tint,night*pow(max(0.,1.-2.*d),3.)*.37);
 }`})
 scene.add(new T.Points(points,haze))
 const key=new T.PointLight(0xffdeb0,0,17)
 key.position.set(2,4,-6);scene.add(key)
 const modes=document.querySelectorAll('aside button')
 function change(i){
  night.value=[0,.45,1][i]
  sun.color.setHex([0xffecce,0xff9d58,0x9ab9ff][i])
  sun.intensity=[3.37,2.32,.35][i]
  hemi.color.setHex([0xe6f1ff,0xffcad6,0x839cf9][i])
  hemi.groundColor.setHex([0xeccba6,0xdb8369,0x6f4454][i])
  hemi.intensity=[1.5,1.11,.35][i];key.intensity=night.value*37
  scene.fog.color.setHex([0xffedce,0xef9877,0x101632][i])
  scene.background.copy(scene.fog.color)
  modes.forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 }
 modes.forEach((b,i)=>b.onclick=()=>change(i))
 change(0)
 // Interpolate the existing dusk and night presets for the flyover.
 return f=>{
  night.value=.45+.55*f
  sun.color.setHex(0xff9d58).lerp(new T.Color(0x9ab9ff),f)
  sun.intensity=2.32-1.97*f
  hemi.color.setHex(0xffcad6).lerp(new T.Color(0x839cf9),f)
  hemi.groundColor.setHex(0xdb8369).lerp(new T.Color(0x6f4454),f)
  hemi.intensity=1.11-.76*f
  key.intensity=night.value*37
  scene.fog.color.setHex(0xef9877).lerp(new T.Color(0x101632),f)
  scene.background.copy(scene.fog.color)
 }
}
