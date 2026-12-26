import {branchlet,venation} from './leaves'
import * as T from 'three'
import sites from './gardens.json'
import {breeze} from './foliage'

// Tapered wood and a compound spray of folded leaflets. At a distance one
// spray represents a group of small branches, with gaps between their tips.
export function nursery(){
 let seed=9321
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 const xyz=[],idx=[]
 for(let j=0;j<10;j++){
  const a=j*2.4,d=.258+r()*.235,tilt=r()*.81-.59
  const dy=.28*r()-.07,roll=r()*.51-.26,o=xyz.length/3
  const x=(r()-.5)*.35,z=(r()-.5)*.35
  for(const [u,v,bend] of [[0,-.059,0],[-.093,d*.21,0],[-.089,d*.66,.022],[0,d,-.051],[.082,d*.64,-.004],[.103,d*.264,0],[0,d*.43,.042]]){
   xyz.push(x+Math.cos(a)*u+Math.sin(a)*v,dy+v*tilt+bend+u*roll,z+Math.cos(a)*v-Math.sin(a)*u)
  }
  for(let k=0;k<6;k++)idx.push(o+k,o+(k+1)%6,o+6)
 }
 const spray=new T.BufferGeometry()
 spray.setAttribute('position',new T.Float32BufferAttribute(xyz,3));spray.setIndex(idx);spray.computeVertexNormals()
 const bark=new T.CylinderGeometry(.326,.54,1,12,2)
 const pos=bark.attributes.position
 for(let i=0;i<pos.count;i++){
  const angle=Math.atan2(pos.getZ(i),pos.getX(i)),y=pos.getY(i)
  const f=1+.079*Math.sin(angle*5+y*1.6)+.053*Math.cos(angle*3-y)
  pos.setX(i,pos.getX(i)*f+.072*(1-4*y*y))
  pos.setZ(i,pos.getZ(i)*f)
 }
 bark.computeVertexNormals()
 return {spray,bark,twig:branchlet()}
}

