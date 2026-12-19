import fs from 'node:fs'
import {join,relative,extname} from 'node:path'

// Optional local review copy. Enquiries and quotations still need the live dealer services.
const base='dist',target=process.argv[2]||'West Coast Motors.html'
const mime={'.woff2':'font/woff2','.webp':'image/webp','.svg':'image/svg+xml','.jpg':'image/jpeg'}
const assets={}
for(const dir of ['assets','cars','customers']){
 for(const entry of fs.readdirSync(join(base,dir),{recursive:true})){
  const path=join(base,dir,entry),ext=extname(path)
  if(!mime[ext])continue
  const key='./'+relative(base,path).replaceAll('\\','/')
  assets[key]='data:'+mime[ext]+';base64,'+fs.readFileSync(path).toString('base64')
 }
}
const css=fs.readFileSync('dist/showroom.css','utf8').replace(/url\(["']?(\.\/assets\/[^"')]+)["']?\)/g,(match,k)=>assets[k]?'url('+assets[k]+')':match)
const js=fs.readFileSync('dist/showroom.js','utf8').replace(/<\/script/gi,'<\\/script')
const head=fs.readFileSync('dist/index.html','utf8').split('</head>')[0]
 .replace(/<base[^>]*>|<link rel="(?:stylesheet|preload)"[^>]*>|<script src="[^"]+"[^>]*><\/script>/gi,'')
 .replace('./assets/west-coast-motors.jpg',()=>assets['./assets/west-coast-motors.jpg'])
const file=fs.openSync(target,'w')
try{
 fs.writeSync(file,head+'<style>'+css+'</style></head><body><div id="root"></div><script>window.__WCM={};</script>')
 for(const [key,uri] of Object.entries(assets)){
  fs.writeSync(file,'<script>window.__WCM['+JSON.stringify(key)+']='+JSON.stringify(uri)+'</script>\n')
 }
 fs.writeSync(file,'<script>'+js+'</script></body></html>')
}finally{fs.closeSync(file)}
console.log('Offline review copy saved',target)
