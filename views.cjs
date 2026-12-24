const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:840,height:510}})
 p.on('pageerror',e=>console.log(e.stack.slice(0,350)))
 await p.addInitScript(()=>{window.sounds=[];window.Audio=class extends Audio{constructor(src){super(src);sounds.push(this)}}})
 await p.goto(process.argv[2]||'http://localhost:8094')
 await p.waitForTimeout(900)
for(let i=0;i<5;i++){
 await p.evaluate(async i=>{if(i)document.querySelector('#next').click();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))},i)
 let data=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.94))
 require('fs').writeFileSync('/tmp/cau'+i+'.jpg',Buffer.from(data.split(',')[1],'base64'))
}
await b.close()})()
