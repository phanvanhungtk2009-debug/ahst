const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:840,height:520}})
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,550))})
 await p.goto('http://localhost:8098/hoian/',{timeout:90000})
 for(let i=0;i<4;i++){
 await p.evaluate(i=>document.querySelectorAll('button')[i].click(),i)
 await p.waitForTimeout(600)
 await p.screenshot({path:'/tmp/ha'+i+'.jpg',timeout:90000})
 }
 await b.close()
})()
