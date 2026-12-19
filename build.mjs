import { build } from 'esbuild'
import { mkdir,cp,rm,readFile,writeFile } from 'node:fs/promises'
import {stock} from './src/stock.js'
import {access} from 'node:fs/promises'
for(const car of stock) for(const img of car.images) await access('public/'+img)
await mkdir('dist',{recursive:true})
await cp('public','dist',{recursive:true})
await build({entryPoints:['src/main.jsx'],bundle:true,external:['./assets/*'],minify:true,format:'iife',target:['es2021','safari15'],outfile:'dist/showroom.js',define:{'process.env.NODE_ENV':'"production"'},legalComments:'eof',logLevel:'warning'})
const page=await readFile('index.html','utf8')
await writeFile('dist/index.html',page)
console.log('West Coast Motors · '+stock.length+' cars · dist/index.html')
