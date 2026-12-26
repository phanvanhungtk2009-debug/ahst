const es=require('esbuild')
const source=`import {portraitMeshes} from './hoian/posed';import * as T from 'three';import {life} from './hoian/life.js';import {town} from './hoian/town.js'
const scene=new T.Scene();town(scene);life(scene,null,{host:{x:94.35,y:1.245,z:-9.64,yaw:-2.28,scale:.93},talking:true})(0)
scene.updateMatrixWorld(true)
const result=scene.children.map(m=>{
 const g=m.geometry,b=new T.Matrix4(),c=new T.Color()
 if(m.matrixAutoUpdate)m.updateMatrix()
 const pts=g.attributes.position.array.slice()
 if(m.isSkinnedMesh){
  const v=new T.Vector3()
  for(let k=0;k<pts.length/3;k++)m.getVertexPosition(k,v).toArray(pts,3*k)
 }
 const faceColors=g.attributes.color?Array.from({length:g.attributes.position.count/3},(_,i)=>c.fromBufferAttribute(g.attributes.color,i*3).getHexString()):undefined
 return {faceColors,points:Array.from(pts),indices:g.index?Array.from(g.index.array):Array.from({length:g.attributes.position.count},(_,i)=>i),items:Array.from({length:m.count||1},(_,i)=>{
 if(m.isInstancedMesh){m.getMatrixAt(i,b);m.getColorAt(i,c)}else{b.copy(m.matrix);c.copy(m.material.color)}
 return [b.toArray(),c.getHexString()]})}
})
result.push(...portraitMeshes())
require('fs').writeFileSync('/tmp/hoian.json',JSON.stringify(result))`
Function('require',es.buildSync({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,platform:'node',write:false}).outputFiles[0].text)(require)
