const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:850,height:540}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.addInitScript(()=>{window.tracks=[];window.Audio=class extends Audio{constructor(src){super(src);tracks.push(this)}};const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8098/hoian/',{timeout:160000})
 for(const [i,ids] of [['street',['nav button:nth-child(2)','aside button']],['free',['#free']],['map',['#locate','#places button:nth-child(2)','#listen']],['house',['#visit']],['river',['#mapbtn','#places button:nth-child(3)','#visit']],['night',['#free','nav button:nth-child(2)','aside button:nth-child(3)']],['mobile',['#free']]]){
  if(i==='mobile'){await p.setViewportSize({width:390,height:790});await p.waitForTimeout(500)}
  await p.evaluate(ids=>{ids.forEach(id=>document.querySelector(id).click());window.step()},ids)
  await p.screenshot({path:'/tmp/ha5-'+i+'.jpg',timeout:160000})
  if(i==='map')assert(await p.evaluate(()=>tracks.at(-1).currentTime>0))
  if(i==='free'||i==='mobile')assert(await p.locator('#stick').isVisible())
  console.log(i,errors);assert.equal(errors.length,0)
 }
 }finally{await b.close()}
})()
