import {build} from 'esbuild'
import {mkdir,rm,readFile,writeFile,stat,copyFile} from 'node:fs/promises'
import {dirname} from 'node:path'
import {createHash} from 'node:crypto'
import sharp from 'sharp'
import {createElement} from 'react'
import {renderToString} from 'react-dom/server'
import {handovers} from './src/handovers.js'
import {stock,stockChecked} from './src/stock.js'

const site=process.env.WCM_PUBLIC_ORIGIN?new URL(process.env.WCM_PUBLIC_ORIGIN):null
if(site&&(site.protocol!=='https:'||site.search||site.hash||site.username||site.password))throw Error('Expected a public HTTPS site URL')
// GitHub project sites live below a path such as /wcm/. Use it for both React builds.
const basePath=(site?.pathname||'/').replace(/\/+$/,'')+'/'
const publicRoot=site?site.origin+basePath:null
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const template=(await readFile('index.html','utf8')).replace('<base href="/">',()=>'<base href="'+esc(basePath)+'">')
const pages=new Set(), paths=new Set(), covers=new Set()
for(const car of stock){
 if(!/^\d+$/.test(car.id)||pages.has(car.id)||!car.images.length||!car.listing?.endsWith('-'+car.id))throw Error('Invalid listing '+car.id)
 pages.add(car.id)
 for(const path of car.images){
  if(!/^\.\/cars\/[a-zA-Z0-9_\/-]+\.webp$/.test(path)||paths.has(path))throw Error('Invalid gallery image '+path)
  await stat('public/'+path)
  paths.add(path)
 }
 covers.add(car.images[0])
}
for(const {src} of handovers){
 if(!/^\.\/customers\/\d+\.webp$/.test(src)||paths.has(src))throw Error('Invalid handover '+src)
 await stat('public/'+src)
 paths.add(src)
}
await rm('dist',{force:true,recursive:true})
await mkdir('dist/assets',{recursive:true})
await mkdir('work/launch/cache',{recursive:true})
for(const file of ['team-ollie.webp','team-jamie.webp','team-chris.webp','team-alan.webp','dm.woff2','DM-Sans-LICENSE.txt','west-coast.webp','west-coast-motors.jpg','dalry-forecourt.webp','porsche-interior.webp','porsche-exterior.webp']){
 await copyFile('public/assets/'+file,'dist/assets/'+file)
}
sharp.concurrency(1)
const pending=[...paths]
async function convert(){
 while(pending.length){
  const file=pending.shift(),bytes=await readFile('public/'+file)
  const hash=createHash('sha256').update(bytes).digest('hex')
  await mkdir(dirname('dist/'+file),{recursive:true})
  await copyFile('public/'+file,'dist/'+file)
  const wall=file.startsWith('./customers/')
  for(const [kind,width,q] of (wall?[['wall',520,78]]:[['thumbs',240,72],['covers',768,85]])){
   if(kind==='covers'&&!covers.has(file))continue
   const target='dist/'+file.replace(wall?'./customers/':'./cars/',kind+'/'),cache='work/launch/cache/'+hash+'-'+width+'-'+q+'.webp'
   await mkdir(dirname(target),{recursive:true})
   try{await stat(cache)}catch{
    await sharp(bytes).resize({width,withoutEnlargement:true}).webp({quality:q,effort:3}).toFile(cache)
   }
   await copyFile(cache,target)
  }
 }
}
await Promise.all([convert(),convert()])
const settings={bundle:true,external:['./assets/*'],minify:true,define:{'process.env.NODE_ENV':'"production"',__WCM_BASE_PATH__:JSON.stringify(basePath)},logLevel:'warning'}
await build({...settings,entryPoints:['src/client.jsx'],format:'iife',target:['es2021','safari15'],outfile:'dist/showroom.js',legalComments:'eof'})
await build({...settings,entryPoints:['src/main.jsx'],format:'esm',packages:'external',loader:{'.css':'empty'},platform:'node',outfile:'work/launch/static.mjs'})
const {default:App,routes,metadata}=await import('./work/launch/static.mjs')
const version=createHash('sha256').update(await readFile('dist/showroom.js')).update(await readFile('dist/showroom.css')).digest('hex').slice(0,12)
const dealer={ '@context':'https://schema.org','@type':'AutoDealer',name:'West Coast Motors Ltd',telephone:'+441294443333',email:'westcoastmotors2020@gmail.com',
 address:{'@type':'PostalAddress',streetAddress:'Carsehead Old Row',addressLocality:'Dalry',addressRegion:'North Ayrshire',postalCode:'KA24 4HZ',addressCountry:'GB'},
 sameAs:['https://www.instagram.com/west_coastmotors/'],openingHours:['Tu-Fr 09:00-17:00','Sa 09:30-15:30']}
for(const path of [...routes,'404']){
 const {title,description,image}=metadata(path)
 const target=path==='404'?'dist/404.html':'dist/'+(path?path+'/':'')+'index.html'
 let tags=['<title>'+esc(title)+'</title>','<meta name="description" content="'+esc(description)+'">','<meta property="og:title" content="'+esc(title)+'">','<meta property="og:description" content="'+esc(description)+'">','<meta property="og:type" content="website">']
 if(!publicRoot||['saved','404'].includes(path))tags.push('<meta name="robots" content="noindex">')
 else{
  const url=publicRoot+(path?path+'/':'')
  tags.push('<link rel="canonical" href="'+esc(url)+'">','<meta property="og:url" content="'+esc(url)+'">','<meta property="og:image" content="'+esc(new URL(image,publicRoot).href)+'">')
 }
 if(!path||path==='contact')tags.push('<script type="application/ld+json">'+JSON.stringify(dealer)+'</script>')
 const content=renderToString(createElement(App,{initialRoute:path}))
 const html=template.replace('<!--metadata-->',()=>tags.join('\n')).replace('<!--page-->',()=>path).replace('<!--content-->',()=>content)
   .replace('showroom.js"','showroom.js?v='+version+'"').replace('showroom.css"','showroom.css?v='+version+'"')
 await mkdir(dirname(target),{recursive:true})
 await writeFile(target,html)
}
if(publicRoot)await writeFile('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.filter(p=>p!=='saved').map(p=>'<url><loc>'+esc(publicRoot+(p?p+'/':''))+'</loc></url>').join('')+'</urlset>')
await writeFile('dist/robots.txt',publicRoot?'User-agent: *\nAllow: /\nSitemap: '+publicRoot+'sitemap.xml\n':'User-agent: *\nDisallow: /\n')
console.log('West Coast Motors · '+stock.length+' cars checked '+stockChecked+' · '+(paths.size-handovers.length)+' vehicle photos · '+handovers.length+' handovers · '+routes.length+' routes · '+(publicRoot||'private preview'))
