const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:390,height:790}}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,350))})
 await p.addInitScript(()=>{window.tracks=[];window.Audio=class extends Audio{constructor(src){super(src);tracks.push(this)}};const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8597/hoian/',{timeout:160000})
 for(const id of ['house','upper','balcony']){
  await p.locator('#'+id).click({timeout:120000})
 }
 await p.evaluate(()=>window.step())
 assert.equal(await p.locator('#balcony').getAttribute('aria-pressed'),'true')
 await p.screenshot({path:'/tmp/ha9-phone.jpg',quality:90,timeout:150000})
 const dl=p.waitForEvent('download',{timeout:150000})
 await p.locator('#snapshot').click({timeout:120000})
 const file=await dl
 await file.saveAs('/tmp/ha9-photo.jpg')
 assert.equal(errors.length,0,errors.join())
 console.log('Mobile two-storey home and photo OK')
 }finally{await b.close()}
})()
