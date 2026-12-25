// The two circuits use shared OSM intersections and avoid the pedestrian bridge.
// Round each corner within the junction and resample by travelled distance.
import {roads} from './itinerary'
import * as T from 'three'
function section(id,i=0,j=-1){
 const [,name,,bridge,pts]=roads.find(r=>r[0]===String(id))
 if(bridge)throw Error('Bridge on cycle circuit '+name)
 if(i<0)i+=pts.length
 if(j<0)j+=pts.length
 return i<j?pts.slice(i,j+1):pts.slice(j,i+1).reverse()
}
function circuit(parts){
 const p=[]
 for(const line of parts){
  if(p.length&&String(p.at(-1))!==String(line[0]))throw Error('Broken cycle circuit')
  p.push(...line.slice(p.length?1:0))
 }
 if(String(p.pop())!==String(p[0]))throw Error('Open cycle circuit')
 const pts=p.map(a=>new T.Vector2(...a)),line=[]
 for(let i=0;i<pts.length;i++){
  const corner=pts[i],prev=pts[(i+pts.length-1)%pts.length],next=pts[(i+1)%pts.length]
  const dist=Math.min(3.25,.4*corner.distanceTo(prev),.4*corner.distanceTo(next))
  const inset=v=>corner.clone().lerp(v,dist/corner.distanceTo(v))
  line.push(...new T.QuadraticBezierCurve(inset(prev),corner,inset(next)).getPoints(12))
 }
 line.push(line[0])
 const lengths=[0]
 for(let i=1;i<line.length;i++)lengths.push(lengths[i-1]+line[i].distanceTo(line[i-1]))
 const lap=lengths.at(-1)
 function at(d){
  const s=T.MathUtils.euclideanModulo(d,lap)
  let lo=0,hi=line.length-1
  while(hi-lo>1){const k=(lo+hi)>>1;if(lengths[k]>s)hi=k;else lo=k}
  return line[lo].clone().lerp(line[hi],(s-lengths[lo])/(lengths[hi]-lengths[lo]))
 }
 return {lap,pose(d){
  const pos=at(d),dir=at(d+.76).sub(at(d-.76))
  return {x:pos.x,z:pos.y,heading:Math.atan2(dir.y,dir.x)}
 }}
}
const east=circuit([section(160628022,8,13),section(35952543,5,2),section(35952581,0,9),section(35952532)])
const west=circuit([section(35952560,2),section(35952543,2,4),section(610681204,7),section(610681450),section(35952573,-1,0)])
export const {lap,pose:ridePose}=east
export const bicycle=west

// Small cargo bicycle behind the riverfront trees. Invert arc length so
// wheel rotation, pedals and forward travel agree through the bends.
const bankLap=[0],bankSteps=384
function lane(phi){
 const dx=14.4*Math.sin(phi)
 return [168.45-14.4*Math.cos(phi),.12242*dx-1.03*Math.cos(phi),dx]
}
for(let i=1;i<=bankSteps;i++){
 const [,dz,dx]=lane(Math.PI*2*(i-.5)/bankSteps)
 bankLap.push(bankLap[i-1]+Math.hypot(dx,dz)*Math.PI*2/bankSteps)
}
export const bankLength=bankLap[bankSteps]
export function cargoBike(metres){
 const u=((metres%bankLength)+bankLength)%bankLength
 let lo=0,hi=bankSteps
 while(hi-lo>1){
  const i=(hi+lo)>>1
  if(bankLap[i]>u)hi=i
  else lo=i
 }
 const phi=(lo+(u-bankLap[lo])/(bankLap[hi]-bankLap[lo]))*Math.PI*2/bankSteps
 const [x,dz,dx]=lane(phi)
 return {x,offset:-4.18-1.03*Math.sin(phi),yaw:-Math.atan2(dz,dx)}
}
