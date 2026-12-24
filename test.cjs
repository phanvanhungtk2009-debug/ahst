const {chromium}=require('playwright');
(async()=>{let b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:920,height:620}})
p.setDefaultTimeout(60000)
p.on('pageerror',e=>console.log(e.message.slice(0,200)))
await p.goto(process.argv[2]||'http://localhost:8082')
for(let i of [3,1,2,0]){
 await p.locator('#routes button').nth(i).click()
 if(i===1||i===2)await p.click('#go')
 await p.click(i===2?'#water':'#fire')
 await p.waitForTimeout(1100)
 await p.screenshot({path:'/tmp/view'+i+'.jpg'})
}
await b.close()})()
