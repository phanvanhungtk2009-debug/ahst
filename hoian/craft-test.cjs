// Render on demand so all four steps are testable even with a software GPU.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const base=process.argv[2]||'http://localhost:8711/hoian/'
 const prefix=process.argv[3]
 try{
  const p=await b.newPage({viewport:{width:1040,height:735},hasTouch:true}),errors=[]
  p.setDefaultTimeout(120000)
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  p.on('console',m=>{if(m.type()==='error'){console.error(m.text().slice(0,500));errors.push(m.text())}})
  await p.addInitScript(()=>{
   const q=[];let t=3000
   window.requestAnimationFrame=f=>q.push(f)
   window.step=(dt=16)=>{t+=dt;q.splice(0).forEach(f=>f(t))}
  })
  const draw=(dt=16)=>p.evaluate(dt=>window.step(dt),dt)
  const click=s=>p.evaluate(s=>document.querySelector(s).click(),s)
  const snap=async name=>{
   if(prefix)await p.screenshot({path:prefix+name+'.jpg',quality:95})
   assert.deepEqual(errors,[])
  }
  const resize=(width,height)=>p.setViewportSize({width,height})
  const slider=v=>p.evaluate(v=>{
   const r=document.getElementById('finishStep');r.value=v;r.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('change'))
  },v)
  for(const [i,key] of ['lam-den-long','may-ao-dai','pha-ca-phe'].entries()){
   await p.goto(base+'#'+key,{waitUntil:'load'})
   await p.waitForSelector('#craft[open]',{state:'attached',timeout:20000})
   await draw();await draw()
   await snap(i+'-0')
   for(let j=0;j<4;j++){
    assert.match(await p.textContent('#stageLabel'),new RegExp('Bước '+(j+1)))
    if(i===1&&j===0||i===0&&j===2||i===2&&j===1)await click('#swatches button:nth-child(2)')
    if(j===1){
     await slider(65);await draw();await snap(i+'-half')
     await slider(100);await draw()
    }else{
     await click('#work');await draw()
     if(i===2&&j===3){await draw(2850);await snap('drip')}
     await draw(6000)
    }
   }
   assert.equal(await p.textContent('#stageLabel'),'Hoàn tất')
   await snap(i+'-4')
   const wait=p.waitForEvent('download')
   await click('#saveWork')
   assert.equal((await wait).suggestedFilename(),'Hoi-An-'+key+'.jpg')
   await click('#again')
   assert.equal(await p.inputValue('#finishStep'),'0')
   await resize(320,620)
   const range=await p.locator('#finishStep').boundingBox()
   await p.touchscreen.tap(range.x+range.width-3,range.y+range.height/2)
   assert.equal(await p.textContent('#stageLabel'),'Bước 2 / 4')
   await slider(75);await draw()
   assert.ok(await p.evaluate(()=>document.querySelector('#swatches button:last-child').getBoundingClientRect().right<=innerWidth))
   await snap(i+'-mobile')
   await resize(672,352);await draw();await snap(i+'-wide')
   if(i===0)await p.keyboard.press('Escape')
   else await click('#backShop')
   assert.equal(await p.locator('#craft').count(),1)
   assert.ok(await p.isVisible('#shopping')&&!await p.isVisible('#craft'))
   await click('#make');assert.ok(await p.isVisible('#craft'));await click('#backShop')
   await resize(1040,735)
   console.log(key,'passed')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
