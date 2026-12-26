const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const url=process.argv[2]||'http://localhost:8711/hoian/'
 const prefix=process.argv[3]
 try{
  const p=await b.newPage({viewport:{width:375,height:784},hasTouch:true})
  p.setDefaultTimeout(220000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
  await p.addInitScript(()=>{const q=[];window.requestAnimationFrame=f=>q.push(f);window.step=()=>q.splice(0).forEach(f=>f(1530))})
  await p.goto(url)
  const draw=()=>p.evaluate(()=>window.step())
  const snap=async label=>{
   await draw()
   if(prefix)await p.screenshot({path:prefix+label+'.jpg',quality:96})
   assert.deepEqual(errors,[])
   console.log(label)
  }
  const fit=async selector=>{
   const fit=await p.evaluate(s=>{
    const boxes=Array.from(document.querySelectorAll(s)).filter(b=>b.offsetWidth).map(el=>({name:el.id||el.title,r:el.getBoundingClientRect()}))
    return boxes.filter(({r},k)=>r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight||boxes.slice(0,k).some(({r:t})=>r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top)).map(b=>b.name)
   },selector)
   assert.deepEqual(fit,[],'Controls at '+JSON.stringify(p.viewportSize())+' '+fit)
  }
  const enter=async (shop,variants)=>{
   await p.tap('#shopsBtn')
   await p.tap('[data-shop="'+shop+'"]')
   await p.tap('#make')
   for(const n of variants){
    await p.tap('#swatches button:nth-child('+(n+1)+')')
    await p.evaluate(()=>{
     const slider=document.getElementById('finishStep')
     slider.value=100;slider.dispatchEvent(new Event('change'))
    })
   }
   await p.tap('#tryOn')
   assert(await p.isVisible('#portrait'))
  }
  await p.evaluate(()=>location.hash='ao-dai-chua-cau')
  await p.waitForSelector('#portrait[open]')
  assert.equal(await p.inputValue('#backdrop'),'4')
  assert.equal(await p.locator('#dressPaint button').count(),6)
  assert.equal(await p.getAttribute('#portrait','data-gown'),'5000')
  await p.tap('#focusLens')
  assert.equal(await p.getAttribute('#focusLens','aria-pressed'),'true')
  await fit('#portrait button,#portrait select')
  await p.tap('#focusLens')
  await p.tap('#leavePhoto')
  assert.equal(await p.inputValue('#perspective'),'26')
  assert.equal(await p.textContent('aside [aria-pressed=true]'),'Ngày')
  await p.tap('#wear')
  await p.selectOption('#backdrop','0')
  await p.tap('#leavePhoto')
  await enter('tiem-may',[1,1,1,1])
  assert.equal(await p.getAttribute('#portrait','data-gown'),'1111')
  await p.keyboard.press('Escape')
  assert(await p.isVisible('#shopping'))
  await p.tap('#toStreet')
  await p.keyboard.press('Escape')
  await enter('den-long',[1,3,1,0])
  const check=async()=>{
   assert.equal(await p.getAttribute('#portrait','data-gown'),'1111')
   assert.equal(await p.getAttribute('#portrait','data-lantern'),'1310')
  }
  await check()
  for(const [width,height] of [[320,645],[375,820],[430,830],[768,990],[670,354],[870,424],[1060,686]]){
   await p.setViewportSize({width,height})
   await fit('#portrait button,#portrait select')
  }
  await p.tap('#hat');await p.tap('#carry');await p.tap('#pose')
  assert.equal(await p.getAttribute('#portrait','data-pose'),'1')
  assert.equal(await p.getAttribute('#carry','aria-pressed'),'false')
  await p.tap('#carry')
  await p.selectOption('#backdrop','2')
  await snap('custom')
  const pending=p.waitForEvent('download')
  await p.tap('#shutter')
  const download=await pending
  assert.match(download.suggestedFilename(),/^Dang-pho-Hoi-.*\.jpg$/)
  const jpg=fs.readFileSync(await download.path())
  assert.equal(jpg.readUInt16BE(0),0xffd8);assert(jpg.length>15000)
  if(prefix)await download.saveAs(prefix+'download.jpg')
  await p.tap('#leavePhoto')
  assert(await p.isVisible('#shopping'))
  await p.tap('#toStreet');await p.keyboard.press('Escape')
  await p.evaluate(()=>location.hash='cho-dem-nguyen-hoang')
  await p.waitForFunction(()=>document.getElementById('perspective').value==='24',null,{polling:100})
  await p.tap('#free')
  assert(await p.isVisible('#stick'))
  await p.keyboard.press('Escape')
  await p.tap('#wear')
  await check()
  await p.tap('#leavePhoto')
  await p.tap('#marketBtn')
  assert.equal(await p.textContent('aside [aria-pressed=true]'),'Đêm')
  await snap('market')
  assert.deepEqual(errors,[])
  console.log('Wardrobe, carry, pose, seven sizes, craft transfer, JPEG, return and market OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
