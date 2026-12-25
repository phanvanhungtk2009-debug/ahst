// Rebuild inferred courtyard planting after an OSM refresh. Node only.
const fs=require('node:fs'),path=require('node:path')
const code=require('esbuild').buildSync({stdin:{contents:"export {floorAt} from './free';export {roads} from './itinerary'",resolveDir:__dirname},bundle:true,write:false,format:'cjs'}).outputFiles[0].text
const {floorAt,roads}=Function('module',code+';return module.exports')({exports:{}})
const rows=[]
let seed=91871
const random=()=> (seed=seed*16807%2147483647)/2147483647
function dist(x,z,ax,az,bx,bz){
 const a=bx-ax,b=bz-az,t=Math.max(0,Math.min(1,((x-ax)*a+(z-az)*b)/(a*a+b*b||1)))
 return Math.hypot(x-ax-a*t,z-az-b*t)
}
const lines=roads.flatMap(([,,width,,p])=>p.slice(1).map((a,i)=>[...a,...p[i],width*.5+1.53]))
for(let i=0;i<4100;i++){
 const x=Number((-210+860*random()).toFixed(2)),z=Number((-147+349*random()).toFixed(2))
 // Protect the principal sightlines and the hand-built elements.
 if(x>-38&&x<92&&z>-24&&z<110||x>87&&x<175&&z>-26&&z<1||
    x>78&&x<210&&z>43&&z<107||x>275&&x<378&&z>83&&z<125||
    x>478&&x<508&&z>-70&&z<-33||x>531&&x<610&&z>-70&&z<-20)continue
 if(rows.some(([u,v])=>Math.hypot(x-u,z-v)<8.1))continue
 if([[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>floorAt(x+u*1.2,z+v*1.2)!==1.22))continue
 if(lines.some(([a,b,c,d,l])=>dist(x,z,a,b,c,d)<l))continue
 rows.push([x,z])
}
const file=path.join(__dirname,'gardens.json'),out=JSON.stringify(rows)+'\n'
if(process.argv.includes('--check'))require('node:assert/strict').equal(fs.readFileSync(file,'utf8'),out)
else fs.writeFileSync(file,out)
console.log(rows.length,'courtyard and riverbank trees')
