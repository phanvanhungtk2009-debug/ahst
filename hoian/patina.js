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
// Project damage on the facade, independent of the size of each wall mesh.
// Fine salt crusts sit above a slowly varying tide mark at the foot of the wall.
export function patinaFinish(s,wet){
 s.uniforms.rainfall=wet
 s.fragmentShader='uniform float rainfall;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  float detail=1.-smoothstep(32.,62.,distance(site,cameraPosition));
  if(detail>.0 && site.y<10.){
   vec2 face=tiles>.5?site.xz:uvWall;
   vec2 warp=vec2(wash(face*2.83),wash(face*3.18+42.));
   vec2 pos=face+.26*warp+.061*wash(face*12.1)+.039*stucco.r;
   float field=.39*wash(pos*1.41)+.27*wash(pos*3.97)+.16*wash(pos*9.2)+.18*stucco.r;
   float seams=wash(pos*vec2(13.1,.78));
   if(tiles>.5){
    float groove=abs(sin(17.8*face.x+.37*field));
    float lichen=smoothstep(.62,.81,field+.07*(1.-groove));
    diffuseColor.rgb=mix(diffuseColor.rgb*(.81+.2*groove),vec3(.072,.097,.032)*(.7+.55*patina),lichen*.64*detail);
   }else if(wallN.y<.32 && stone<.5){
    float height=site.y-1.24;
    float foot=1.-smoothstep(.022,.84,height+.53*(.5-field)+.21*(.5-warp.y));
    if(timber>.5){
     float fibre=wash((board?face.yx:face)*vec2(94.,1.63)+.52*field);
     float knots=sin((board?face.y:face.x)*266.+19.*fibre+15.*field);
     diffuseColor.rgb*=.812+.374*fibre+.023*knots*(1.-smoothstep(.001,.011,fwidth(face.y)));
     diffuseColor.rgb+=vec3(.029,.025,.021)*smoothstep(.47,.68,fibre);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.121,.088,.069),.35*detail*smoothstep(.56,.75,field+.11*foot));
    }else if(original.r>.29 && original.g>.128){
     float eaves=exp(-2.55*abs(site.y-4.24))+.82*exp(-2.98*abs(site.y-7.02));
     // Mineral bloom and old brick exposed under fractured layers of ochre.
     float sea=1.-smoothstep(.05,1.42,height+.54*(field-.41));
     float age=wash(pos*.82)*.28+patina*.244+field*.476;
     float crumb=wash(face*48.+.46*warp);
     float peeling=age+.123*sea+.064*eaves+.056*(crumb-.5);
     float bare=smoothstep(.616,.686,peeling);
     float salt=1.-smoothstep(.002,.036,abs(peeling-.65));
     vec3 lime=mix(vec3(.248,.201,.146),vec3(.625,.593,.49),field);
     diffuseColor.rgb=mix(diffuseColor.rgb,lime*(.62+.49*crumb),detail*bare*.7);
     diffuseColor.rgb+=vec3(.147,.123,.084)*salt*detail;
     float fault=abs(wash(face*1.57+warp*.169+.071*field+.017*crumb)-.462);
     float fine=(1.-smoothstep(.0007,.0054+fwidth(fault)*.63,fault))*smoothstep(.56,.678,age);
     diffuseColor.rgb*=1.-.46*fine*detail;
     float gap=abs(wash(pos*2.17+warp*.086)-.476);
     float branchCrack=1.-smoothstep(.0004,.0038+fwidth(gap)*.45,gap);
     float lift=smoothstep(.595,.68,age+.068*foot+.033*(crumb-.5));
     vec2 courses=face*vec2(4.36,11.4)+warp*.033;
     courses.x+=.5*mod(floor(courses.y),2.);
     vec2 joints=abs(fract(courses)-.5);
     float mortar=smoothstep(.405,.488,max(joints.x,joints.y));
     vec3 brick=mix(vec3(.252,.104,.058)*(.46+.67*grain(floor(courses))),lime*.88,mortar);
     diffuseColor.rgb=mix(diffuseColor.rgb,brick,lift*bare*.66*detail);
     diffuseColor.rgb*=1.-branchCrack*.47*smoothstep(.46,.68,age)*detail;
     float grit=wash(pos*vec2(27.,6.)+.28*warp);
     float limeChip=smoothstep(.51,.69,.41*field+.21*grit+.28*seams+.21*foot);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.509,.37)*(.75+.37*crumb),.62*detail*limeChip);
     float dampLine=1.-smoothstep(.04,.41,height-.187*seams);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.083,.028),dampLine*.74*detail*smoothstep(.32,.67,grit+.21*field));
     float runoff=wash((face+.045*warp)*vec2(34.,1.19));
     float drip=.38*seams+.23*runoff+.39*field;
     float moisture=(.13+.46*foot+.34*eaves)*(.45+.92*drip);
     float crust=smoothstep(.655,.756,field+.104*foot+.067*stucco.g);
     float growth=smoothstep(.65,.796,field*.68+drip*.32+.19*moisture+.06*stucco.g);
     vec3 render=vec3(.44,.395,.312)*(.59+.76*stucco.r);
     diffuseColor.rgb=mix(diffuseColor.rgb,render,crust*detail*.81);
     vec3 moss=mix(vec3(.038,.054,.017),vec3(.129,.154,.046),patina);
     diffuseColor.rgb=mix(diffuseColor.rgb,moss,growth*detail*.87);
     diffuseColor.rgb*=1.-(.26+.18*rainfall)*moisture-.13*eaves*seams;
     roughnessFactor=clamp(roughnessFactor+.13*crust-.28*rainfall*moisture,.38,.97);
    }
   }
  }
 `)
}
