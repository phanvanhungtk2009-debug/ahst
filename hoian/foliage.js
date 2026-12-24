import * as T from 'three'

// Fold down the midrib; the two halves catch the evening light differently.
export function blade(){
 const leaf=new T.BufferGeometry()
 leaf.setAttribute('position',new T.Float32BufferAttribute([
   0,-.18,-.5, -.38,.08,-.31, -.5,.16,.01, -.28,.08,.31,
   0,-.24,.5, .28,.08,.31, .5,.16,.01, .38,.08,-.31, 0,.28,-.08
 ],3))
 const faces=[]
 for(let i=0;i<8;i++)faces.push(i,(i+1)%8,8)
 leaf.setIndex(faces);leaf.computeVertexNormals()
 return leaf
}
export const breeze={value:0}
export function leaves(shader){
 shader.uniforms.windTime=breeze
 shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  vec3 origin=instanceMatrix[3].xyz;
  float gust=sin(dot(origin.xz,vec2(.73,.41))+windTime*1.42);
  float flutter=sin(origin.y*6.4+origin.x+windTime*2.54);
  transformed.x+=.11*gust+.08*flutter*position.z;
  transformed.y+=smoothstep(-.5,.48,position.z)*(.19*gust+.12*flutter);
 `)
 shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
  float vein=1.-smoothstep(.0,.033,abs(localP.x));
  float ribs=1.-smoothstep(.0,.084,abs(fract(localP.z*7.-abs(localP.x)*3.5)-.5));
  diffuseColor.rgb*=.73+.47*(localP.z+.5)+vein*.37+ribs*.125;
  float transmission=smoothstep(3.4,7.,site.y)*(1.-night);
  diffuseColor.rgb*=mix(vec3(.93,.94,.8),vec3(1.18,1.23,.84),transmission);

  #include <roughnessmap_fragment>
 `)
}
