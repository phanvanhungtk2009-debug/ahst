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
   ${kind==='locks'?`
    float wave=sin(2.5*clothTime+position.y*7.+instanceMatrix[3].x);
    transformed.z+=.017*wave*(1.-smoothstep(.39,.79,position.y));
   `:''}
   ${hem?`
    float drop=1.-smoothstep(-.57,.09,position.y);
    float ripple=sin(41.*position.z+position.y*5.+clothTime*3.2+instanceMatrix[3].x);
    float sweep=swing*clamp(position.z*6.,-1.,1.);
    transformed.x+=drop*(.013*ripple-.008+.125*sweep+.011*sin(clothTime*3.+instanceMatrix[3].z));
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
    `:kind==='hair'||kind==='locks'?`
     float strand=angle*97.+sin(17.*angle+p.y*17.)+7.*p.y;
     float shine=.3+.33*sin(strand)+.16*sin(strand*2.26);
     diffuseColor.rgb*=(.67+.95*shine)*(.89+.21*cos(9.*angle-5.*p.y));
    `:kind==='face'?`
     float cheek=length((p.yz-vec2(.79,sign(p.z)*.064))*vec2(29.,34.));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.235,.15),.22*(1.-smoothstep(.0,1.,cheek)));
     float socket=length((p.yz-vec2(.825,sign(p.z)*.041))*vec2(44.,30.));
     float ao=1.-.29*(1.-smoothstep(.32,1.23,socket))*smoothstep(.041,.076,p.x);
     float nose=length((vec2(p.y,abs(p.z))-vec2(.78,.012))*vec2(88.,65.));
     ao*=.74+.26*smoothstep(.21,1.1,nose);
     diffuseColor.rgb*=ao*(.57+.47*smoothstep(.694,.761,p.y))*(1.-.32*smoothstep(.858,.919,p.y));
     diffuseColor.rgb+=vec3(.029,.009,.005)*(.64+.36*dusk);
    `:`
     float fold=sin(13.*angle+1.45*sin(3.*angle+10.*p.y)+p.y*4.);
     float fibre=sin(942.*p.y)*cos(84.*angle);
     diffuseColor.rgb*=1.+.079*fibre*(1.-smoothstep(.0001,.003,fwidth(p.y)));
     diffuseColor.rgb*=.919+.091*fold+.047*sin(21.*angle-7.*p.y);
     ${hem?`
      // A curved embroidered branch with small gold knots and plum blossoms.
      float u=angle-1.57;
      float vine=u-.44*sin(p.y*7.2+.4)-.08*sin(p.y*23.);
      float thread=1.-smoothstep(.006,.012+fwidth(vine),abs(vine));
      float row=floor(p.y*8.+.5);
      float centre=.44*sin(row*.9+.4)+.08*sin(row*2.875);
      vec2 st=vec2((u-centre)*.186,p.y-row*.125);
      float theta=atan(st.y,st.x);
      float bloom=1.-smoothstep(.022,.026,length(st)-.008*cos(5.*theta+row));
      float heart=1.-smoothstep(.004,.008,length(st));
      float brocade=sin(21.*angle+18.*p.y)*sin(42.*p.y-12.*angle);
      float trim=1.-smoothstep(.002,.006,abs(p.y+.536));
      diffuseColor.rgb*=.98+.083*brocade;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.74,.34),max(.61*thread,trim*.81));
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.99,.53,.39),vec3(1.,.91,.43),heart),bloom*.87);
     `:''}
    `}
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=${kind==='face'?'.62':kind==='hair'||kind==='locks'?'.43':hem?'.52':'.79'};
   `).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(.98,.58,.31)*(.076+.39*dusk);
   `)
 }
}
