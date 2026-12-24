const js=require('esbuild').buildSync({entryPoints:['traffic.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {traffic}=Function('module',js+';return module.exports')({exports:{}})
for(let bike of [true,false]){
 let maxStep=0,bridges=new Set()
 for(let i=0;i<3;i++){
  let prev=traffic(i,bike,0)
  for(let n=1;n<6000;n++){
   let p=traffic(i,bike,n/20)
   if(!Number.isFinite(p.angle+p.x+p.z+p.y))throw Error('Invalid position')
   maxStep=Math.max(maxStep,Math.hypot(p.x-prev.x,p.z-prev.z))
   if(Math.abs(p.x)<1&&p.y>6)bridges.add(Math.round(p.z/250))
   prev=p
  }
 }
 console.log({bike,maxStep,bridges})
 if(maxStep>.32||bridges.size!==3)throw Error('Route validation failed')
}
