// Two straight lanes connected by semicircles. Distance in metres.
const radius=1.63, straight=40, half=straight+Math.PI*radius
export const lap=2*half
export function ridePose(distance){
 const s=(distance%lap+lap)%lap,side=s<half?1:-1,u=s%half
 const bend=Math.max(0,(u-straight)/radius)
 const x=side*(-20+Math.min(straight,u)+radius*Math.sin(bend))
 const z=8.49-side*radius*Math.cos(bend),a=.414
 return {x:106+x*Math.cos(a)-z*Math.sin(a),z:64+x*Math.sin(a)+z*Math.cos(a),heading:a+bend+(side<0?Math.PI:0)}
}
