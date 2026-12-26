// Head-space skin and eye detail stays attached during blinking and head turns.
export const festivalFace=`
 if(p.x>.018){
  float z=abs(p.z),y=p.y,side=sign(p.z);
  float aa=clamp(max(fwidth(p.y),fwidth(p.z))*.58,.00022,.0035);
  float girl=expression.w;
  vec3 skin=diffuseColor.rgb;
  float cheek=exp(-dot(vec2((z-.058)*35.,(y-.789)*47.),vec2((z-.058)*35.,(y-.789)*47.)));
  skin=mix(skin,vec3(.978,.165,.105),cheek*(.22+.23*girl));
  skin*=1.-.54*smoothstep(.845,.916,y)-.37*smoothstep(.056,.103,z);
  skin*=.71+.29*smoothstep(.691,.732,y);
  skin+=vec3(.099,.053,.029)*exp(-z*z*8902.-(y-.79)*(y-.79)*4411.);
  float nose=length(vec2((z-.011)*222.,(y-.779+.29*(z-.013))*486.));
  skin*=1.-.58*(1.-smoothstep(.48,1.13+aa*171.,nose));
  float u=(z-.039)/(.021+.0033*girl);
  float v=y-.817-.0027*u;
  float h=sqrt(max(0.,1.-u*u));
  float top=h*(.022+.004*girl)*expression.x-.008*h;
  float bottom=-.009*h;
  float edge=1.-smoothstep(.929,1.05+aa*13.,abs(u));
  float eye=edge*smoothstep(bottom-aa,bottom+aa,v)*(1.-smoothstep(top-aa,top+aa,v));
  vec2 pt=vec2(z-.037+side*expression.z,v-.001);
  float r=length(pt);
  float iris=.0107+.0017*girl;
  float ring=smoothstep(.005,iris,r);
  float fiber=.63+.18*sin(atan(pt.y,pt.x)*37.);
  vec3 brown=mix(vec3(.24,.084,.027)*fiber,vec3(.024,.008,.004),ring);
  brown*=.23+.77*smoothstep(.0058,.0071,r);
  vec3 gaze=mix(brown,vec3(.99,.873,.724),smoothstep(iris-aa,iris+aa,r));
  gaze*=.54+.46*smoothstep(0.,.011,top-v);
  float flare=length(pt-vec2(-.004*side,.005));
  gaze+=vec3(1.61,1.48,1.13)*(1.-smoothstep(.0014,.0033+aa*.38,flare));
  gaze+=vec3(.54,.42,.21)*(1.-smoothstep(.0008,.0021,length(pt-vec2(.003*side,-.004))));
  skin*=1.-edge*.24*exp(-pow(abs(v-top-.002)*143.,2.));
  skin=mix(skin,gaze,eye);
  skin=mix(skin,vec3(.017,.005,.003),edge*(1.-smoothstep(.00069,.0015+aa,abs(v-top))));
  float brow=(z-.039)/.029;
  float arc=.85+.005*(1.-brow*brow)-.002*brow+.001*expression.y;
  float w=(.0049-.0015*girl)*(1.-.53*brow);
  skin=mix(skin,vec3(.035,.011,.006),(1.-smoothstep(.75,1.04,abs(brow)))*(1.-smoothstep(.0002,w+aa,abs(y-arc))));
  float a=z/.034,b=max(0.,1.-a*a),line=.749+expression.y*.009*a*a;
  float lip=1.-smoothstep(.87,1.032,a);
  float l=(y-line);
  float open=.0084*b*expression.y;
  float gloss=exp(-pow(abs(l+open+.002)*418.,2.));
  skin=mix(skin,mix(vec3(.32,.072,.056),vec3(.662,.073,.078),girl)+gloss*vec3(.203,.074,.039),
      lip*smoothstep(-open-.005*b-aa,-open-.003*b+aa,l)*(1.-smoothstep(.005*b-aa,.008*b+aa,l)));
  vec3 smile=mix(vec3(.086,.008,.006),vec3(.974,.744,.564),smoothstep(-open*.37-aa,-open*.26+aa,l));
  skin=mix(skin,smile,lip*smoothstep(-open-aa,-open+aa,l)*(1.-smoothstep(.002*b-aa,.002*b+aa,l)));
  diffuseColor.rgb=mix(diffuseColor.rgb,skin,smoothstep(.019,.05,p.x));
 }
`

