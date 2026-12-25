const assert=require('node:assert/strict')
const esbuild=require('esbuild')
const source=esbuild.buildSync({entryPoints:[__dirname+'/anatomy.js'],format:'cjs',bundle:true,write:false}).outputFiles[0].text
const {pelvis,stride,gaitPhase,quayWalk}=Function('module',source+';return module.exports')({exports:{}})
const tau=Math.PI*2
// Recover the sole in world coordinates by forward kinematics.
for(const size of [.9,.94,1.006])for(const leg of [1,-1]){
 let anchor=null,lift=0
 for(let i=0;i<=1440;i++){
  const d=.96*size*i/720,t=gaitPhase(d,size)
  const [hip,knee,foot]=stride(t,leg)
  const x=d+size*(.39*Math.sin(hip)+.407*Math.sin(hip+knee))
  const y=size*(.88+pelvis(t)-.39*Math.cos(hip)-.407*Math.cos(hip+knee)-.0645)
  const tilt=hip+knee+foot
  assert(Number.isFinite(x)&&y>=-1e-7)
  lift=Math.max(lift,y)
  if((i+(leg===1?0:360))%720<=360){
   if(anchor===null)anchor=x
   assert(Math.abs(x-anchor)<1e-7 && Math.abs(y)<1e-7 && Math.abs(tilt)<1e-7)
  }else anchor=null
 }
 assert(lift>.079)
}
for(let i=0;i<=1440;i++){
 const a=quayWalk((i-1)*tau/720),b=quayWalk(i*tau/720)
 const chord=Math.hypot(b.u-a.u,b.v-a.v)
 assert(Math.abs(b.dist-a.dist-chord)<.001)
 assert(Math.cos(a.dir-b.dir)>.98)
}
console.log('Stride support, clearance and continuous quay turns passed')
