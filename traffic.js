import routes from './routes.json'
import map from './han.json'

const roads=new Map(map.roads.map(r=>[r[0],r]))
const dragon=new Set([199383481,295386151,694830396])
function route(raw,bike){
 const points=raw.map(([x,z,id,one],i)=>{
  const next=raw[(i+1)%raw.length],prev=raw[(i+raw.length-1)%raw.length]
  const dx=next[0]-prev[0],dz=next[1]-prev[1],len=Math.hypot(dx,dz)
  const road=roads.get(id)
  const bridge=dragon.has(id)||dragon.has(prev[2])
  let y=bridge?6.427:road?.[3]||roads.get(prev[2])?.[3]?6.245:5.65
  const lateral=one?(bike?.235:-.13):(bike?.32:.155)
  const offset=lateral*(road?.[2]||1.8)/len
  const side=dx>0?1:-1
  return {x:bridge?x:x-dz*offset,y,z:bridge?side*(bike?3.43:2.25):z+dx*offset}
 })
 let total=0
 points.forEach((a,i)=>{
  let b=points[(i+1)%points.length]
  a.begin=total;a.len=Math.hypot(b.x-a.x,b.z-a.z);total+=a.len
 })
 function sample(d){
  d=(d%total+total)%total
  let left=0,right=points.length
  while(left+1<right){const mid=(left+right)>>1;if(points[mid].begin<=d)left=mid;else right=mid}
  let a=points[left],b=points[(left+1)%points.length],u=(d-a.begin)/a.len
  const x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u
  let y=a.y+(b.y-a.y)*u
  if(Math.abs(z)<4.1&&Math.abs(x)>77&&Math.abs(x)<81.2)
   y=6.427-.777*Math.min(1,(Math.abs(x)-77)/(x>0?3.33:2.08))
  return [x,y,z]
 }
 return {total,sample}
}
const paths=[false,true].map(b=>routes.map(r=>route(r,b)))
export function traffic(i,bike,t,vehicle){
 const {sample,total}=paths[+bike][i%3]
 const distance=vehicle?.d??(Math.floor(i/3)+(i%3)*.31)*total/(bike?28:20)+t*(bike?4.3:5.6)
 const a=sample(distance-.24),b=sample(distance+.24),p=sample(distance)
 return {x:p[0],y:p[1],z:p[2],angle:Math.atan2(a[2]-b[2],b[0]-a[0])}
}

// Simulated 26-second cycle. Both the lenses and vehicle controllers use this clock.
export function phase(side,t){
 const sec=(t+(side<0?13:0))%26
 return sec<10?0:sec<23?2:1
}
export function controller(){
 const fleet=[]
 for(const bike of [false,true])for(let i=0;i<(bike?84:60);i++){
  const path=paths[+bike][i%3],side=i%3?1:-1
  const cruise=bike?4.3:5.6
  const d=(Math.floor(i/3)+(i%3)*.31)*path.total/(bike?28:20)
  fleet.push({bike,i,side,path,cruise,d,speed:cruise})
 }
 let now=0
 function tick(t,dt){
  const lanes=[[],[],[],[]]
  for(const v of fleet){
   const [x,,z]=v.path.sample(v.d)
   v.gap=74-v.side*x
   v.limit=Infinity
   if(Math.abs(z)<3.85&&v.gap>-3&&v.gap<70){
    lanes[+v.bike*2+(v.side>0?1:0)].push(v)
   }
  }
  for(const lane of lanes){
   let front=-Infinity
   for(const v of lane.sort((a,b)=>a.gap-b.gap)){
    if(v.gap>=-1e-6&&phase(v.side,t)!==2)v.limit=v.gap
    v.limit=Math.min(v.limit,v.gap-front-(v.bike?.89:1.48))
    front=v.gap
   }
  }
  for(const v of fleet){
   const available=Math.max(0,v.limit)
   v.speed=Math.min(v.cruise,v.speed+dt*3.5,Math.sqrt(7*available),available/dt)
   v.d=(v.d+dt*v.speed)%v.path.total
  }
 }
 return t=>{
  now=Math.max(now,t-2);while(now<t){const dt=Math.min(.05,t-now);now+=dt;tick(now,dt)}
  return fleet
 }
}
