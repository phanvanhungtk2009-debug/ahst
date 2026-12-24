import walk from './walk-route.json'
import data from './osm.json'
import streets from './streets.json'

// Map coordinates and distances use the local metre grid defined by map.py.
export const roads=data.roads.map(([id,name,,bridge,p])=>[id,name,streets.profiles[id][0],bridge,p,streets.profiles[id][1]])
export const blocks=streets.lots
export const stages=['Nguyễn Thị Minh Khai · Chùa Cầu','Trần Phú phía tây','Phúc Kiến · Chợ Hội An','Tiểu La','Bạch Đằng ven sông','Lê Lợi · Nhà cổ Tấn Ký','Cầu An Hội','Chợ đêm Nguyễn Hoàng'].map(name=>({name,path:[]}))
const grid=([lon,lat])=>[Math.round((lon-108.326)*10710000)/100,Math.round((15.877-lat)*11066000)/100]
const edges=[]
export const route=[]
let total=0
for(const {properties:p,geometry} of walk.features){
 const part=stages[p.stage-1]
 if(!part.path.length)part.begin=total
 const line=geometry.coordinates.map(grid)
 if(route.length&&route.at(-1).join()!==line[0].join())throw Error('Disconnected walk at '+p.name)
 if(!route.length)route.push(line[0])
 if(!part.path.length)part.path.push(line[0])
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
  edges.push({x,z,dx,dz,len,start:total,name:p.name,stage:p.stage-1,bridge:p.osm_way===39268284})
  total+=len;route.push(line[i]);part.path.push(line[i])
 }
 part.end=total
}
export const metres=total
function point(s){
 s=Math.max(0,Math.min(total,s))
 let a=0,b=edges.length
 while(b-a>1){const m=(a+b)>>1;if(edges[m].start<=s)a=m;else b=m}
 const e=edges[a],k=(s-e.start)/e.len
 return {x:e.x+e.dx*k,z:e.z+e.dz*k,e}
}
export function walkPose(s){
 const {x,z,e}=point(s),before=point(s-.51),after=point(s+3.89)
 const offset=(x-2.465)*.997+(z+12.975)*.0773
 const height=e.bridge?1.29+1.82*Math.max(0,1-(offset/9.1)**2):e.name==='Cầu An Hội'?1.245:1.22
 // Look a few metres around a corner without cutting across any property.
 let heading=Math.atan2(after.z-before.z,after.x-before.x)
 const glance=(d,r)=>Math.abs(d)>=r?0:.5+.5*Math.cos(Math.PI*d/r)
 if(e.stage===2)heading-=1.14*glance(x-492,11)-1.05*glance(x-567,9.8)
 if(e.stage===5)heading-=1.23*glance(x-196,12)
 return {x,z,height,heading,stage:e.stage,name:e.name}
}
