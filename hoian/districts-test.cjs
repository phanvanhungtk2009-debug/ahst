const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 const out=process.argv[3]||'public/checks'
 fs.mkdirSync(out,{recursive:true})
 try{
  const page=await browser.newPage({viewport:{width:1100,height:670}})
  page.setDefaultTimeout(160000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Bề mặt ảnh không khả dụng'))errors.push(m.text().slice(0,500))})
  await page.addInitScript(()=>{
   const queue=[]
   window.requestAnimationFrame=f=>queue.push(f)
   window.step=()=>queue.splice(0).forEach(f=>f(performance.now()))
  })
  await page.goto((process.argv[2]||'http://localhost:8711/hoian/')+'#chua-cau')
  const selected='#spots [aria-pressed=true]'
  async function check(name,light){
   assert.equal(await page.textContent(selected),name)
   assert.equal(await page.textContent('aside [aria-pressed=true]'),light)
   assert.equal(await page.locator('#spots button').count(),9)
   const visible=await page.locator('#spots button').evaluateAll(all=>all.every(el=>{
    const b=el.getBoundingClientRect()
    return b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&b.height>0
   }))
   assert(visible)
  }
  async function shot(file){
   await page.evaluate(()=>window.step())
   await page.screenshot({path:path.join(out,file+'.jpg'),quality:93})
   assert.deepEqual(errors,[])
   console.log(file,'OK')
  }
  await check('Chùa Cầu','Đêm')
  await shot('chua-cau')
  await page.evaluate(()=>location.hash='tran-phu')
  await page.waitForFunction(()=>document.querySelector('#spots [aria-pressed=true]')?.textContent==='Trần Phú',null,{polling:100})
  await check('Trần Phú','Hoàng hôn')
  await shot('tran-phu')
  for(const name of ['Trần Phú','Chợ Hội An']){
   await page.locator('#spots').getByRole('button',{name,exact:true}).click()
   await check(name,'Hoàng hôn')
   await page.click('#free')
   assert(await page.locator('#stick').isVisible())
   await page.keyboard.down('w')
   await page.evaluate(()=>window.step())
   await page.keyboard.up('w')
   await page.keyboard.press('Escape')
   await check(name,'Hoàng hôn')
  }
  await page.setViewportSize({width:390,height:810})
  await check('Chợ Hội An','Hoàng hôn')
  assert.equal(await page.inputValue('#perspective'),'16')
  await shot('cho-hoi-an-mobile')
  await page.locator('#spots button:last-child').click()
  assert.equal(await page.inputValue('#perspective'),'17')
  await page.click('#boat')
  await page.click('#free')
  assert(await page.locator('#stick').isVisible())
  await page.keyboard.press('Escape')
  assert.equal(await page.inputValue('#perspective'),'17')
  assert.deepEqual(errors,[])
  console.log('Boat to Bạch Đằng and back OK')
 }finally{await browser.close()}
})()
