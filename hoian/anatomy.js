import * as T from 'three'

// Rings from chin to crown. Each ring has separate front, back and cheek radii.
// The shallow eye sockets meet a raised bridge of the nose.
export function headGeometry(){
 const rows=[
  [.695,.073,.04,.012],[.706,.088,.001,.041],[.721,.096,-.043,.06],
  [.737,.098,-.067,.069],[.747,.102,-.082,.076],[.756,.106,-.088,.08],
  [.764,.105,-.097,.084],[.777,.105,-.107,.088],[.782,.106,-.111,.09],[.789,.108,-.117,.092],
  [.798,.107,-.119,.094],[.813,.106,-.121,.096],[.826,.102,-.121,.097],
  [.837,.102,-.12,.099],[.85,.105,-.115,.099],[.87,.103,-.109,.096],
  [.893,.096,-.1,.091],[.92,.078,-.084,.077],[.939,.054,-.067,.061],
  [.954,.02,-.042,.033],[.959,-.009,-.011,.001]
 ]
 // Extra rings resolve the mouth and the lower eyelid at portrait distance.
 for(const h of [.743,.75,.753,.759,.77,.817,.821,.824]){
  const k=rows.findIndex(r=>r[0]>h),a=rows[k-1],b=rows[k]
  rows.splice(k,0,a.map((v,j)=>T.MathUtils.lerp(v,b[j],(h-a[0])/(b[0]-a[0]))))
 }
 const vertices=[],faces=[],n=56
 for(const [i,[y,front,back,r]] of rows.entries()){
  for(let k=0;k<n;k++){
   const phi=k*2*Math.PI/n,a=phi-.43*Math.sin(phi),z=r*Math.sin(a),c=Math.cos(a)
   let x=(front+back)/2+(front-back)*.5*c
   if(c>0){
    const lip=.752+.002*(z/.025)**2
    const mouth=Math.exp(-((z/.025)**2))
    x+=mouth*(.0048*Math.exp(-(((y-lip+.004)/.004)**2))+.0031*Math.exp(-(((y-lip-.004)/.003)**2))-.0013*Math.exp(-(((y-lip)/.002)**2)))
    const socket=((Math.abs(z)-.036)/.021)**2
    x+=.004*Math.exp(-socket-((y-.82)/.006)**2)-.003*Math.exp(-socket-((y-.831)/.011)**2)
    x+=.006*Math.exp(-((Math.abs(z)-.043)**2/.00079+(y-.8)**2/.00035))
    x+=.013*Math.exp(-(z*z/.000161+(y-.81)**2/.00149))
    x+=.019*Math.exp(-(z*z/.000203+(y-.79)**2/.000134))
    x+=.009*Math.exp(-((Math.abs(z)-.013)**2/.000066+(y-.783)**2/.000063))
    x+=.005*Math.exp(-((Math.abs(z)-.037)**2/.00066+(y-.85)**2/.00023))
    x-=.003*Math.exp(-((Math.abs(z)-.044)**2/.00039+(y-.829)**2/.00022))
   }
   vertices.push(x,y,z)
   const p=i*n+k,q=i*n+(k+1)%n
   if(i)faces.push(p-n,p,q-n,q-n,p,q)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setIndex(faces);geometry.computeVertexNormals()
 return geometry
}
// A full gait covers two 48 cm steps at unit scale. The support foot
// travels backwards at exactly the speed of the body, even on a slow frame.
const tau=Math.PI*2
export const gaitPhase=(metres,scale)=>tau*metres/(.96*scale)
export const pelvis=t=>-.073+.043*Math.sin(t)**2
export function stride(t,side){
 const phase=t/tau+(side<0?.5:0)
 const u=2*(phase-Math.floor(phase))
 const swing=Math.max(0,u-1)
 const lift=Math.sin(Math.PI*swing)**2
 // Hermite interpolation matches both velocity and position at heel strike.
 const forward=.24-.48*u+.96*swing*swing*(3-2*swing)
 const drop=.88+pelvis(t)-.0645-.09*lift
 const a=.39,b=.407,r=Math.hypot(forward,drop)
 const hip=Math.atan2(forward,drop)+Math.acos(Math.min(1,(r*r+a*a-b*b)/(2*r*a)))
 const knee=-Math.acos(Math.min(1,(r*r-a*a-b*b)/(2*a*b)))
 return [hip,knee,-hip-knee-.24*lift*Math.sin(Math.PI*1.52*swing)]
}

// Arc length of the quay loop. Its tangent rotates continuously at each end.
const samples=[0],steps=512
for(let n=1;n<=steps;n++){
 const a=tau*(n-.5)/steps
 samples[n]=samples[n-1]+Math.hypot(27*Math.sin(a),1.65*Math.cos(a))*tau/steps
}
export function quayWalk(t){
 const u=t/tau,lap=Math.floor(u),index=(u-lap)*steps,i=Math.floor(index)
 const dist=lap*samples[steps]+samples[i]+(samples[i+1]-samples[i])*(index-i)
 return {u:49+27*Math.cos(t),v:-5.43+1.65*Math.sin(t),dir:Math.atan2(1.65*Math.cos(t),-27*Math.sin(t)),dist}
}
