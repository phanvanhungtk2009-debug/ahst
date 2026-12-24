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
  transformed.y+=smoothstep(-.5,.48,position.z)*(.19*gust+.12*flutter);
 `)
 shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
  float vein=1.-smoothstep(.0,.033,abs(localP.x));
  diffuseColor.rgb*=.84+.34*(localP.z+.5)+vein*.33;
  #include <roughnessmap_fragment>
 `)
}