export function branches(put,{spray,bark,twig}){
 const v=new T.Vector3(),up=new T.Vector3(0,1,0),rot=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion()
 function wood(a,b,w,tint){
  v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
  const len=v.length()
  rot.setFromQuaternion(q.setFromUnitVectors(up,v.normalize()),'YXZ')
  put((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,len+.29*w,w,tint,rot.x,rot.z,bark,rot.y)
 }
 return function tree(x,z,h,seed,spread=2.7,autumn=false,far=false){
  const r=()=> (seed=seed*16807%2147483647)/2147483647
  const pick=colors=>colors[Math.floor(r()*colors.length)]
  const top=autumn?[0xae4e20,0xc07632,0xbf5526,0x83802d,0xe39240]:
   seed%2?[0x778930,0x96a549,0x829943,0x586f26]:[0x618235,0x467238,0x769743,0x8c9d34]
  const base=autumn?[0x74331e,0x754621,0x8f4b27,0x5e5d24]:[0x264529,0x3c551c,0x354d24,0x253c18]
  const trunk=pick([0x544033,0x79614c,0x514735,0x5b4635])
  const mid=[x+.15*r()-.08,2.52,z+.12*r()-.06],fork=[x+.31*r()-.15,h-1.43,z+.34*r()-.17]
  const radius=spread*.112
  // Root flares sit on the paving, then the trunk tapers to the first fork.
  wood([x,1.18,z],mid,radius*1.15,far?trunk:0xd3c7aa)
  wood(mid,fork,radius,trunk)
  if(!far)for(let i=0;i<7;i++){
   const a=i*2.394
   wood([x+.37*Math.cos(a),1.22,z+.38*Math.sin(a)],[x,1.37+r()*.18,z],.13,0x8a795b)
  }
  const n=far?9:13
  for(let j=0;j<n;j++){
   const a=j*2.4+seed*.00000000021,l=spread*(.43+r()*.57)
   const part=[fork[0]+.43*l*Math.sin(a),h-.58+.4*r(),fork[2]+.43*l*Math.cos(a)]
   const out=[x+l*Math.sin(a),h+.1+1.64*r()-.36*l,z+l*Math.cos(a)]
   wood(fork,part,radius*.48,trunk)
   wood(part,out,radius*.284,trunk)
   for(let k=0;k<(far?5:14);k++){
    const b=k*2.4+a,t=.13+.83*r(),depth=(r()-.32)*spread*.64
    const u=part[0]+(out[0]-part[0])*t+Math.sin(b)*depth,y=out[1]+.24+.8*Math.sin(b*.69)-.21*t,w=part[2]+(out[2]-part[2])*t+Math.cos(b)*depth
    if(!far)wood(t>.56?out:part,[u,y,w],.025+r()*.018,trunk)
    const bright=Math.min(.92,Math.max(.11,.48+.34*(y-h)))
    for(let m=0;m<(far?1:3);m++){
     const phase=b+m*2.09,off=far?0:.24
     const size=far?spread*(.69+.51*r()):.61+.46*r()
     put(u+off*Math.sin(phase),y+.23*r(),w+off*Math.cos(phase),size,size*.94,size,pick(r()<bright?top:base),r()*1.54-.81,phase,far?spray:twig,phase*.39)
    }
   }
  }
 }
}
export function gardens(frame,tree){
 let seed=87871
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 for(const [x,z] of sites){
  frame(x,z)
  tree(0,0,4.64+4.65*r(),seed,2.36+r()*1.91,false,true)
 }
 // Background only, beyond the northern cut line of the OSM study.
 for(let i=0;i<113;i++){
  frame(-283+i*9.06,-151-47*r())
  tree(0,0,5.86+5.9*r(),seed,3.5+r(),false,true)
 }
}
export function groveFinish(s,night,wood,close){
 s.uniforms.breeze=breeze;s.uniforms.dusk=night
 s.vertexShader=(close?'varying vec2 blade;':'')+'varying vec3 branch,site;uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  branch=position;
  ${close?'blade=uv;':''}
  vec3 seed=instanceMatrix[3].xyz;
  site=(instanceMatrix*vec4(position,1.)).xyz;
  ${wood?'':`
   float wind=sin(dot(seed.xz,vec2(.73,.41))+breeze*1.42);
   float eddy=sin(seed.z*.95+breeze*2.7+3.*branch.x);
   float flex=length(branch.xz);
   transformed.x+=.045*wind+.032*flex*eddy;
   transformed.z+=.058*flex*sin(.86*breeze+seed.y);
   transformed.y+=.032*eddy*flex;
   transformed.y+=length(position.xz)*(.098*wind+.053*sin(dot(seed,vec3(.6,2.,.45))+breeze*2.9));
  `}
 `)
 s.fragmentShader=(close?'varying vec2 blade;':'')+'varying vec3 branch,site;uniform float dusk;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  ${wood?`
   float a=atan(branch.x,branch.z);
   float strip=sin(19.*a+1.34*sin(site.y*4.3+a*3.));
   float ridges=sin(a*47.+4.*strip+sin(site.y*13.));
   float weather=sin(57.*site.x+15.*sin(site.y*2.1)+2.3*strip+23.*site.z);
   float scar=abs(sin(7.*a+1.25*strip+.36*sin(9.*site.y)+.45*weather));
   float lichen=smoothstep(.36,.81,.37*sin(17.*site.z)+.34*cos(15.*site.y+a)+.21*weather+.26*strip);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.127,.043),lichen*.69);
   diffuseColor.rgb*=.68+.32*smoothstep(.0,.21,scar);
   diffuseColor.rgb*=(.85+.114*strip+.13*ridges+.137*weather)
     *(1.-.28*smoothstep(.73,.93,sin(a*11.+site.y*2.9+strip*.63)))*smoothstep(.65,1.93,site.y);
  `:`
   ${close?venation:''}
   float rim=smoothstep(.0,.49,length(branch.xz));
   float lightGap=.5+.5*cos(2.04*site.x+.64*site.y+1.25*sin(site.z*3.3+site.y));
   float pigment=fract(sin(dot(floor(site.xz*2.),vec2(41.13,29.52)))*7524.32);
   diffuseColor.rgb*=mix(vec3(.76,.91,.94),vec3(1.16,1.04,.93),pigment);
   diffuseColor.rgb*=(.59+.61*rim+.17*branch.y)*(.79+.42*lightGap);
   diffuseColor.rgb*=mix(.66,1.16,smoothstep(3.7,7.81,site.y));
  `}
 `).replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  ${wood?'':`
   float pass=pow(max(dot(normalize(site-cameraPosition),normalize(vec3(.93,.438,.169))),0.),3.);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.94,1.,.49)*(.081+.87*pass)*(1.-dusk*.89);
  `}
 `)
}
