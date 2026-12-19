import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn}from'node:child_process'
import {once}from'node:events'
import {chromium}from'playwright'
import {stock}from'./src/stock.js'
import {monthly,selectCars}from'./src/utils.js'
import {featuredIds}from'./src/modelInfo.js'
import {pathToFileURL} from 'node:url'
const shots=JSON.parse(fs.readFileSync('./src/shots.json'))
assert.equal(monthly(12000,0,12,0),1000)
assert.equal(stock.length,new Set(stock.map(c=>c.id)).size)
assert.equal(selectCars(stock,{make:'Peugeot',max:20000})[0].id,'7921047')
for(const car of stock){for(const file of car.images)assert(fs.existsSync('dist/'+file))}
for(const id of featuredIds){assert(stock.some(c=>c.id===id));assert.equal(shots[id].length,7);for(const [i,s]of shots[id].entries()){for(const ext of i<5?['.webp','-shape.webp']:['.webp'])assert(fs.existsSync('dist/shots/'+s.id+ext))}}
let port=String(14800+Math.floor(Math.random()*600))
let child=spawn(process.execPath,['serve.mjs'],{env:{...process.env,PORT:port}})
let b
try{
await once(child.stdout,'data')
const local='http://127.0.0.1:'+port+'/'
b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:process.platform==='darwin'?['--use-angle=metal']:[]})
const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'})
const issues=[]
const p=await ctx.newPage()
p.on('pageerror',e=>issues.push(e.message))
p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
p.setDefaultTimeout(10000)
const get=s=>p.getByRole('button',{name:s,exact:true})
const go=async hash=>{await p.goto(local+'#/'+hash);await p.waitForTimeout(120)}
const shot=async name=>{if(!process.env.WCM_QA)return;await p.waitForTimeout(250);await p.screenshot({path:process.env.WCM_QA+'/'+name+'.jpg',quality:90})}
const fit=async label=>assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth+1),label)
await p.goto(local)
await p.waitForSelector('.loaded,.limited')
await get('Show Peugeot 206 GTi 180').click()
await p.waitForSelector('.featured-copy h1:text("206 GTi 180")')
await p.waitForTimeout(300)
await shot('peugeot')
await get('Save car').click()
await get('Cinema view').click()
await p.keyboard.press('Tab')
assert(await p.evaluate(()=>document.activeElement.closest('.cinema')!=null))
await p.keyboard.press('Escape')
await p.locator('.hero-act a').click()
await p.waitForSelector('.wv-page')
await shot('vehicle')
await get('Open full-screen gallery').click()
await p.keyboard.press('ArrowRight')
assert.match(await p.locator('.wv-viewer .wv-count').innerText(),/2.+8/)
await p.keyboard.press('Escape')
await go('cars?max=20000')
assert.equal(await p.locator('.wi-card').count(),selectCars(stock,{max:20000}).length)
await shot('catalogue')
await get('Save Volkswagen Golf R').click()
await go('saved')
await get('Compare cars').click()
await p.waitForSelector('.wi-rail')
await fit('comparison')
await go('car/8430836')
await get('Explore finance').click()
await get('Review illustration').click()
await get('Save demo request').click()
await p.waitForSelector('.wj-ref')
await get('Done').click()
const desk=await ctx.newPage()
await desk.goto(local+'#/desk')
await desk.getByRole('button',{name:'Stock',exact:true}).click()
await desk.locator('.wd-row').filter({hasText:'Golf R'}).first().click()
await desk.waitForSelector('.wd-panel[open]')
await p.locator('.wv-summary .wv-reserve').click()
await get('Continue').click()
await get('Simulate £250 reservation').click()
const ref=await p.locator('.wj-ref strong').innerText()
await get('Done').click()
await desk.waitForSelector('.wd-panel[open]',{state:'detached'})
assert.equal(await p.locator('.wv-status').innerText().then(x=>x.toLowerCase()),'reserved')
await go('desk')
await shot('dealer')
await p.locator('.wd-row').filter({hasText:ref}).first().click()
p.once('dialog',d=>d.accept())
await get('Release reservation').click()
await go('car/8430836')
assert.equal((await p.locator('.wv-status').innerText()).toLowerCase(),'available')
await desk.close()
await go('contact')
await p.locator('#area').fill('G1')
await get('Check').click()
await p.waitForFunction(()=>!document.querySelector('.visit [role=status]').textContent.includes('Checking'))
console.log('Postcode check:',await p.locator('.visit [role=status]').innerText())
for(const width of [320,390,768,1024,1536]){
 await p.setViewportSize({width,height:width===320?650:844})
 for(const path of ['','cars','car/7921047','saved?compare=1','contact','finance','about','sell','help','privacy','desk']){
  await go(path);await fit(path+' '+width)
  if(width===390&&['','cars','car/7921047','desk'].includes(path))await shot('mobile-'+(path.replace('/','-')||'home'))
 }
}
if(process.env.WCM_OFFLINE){
 const file=pathToFileURL(process.env.WCM_OFFLINE).href
 await p.goto(file);await p.waitForSelector('.garage canvas.loaded');await get('Show Peugeot 206 GTi 180').click();await p.waitForTimeout(500)
 await shot('offline')
 await p.locator('.hero-act a').click();await p.waitForSelector('.wv-stage img')
 assert(await p.locator('.wv-stage img').evaluate(i=>i.naturalWidth>0))
}
assert.deepEqual(issues,[])
console.log('PASS • inventory, 28 camera views, navigation, comparison, gallery, finance, cross-tab reservation, dealer release, 55 route and width checks.')
}finally{await b?.close();child.kill()}
