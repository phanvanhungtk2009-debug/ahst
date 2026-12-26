import * as T from 'three'

// A spray of leaves for the crowns at walking height. Each blade has a
// midrib, folded sides and a drooping tip. UV values are in leaf space.
export function branchlet(){
 let seed=23877
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const xyz=[],uv=[],index=[]
 for(let k=0;k<4;k++){
  const a=k*2.4,tilt=rand()*.71-.27
  for(let j=0;j<7;j++){
   const dir=j%2?-1:1
   const t=.068+j*.053
   const phi=a+dir*(j===6?.04:.7+rand()*.63)
   const size=.117+.135*rand(),roll=rand()*1.5-.673,dy=tilt+.59*rand()-.43
   const base=xyz.length/3
   for(const [u,v,r] of [[0,0,0],[-.81,.225,-.08],[-1,.52,-.074],[-.68,.773,-.053],[0,1,0],[.76,.731,-.072],[1,.419,-.092],[.59,.19,-.056],[0,.485,.053]]){
    const x=u*(.217+.073*Math.sin(2.4*j))*size,z=size*v
    xyz.push(t*Math.sin(a)+z*Math.sin(phi)+x*Math.cos(phi),
     tilt*t+dy*z+x*roll+size*(r-.17*v*v),
     t*Math.cos(a)+z*Math.cos(phi)-x*Math.sin(phi))
    uv.push(u,v)
   }
   for(let i=0;i<8;i++)index.push(base+i,base+(i+1)%8,base+8)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
export const venation=`
 float centre=abs(blade.x);
 float thin=1.-smoothstep(.026,.071+fwidth(centre),centre);
 float anatomy=blade.y*7.-centre*1.37-.42*centre*centre;
 float veins=1.-smoothstep(.0,.097+fwidth(blade.y),abs(fract(anatomy)-.5));
 float speckle=sin(99.*blade.x+8.*cos(49.*blade.y))*cos(106.*blade.y);
 float tawny=smoothstep(.6,.83,blade.y*.62+centre*.23+.14*speckle);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.48,.88,.59),tawny);
 diffuseColor.rgb*=1.+.08*speckle*(1.-smoothstep(.01,.08,fwidth(blade.y)));
 float pixel=1.-smoothstep(.02,.237,fwidth(blade.y));
 diffuseColor.rgb*=.69+.43*blade.y+.137*centre;
 diffuseColor.rgb*=1.+pixel*(thin*.59+veins*.144);
 diffuseColor.rgb*=vec3(.91+.143*blade.y,1.,.849);
`
