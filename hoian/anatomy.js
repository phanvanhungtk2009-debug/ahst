import * as T from 'three'

// Rings from chin to crown. Each ring has separate front, back and cheek radii.
// The shallow eye sockets meet a raised bridge of the nose.
export function headGeometry(){
 const rows=[
  [.695,.073,.04,.012],[.706,.088,.001,.041],[.721,.096,-.043,.06],
  [.744,.102,-.076,.073],[.764,.105,-.097,.084],[.782,.106,-.111,.09],
  [.798,.107,-.119,.094],[.813,.106,-.121,.096],[.826,.102,-.121,.097],
  [.837,.102,-.12,.099],[.85,.105,-.115,.099],[.87,.103,-.109,.096],
  [.893,.096,-.1,.091],[.92,.078,-.084,.077],[.939,.054,-.067,.061],
  [.954,.02,-.042,.033],[.959,-.009,-.011,.001]
 ]
 const vertices=[],faces=[],n=28
 for(const [i,[y,front,back,r]] of rows.entries()){
  for(let k=0;k<n;k++){
   const a=k*2*Math.PI/n,z=r*Math.sin(a),c=Math.cos(a)
   let x=(front+back)/2+(front-back)*.5*c
   if(c>0){
    x+=.011*Math.exp(-((Math.abs(z)-.043)**2/.00079+(y-.8)**2/.00035))
    x+=.022*Math.exp(-(z*z/.00028+(y-.789)**2/.001))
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
// Two-link gait. The swing ankle rises and the supporting shoe stays level.
export function stride(t,side){
 const phase=t+(side<0?Math.PI:0),forward=.286*Math.sin(phase)
 const swing=Math.max(0,Math.cos(phase))
 const drop=.791-.104*swing*swing
 const knee=Math.acos(Math.min(1,Math.hypot(forward,drop)/.811))
 const hip=Math.atan2(forward,drop)+knee
 return [hip,-2*knee,knee-Math.atan2(forward,drop)-.26*swing]
}
