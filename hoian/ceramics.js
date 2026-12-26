import * as T from 'three'

// A pan between two convex half caps. Scale X to the spacing between
// adjacent rolls, Z to the sloping run and Y in metres. +Z is downhill.
const runs=new Map()
export function tileRun(count){
 if(runs.has(count))return runs.get(count)
 const xyz=[],indices=[]
 const cross=[[-.5,.097],[-.385,.088],[-.302,.064],[-.268,.032],[-.15,.012],[0,.005],[.15,.012],[.268,.032],[.302,.064],[.385,.088],[.5,.097]]
 const width=cross.length
 const row=(z,step,low=0)=>{
  for(const [u,h] of cross)xyz.push(u,h+step-low,z)
 }
 function join(start){
  for(let i=start;i<start+width-1;i++)indices.push(i,i+width,i+1,i+1,i+width,i+width+1)
 }
 for(let i=0;i<count;i++){
  const z=(i+1)/count-.5
  const j=xyz.length/3
  row(i/count-.5,0)
  row(z,.021)
  row(z+.00045,.021,.019)
  join(j);join(j+width)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('courses',new T.Float32BufferAttribute(new Float32Array(xyz.length/3).fill(count),1))
 g.setIndex(indices);g.computeVertexNormals()
 g.userData.tiles=count
 runs.set(count,g)
 return g
}

export function tiledPitch(put,x,y,z,width,length,angle,color){
 const count=Math.max(3,Math.round(width/.277)),pitch=width/count
 const tile=tileRun(Math.max(2,Math.round(length/.265)))
 for(let n=0;n<count;n++){
  const u=x+(n+.5)*pitch-width/2
  put(u,y+.003*Math.cos(n*3.7),z,pitch*1.002,1,length,color(),Math.abs(angle),0,tile,angle<0?Math.PI:0)
 }
}

// Small variations in firing, chipped terracotta rims and lichen in the pans.
export function fireClay(s,wet){
 // A vertex attribute lets all lengths share a single GPU program.
 s.vertexShader='attribute float courses;varying float course;\n'+s.vertexShader.replace('localP=position;','localP=position;course=(position.z+.5)*courses;')
 s.uniforms.rainSheen=wet
 s.fragmentShader='varying float course;uniform float rainSheen;\n'+s.fragmentShader.replace('// finish roughness',`
   vec2 st=vec2(localP.x,course);
   float rim=fract(course);
   float clay=wash(site.xz*.88+site.y*.2)*.6+.26*wash(site.xz*5.6)+.14*stucco.r;
   float firing=wash(floor(course)*vec2(12.9,31.)+floor(site.xz*1.1));
   float pan=1.-smoothstep(.14,.47,abs(localP.x));
   float edge=1.-smoothstep(.0,.155,rim);
   float chips=wash(st*vec2(21.,14.))*.24+.56*clay+.2*patina;
   float trail=wash(vec2(9.7*site.x+site.z,course*.15));
   float soot=pow(1.-smoothstep(.0,.34,rim),2.)*.34;
   float moss=smoothstep(.641,.802,chips+pan*.092+edge*.076+.125*(trail-.43));
   float salt=1.-smoothstep(.004,.03,abs(chips+pan*.102-.663));
   diffuseColor.rgb*=1.-soot-.19*pan*trail;
   diffuseColor.rgb+=vec3(.031,.027,.016)*salt;
   diffuseColor.rgb*=mix(.72,1.41,firing)*(1.12-.36*pan)*(1.-.35*edge)*(.77+.47*clay);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.219,.137,.077),.44*smoothstep(.86,.99,rim));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.058,.091,.025)*(.48+.83*patina),moss*.89);
   diffuseColor.rgb*=1.-rainSheen*(.14+.18*pan);
   roughnessFactor=mix(.82,.36+.14*clay+.29*moss,rainSheen);
 `)
}
