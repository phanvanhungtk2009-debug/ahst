const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:940,height:610}}),errors=[]
 p.setDefaultTimeout(160000)
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,1800));errors.push(m.text().slice(0,200))}})
 await p.addInitScript(()=>{window.tracks=[];window.Audio=class extends Audio{constructor(src){super(src);tracks.push(this)}};const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8711/hoian/')
 const snap=async name=>{
  await p.evaluate(()=>window.step())
  await p.screenshot({path:'/tmp/ha11-'+name+'.jpg',quality:92})
  console.log(name,errors);assert.equal(errors.length,0)
 }
 await snap('home')
 await p.evaluate(()=>document.getElementById('guide').click())
 for(let i=0;i<8;i++){
  if(i)await p.evaluate(()=>document.getElementById('nextStop').click())
  await p.waitForFunction(()=>tracks.at(-1).currentTime>0&&tracks.at(-1).readyState>=2,null,{polling:80})
  assert.equal(await p.locator('#chapter').evaluate(e=>e.selectedIndex),i)
  if(!i){
   await p.evaluate(()=>document.querySelector('#speak').click())
   assert(await p.evaluate(()=>tracks.at(-1).paused))
   await p.evaluate(()=>document.querySelector('#speak').click())
  }
  if(i===6)await p.evaluate(()=>document.querySelector("#fold").click())
  if([0,1,3,4,5,6].includes(i))await snap('guide'+i)
 }
 await p.evaluate(()=>document.getElementById('nextStop').click())
 assert(await p.locator('#narrator').isHidden())
 assert(await p.evaluate(()=>tracks.at(-1).paused))
 await p.setViewportSize({width:390,height:810})
 await p.evaluate(()=>document.getElementById('guide').click())
 await snap('mobile')
 const dl=p.waitForEvent('download')
 await p.evaluate(()=>document.querySelector('#snapshot').click())
 await (await dl).saveAs('/tmp/ha11-photo.jpg')
 await p.evaluate(()=>document.querySelector('#collection').click())
 assert.equal(await p.locator('#prints img').count(),1)
 await p.evaluate(()=>document.querySelectorAll('#prints button')[4].click())
 assert.equal(await p.locator('#chapter').evaluate(e=>e.selectedIndex),4)
 await p.evaluate(()=>document.querySelector('#endGuide').click())
 await snap('end')
 console.log('8 stops, audio, pause, photo, album and exit OK')
 }finally{await b.close()}
})()
