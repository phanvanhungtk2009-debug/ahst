import data from './osm.json'

// Same local tangent plane as map.py. Positive z is south.
// OSM entrance node 11259291337, market way 35952504, house way 595299310.
export const hall=[492.69,-45.59,-.111]
export const market=[566.9,-36.94,Math.PI-.084]
export const tanky=[196.13,55.78,Math.PI+.006]
export function at([x,z,a],u,v){
 return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
}
export const tranPhu=['35952560','35952581','485160142'].flatMap((id,i)=>{
 const line=data.roads.find(r=>r[0]===id)[4]
 return (i?line.slice(1):line).filter(p=>p[0]<=568.21)
})
const rectangle=(site,u,v,w,d)=>[...at(site,u,v),w,d,site[2]]
export const walls=[
 rectangle(hall,0,-14.9,16,3.3),
 rectangle(market,0,-15.6,18,29.1),
 rectangle(market,2.18,7.45,2.91,.95),
 ...[-1,1].flatMap(j=>[
  rectangle(hall,j*10,0,8.1,.64),
  rectangle(hall,j*2,0,.89,1.78),
  rectangle(hall,j*5.51,0,.9,1.78),
  rectangle(hall,j*10.8,-10,11.6,12),
  rectangle(hall,j*4.97,1.84,.78,.78),
  rectangle(market,j*3.53,1.58,3.68,1.64),
  rectangle(market,j*3.53,5.79,3.68,1.64)
 ])
]
export function retainSite([id,x,z,w,d,a]){
 if(['595299310','1332422053','631074662'].includes(id))return false
 // Remove simplified boxes intersecting the two replacement entrance courts.
 for(const [site,half,back,front] of [[hall,14,-16.6,12.6],[market,10,-30,12.2]]){
  const [u,v,r]=site,dx=x-u,dz=z-v
  const s=dx*Math.cos(r)+dz*Math.sin(r),t=dz*Math.cos(r)-dx*Math.sin(r)
  const c=Math.abs(Math.cos(a-r)),b=Math.abs(Math.sin(a-r))
  if(Math.abs(s)<half+(w*c+d*b)/2&&t+(w*b+d*c)/2>back&&t-(w*b+d*c)/2<front)return false
 }
 return true
}
