import fs from 'node:fs'
import {join,relative,extname} from 'node:path'
const base='dist',target=process.argv[2]||'West Coast Motors.html'
const mime={'.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain;charset=utf-8'}
const assets={}
for(const dir of ['assets','shots','surfaces','cars']){
 for(const entry of fs.readdirSync(join(base,dir),{recursive:true})){
  const path=join(base,dir,entry),ext=extname(path)
  if(!mime[ext])continue
  assets['./'+relative(base,path).replaceAll('\\','/')]='data:'+mime[ext]+';base64,'+fs.readFileSync(path).toString('base64')
 }
}
const css=fs.readFileSync('dist/showroom.css','utf8').replace(/url\(["']?(\.\/assets\/[^"')]+)["']?\)/g,(match,k)=>assets[k]?'url('+assets[k]+')':match)
const js=fs.readFileSync('dist/showroom.js','utf8').replace(/<\/script/gi,'<\\/script')
const html=fs.readFileSync('dist/index.html','utf8').replace(/<link rel="preload".*\n/,'').replace('./assets/icon.svg',assets['./assets/icon.svg']).replace(/<link rel="stylesheet".*/,()=>'<style>'+css+'</style>').replace(/<script src=.*\n/,'').replace('</body>',()=>'<script>window.__WCM='+JSON.stringify(assets)+';window.__WCM.credits=URL.createObjectURL(new Blob(['+JSON.stringify(fs.readFileSync('dist/credits.txt','utf8'))+'],{type:"text/plain;charset=utf-8"}));</script><script>'+js+'</script></body>')
fs.writeFileSync(target,html)
console.log('Offline demo saved',target)
