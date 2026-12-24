const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:920,height:585}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.addInitScript(()=>{window.tracks=[];window.Audio=class extends Audio{constructor(src){super(src);tracks.push(this)}};const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8597/hoian/',{timeout:160000})
 for(const i of process.argv.slice(2)){
  const id=i==='mobile'?'upper':i
  if(i==='mobile')await p.setViewportSize({width:390,height:790})
  await p.evaluate(id=>{
   const click=sel=>document.querySelector(sel).click()
   if(id==='portrait')click('#spots button:nth-child(7)')
   else if(id==='street')click('#spots button:nth-child(2)')
   else if(id==='dusk'){click('aside button:nth-child(2)');click('#balcony')}
   else if(id==='exit')click('#house')
   else if(id!=='start'){
    if(document.querySelector('#levels').hidden)click('#house')
    click('#'+id)
   }
   window.step()
  },id)
  await p.screenshot({path:'/tmp/ha9-'+i+'.jpg',quality:92,timeout:160000})
  if(!['start','street','exit','portrait'].includes(id))assert(await p.locator('#levels').isVisible())
  if(id==='exit')assert(await p.locator('#spots').isVisible())
  console.log(i,errors);assert.equal(errors.length,0)
 }
 }finally{await b.close()}
})()
