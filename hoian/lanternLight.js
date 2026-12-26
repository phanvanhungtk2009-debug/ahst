import * as T from 'three'

// Bake isotropic light from the fixed silk lanterns onto four height
// slices. Dynamic objects sample the same radiance field as the walls.
export function lanternField(bulbs){
 const w=1024,h=512,plane=w*h,values=new Float32Array(plane*4*3)
 for(const [p,c] of bulbs){
  const x=(p.x+72)*w/704-.5,z=(p.z+80)*h/256-.5
  if(x<-9||x>w+9||z<-12||z>h+12)continue
  const energy=p.y<2?.33:1
  for(let k=0;k<4;k++){
   const v=(1.1+1.95*k-p.y)**2
   if(v>27)continue
   for(let j=Math.max(0,Math.floor(z-11));j<=Math.min(h-1,z+11);j++)
    for(let i=Math.max(0,Math.floor(x-8));i<=Math.min(w-1,x+8);i++){
     const d=v+((x-i)*704/w)**2+((z-j)*.5)**2
     if(d>27)continue
     const gain=energy*(1-d/27)**2/(.71+d)
     const off=3*(k*plane+w*j+i)
     values[off]+=gain*(.47+.63*c.r)
     values[off+1]+=gain*(.214+.27*c.g)
     values[off+2]+=gain*(.052+.18*c.b)
    }
  }
 }
 const pixels=new Uint8Array(plane*16)
 for(let i=0;i<plane*4;i++){
  for(let j=0;j<3;j++){
   const f=values[i*3+j]
   pixels[4*i+j]=Math.round(255*Math.sqrt(f/(1+f)))
  }
  pixels[4*i+3]=255
 }
 const map=new T.DataTexture(pixels,w,h*4)
 map.minFilter=map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return {value:map}
}

export function lightFromLanterns(s,field,night,people=false){
 if(!field)return
 s.uniforms.silkIrradiance=field;s.uniforms.lampTime=night
 if(people){
  s.vertexShader='varying vec3 lampWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   #ifdef USE_INSTANCING
    lampWorld=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #else
    lampWorld=(modelMatrix*vec4(transformed,1.)).xyz;
   #endif`)
 }
 s.fragmentShader=`
  ${people?'varying vec3 lampWorld;':''}
  uniform sampler2D silkIrradiance;
  uniform float lampTime;
  vec3 bounceAt(vec3 p){
   vec2 coord=(p.xz+vec2(72.,80.))/vec2(704.,256.);
   if(any(lessThan(coord,vec2(.002)))||any(greaterThan(coord,vec2(.998))))return vec3(0.);
   float h=clamp((p.y-1.1)/1.95,.0,2.9999);
   vec2 a=vec2(coord.x,(coord.y+floor(h))*.25);
   vec3 lo=texture2D(silkIrradiance,a).rgb,hi=texture2D(silkIrradiance,a+vec2(0.,.25)).rgb;
   vec3 b=mix(lo*lo,hi*hi,fract(h));
   return b/(1.-b*.67)*(1.-smoothstep(7.,10.,p.y));
  }
 `+s.fragmentShader.replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  if(lampTime>.0){
   vec3 localLampP=${people?'lampWorld':'site'};
   vec3 light=bounceAt(localLampP);
   if(localLampP.x>132.&&localLampP.x<156.&&localLampP.z< -15.6&&localLampP.z> -23.6&&localLampP.y<4.14){
    light*=mix(.42,.79,smoothstep(1.31,3.92,localLampP.y));
   }
   totalEmissiveRadiance+=min(.69,lampTime)*light*(diffuseColor.rgb+vec3(.023,.011,.006))*${people?'.57':'1.04'};
  }
 `)
}

// Re-centre the sun's depth map in steps. This preserves the detailed
// shadows under balconies without re-drawing a city-sized map every frame.
export function lightRig(renderer,camera,sun,night){
 let focusX=Infinity,focusZ=Infinity,previous=-1,extent=-1
 const aim=new T.Vector3(),dir=new T.Vector3()
 return ()=>{
  camera.getWorldDirection(dir)
  const aerial=camera.position.y>20,indoors=camera.position.x>900
  const bridge=!aerial&&Math.hypot(camera.position.x-2.46,camera.position.z+12.975)<31
  const size=indoors?16:aerial?148:bridge?20:34
  aim.copy(camera.position).addScaledVector(dir,aerial?96:10)
  const lowSun=night.value>.15?1:0
  if(size===extent&&previous===lowSun&&Math.hypot(aim.x-focusX,aim.z-focusZ)<size*.41)return
  focusX=aim.x;focusZ=aim.z;previous=lowSun;extent=size
  sun.target.position.set(focusX,3,focusZ)
  if(bridge)sun.position.set(focusX+98,lowSun?54:104,focusZ+134)
  else sun.position.set(focusX+156,lowSun?49:101,focusZ+(lowSun?23:51))
  Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size})
  sun.shadow.bias=aerial?-.00027:-.000078;sun.shadow.normalBias=aerial?.083:.028
  sun.shadow.camera.updateProjectionMatrix()
  renderer.shadowMap.needsUpdate=true
 }
}
