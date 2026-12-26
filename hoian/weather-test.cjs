// Pass the base URL with the trailing slash. Sample the roadway twice with
// the exact same animation time and viewpoint to isolate the wet layer.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:800,height:570},hasTouch:true})
  page.setDefaultTimeout(210000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('Bề mặt ảnh không khả dụng'))errors.push(m.text().slice(0,600))})
  await page.addInitScript(()=>{
   const queue=[]
   window.requestAnimationFrame=f=>queue.push(f)
   window.sampleRoad=()=>{
    queue.splice(0).forEach(f=>f(3000))
    const gl=document.querySelector('body>canvas'),square=document.createElement('canvas')
    square.width=square.height=64
    const ctx=square.getContext('2d')
    ctx.drawImage(gl,gl.width*.35,gl.height*.7,gl.width*.3,gl.height*.25,0,0,64,64)
    return Array.from(ctx.getImageData(0,0,64,64).data)
   }
  })
  await page.goto((process.argv[2]||'http://localhost:8711/hoian/')+'#sau-mua')
  const wet=page.getByRole('checkbox',{name:'Sau mưa'})
  assert(await wet.isChecked())
  const view=page.locator('#perspective')
  assert.equal(await view.inputValue(),'13')
  assert.equal(await page.textContent('aside [aria-pressed=true]'),'Hoàng hôn')
  const rain=await page.evaluate(()=>window.sampleRoad())
  await wet.uncheck()
  const dry=await page.evaluate(()=>window.sampleRoad())
  assert.equal(await view.inputValue(),'13')
  assert.deepEqual(errors,[])
  const diff=rain.reduce((v,c,i)=>v+Math.abs(c-dry[i]),0)/(64*64*3)
  assert(diff>5,'Too little change on the road, mean difference '+diff)
  for(const [width,height] of [[320,690],[375,810],[390,810],[580,910],[844,390],[1080,676]]){
   await page.setViewportSize({width,height})
   const overlap=await page.evaluate(()=>{
    const nodes=Array.from(document.querySelectorAll('header a,header button,aside button,.weather')).filter(el=>el.offsetWidth)
    const rects=nodes.map(n=>n.getBoundingClientRect())
    return rects.some((r,i)=>r.left<0||r.right>innerWidth||rects.slice(i+1).some(q=>r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top))
   })
   assert(!overlap,'Header collision at '+width)
   await wet.tap()
   assert(await wet.isChecked())
   await wet.tap()
   assert(!await wet.isChecked())
  }
  for(const [hash,value] of [['mai-ngoi','11'],['hoa-giay','7'],['ao-dai','18'],['quat-lua','20'],['kiet-tran-phu','19'],['tan-ky','8'],['pho-ven-song','10'],['ban-cong-trang','9'],['sau-mua','13']]){
   await page.evaluate(h=>location.hash=h,hash)
   await page.waitForFunction(v=>document.getElementById('perspective').value===v,value,{polling:200})
   assert.equal(await wet.isChecked(),value==='13')
   await page.tap('#free')
   assert(await page.isVisible('#stick'))
   await page.keyboard.press('Escape')
   assert.equal(await view.inputValue(),value)
  }
  await page.evaluate(()=>location.hash='mua-pho-co')
  const shower=page.getByRole('checkbox',{name:'Mưa rơi'})
  await page.waitForFunction(()=>document.getElementById('shower').checked,null,{polling:125})
  assert(await wet.isChecked())
  await shower.uncheck()
  assert(await wet.isChecked())
  await shower.check()
  await wet.uncheck()
  assert(!await shower.isChecked())
  assert.deepEqual(errors,[])
  console.log('Wet / dry difference',diff.toFixed(2),'RGB levels. Six layouts, touch and nine deep links passed')
 }finally{await browser.close()}
})()
