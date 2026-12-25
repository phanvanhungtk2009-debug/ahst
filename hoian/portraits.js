import * as T from 'three'

function grid(n,m,point){
 const xyz=[],index=[]
 for(let i=0;i<=m;i++)for(let j=0;j<n;j++){
  xyz.push(...point(i/m,j*2*Math.PI/n))
  const a=i*n+j,b=i*n+(j+1)%n
  if(i)index.push(a-n,a,b-n,b-n,a,b)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

// Hairline follows the brow, dips over the temples and falls to the nape.
// The longer styles have a separate tapered curtain, free of the collar.
export function hairCap(style){
 return grid(32,11,(t,a)=>{
  const u=Math.cos(a),v=Math.sin(a)
  const temple=.5+.5*Math.tanh((u-.4)*8)
  const fringe=.875+.019*Math.sin(2*a+style)+.005*Math.cos(9*a)
  const y0=.741+.067*u+temple*(fringe-.805)
  const y=y0+(.987-y0)*Math.sin(t*1.57)
  const d=(y-.843)/.145
  const ripple=1+.024*Math.cos(a*11+2*t)+.01*Math.sin(19*a-4*t)
  const w=Math.sqrt(Math.max(.0001,1-d*d))*ripple
  return [.006+.133*w*u-.01*t,y,.113*w*v-.014*t*style]
 })
}
export function longHair(){
 return grid(22,13,(t,a)=>{
  const w=.91+.075*Math.sin(7*a+2*t)+.032*Math.sin(12*a-3*t)
  const s=.69+.31*Math.sin(t*2.46)
  return [-.154+.083*t+.064*w*Math.cos(a)*s+.012*Math.sin(8*t),
   .391+.47*t+.04*Math.sin(5*a)*(1-t)**5,.13*w*s*Math.sin(a)+.02*Math.cos(t*6)]
 })
}

// A shirt has a wider shoulder line than waist and an asymmetric front
// and back. On the áo dài the two panels drape around the legs.
export function tailoringMesh(dress){
 const rows=dress?
  [[-.67,.226,.129],[-.648,.226,.13],[-.47,.223,.126],[-.306,.214,.122],[-.138,.202,.133],[.01,.177,.13],[.115,.155,.112],[.217,.132,.095],[.315,.142,.116],[.388,.16,.132],[.444,.163,.131],[.5,.188,.109],[.55,.177,.098],[.581,.116,.079],[.609,.068,.059],[.649,.063,.059]]:
  [[-.04,.198,.138],[-.012,.199,.144],[.05,.19,.14],[.16,.185,.139],[.245,.186,.135],[.36,.205,.146],[.454,.213,.144],[.53,.214,.119],[.564,.201,.104],[.593,.126,.086],[.614,.083,.076],[.623,.075,.068]]
 return grid(32,rows.length-1,(t,a)=>{
  const [y,w,d]=rows[Math.round(t*(rows.length-1))]
  const loose=dress?1-T.MathUtils.smoothstep(y,-.636,.16):.41
  const wave=.006*Math.sin(a*9+y*3)+loose*(.009*Math.cos(a*7-y*2.4)+.008*Math.sin(a*13+y*4))
  const split=dress?.298*loose*Math.pow(Math.abs(Math.sin(a)),32):0
  return [(d+wave+(dress?.059*loose:.013))*Math.cos(a)+.012*Math.sin(5*y)-.013*loose,y+split+.004*Math.cos(a*3),(w+wave)*Math.sin(a)]
 })
}
export function shoe(){
 return grid(18,6,(t,a)=>{
  const [y,w,d,offset]=[[-.061,.055,.117,.045],[-.05,.063,.128,.047],[-.034,.065,.132,.048],[-.007,.06,.117,.041],[.011,.054,.089,.015],[.036,.049,.064,-.004],[.061,.039,.044,-.005]][Math.round(t*6)]
  return [offset+d*Math.cos(a),y,w*Math.sin(a)]
 })
}
