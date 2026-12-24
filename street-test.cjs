const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:940,height:620}})
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,800))})
 await p.goto(process.argv[2]||'http://localhost:8095')
 for(const i of [1,2,0]){
 if(!i)await p.setViewportSize({width:390,height:844})
 await p.evaluate(async i=>{
  document.querySelectorAll('#routes button')[i].click()
  let input=document.querySelector('#hour');input.value=i===1?1:0;input.dispatchEvent(new Event('input'))
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))},i)
 await p.screenshot({path:'/tmp/street'+i+'.jpg',timeout:60000})
 }
 }finally{await b.close()}
})()
