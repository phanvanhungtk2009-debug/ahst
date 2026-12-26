import * as T from 'three'
// Three 2x2 atlases. Each cell contains a CC0 Poly Haven 1K material.
// The static site streams JPEGs, while the single-file edition embeds them.
const files=['plastered_wall','dark_wood','brick_wall_001','clay_roof_tiles']
export function photoMaps(){
 const loaded={value:0},maps={},jobs=[]
 for(const channel of ['Diffuse','nor_gl','arm']){
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=2048
  const ctx=sheet.getContext('2d')
  const tex=new T.CanvasTexture(sheet)
  tex.anisotropy=2
  maps[channel]={value:tex}
  files.forEach((file,i)=>{
   const img=new Image()
   img.src=window.hoiAnMaps?.[file+'_'+channel]||'/hoian/textures/'+file+'_'+channel+'.jpg'
   jobs.push(img.decode().then(()=>ctx.drawImage(img,(i%2)*1024,i<2?1024:0)))
  })
 }
 Promise.all(jobs).then(()=>{
  for(const {value} of Object.values(maps))value.needsUpdate=true
  loaded.value=1
 }).catch(()=>console.warn('Bề mặt ảnh không khả dụng. Giữ vật liệu tạo tại chỗ.'))
 return {...maps,loaded}
}
export function photoFinish(s,maps){
 Object.assign(s.uniforms,maps)
 s.fragmentShader=`
 uniform sampler2D Diffuse, nor_gl, arm;
 uniform float loaded;
 `+s.fragmentShader.replace('// finish roughness',`
  vec3 wallN=abs(normalize(cross(dFdx(site),dFdy(site))));
  float stone=float(abs(site.x-2.4)<6.04&&abs(site.z+13.)<3.6&&site.y<2.61);
  float tiles=float(site.y>4.34&&wallN.y>.54&&wallN.y<.998&&diffuseColor.r>1.05*diffuseColor.b&&diffuseColor.r<.41);
  float timber=float(original.r<.29&&original.r>original.g*1.21&&stone<.5);
  vec2 uvWall=vec2(wallN.z>wallN.x?site.x:site.z,site.y);
  bool board=abs(site.x-196.)<4.4&&abs(site.z-55.5)<.41&&site.y<4.26;
  // End grain on timber sills and weathered balcony handrails.
  bool flatPlank=timber>.5&&wallN.y>.7;
  vec2 repeatUV=uvWall*.27;
  vec2 cell=vec2(0.);
  if(tiles>.5){cell=vec2(1.);repeatUV=site.xz*vec2(.46,.51);}
  else if(stone>.5){cell=vec2(0.,1.);repeatUV=uvWall*.37;}
  else if(timber>.5){cell=vec2(1.,0.);repeatUV=(flatPlank?site.zx:board?uvWall.yx:uvWall)*vec2(.69,.39);}
  vec2 lookup=.5*(cell+.002+.996*fract(repeatUV));
  vec2 su=dFdx(repeatUV)*.498,sv=dFdy(repeatUV)*.498;
  float strength=loaded*(1.-smoothstep(19.,63.,distance(site,cameraPosition)));
  vec3 mapped=vec3(0.,0.,1.);
  if(strength>.001){
   vec3 baseP=textureGrad(Diffuse,lookup,su,sv).rgb;
   vec3 orm=textureGrad(arm,lookup,su,sv).rgb;
   float value=dot(baseP,vec3(.35,.5,.15));
   float mean=tiles>.5?.39:stone>.5?.49:timber>.5?.29:.68;
   float contrast=clamp(1.+(value-mean)*1.66,.38,1.44);
   vec3 tinted=diffuseColor.rgb*contrast*mix(.57,1.08,orm.r);
   if(tiles>.5||stone>.5)tinted=mix(tinted,baseP*baseP,.25);
   diffuseColor.rgb=mix(diffuseColor.rgb,tinted,strength);
   roughnessFactor=mix(roughnessFactor,clamp(orm.g,.27,.99),strength*.77);
   mapped=textureGrad(nor_gl,lookup,su,sv).xyz*2.-1.;
  }
 `).replace('#include <normal_fragment_maps>',`
  #include <normal_fragment_maps>
  vec3 tangent=cross(dFdy(vViewPosition),normal)*su.x+cross(normal,dFdx(vViewPosition))*sv.x;
  vec3 bitangent=cross(dFdy(vViewPosition),normal)*su.y+cross(normal,dFdx(vViewPosition))*sv.y;
  float scale=inversesqrt(max(1e-12,max(dot(tangent,tangent),dot(bitangent,bitangent))));
  normal=normalize(normal-(tangent*mapped.x+bitangent*mapped.y)*scale*strength*.76);
 `)
}
