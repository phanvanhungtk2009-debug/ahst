// Instanced cloth and woven bamboo. UVs stay attached to each moving limb.
export function tailoring(mat,kind,time,night){
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=s=>{
  s.uniforms.clothTime=time
  s.uniforms.dusk=night
  const hem=kind==='coat'
  s.vertexShader=(hem?'attribute float swing;':'')+'varying vec3 tailoringP;uniform float clothTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   tailoringP=position;
   ${hem?`
    float drop=1.-smoothstep(-.44,.09,position.y);
    float ripple=sin(41.*position.z+position.y*5.+clothTime*3.2+instanceMatrix[3].x);
    float sweep=swing*clamp(position.z*6.,-1.,1.);
    transformed.x+=drop*(.024*ripple-.023+.11*sweep+.016*sin(clothTime*3.+instanceMatrix[3].z));
    transformed.y+=drop*(.031*abs(sweep)+.017*ripple+.029*abs(position.z)*3.);
   `:''}
  `)
  s.fragmentShader='varying vec3 tailoringP;uniform float dusk;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 p=tailoringP;
    float angle=atan(p.x,p.z);
    ${kind==='hat'?`
     float radius=length(p.xz);
     float weave=sin(radius*532.)*cos(78.*angle);
     float rib=smoothstep(.81,.985,cos(285.*radius));
     diffuseColor.rgb*=1.+(weave*.103-.28*rib-.13*smoothstep(.985,1.,sin(24.*angle)))*(1.-smoothstep(.001,.013,fwidth(radius)));
     diffuseColor.rgb*=1.-.39*smoothstep(.346,.353,radius);
    `:kind==='face'?`
     float cheek=length((p.yz-vec2(.79,sign(p.z)*.064))*vec2(29.,34.));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.235,.15),.22*(1.-smoothstep(.0,1.,cheek)));
     diffuseColor.rgb*=.57+.47*smoothstep(.694,.761,p.y);
    `:`
     float fold=sin(13.*angle+3.*sin(3.*angle+10.*p.y)+p.y*7.);
     diffuseColor.rgb*=.919+.091*fold+.047*sin(21.*angle-7.*p.y);
     ${hem?`
      vec2 st=p.zy*vec2(8.,8.);
      st.x+=mod(floor(st.y),2.)*.5;
      vec2 petal=fract(st)-.5;
      float d=length(petal);
      float bloom=1.-smoothstep(.10,.13,d-.047*cos(5.*atan(petal.x,petal.y)));
      float trim=1.-smoothstep(.002,.006,abs(p.y+.41));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.614,.227),max(bloom*.55,trim*.89));
     `:''}
    `}
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.98,.58,.31)*(.076+.39*dusk);
   `)
 }
}
