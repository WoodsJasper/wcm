import { build } from 'esbuild'
import { mkdir,cp,rm,readFile,writeFile } from 'node:fs/promises'
import {stock} from './src/stock.js'
import {featuredIds,models} from './src/modelInfo.js'
import {access} from 'node:fs/promises'
for(const car of stock) for(const img of car.images) await access('public/'+img)
for(const car of stock.filter(c=>c.film)){
 for(const path of [car.film.src,car.film.poster,car.film.opening])await access('public/'+path)
}
for(const id of featuredIds){
 if(!stock.some(car=>car.id===id))throw Error('Missing featured vehicle '+id)
 for(const variant of id==='7921047'?['']:['','-phone'])for(const ext of ['.mp4',id==='7921047'?'.webp':'.jpg'])await access('public/films/'+id+variant+ext)
 for(const kind of ['mask','small','cutout'])await access('public/shots/'+models[id].id+'-'+kind+'.webp')
}
await access('public/films/7921047-ignition.mp4')
await access('public/assets/west-coast.webp')
await rm('dist',{force:true,recursive:true})
await mkdir('dist',{recursive:true})
await cp('public','dist',{recursive:true})
await build({entryPoints:['src/main.jsx'],bundle:true,external:['./assets/*'],minify:true,format:'iife',target:['es2021','safari15'],outfile:'dist/showroom.js',define:{'process.env.NODE_ENV':'"production"'},legalComments:'eof',logLevel:'warning'})
const page=await readFile('index.html','utf8')
await writeFile('dist/index.html',page)
console.log('West Coast Motors · '+stock.length+' cars · dist/index.html')
