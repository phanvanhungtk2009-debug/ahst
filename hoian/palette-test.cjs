// Read the visible left lamp in the very first frame after each tap.
// A stale instance buffer can show the old shade after a shadow pass.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:806,height:484}}),errors=[]
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   const queue=[]
   window.requestAnimationFrame=f=>queue.push(f)
   window.step=()=>queue.splice(0).forEach(f=>f(6140))
  })
  await p.goto((process.argv[2]||'http://localhost:8711/hoian/')+'#den-long',{timeout:150000})
  for(const [n,dominant] of [[0,0],[3,1],[1,2]]){
   const rgb=await p.evaluate(n=>{
    document.querySelectorAll('#samples button')[n].click()
    window.step()
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1
    const g=canvas.getContext('2d')
    g.drawImage(document.querySelector('body>canvas'),74,220,40,34,0,0,1,1)
    return Array.from(g.getImageData(0,0,1,1).data.slice(0,3))
   },n)
   assert.deepEqual(errors,[])
   assert.equal(rgb.indexOf(Math.max(...rgb)),dominant,'Wrong sample at '+n+' '+rgb)
   console.log('Silk',n,rgb)
  }
 }finally{await b.close()}
})()
