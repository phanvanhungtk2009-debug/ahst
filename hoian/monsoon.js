import * as T from 'three'
import {houseLocal} from './house'
import {insideShop} from './shops'

// World-space streaks repeat over a cell around the viewer. GPU wrapping
// keeps a moving camera from carrying the drops along with it.
export function shower(scene,camera,sky,sun,hemi,glow){
 const enabled=document.getElementById('shower')
 const geometry=new T.BufferGeometry()
 const xyz=[],end=[]
 let seed=8093
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<6800;i++){
  const x=random()*21,y=random()*12,z=random()*21
  xyz.push(x,y,z,x,y,z)
  end.push(0,1)
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geometry.setAttribute('tip',new T.Float32BufferAttribute(end,1))
 const tick={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{tick},transparent:true,depthWrite:false,
  vertexShader: 'attribute float tip;uniform float tick;varying float strength;void main(){'+
   'vec3 cell=vec3(21.,12.,21.);float v=.69+.31*fract(position.y*7.4);'+
   'vec3 p=position+vec3(1.46*sin(tick*.77)+tick*.86,-(7.+3.*v)*tick,.28*tick);'+
   'p=mod(p-cameraPosition+.5*cell,cell)-.5*cell;'+
   'float d=length(p);strength=.238*v*smoothstep(.83,2.6,d)*(1.-smoothstep(5.,10.2,d))*(1.-tip*.92);'+
   'p+=vec3(-.023-.014*cos(tick*.77),.194,-.005)*tip*v;'+
   'gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}',
  fragmentShader:'varying float strength;void main(){gl_FragColor=vec4(.83,.91,1.,strength);}'
 })
 const streaks=new T.LineSegments(geometry,material)
 streaks.visible=false;streaks.frustumCulled=false;streaks.renderOrder=997
 scene.add(streaks)
 const density=scene.fog.density
 function before(t){
  const {x,y,z}=camera.position
  const [u,v]=houseLocal(x,z)
  const roof=y<8&&((Math.abs(u)<4.32&&v<.54&&v>-7.52)||(Math.abs(x-2.1)<10.1&&Math.abs(z+10.5)<2.13))
  const on=enabled.checked
  streaks.visible=on&&!insideShop(camera.position,true)&&!roof&&y<44&&x<900
  tick.value=t*.001
  sky.material.uniforms.overcast.value=on?1:0
  glow.visible=!on
  scene.fog.density=on?.009:density
  if(on){
   sun.intensity*=.42
   hemi.intensity*=1.13
  }
  return on
 }
 function after(on){
  if(on){sun.intensity/=.42;hemi.intensity/=1.13}
 }
 return {before,after}
}