export const brocade=`
 vec3 p=localPoint;
 float u=p.x,v=p.y;
 vec2 satin=vec2(u+v,u-v)*86.;
 float weave=cos(satin.x)*cos(satin.y);
 float silkPattern=.048*weave+.036*sin(11.*weave);
 diffuseColor.rgb*=.969+silkPattern+.026*sin(111.*u+1.7*sin(14.*v));
 float zone=smoothstep(.081,.112,abs(p.z))*step(.19,v)*step(v,1.39)*expression.w;
 float a=.098*sin(4.61*v+.102)-.029*cos(7.*v);
 float f=abs(u-a);
 float stem=1.-smoothstep(.00045,.00155+fwidth(u),f);
 float n=floor(8.*v+.5),y=n*.125;
 vec2 c=vec2(u-.098*sin(4.61*y+.102)+.029*cos(7.*y)-.017*cos(13.*n),v-y);
 float r=length(c), k=atan(c.y,c.x)+n;
 float rr=.022-.005*tiny+.009*sin(n*3.6)+.008*cos(k*6.)+(n<4.?.021:0.);
 float leaf=1.-smoothstep(.006,.009,length(vec2(c.x*.41,c.y-.045+c.x*.51)));
 float lobe=1.-smoothstep(rr-.001,rr+.002,r);
 vec3 petal=mix(vec3(.61,.212,.073),vec3(1.,.779,.396),smoothstep(.004,rr,r));
 petal+=cos(k*12.)*.073+.031*sin(1522.*r);
 petal+=vec3(.331,.223,.123)*(1.-smoothstep(.0002,.0022,abs(r-rr+.0022)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.395,.086),zone*max(.76*stem,leaf));
 diffuseColor.rgb=mix(diffuseColor.rgb,petal,lobe*zone);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.823,.315),zone*(1.-smoothstep(.002,.005,r)));
`

// A broad sky fill, directional modelling and warm bounce from the silk lantern.
// Weight ambient and direct illumination separately to keep detail in the reds.
export function portraitFinish(shader,kind){
 const face=kind===8,cloth=kind===6,skin=kind===0
 if(![0,1,6,7,8].includes(kind))return
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
  {
  vec3 modelN=normalize(normal);
  vec3 V=normalize(vViewPosition);
  float facing=abs(dot(modelN,V));
  float key=clamp(dot(modelN,normalize(vec3(.76,.5,.46)))*.61+.4,0.,1.);
  float glancing=pow(1.-facing,2.);
  float lanternBounce=lit*clamp(dot(modelN,normalize(vec3(.11,-.76,.29))),0.,1.);
  vec3 indirect=mix(vec3(.216,.147,.213),vec3(1.25,1.09,.914),key);
  indirect+=vec3(.23,.086,.021)*lanternBounce;
  vec3 finish=diffuseColor.rgb*indirect;
  ${face?`
   float rim=1.-smoothstep(.81,.91,localPoint.y);
   finish*=.76+.27*rim;
   finish*=.66+.36*smoothstep(.692,.765,localPoint.y);
   finish+=vec3(.022,.007,.005)*glancing;
   finish+=vec3(.047,.023,.016)*pow(max(0.,dot(modelN,normalize(vec3(.34,.41,.89)))),24.);
  `:''}
  ${cloth?`
   float a=abs(localPoint.x),y=localPoint.y;
   float fold=sin(localPoint.x*155.+y*3.6+sin(y*9.)*1.2);
   float crease=sin(98.*y-14.*a+4.*sin(a*32.));
   float satin=.5+.5*cos(y*4.6+localPoint.x*86.);
   float loose=1.-smoothstep(.36,.9,y);
   finish*=.96+.093*fold*(.18+loose)+.064*crease*smoothstep(.87,1.,y);
   finish*=1.-.29*exp(-abs(y-1.31)*12.)*smoothstep(.073,.16,a);
   finish+=vec3(.135,.09,.054)*pow(max(0.,dot(modelN,normalize(vec3(.38,.32,.8)))),13.)*(.34+.53*satin);
   finish+=vec3(.124,.092,.064)*glancing;
   finish*=1.-.24*exp(-abs(y-1.45)*31.);
  `:''}
  ${kind===1?`
   float rings=pow(max(0.,dot(normalize(vec2(.76,.65)),normalize(vec2(length(modelN.xz),modelN.y)))),49.);
   finish+=vec3(.104,.061,.042)*rings*(.55+.285*cos(1644.*localPoint.y));
  `:''}
  finish+=vec3(.31,.16,.073)*glancing*pow(max(0.,dot(modelN,normalize(vec3(-.88,.38,.21)))),2.);
  outgoingLight=mix(outgoingLight*vec3(.42,.53,.6),finish,${skin||face?'.84':'.75'});
  }
  #include <opaque_fragment>
 `)
}
