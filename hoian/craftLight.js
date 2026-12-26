// Material details in metres. Tile motifs and wear are fixed to each floor,
// even when the camera moves or a silk swatch changes colour.
export function craftLight(shader,name){
 let finish
 if(name==='encaustic')finish=`
  float cx=site.x<141.4?137.:site.x<148.4?145.:152.;
  vec2 pos=site.xz-vec2(cx,-15.2-.0496*(cx-129.38));
  vec2 uv=mat2(.99877,.04954,-.04954,.99877)*pos;
  float width=cx==137.?4.5:3.5;
  vec2 grid=uv/.36;
  vec2 uvTile=fract(grid)-.5;
  vec2 d=abs(uvTile);
  float edge=max(d.x,d.y);
  float r=length(uvTile);
  float aa=clamp(fwidth(r),.006,.125);
  float flower=length(d-vec2(.149))-.11;
  float jade=smoothstep(-aa,aa,-flower)*.83;
  jade+=smoothstep(.358-aa,.358+aa,r)*.65;
  jade+=.59*(1.-smoothstep(.012,.012+aa,abs(d.x+d.y-.49)));
  vec3 glaze=mix(vec3(.66,.522,.329),vec3(.036,.121,.121),clamp(jade,0.,1.));
  glaze=mix(glaze,vec3(.371,.115,.047),1.-smoothstep(.056,.056+aa,r));
  glaze=mix(glaze,vec3(.233,.18,.117),smoothstep(.481-aa,.502,edge));
  float border=min(width-abs(uv.x),min(-uv.y,6.83+uv.y));
  float trim=1.-smoothstep(.014,.031,abs(border-.861));
  float shadow=.39+.61*smoothstep(.17,1.34,border);
  vec2 front=vec2(max(0.,abs(uv.x)-1.26),max(0.,abs(uv.y+4.85)-.34));
  shadow*=.27+.73*smoothstep(.0,.65,length(front));
  for(int i=0;i<2;i++){
   vec2 p=cx==152.?(i==0?vec2(-1.71,-1.37):vec2(1.84,-1.84)):
                   (i==0?vec2(-1.5,-2.75):vec2(1.56,-2.9));
   float dist=length(uv-p);
   if(cx==152.)dist=min(dist,length(uv-(i==0?vec2(-1.87,-4.21):vec2(1.94,-4.14))));
   shadow*=.22+.78*smoothstep(.21,.93,dist);
  }
  diffuseColor.rgb=mix(glaze,vec3(.06,.09,.08),trim)*shadow*(.69+.33*patina+.12*grain(floor(grid)));
  roughnessFactor=.48+.25*patina;
 `
 if(name==='brocade')finish=`
  vec2 coord=vec2(site.x,site.y)*10.;
  coord.x+=.5*mod(floor(coord.y),2.);
  vec2 p=fract(coord)-.5;
  float radius=length(p);
  float petal=.19+.066*cos(6.*atan(p.y,p.x));
  float fold=1.-smoothstep(.006,.027+fwidth(radius),abs(radius-petal));
  float embroidery=(fold+(1.-smoothstep(.021,.048,radius)))*smoothstep(1.91,2.51,site.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.98,.65,.26),.53*embroidery);
  diffuseColor.rgb*=.95+.05*grain(floor(coord*85.));
  roughnessFactor=.31+.21*patina;
 `
 if(name==='surface')finish=`
  // Darken timber at the wall plates and let daylight feather out from
  // the shop doors. These terms also work when viewed from the street.
  if(site.x>132.&&site.x<156.&&site.y<4.12&&streetZ< -4.57&&streetZ> -11.54){
   float cx=site.x<141.4?137.:site.x<148.4?145.:152.;
   float v=-streetZ-4.42;
   float d=abs(site.x-cx+.04954*v);
   float spill=exp(-.6*v-.44*d*d)*(1.-night);
   float seam=exp(-5.*abs(site.y-3.89))+.72*exp(-3.*abs(site.y-1.42));
   diffuseColor.rgb*=vec3(.74,.775,.81)*(1.-.38*seam)+spill*vec3(.42,.35,.195);
  }
  if(site.x>87.&&site.x<171.&&abs(streetZ)<6.7&&site.y>1.38&&site.y<7.21){
   float down=abs(streetZ);
   float lintel=exp(-2.31*abs(site.y-4.14))*smoothstep(2.8,4.22,down);
   float rot=smoothstep(.54,.84,patina*.72+stucco.g*.38);
   float chalk=exp(-1.58*abs(site.y-1.48))*.62;
   if(original.r>.41&&original.g>.13){
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.192,.103),rot*(.11+.58*lintel+chalk));
    diffuseColor.rgb*=1.-lintel*.31;
   }
  }
 `
 if(finish)shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',finish+'\n#include <metalnessmap_fragment>')
}
