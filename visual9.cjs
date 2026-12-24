const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:900,height:550}})
 p.on('pageerror',e=>console.log(e.stack.slice(0,350)))
 p.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,500))})
 await p.addInitScript(()=>{window.sounds=[];window.Audio=class extends Audio{constructor(src){super(src);sounds.push(this)}}})
 await p.goto(process.argv[2]||'http://localhost:8098',{timeout:150000,waitUntil:'commit'})
 await p.waitForFunction(()=>document.querySelector('canvas'),null,{timeout:150000})
for(let i=0;i<5;i++){
 await p.evaluate(async i=>{for(let n of [0,4,5,1,3].slice(i,i+1))while(n--)document.querySelector('#next').click();await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))},i)
 let data=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.94))
 require('fs').writeFileSync('/tmp/dn9'+i+'.jpg',Buffer.from(data.split(',')[1],'base64'))
}
await b.close()})()
