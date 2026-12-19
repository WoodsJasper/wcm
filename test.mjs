import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn}from'node:child_process'
import {once}from'node:events'
import {chromium}from'playwright'
import {stock}from'./src/stock.js'
import {monthly,selectCars}from'./src/utils.js'
import {featuredIds}from'./src/modelInfo.js'
import {pathToFileURL} from 'node:url'

assert.equal(monthly(12000,0,12,0),1000)
assert.equal(stock.length,new Set(stock.map(c=>c.id)).size)
assert.equal(selectCars(stock,{make:'Peugeot',max:20000})[0].id,'7921047')
for(const car of stock){for(const file of car.images)assert(fs.existsSync('dist/'+file))}
for(const id of featuredIds){
 assert(stock.some(c=>c.id===id))
 for(const suffix of id==='7921047'?['']:['','-phone'])for(const ext of ['.mp4',id==='7921047'?'.webp':'.jpg'])assert(fs.statSync('dist/films/'+id+suffix+ext).size>10000)
}
let port=String(14800+Math.floor(Math.random()*600))
let child=spawn(process.execPath,['serve.mjs'],{env:{...process.env,PORT:port}})
let b
try{
await once(child.stdout,'data')
const local='http://127.0.0.1:'+port+'/'
b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:process.platform==='darwin'?['--disable-audio-output','--disable-accelerated-video-decode']:[]})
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
await p.waitForFunction(()=>document.querySelector('.film-poster')?.naturalWidth>0)
assert(await p.locator('video').evaluate(v=>v.paused))
for(const width of [1440,390]){
 await p.setViewportSize({width,height:width===390?844:900})
 for(const id of featuredIds){
  await go('showroom/'+id)
  const v=p.locator('.garage video')
  const path=id+(width===390&&id!=='7921047'?'-phone':'')+'.mp4'
  assert((await v.getAttribute('src')).endsWith(path))
  await get('Play film').click()
  await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.05)
  const meta=await v.evaluate(v=>[v.duration,v.videoWidth,v.videoHeight,v.muted,v.loop,v.playsInline])
  assert.equal(meta[0],id==='7921047'?12:28);assert.equal(meta[1]>meta[2],width>390||id==='7921047');assert(meta.slice(3).every(Boolean))
  await get('Pause film').click()
  await p.waitForFunction(()=>document.querySelector('video').paused)
 }
}
for (const [width,height] of [[568,320],[667,375],[844,390],[926,428]]){
 await p.setViewportSize({width,height})
 await go('showroom/8361107')
 await p.waitForFunction(()=>document.querySelector('video').src.endsWith('8361107.mp4'))
 const [film,details,playback,buy]=await p.evaluate(()=>['.film-window','.garage-specs','.camera-tools','.hero-act'].map(s=>document.querySelector(s).getBoundingClientRect().toJSON()))
 assert(playback.bottom<=height&&buy.bottom<=height,'Landscape controls clipped at '+width)
 assert(film.x+film.width*.15>details.right,'Landscape text overlaps vehicle at '+width)
 assert(await p.locator('.rail-choice').evaluateAll(tiles=>tiles.every(tile=>[...tile.querySelectorAll('.rail-label>*')].every(label=>label.getBoundingClientRect().right<=tile.getBoundingClientRect().right+1))),'Landscape selector labels fit at '+width)
 await fit('landscape '+width)
}
await p.setViewportSize({width:1440,height:900})
await go('showroom/8439397')
await get('Show Peugeot 206 GTi 180').click()
await p.waitForSelector('.featured-copy h1:text("Peugeot 206")')
await p.waitForTimeout(300)
await shot('peugeot')
await get('Save car').click()
await get('Cinema view').click()
await p.waitForSelector('dialog.cinema[open]')
await p.waitForFunction(()=>{const v=document.querySelector('.cinema video');return v?.currentTime>.05 && v.getVideoPlaybackQuality().totalVideoFrames>2})
const ignition=await p.locator('.cinema video').evaluate(v=>[Math.round(v.duration),v.videoWidth,v.videoHeight,v.controls])
assert.deepEqual(ignition,[20,1920,1080,true])
await p.keyboard.press('Tab')
assert(await p.evaluate(()=>document.activeElement.closest('.cinema')!=null))
await p.keyboard.press('Escape')
await p.locator('.hero-act a').click()
await p.waitForSelector('.wv-page')
await shot('vehicle')
assert.equal(await p.locator('.wv-count').innerText(),'1 / 48')
assert.equal(await p.locator('.wv-stage img').getAttribute('src'),stock.find(c=>c.id==='7921047').images[0])
await get('Open full-screen gallery').click()
assert.equal(await p.locator('.wv-viewer .wv-count').innerText(),'1 / 48')
await p.keyboard.press('ArrowRight')
assert.equal(await p.locator('.wv-viewer .wv-count').innerText(),'2 / 48')
for(const [name,idx] of [['Interior',13],['Details',30],['Exterior',1]]) {
 await p.locator('.wv-viewer').getByRole('button',{name,exact:true}).click()
 assert.equal(await p.locator('.wv-viewer .wv-count').innerText(),idx+' / 48')
 await p.waitForFunction(()=>document.querySelector('.wv-viewer .wv-stage img').naturalWidth>0)
}
await p.keyboard.press('Escape')
await go('cars')
assert.equal(await p.locator('.wi-photo .wi-art').count(),stock.filter(c=>c.film).length)
for(const item of stock) {
 const img=p.locator('.wi-photo img[src="'+item.images[0]+'"]')
 assert.equal(await img.count(),1)
 await img.scrollIntoViewIfNeeded()
 await img.evaluate(i=>i.decode())
 assert(await img.evaluate(i=>i.naturalWidth>=1024 && i.naturalHeight>=768))
}
// A click must keep the original gesture for audible playback. The first
// presentation has no playback controls, even when the picture is clicked.
await p.locator('a[href="#/car/8071690"]').click()
await p.waitForFunction(()=>document.querySelector('.wc-film video')?.currentTime>.2)
assert.deepEqual(await p.locator('.wc-film video').evaluate(v=>[v.muted,v.controls,v.videoWidth,v.videoHeight,Math.round(v.duration*24)]),[false,false,1920,1080,596])
assert.equal(await p.locator('.wc-film button,.wc-film input,.wc-film-caption').count(),0)
await p.mouse.click(400,400)
assert(await p.locator('.wc-film video').evaluate(v=>!v.paused))
await p.locator('.wc-film video').evaluate(v=>{v.currentTime=v.duration-.33})
await p.waitForFunction(()=>document.querySelector('.wc-film')?.hidden && !document.fullscreenElement)
assert.equal(await p.locator('.wv-count').innerText(),'1 / 83')
assert.equal(await p.locator('.wv-thumbs button').count(),83)
assert((await p.locator('.wc-next .wc-reserve').getAttribute('href')).endsWith('vehicle_id=8071690'))
await get('Replay film').click()
await get('Pause film').click()
await get('View photos & details').click()
await p.waitForFunction(()=>document.querySelector('.wc-film')?.hidden)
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
 await p.goto(file);await p.waitForSelector('.garage video');await p.waitForTimeout(500)
 await get('Play film').click()
 await p.waitForFunction(()=>document.querySelector('video')?.currentTime>.1)
 await shot('offline')
 await p.locator('.hero-act a').click();await p.waitForSelector('.wv-stage img')
 await p.locator('.wv-stage img').evaluate(i=>i.decode())
 assert(await p.locator('.wv-stage img').evaluate(i=>i.naturalWidth>0 && i.src.startsWith('data:image/')))
 await get('Next photo').click()
 assert.equal(await p.locator('.wv-count').innerText(),'2 / 48')
 await p.locator('.wv-stage img').evaluate(i=>i.decode())
}
assert.deepEqual(issues,[])
console.log('PASS • GTS film, handoff, replay and 83 dealer photos, inventory, 7 showroom loops and 20-second feature, navigation, comparison, gallery, finance, cross-tab reservation, dealer release, 55 route and width checks and 4 phone landscape checks.')
}finally{await b?.close();child.kill()}
