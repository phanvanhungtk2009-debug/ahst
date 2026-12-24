import * as T from 'three'

// Tileable packed surface. R is height, G is weathering, B is roughness.
// Baked once locally so oblique views can use hardware mip filtering.
export function limewash(){
 const n=512, pixels=new Uint8Array(n*n*4)
 let seed=91
 const values=Float32Array.from({length:n*n},()=> (seed=seed*16807%2147483647)/2147483647)
 const rand=(x,y,f)=>values[(x&(f-1))+n*(y&(f-1))]
 function noise(u,v,f){
  let x=Math.floor(u*f),y=Math.floor(v*f),a=u*f-x,b=v*f-y
  a=a*a*(3-2*a);b=b*b*(3-2*b)
  return (1-b)*((1-a)*rand(x,y,f)+a*rand(x+1,y,f))+b*((1-a)*rand(x,y+1,f)+a*rand(x+1,y+1,f))
 }
 for(let i=0;i<n*n;i++){
  const x=i%n/n,y=Math.floor(i/n)/n
  let c=0
  for(let f=4;f<=256;f*=2)c=c*.8+noise(x,y,f)-.5
  const worn=T.MathUtils.smoothstep(c,.28,.63),pit=values[i]
  pixels[i*4]=Math.round(114+88*pit-87*worn)
  pixels[i*4+1]=Math.round(255*worn)
  pixels[i*4+2]=Math.round(100+82*pit+65*worn)
  pixels[i*4+3]=255
 }
 const tex=new T.DataTexture(pixels,n,n)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=true
 return tex
}
