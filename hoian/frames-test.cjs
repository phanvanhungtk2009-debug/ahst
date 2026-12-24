const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:1024,height:650}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.addInitScript(()=>{window.tracks=[];window.Audio=class extends Audio{constructor(src){super(src);tracks.push(this)}};const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8497/hoian/',{timeout:160000})
 for(const i of process.argv.slice(2).map(Number)){
  const portrait=i===3||i===7
  await p.setViewportSize(portrait?{width:610,height:780}:{width:1024,height:650})
  await p.evaluate(i=>{
   const sel=document.querySelector('#perspective')
   sel.selectedIndex=1+i%7;sel.dispatchEvent(new Event('change'));window.step()
   if(i!==7)document.querySelector('canvas').dispatchEvent(new MouseEvent('dblclick'))
  },i)
  await p.screenshot({path:'/tmp/pho-'+i+'.jpg',quality:95,timeout:160000})
  console.log(i,errors);assert.equal(errors.length,0)
 }
 }finally{await b.close()}
})()
