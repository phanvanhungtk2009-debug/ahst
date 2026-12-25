import * as T from 'three'

// Meter coordinates are constant across triangles cut by the same gable.
// 0 = shop front with physical shutters, 1 = side, 2 = roof, 3 = trim.
export function districtFinish(s,night,wet){
 Object.assign(s.uniforms,{dusk:night,damp:wet})
 s.vertexShader='attribute vec4 detail;varying vec4 lot;varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  lot=detail;site=position;
 `)
 s.fragmentShader=`
  varying vec4 lot;varying vec3 site;uniform float dusk,damp;
  float noise2(vec2 p){
   vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);
   return fract((v.x+v.y)*v.z);
  }
  float mottle(vec2 p){
   vec2 a=floor(p),t=fract(p);t=t*t*(3.-2.*t);
   return mix(mix(noise2(a),noise2(a+vec2(1,0)),t.x),mix(noise2(a+vec2(0,1)),noise2(a+1.),t.x),t.y);
  }
  float block(vec2 p,vec2 halfSize,float aa){
   vec2 d=abs(p)-halfSize;
   return 1.-smoothstep(-aa,aa,max(d.x,d.y));
  }
 `+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 coord=lot.xy;
  float aged=.49*mottle(coord*.75)+.28*mottle(coord*3.71)+.23*mottle(coord*11.);
  float eave=lot.z-site.y;
  float aa=clamp(.58*max(fwidth(coord.x),fwidth(coord.y)),.006,.27);
  float glow=0.;
  if(lot.w>1.5&&lot.w<2.5){
   // A raised roll over a channel. Fade fine courses before subpixel aliasing.
   vec2 tile=coord/vec2(.264,.239);
   float cells=1.-smoothstep(.037,.189,aa);
   float ledge=fract(tile.y);
   float wave=cos(tile.x*6.283);
   float cap=smoothstep(-.86,.84,wave);
   float rim=smoothstep(.0,.11,ledge)*(1.-.34*smoothstep(.91,1.,ledge));
   float heat=noise2(floor(tile+vec2(.5,0.)));
   float roll=.57+.46*cap+.25*sin(tile.x*6.283);
   float verdigris=smoothstep(.61,.79,aged+.085*(1.-cap)*cells+.075*(1.-smoothstep(.0,.56,coord.y)));
   diffuseColor.rgb*=mix(.83,(.54+.46*rim)*roll*(.72+.53*heat),cells)*(.57+.79*aged);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.056,.077,.022),verdigris*.81);
   diffuseColor.rgb*=1.-.13*damp;
  }else if(lot.w<1.5){
   float base=1.-smoothstep(1.27,2.23,site.y+.73*(.52-aged));
   float run=mottle(coord*vec2(8.,1.12)+.13*aged);
   float stains=smoothstep(.56,.76,aged*.78+run*.22+.13*base);
   vec3 wall=diffuseColor.rgb*(.84+.32*aged);
   wall=mix(wall,vec3(.24,.219,.151),stains*.74);
   wall*=1.-.39*exp(-2.9*abs(eave))-.28*base;
   if(lot.w>.5){
    float upper=step(4.39,site.y);
    float seed=noise2(vec2(floor(coord.x),lot.z));
    float bay=fract(coord.x)-.5;
    vec2 p=vec2(bay,site.y-(2.94+2.97*upper));
    float window=step(.18,seed)*step(.12,eave);
    float lintel=block(p,vec2(.298,.875),aa)*window;
    float panes=block(p,vec2(.248,.76),aa)*window;
    float shutters=block(p,vec2(.128,.695),aa)*window;
    float bars=mix(.78,.47+.46*smoothstep(.17,.36,abs(fract(p.x*18.)-.5)),1.-smoothstep(.023,.084,aa));
    float ledge=block(p-vec2(0.,-.91),vec2(.326,.07),aa)*window;
    float mid=1.-smoothstep(.063,.098+aa,abs(site.y-4.36));
    float vent=block(vec2(bay,site.y-lot.z-.54),vec2(.087,.155),aa)*step(.18,seed);
    wall=mix(wall,vec3(.61,.482,.281),.72*max(ledge,mid));
    wall=mix(wall,vec3(.164,.096,.059),lintel);
    wall=mix(wall,mix(vec3(.062,.037,.024),vec3(.027,.075,.063),step(.76,seed)),panes);
    wall=mix(wall,vec3(.024,.021,.018)*bars,max(shutters,vent));
    glow=shutters*bars*step(.46,seed)*(.46+seed);
   }
   diffuseColor.rgb=wall;
  }else diffuseColor.rgb*=.48+.88*aged;
 `).replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  totalEmissiveRadiance+=vec3(1.,.47,.142)*glow*dusk;
 `)
}

// A muted, low-detail backdrop continues the northern skyline outside
// the clipped map. It is excluded from the street network and collisions.
export function northBackdrop(scene){
 const xyz=[],rgb=[],detail=[],c=new T.Color()
 let seed=16217
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 function face(a,b,d,e,col,kind=3){
  c.setHex(col)
  for(const p of [a,b,d,d,e,a]){
   xyz.push(...p);rgb.push(c.r,c.g,c.b)
   detail.push(p[0]*.36,p[1],b[1],kind)
  }
 }
 face([-490,.81,-152],[-490,.81,-586],[886,.81,-586],[886,.81,-152],0x796f59)
 face([-490,.81,-152],[-490,.81,-149.9],[886,.81,-149.9],[886,.81,-152],0x937a50)
 const plaster=[0xc3aa83,0xa98b5b,0xb1b0a0,0xd8c396,0xbe904a,0x95744e]
 for(let j=0;j<18;j++){
  const z=-155-j*19
  for(let x=-486;x<880;){
   const w=6.8+r()*9,d=7+r()*9,h=4.5+r()*6+(j>5?r()*7:0)
   const v=z-2.9*r(),y=h+1.12+r()
   const a=[x,h,v],b=[x+w,h,v],p=[x,y,v-d*.5],q=[x+w,y,v-d*.5]
   const col=plaster[Math.floor(r()*plaster.length)]
   face([x,0,v],a,b,[x+w,0,v],col,1)
   face(a,p,q,b,r()<.5?0x594135:0x704337)
   face(p,[x,h,v-d],[x+w,h,v-d],q,0x695342)
   for(const u of [x,x+w])face([u,0,v],[u,h,v],[u,h,v-d],[u,0,v-d],col)
   x+=w+.52+r()*2.62
  }
 }
 const g=new T.BufferGeometry()
 for(const [k,a,n] of [['position',xyz,3],['color',rgb,3],['detail',detail,4]])g.setAttribute(k,new T.Float32BufferAttribute(a,n))
 g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({name:'district',side:T.DoubleSide,vertexColors:true}))
 mesh.userData.backdrop=true
 scene.add(mesh)
}
