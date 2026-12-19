import fs from 'node:fs'
import {join,relative,extname} from 'node:path'
const base='dist',target=process.argv[2]||'West Coast Motors.html'
const mime={'.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg','.mp4':'video/mp4','.txt':'text/plain;charset=utf-8'}
const assets={},videos=[]
for(const dir of ['assets','shots','films','cars']){
 for(const entry of fs.readdirSync(join(base,dir),{recursive:true})){
  const path=join(base,dir,entry),ext=extname(path)
  if(!mime[ext])continue
  const key='./'+relative(base,path).replaceAll('\\','/')
  if(ext==='.mp4'){videos.push([key,path]);continue}
  assets[key]='data:'+mime[ext]+';base64,'+fs.readFileSync(path).toString('base64')
 }
}
const css=fs.readFileSync('dist/showroom.css','utf8').replace(/url\(["']?(\.\/assets\/[^"')]+)["']?\)/g,(match,k)=>assets[k]?'url('+assets[k]+')':match)
const js=fs.readFileSync('dist/showroom.js','utf8').replace(/<\/script/gi,'<\\/script')
const html=fs.readFileSync('dist/index.html','utf8').replace(/<link rel="preload".*\n/g,'').replace('./assets/west-coast-motors.jpg',assets['./assets/west-coast-motors.jpg']).replace(/<link rel="stylesheet".*/,()=>'<style>'+css+'</style>').replace(/<script src=.*\n/,'').split('</body>')[0]
const file=fs.openSync(target,'w')
try{
 fs.writeSync(file,html+'<script>window.__WCM='+JSON.stringify(assets)+';window.__WCM.credits=URL.createObjectURL(new Blob(['+JSON.stringify(fs.readFileSync('dist/credits.txt','utf8'))+'],{type:"text/plain;charset=utf-8"}));</script>')
 // Decode only the selected film, in small chunks. Safari can seek in the resulting local Blob.
 for(const [key,path] of videos){
  fs.writeSync(file,'<script type="application/octet-stream" id="'+key+'">'+fs.readFileSync(path).toString('base64')+'</script>')
  fs.writeSync(file,`<script>Object.defineProperty(window.__WCM,"${key}",{configurable:true,get(){
   const el=document.getElementById("${key}"),str=el.textContent,parts=[]
   for(let i=0;i<str.length;i+=65536){const bin=atob(str.slice(i,i+65536)),bytes=new Uint8Array(bin.length);for(let j=0;j<bin.length;j++)bytes[j]=bin.charCodeAt(j);parts.push(bytes)}
   const url=URL.createObjectURL(new Blob(parts,{type:"video/mp4"}));el.remove();Object.defineProperty(window.__WCM,"${key}",{value:url});return url
  }})</script>`)
 }
 fs.writeSync(file,'<script>'+js+'</script></body></html>')
}finally{fs.closeSync(file)}
console.log('Offline demo saved',target)
