const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:760,height:500}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.addInitScript(()=>{window.tracks=[];window.Audio=class extends Audio{constructor(src){super(src);tracks.push(this)}};const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8098/hoian/',{timeout:160000})
 for(const [i,ids] of [['streetnight',['nav button:nth-child(2)','#sound']],['river',['nav button:nth-child(3)']],['bridge',['nav button']],['walk',['#walk']],['boat',['#boat']],['flower',['#float','#send']],['day',['#exit','nav button','aside button']],['street',['nav button:nth-child(2)']],['fly',['#fly']],['mobile',['#boat','#float','#send']]]){
  if(i==='mobile'){await p.setViewportSize({width:390,height:790});await p.waitForTimeout(450)}
  await p.evaluate(ids=>{ids.forEach(id=>document.querySelector(id).click());window.step()},ids)
  if(i==='mobile')assert.match(await p.locator('#hint').textContent(),/thứ 2/)
  if(i==='flower')assert.match(await p.locator('#hint').textContent(),/thứ 1/)
  await p.screenshot({path:'/tmp/ha4-'+i+'.jpg',timeout:160000})
  if(i==='streetnight')assert(await p.evaluate(()=>tracks.length===2&&tracks.every(a=>a.currentTime>0&&!a.paused)))
  console.log(i,errors)
  assert.equal(errors.length,0)
 }
 }finally{await b.close()}
})()
