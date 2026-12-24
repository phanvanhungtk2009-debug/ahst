const fs=require('fs');let js=require('esbuild').buildSync({entryPoints:['main.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
for(const k of ["river","water","fire"])js=js.replace(k.toUpperCase()+"_MP3",()=>"data:audio/mpeg;base64,"+fs.readFileSync("audio/"+k+".mp3").toString("base64"))
fs.writeFileSync('index.html',fs.readFileSync('template.html','utf8').replace('</html>',()=>'<!--'+fs.readFileSync('LICENSES.txt','utf8')+'\nMicrosoft Global ML Building Footprints\n'+fs.readFileSync('CDLA-Permissive-2.0.txt','utf8')+'--> </html>').replace('CODE',()=>js.replace('"MODEL"',()=>'"data:model/gltf-binary;base64,'+fs.readFileSync('bridge.glb').toString('base64')+'"')))

fs.mkdirSync("public",{recursive:true});fs.copyFileSync("index.html","public/index.html")
const ha=require('esbuild').buildSync({entryPoints:['hoian/app.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.mkdirSync('public/hoian',{recursive:true})
fs.writeFileSync('public/hoian/index.html',fs.readFileSync('hoian/page.html','utf8').replace('APP_HERE',()=>ha.replace(/HA_GUIDE_([0-7])/g,(_,i)=>'data:audio/mpeg;base64,'+fs.readFileSync('hoian/guide'+i+'.mp3').toString('base64')).replace('HA_TOWN_AUDIO',()=> 'data:audio/mpeg;base64,'+fs.readFileSync('hoian/town.mp3').toString('base64')).replace('HA_ROW_AUDIO',()=> 'data:audio/mpeg;base64,'+fs.readFileSync('hoian/rowing.mp3').toString('base64'))))
fs.cpSync('hoian/textures','public/hoian/textures',{recursive:true})
fs.copyFileSync('hoian/bach-dang.png','public/hoian/bach-dang.png')
