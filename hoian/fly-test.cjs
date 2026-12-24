const T=require('three'),assert=require('node:assert/strict')
const {experience}=Function('require','module',require('esbuild').buildSync({entryPoints:[__dirname+'/experience.js'],format:'cjs',write:false}).outputFiles[0].text+';return module.exports')(require,{})
class Button extends EventTarget{
 setAttribute(k,v){this[k]=String(v)}
 getAttribute(k){return this[k]}
 click(){this.dispatchEvent(new Event('click'));this.onclick?.()}
}
const buttons={},modes=[0,1,2].map(()=>new Button())
modes.forEach(b=>b.onclick=()=>modes.forEach(m=>m.setAttribute('aria-pressed',m===b)))
global.Audio=class{}
global.document={addEventListener(){},createElement:()=>({getContext:()=>({fillText(){}})}),getElementById:id=>buttons[id]??=new Button(),querySelectorAll:q=>q==='aside button'?modes:[]}
let f=0
const api=experience(new T.Scene(),new T.PerspectiveCamera(),{},null,()=>api.stop(),x=>f=x)
modes[1].click();buttons.fly.click()
for(let n=1;n<=72;n++)api.tick(n*250)
assert(Math.abs(f-.5)<.001)
for(let n=73;n<=140;n++)api.tick(n*250)
assert.equal(f,1);assert.equal(modes[2]['aria-pressed'],'true')
console.log('Flycam sunset passed')
