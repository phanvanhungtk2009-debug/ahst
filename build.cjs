const fs=require('fs'),js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('</html>',()=>'<!--'+fs.readFileSync('LICENSES.txt','utf8')+'--> </html>').replace('CODE',()=>js.replace('"MODEL"',()=>'"data:model/gltf-binary;base64,'+fs.readFileSync('bridge.glb').toString('base64')+'"')))

fs.mkdirSync("public",{recursive:true});fs.copyFileSync("index.html","public/index.html")
