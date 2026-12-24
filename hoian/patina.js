// Keep the scale of seams and moisture constant across all OSM triangles.
export function pavingFinish(s,kind){
 const pavement=kind==='asphalt'||kind==='concrete'
 const grid=kind==='plates'?'vec2(.524,.66)':kind==='gutter'?'vec2(1.62)':'vec2(2.36,4.85)'
 const stone=`
  vec2 slab=site.xz*${grid};
  ${kind==='pavers'?'slab.x+=.5*mod(floor(slab.y),2.);':''}
  vec2 border=.5-abs(fract(slab)-.5);
  float line=min(border.x,border.y);
  float rim=smoothstep(0.,.015+fwidth(line),line+.006*(patina-.46));
  diffuseColor.rgb*=(.82+.28*grain(floor(slab)))*(.55+rim*.45);
  roughnessFactor=.78+.12*patina;`
 const asphalt=`
  float grit=grain(floor(site.xz*182.));
  float patches=wash(site.xz*.55)+.19*wash(site.xz*2.94);
  float split=abs(wash(site.xz*1.83+.19*wash(site.xz*9.4))-.44);
  float crack=(1.-smoothstep(.002,.012+fwidth(split),split))*smoothstep(.68,.79,patches);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.184,.174,.165),.32)*(.77+grit*.35+.17*patches-.54*crack);
  roughnessFactor=clamp(.91-.24*patches+.09*grit,.46,.96);`
 s.fragmentShader=s.fragmentShader.replace('if(site.y>1.18&&site.y<1.25){','if(false){')
  .replace('// finish roughness',pavement?asphalt:stone)
}
export function patinaFinish(s){
 s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  if(distance(site,cameraPosition)<56.){
   vec2 face=tiles>.5?site.xz:uvWall;
   float rough=wash(face*11.2)*.25+wash(face*3.74)*.38+wash(face*.79)*.37;
   float waterline=1.-smoothstep(1.3,1.98,site.y+.78*(.49-rough));
   float seam=wash(face*vec2(17.,.83)+.35*rough);
   float damp=.47*rough+.29*seam+.24*patina;
   if(tiles>.5){
    float groove=abs(sin(17.8*face.x+.37*rough));
    float lichen=smoothstep(.58,.74,damp+.07*(1.-groove));
    diffuseColor.rgb=mix(diffuseColor.rgb*(.8+.22*groove),vec3(.072,.097,.032)*(.7+.55*patina),lichen*.73);
   }else if(wallN.y<.32 && site.y<9.5){
    if(timber>.5){
     float fibre=wash((board?face.yx:face)*vec2(94.,1.63)+.52*rough);
     diffuseColor.rgb*=.71+.39*fibre;
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.166,.133,.099),.41*smoothstep(.63,.78,damp+.13*waterline));
    }else{
     float streak=exp(-2.23*abs(site.y-3.96))+.6*exp(-2.6*abs(site.y-6.94));
     float scale=smoothstep(.61,.717,rough+.106*waterline+.055*seam);
     float growth=smoothstep(.6,.77,damp+.193*waterline+.117*streak);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.285,.212)*(.59+.8*stucco.r),scale*.64);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.064,.02)*(.37+patina),growth*.71);
     diffuseColor.rgb*=1.-.22*waterline-.23*streak*(.38+seam);
     roughnessFactor=clamp(roughnessFactor+.16*scale-.24*waterline,.34,.98);
    }
   }
  }
 `)
}
