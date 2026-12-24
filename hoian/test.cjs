const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:800,height:510}})
 p.on('pageerror',e=>console.log(e.message))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,550))})
 await p.addInitScript(()=>{const queue=[];window.requestAnimationFrame=f=>queue.push(f);window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))})
 await p.goto('http://localhost:8098/hoian/',{timeout:160000})
 for(let i=0;i<6;i++){
 await p.evaluate(i=>{document.querySelectorAll('nav button')[[0,1,2,0,1,2][i]].click();document.querySelectorAll('aside button')[[2,2,2,0,0,1][i]].click()},i)
 await p.evaluate(()=>window.step())
 await p.screenshot({path:'/tmp/finalha02'+i+'.jpg',timeout:160000})
 }
 await b.close()
})()
