// Facial features are sampled in head coordinates so expressions travel
// with the head in both the direct and reflected cameras.
export const complexion=`
 if(p.x>.017){
  float side=sign(p.z),z=abs(p.z),y=p.y;
  float px=clamp(.6*max(fwidth(p.z),fwidth(p.y)),.00035,.004);
  float feminine=expression.w;
  vec3 skin=diffuseColor.rgb;
  float temple=smoothstep(.041,.094,z);
  float chin=smoothstep(.691,.742,y);
  float brow=smoothstep(.846,.91,y);
  float blush=length(vec2((z-.052)*23.,(y-.791)*42.));
  skin*=mix(vec3(.61,.44,.41),vec3(1.),chin)*(1.-.39*temple-.39*brow);
  skin=mix(skin,skin*vec3(1.13,.69,.67),.47*(1.-smoothstep(.12,1.,blush)));
  float shadow=length(vec2((z-.037)*35.,(y-.819)*67.));
  skin*=1.-.26*exp(-shadow*shadow);
  float nose=length(vec2((z-.011)*250.,(y-.778+.29*(z-.012))*553.));
  skin*=1.-.61*(1.-smoothstep(.37,.98+px*197.,nose));
  skin+=vec3(.079,.064,.054)*exp(-((y-.794)*(y-.794)*2472.+z*z*13527.));
  float pore=fract(sin(dot(floor(p.yz*1777.),vec2(19.2,101.49)))*4245.);
  skin*=.977+.046*pore;
  float u=(z-.0355)/.0167;
  float v=y-.821-.0014*u-.00072*side;
  float aa=clamp(px,.00028,.0031);
  float r=max(0.,1.-u*u);
  float upper=r*.0104*expression.x-.0042*r;
  float lower=-.0047*r;
  float rim=1.-smoothstep(.84,1.11+aa*40.,abs(u));
  float lid=1.-smoothstep(.0001,.00097+aa,abs(v-upper-.0035*r));
  skin*=1.-lid*rim*.295;
  float iris=length(vec2(z-.0347+side*expression.z,v-.0005));
  float opening=(1.-smoothstep(upper-aa,upper+aa,v))*smoothstep(lower-aa,lower+aa,v)*rim;
  vec3 eye=mix(vec3(.34,.256,.199),vec3(.66,.54,.44),r)*(.58+.4*smoothstep(.0,.0035,upper-v));
  vec3 brown=mix(vec3(.137,.066,.022),vec3(.016,.009,.006),smoothstep(.0031,.0055,iris));
  brown*=.16+.84*smoothstep(.0018,.0032,iris);
  eye=mix(eye,brown,1.-smoothstep(.0056-aa,.0059+aa,iris));
  float glint=length(vec2(z-.0347+side*(expression.z+.0022),v-.002));
  eye+=vec3(1.,.87,.66)*(1.-smoothstep(.00053,.00125,glint))*(1.-smoothstep(.00043,.0028,aa));
  skin=mix(skin,eye,opening);
  float lash=1.-smoothstep(.00027,.00117+aa,abs(v-upper+.00006));
  skin=mix(skin,vec3(.021,.012,.009),lash*rim);
  float arch=(z-.038)/.025;
  float rise=.842+.005*(1.-arch*arch)+.0016*side+.001*expression.y;
  float stroke=(.0034-.00078*feminine)*(1.-.52*arch);
  float hairs=.94+.06*sin(z*2412.+y*1562.);
  skin=mix(skin,vec3(.042,.021,.016),hairs*(1.-smoothstep(.83,1.06,abs(arch)))*(1.-smoothstep(.00015,stroke+aa,abs(y-rise))));
  float a=z/.026,b=max(0.,1.-a*a);
  float smile=.0038*expression.y;
  float line=.752+smile*a*a-.00055*cos(6.*a);
  float top=line+b*(.0048+.0026*exp(-78.*(a-.31)*(a-.31)));
  float bottom=line-b*(.0064+expression.z*2.);
  float width=1.-smoothstep(.88,1.09,a);
  float lips=smoothstep(bottom-aa,bottom+aa,y)*(1.-smoothstep(top-aa,top+aa,y));
  vec3 rouge=mix(skin*vec3(.741,.475,.51),vec3(.51,.044,.052),feminine*.89);
  rouge*=.73+.39*smoothstep(.0,.004,line-y);
  rouge+=vec3(.119,.062,.051)*exp(-pow(abs((line-y-.0033)*965.),2.))*b;
  skin=mix(skin,rouge,width*lips);
  skin=mix(skin,vec3(.103,.016,.018),width*(1.-smoothstep(.00038,.00126+aa+expression.z*.8,abs(y-line))));
  float wing=length(vec2((z-.017)*103.,(y-.786)*184.));
  skin*=1.-.21*(1.-smoothstep(.0,1.,wing));
  float tear=exp(-pow(abs((v+.0085)*414.),2.))*rim;
  float cheek=exp(-pow(abs((z-.048)*48.),2.)-pow(abs((y-.798)*99.),2.));
  float philtrum=exp(-pow(abs(z*209.),2.)-pow(abs((y-.767)*168.),2.));
  skin*=1.-.105*tear-.14*philtrum;
  skin+=vec3(.032,.021,.013)*cheek;
  skin+=vec3(.007,.003,.002);
  diffuseColor.rgb=mix(diffuseColor.rgb,skin,smoothstep(.017,.055,p.x));
 }
`
