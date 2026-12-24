// Run after build.cjs, from project root.
const fs=require('fs')
const maps={}
for(const file of fs.readdirSync('hoian/textures')){
 if(file.endsWith('.jpg'))maps[file.slice(0,-4)]='data:image/jpeg;base64,'+fs.readFileSync('hoian/textures/'+file).toString('base64')
}
const ref='data:image/png;base64,'+fs.readFileSync('hoian/bach-dang.png').toString('base64')
const page=fs.readFileSync('public/hoian/index.html','utf8').replace('data-source="/hoian/bach-dang.png"',()=> 'data-source="'+ref+'"').replace('href="/"','href="https://danang-dragon-3d.vercel.app/"')
fs.writeFileSync(process.argv[2]||'HoiAn-1.2.html',page.replace('<script>',()=>'<script>window.hoiAnMaps='+JSON.stringify(maps)+';<\/script><script>'))
