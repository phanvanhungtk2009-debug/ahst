import * as T from 'three'

// Project the bases of actual walls, planters and trunks onto the paving.
// Four local patches share a single texture. The footprint does not depend on
// which levels of detail are visible from the current camera.
export function contactMap(scene){
 const N=768
 function sheet(){
  const c=document.createElement('canvas')
  c.width=c.height=N*2
  return c.getContext('2d')
 }
 const mask=sheet(),shadows=sheet()
 const patches=[[82,-37],[125,34],[-25,-39],[273,63]]
 for(const mesh of scene.children){
  if(!mesh.isInstancedMesh||!['surface','bark'].includes(mesh.material.name))continue
  const box=mesh.geometry.type==='BoxGeometry'
  if(!box&&mesh.geometry.type!=='CylinderGeometry')continue
  const data=mesh.instanceMatrix.array
  for(let i=0;i<data.length;i+=16){
   const y=data[i+13],height=Math.abs(data[i+5])
   if(y-height*.5>1.455||y+height*.5<1.489||height<.18||height>9)continue
   const x=data[i+12],z=data[i+14]
   for(let n=0;n<4;n++){
    const u=x-patches[n][0],v=z-patches[n][1]
    if(u< -6||u>102||v< -6||v>102)continue
    const ox=(n%2)*N,oy=(n>>1)*N
    mask.save()
    mask.beginPath();mask.rect(ox,oy,N,N);mask.clip()
    mask.translate(ox+8*u,oy+8*v)
    mask.transform(8*data[i],8*data[i+2],8*data[i+8],8*data[i+10],0,0)
    if(box)mask.fillRect(-.5,-.5,1,1)
    else{mask.beginPath();mask.arc(0,0,.51,0,Math.PI*2);mask.fill()}
    mask.restore()
   }
  }
 }
 shadows.fillStyle='white';shadows.fillRect(0,0,N*2,N*2)
 for(const [blur,alpha] of [[5.1,.46],[1.4,.74]]){
  shadows.globalAlpha=alpha
  shadows.filter='blur('+blur+'px)'
  shadows.drawImage(mask.canvas,0,0)
 }
 const t=new T.CanvasTexture(shadows.canvas)
 t.flipY=false
 return {value:t}
}

export function contactFinish(s,map){
 s.uniforms.footprint=map
 s.fragmentShader=`
 uniform sampler2D footprint;
 float contactPatch(vec2 delta,vec2 offset){
  vec2 q=delta/96.;
  vec2 d=min(q,1.-q);
  float w=smoothstep(.0,.048,min(d.x,d.y));
  if(w==0.)return 1.;
  return mix(1.,texture2D(footprint,(q+offset)*.5).r,w);
 }
 `+s.fragmentShader.replace('#include <opaque_fragment>',`
  if(site.y<1.76 && site.y>1.155){
   float footShadow=min(contactPatch(site.xz-vec2(82.,-37.),vec2(0.)),contactPatch(site.xz-vec2(125.,34.),vec2(1.,0.)));
   footShadow=min(footShadow,contactPatch(site.xz-vec2(-25.,-39.),vec2(0.,1.)));
   footShadow=min(footShadow,contactPatch(site.xz-vec2(273.,63.),vec2(1.)));
   outgoingLight*=mix(.2+.8*footShadow,1.,smoothstep(1.237,1.71,site.y));
  }
  #include <opaque_fragment>
 `)
}
