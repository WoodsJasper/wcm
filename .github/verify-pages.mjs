import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {relative,resolve} from 'node:path'

const site=new URL(process.argv[2])
const base=site.pathname.replace(/\/+$/,'')+'/'
const root=site.origin+base
const pages=readdirSync('dist',{recursive:true}).filter(name=>name.endsWith('.html'))
assert(pages.includes('index.html')&&pages.includes('cars/index.html')&&pages.includes('404.html'))
for(const page of pages){
  const html=readFileSync('dist/'+page,'utf8')
  assert(html.includes('<base href="'+base+'">'),page+' has the wrong base')
  for(const [,value] of html.matchAll(/(?:href|src|action)="([^"]+)"/g)){
    if(value.startsWith('#'))continue
    const url=new URL(value,root)
    if(url.origin!==site.origin)continue
    assert(url.pathname.startsWith(base),page+' links outside the project: '+value)
    const path=resolve('dist',url.pathname.slice(base.length)+(url.pathname.endsWith('/')?'index.html':''))
    assert(!relative('dist',path).startsWith('..')&&existsSync(path),page+' has a broken link: '+value)
  }
}
const sitemap=readFileSync('dist/sitemap.xml','utf8')
assert(sitemap.includes('<loc>'+root+'</loc>'))
console.log('Checked links on '+pages.length+' pages under '+base)
