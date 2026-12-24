import {photoMaps,photoFinish} from './photometry'
import {limewash} from './materials'
import {leaves} from './foliage'
import * as T from 'three'

export function lighting(scene,bulbs,sky,sun,hemi,night){
 const plaster=limewash()
 const photos=photoMaps()
 const seen=new Set()
 scene.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshStandardMaterial||seen.has(o.material))return
  const mat=o.material;seen.add(mat)
  mat.customProgramCacheKey=()=>mat.name
  mat.onBeforeCompile=s=>{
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
    vec2 q=abs(normalize(cross(dFdx(site),dFdy(site))).y)>.65?site.xz:vec2(site.x+site.z,site.y);
    vec3 stucco=texture2D(plaster,q*.33).rgb;
    float patina=wash(q*2.)*.55+wash(q*9.)*.33+.12*grain(floor(q*85.));
    diffuseColor.rgb*=.68+.54*patina;
    float streetZ=site.z+10.78+.0496*(site.x-129.38);
    if(site.x>88.&&site.x<170.&&abs(streetZ)<2.49&&site.y<1.219&&site.y>1.205){
     diffuseColor.rgb=vec3(.244,.233,.209)*(.81+.36*patina);
     diffuseColor.rgb*=.8+.2*smoothstep(0.,.31,2.49-abs(streetZ));
    }
    if(site.y>1.25&&site.y<8.9){
     float stain=wash(q*1.7+wash(q*6.1)*.52)*.73+patina*.27;
     float lime=smoothstep(.64,.74,stain);
     if(diffuseColor.r>.41&&diffuseColor.g>.21){
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.37,.27),lime*.49);
      float damp=1.-smoothstep(1.44,2.12+.8*wash(q*1.3),site.y);
      float salt=stucco.g*(.24+.67*damp+.32*lime);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.47,.359)*(.58+.72*stucco.r),salt);
      diffuseColor.rgb*=.91+.18*stucco.r;
      float drip=wash(q*vec2(7.,.82))*.46+stain*.54;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.079,.034),damp*(.22+.68*smoothstep(.35,.68,drip)));
      diffuseColor.rgb*=.66+.39*smoothstep(.22,.56,drip);
     }else if(diffuseColor.r>diffuseColor.g*1.37){
      float fibre=sin(111.*site.y+8.*wash(q*vec2(1.2,5.)));
      if(abs(site.x-196.13)>4.56||site.y>4.22||abs(site.z-55.55)>.43)fibre=wash(q*vec2(68.,3.))*1.6-.8;
      diffuseColor.rgb*=.93+.115*fibre+.22*stain;
     }
     if(site.x>88.&&site.x<196.&&site.z<100.&&site.y>1.3){
      float shade=exp(-3.*abs(site.y-4.2))*.21+exp(-1.6*abs(site.y-6.84))*.25;
      diffuseColor.rgb*=1.-shade;
     }
     if(site.y>4.2&&!(site.x>97.&&site.x<112.&&site.z>52.&&site.z<68.&&site.y<7.1)&&abs(normalize(cross(dFdx(site),dFdy(site))).y)>.57){
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.091,.025),smoothstep(.55,.72,stain)*.68);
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
     float rib=.82+.18*cos(atan(localP.x,localP.z)*14.);
     totalEmissiveRadiance+=rib*(.14+night*2.25)*(diffuseColor.rgb+vec3(.22,.076,.004))*(1.-2.7*localP.y*localP.y);
    `:mat.name==='glass'?`
     totalEmissiveRadiance+=vec3(1.,.39,.091)*(.035+night*(.33+.38*wash(floor(site.xz))))*(.92+.6*localP.y);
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
      float spill=exp(-.82*abs(site.y-4.12)-.36*abs(bz+11.62-.013*bx));
      float pool=.72+.53*pow(.5+.5*cos((bx-.86)*3.72),2.);
      float porch=exp(-1.3*abs(site.y-6.71)-.42*abs(bz+10.));
      totalEmissiveRadiance+=min(.6,night)*(spill*pool*2.79+porch*1.2)*vec3(1.,.52,.15)*(diffuseColor.rgb+vec3(.044,.019,.002));
     }
     float bridge=exp(-.011*pow(length(site.xz-vec2(2.4,-12.)),2.));
     if(site.y<2.86)totalEmissiveRadiance+=night*bridge*vec3(.91,.76,.43)*diffuseColor.rgb*(.29+1.38*pow(abs(cos((site.x-2.46)*.97)),6.));
     if(site.y>6.83)totalEmissiveRadiance+=night*bridge*diffuseColor.rgb*vec3(.37,.62,1.2);
     float lamps=pow(.5+.5*cos((site.x+site.z)*1.71),3.)*exp(-.41*abs(site.y-3.2));
     totalEmissiveRadiance+=night*diffuseColor.rgb*vec3(1.,.51,.18)*(.013+.32*lamps+bridge*(.11+.29*lamps));
    `}
   `)
   if(mat.name==="foliage")leaves(s)
   if(mat.name==="surface")photoFinish(s,photos)
  }
 })
 const points=new T.BufferGeometry()
 points.setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(([p])=>p.toArray()),3))
 points.setAttribute('color',new T.Float32BufferAttribute(bulbs.flatMap(([,c])=>c.toArray()),3))
 const haze=new T.ShaderMaterial({uniforms:{night},transparent:true,depthWrite:false,vertexColors:true,blending:T.AdditiveBlending,
 vertexShader:`varying vec3 tint;void main(){
  tint=color;vec4 p=modelViewMatrix*vec4(position,1.);
  p.xyz-=normalize(p.xyz)*.32;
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
  sun.color.setHex([0xfff3dc,0xff9d58,0x9ab9ff][i])
  sun.intensity=[2.35,2.1,.35][i]
  hemi.color.setHex([0xfffaff,0xffcad6,0x839cf9][i])
  hemi.groundColor.setHex([0xe4b992,0xdb8369,0x6f4454][i])
  hemi.intensity=[1.63,1.19,.29][i];key.intensity=night.value*37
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
  sun.intensity=2.1-1.75*f
  hemi.color.setHex(0xffcad6).lerp(new T.Color(0x839cf9),f)
  hemi.groundColor.setHex(0xdb8369).lerp(new T.Color(0x6f4454),f)
  hemi.intensity=1.19-.9*f
  key.intensity=night.value*37
  scene.fog.color.setHex(0xef9877).lerp(new T.Color(0x101632),f)
  scene.background.copy(scene.fog.color)
 }
}
