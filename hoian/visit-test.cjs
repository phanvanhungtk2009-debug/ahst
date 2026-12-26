// Run against a local build or a deployed /hoian/ URL. Render on demand
// so a slow software GPU can still exercise the touch UI deterministically.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const url=process.argv[2]||'http://localhost:8711/hoian/'
 try{
  const p=await browser.newPage({viewport:{width:375,height:790},hasTouch:true})
  const errors=[]
  p.setDefaultTimeout(220000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
  await p.addInitScript(()=>{
   const q=[]
   window.requestAnimationFrame=f=>q.push(f)
   window.step=()=>q.splice(0).forEach(f=>f(5310))
  })
  await p.goto(url)
  const shot=async name=>{
   await p.evaluate(()=>window.step())
   if(process.argv[3])await p.screenshot({path:process.argv[3]+'-'+name+'.jpg',quality:96})
   console.log(name)
  }
  const fits=()=>p.evaluate(()=>{
   const controls=document.querySelectorAll('#shopsBtn,#sourceBtn,#shopping button,#trips button,#perspective,#stick,#locate,aside,.extras,header a,#guide,#ask,#snapshot')
   const rects=Array.from(controls).filter(b=>b.offsetWidth).map(b=>b.getBoundingClientRect())
   return rects.every((r,i)=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&!rects.slice(i+1).some(t=>r.left<t.right&&r.right>t.left&&r.top<t.bottom&&r.bottom>t.top))
  })
  for(const [width,height] of [[320,690],[390,844],[680,915],[844,390],[1080,680],[375,790]]){
   await p.setViewportSize({width,height})
   assert(await fits(),'Home controls overlap at '+width)
  }
  await p.tap('#shopsBtn')
  for(const [i,key] of ['den-long','tiem-may','ca-phe'].entries()){
   await p.tap('[data-shop="'+key+'"]')
   assert.equal(await p.locator('#perspective').inputValue(),String(21+i))
   assert(await fits(),'Shop controls overlap at '+key)
   if(i<2){
    for(const n of [3,4,1,2]){
     await p.tap('#samples button:nth-child('+n+')')
     assert.equal(await p.locator('#samples button[aria-pressed=true]').count(),1)
     assert.equal(await p.locator('#samples button:nth-child('+n+')').getAttribute('aria-pressed'),'true')
    }
    await shot(key)
    await p.tap('#free')
    assert(await p.isVisible('#stick'))
    assert(await fits(),'Walking controls overlap at '+key)
    await p.keyboard.press('Escape')
    await p.tap('#nextShop')
   }else{
    await p.tap('#sit')
    assert.equal(await p.textContent('#sit'),'Đứng dậy')
    await shot('sit')
    await p.tap('#sit')
    assert.equal(await p.textContent('#sit'),'Ngồi ngắm phố')
    await p.tap('#toStreet')
    assert(await p.isVisible('#stick'))
    assert(!await p.isVisible('#shopping'))
    await p.keyboard.press('Escape')
   }
  }
  await p.tap('#mapbtn')
  await p.tap('#places button:last-child')
  assert.match(await p.textContent('#note'),/tiệm may/)
  await p.tap('#visit')
  assert(await p.isVisible('#stick'))
  await p.keyboard.press('Escape')
  for(const [i,key] of ['den-long','tiem-may','ca-phe'].entries()){
   await p.evaluate(key=>location.hash=key,key)
   await p.waitForFunction(v=>document.getElementById('perspective').value===v,String(i+21),{polling:125})
   assert(await p.isVisible('#shopping'))
  }
  assert.deepEqual(errors,[])
  console.log('Touch, swatches, chair, doors, map, mobile and hashes OK')
 }finally{await browser.close()}
})()
