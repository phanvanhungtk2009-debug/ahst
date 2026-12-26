import * as T from 'three'
import {breeze} from './foliage'

// Three folded, papery bracts share a tubular flower at the centre.
// In local coordinates the cluster faces out from the balcony along +Z.
export function blossom(){
 const vertices=[],index=[]
 for(let j=0;j<3;j++){
  const a=j*2*Math.PI/3,u=Math.cos(a),v=Math.sin(a),o=vertices.length/3
  for(const [x,y,z] of [[0,0,0],[-.172,.238,.079],[-.106,.372,.126],[.04,.518,.224],[.167,.331,.088],[.15,.196,.049],[0,.284,-.016]]){
   vertices.push(x*u-y*v,x*v+y*u,z+.053*j*y)
  }
  for(let k=0;k<6;k++)index.push(o+6,o+(k+1)%6,o+k)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
export function flowerSilk(s){
 s.uniforms.windTime=breeze
 s.vertexShader='uniform float windTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 root=instanceMatrix[3].xyz;
  float gust=sin(dot(root.xz,vec2(.73,.41))+windTime*1.42);
  float flutter=sin(root.y*4.+windTime*2.7);
  transformed.x+=.104*gust+.09*flutter*length(position.xy);
  transformed.y+=.075*flutter*position.x;
  transformed.z+=.073*sin(root.x*2.+windTime*3.14)*position.y;
  transformed.z+=.135*gust*length(position.xy);
 `)
 s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  float petal=length(localP.xy);
  float ribs=sin(80.*petal+4.*sin(3.*atan(localP.y,localP.x)));
  diffuseColor.rgb*=.65+.61*petal+.058*ribs;
  diffuseColor.rgb=mix(vec3(.97,.77,.36),diffuseColor.rgb,smoothstep(.022,.069,petal));
  totalEmissiveRadiance+=diffuseColor.rgb*(.14+night*.22);
 `)
}

// Train a main woody stem up a real column, then split it into weighted
// cascades. Each branch has its own length, leaf pairs and colour family.
export function trellis({put,beam,leaf,bloom},width,top,offset,seed,side){
 let state=seed
 const random=()=>(state=state*16807%2147483647)/2147483647
 const greens=[0x233c18,0x48702a,0x66852b,0x234917,0x729538,0x34581e]
 const petals=seed%3?[0xad0748,0xdf146d,0xf54288,0xeb2b77,0xff82ac]:[0xbc164e,0xdf475a,0xef6055,0xff938b,0xf8bcb4]
 const origin=side*(width/2-.36)
 let last=[origin,1.28,.65]
 for(let k=1;k<=11;k++){
  const t=k/11
  const p=[origin+.083*Math.sin(k*.68+seed),1.28+(top-1.28)*t,.65+(offset-.65)*t*t]
  beam(last,p,.098-.058*t,k%3?0x563d25:0x6f5135);last=p
 }
 const extent=width*(.52+random()*.28)
 for(let k=0;k<24;k++){
  let a=last
  const f=k/23,d=extent*f,phi=random()*6.28
  const len=.45+1.29*random()**1.8+.3*Math.sin(k*.84)
  const tip=origin-side*d,z=offset+.38*random()
  const peak=[tip,top+.46*Math.sin(f*3.14)+.13*Math.cos(phi),z]
  beam(a,peak,.018+.021*(1-f),0x493722)
  a=peak
  for(let b=1;b<=10;b++){
   const t=b/10,x=tip+.15*Math.sin(t*4.3+phi),y=peak[1]-len*t,w=z+.19*Math.sin(t*3+phi)
   beam(a,[x,y,w],.023-.016*t,0x4b551c);a=[x,y,w]
   for(let j=0;j<4;j++){
    const angle=phi+b*1.79+j*2.4,r=.078+.15*random(),s=(.118+random()*.124)*(1.15-.27*t)
    const u=x+r*Math.sin(angle),v=y+.15*(random()-.47),q=w+.12*Math.cos(angle)
    put(u,v,q,s*.64,s*.46,s,greens[Math.floor(random()*6)],.25+random(),angle,leaf,angle)
    if(random()>.43+.25*t)continue
    const col=petals[Math.floor(random()*5)]
    put(u,v,q+.129,s*.839,s*.882,s*.94,col,random()*1.44-.72,angle,bloom,.89*Math.sin(angle))
   }
  }
 }
 for(let i=0;i<53;i++){
  const x=origin-side*random()*extent,z=1.43+random()**2*1.32
  put(x,z<2.5?1.269:1.234,z,.061,.05,.063,petals[i%5],-1.53,i,bloom,i)
 }
}
