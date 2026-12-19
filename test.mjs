import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn}from'node:child_process'
import {once}from'node:events'
import {chromium}from'playwright'
import {handovers}from'./src/handovers.js'
import {stock}from'./src/stock.js'
import {selectCars,cover,thumbnail,hrefFor,money}from'./src/utils.js'
import {pathToFileURL} from 'node:url'

assert.equal(stock.length,new Set(stock.map(c=>c.id)).size)
assert.equal(money(null),'POA')
const query=q=>selectCars(stock,{q})
assert.equal(handovers.length,80)
assert.equal(new Set(handovers.map(p=>p.src)).size,handovers.length)
for(const photo of handovers){
 assert(fs.existsSync('dist/'+photo.src))
 assert(fs.existsSync('dist/wall/'+photo.id+'.webp'))
 assert(!photo.alt.includes('undefined'))
}
assert(query('4x4').length>0)
assert.equal(query('4x4').length,query('4WD').length)
assert.equal(query('VW').length,stock.filter(c=>c.make==='Volkswagen').length)
assert(query('S3').every(c=>c.model==='S3'))
assert(query('1.5').every(c=>c.engine==='1.5L'))
assert(!selectCars(stock,{max:500000}).some(c=>c.price==null))
assert(!fs.existsSync('dist/films'))
for(const c of stock){
 assert(c.images.length)
 assert(fs.existsSync('dist/'+cover(c.images[0])))
 for(const file of c.images)for(const variant of [file,thumbnail(file)])assert(fs.statSync('dist/'+variant).size>200)
 assert.equal(new URL(c.listing).host,'www.wcmotors.co.uk')
 assert(c.listing.endsWith('-'+c.id))
 if(c.callbackUrl)assert.equal(new URL(c.callbackUrl).searchParams.get('enquiry'),c.id)
 if(c.reserveUrl){
  assert(c.price>0&&c.status==='available')
  assert.equal(new URL(c.reserveUrl).searchParams.get('vehicle_id'),c.id)
 }
 const html=fs.readFileSync('dist/car/'+c.id+'/index.html','utf8')
 assert(html.includes('<h1>')&&html.includes(c.callbackUrl)&&html.includes('tel:+441294443333'))
 assert(!/wcm-demo|illustrative|<video|film[s]?\/|demo reservation|dealer desk|fictional details/i.test(html))
 assert.equal(html.includes('engage-deep-link'),Boolean(c.reserveUrl))
}
const issues=[]
assert(fs.readFileSync('dist/sell/index.html','utf8').match(/<button disabled="" class="btn">Find my vehicle/))
let port=String(14800+Math.floor(Math.random()*600))
let child=spawn(process.execPath,['serve.mjs'],{env:{...process.env,PORT:port}})
let b
try{
 await once(child.stdout,'data')
 const local='http://127.0.0.1:'+port
 const routes=['/','/cars/','/saved/','/finance/','/sell/','/contact/','/help/','/privacy/','/about/','/part-exchange/','/reviews/','/customers/',...stock.map(c=>hrefFor('car/'+c.id))]
 for(const path of routes){
  const res=await fetch(local+path)
  assert.equal(res.status,200,path)
  const body=await res.text()
  assert.equal((body.match(/<h1>/g)||[]).length,1,path)
  for(const [,url] of body.matchAll(/(?:href|src)="(\/[^"]*|\.\/[^"]*)"/g)){
   const file=new URL(url,local).pathname
   assert(fs.existsSync('dist'+file+(file.endsWith('/')?'index.html':'')),path+' -> '+file)
  }
 }
 assert.equal((await fetch(local+'/desk/')).status,404)
 b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--disable-audio-output','--disable-gpu']})
 const ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 const p=await ctx.newPage()
 p.on('pageerror',e=>issues.push(e.message))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
 p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
 p.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(local+'/'))issues.push('Unexpected external load '+r.url())})
 p.setDefaultTimeout(4000)
 const btn=name=>p.getByRole('button',{name,exact:true})
 const link=name=>p.getByRole('link',{name,exact:true})
 const go=async path=>{await p.goto(local+path);await p.locator('h1').waitFor();await p.evaluate(()=>document.fonts.ready)}
 const shot=async name=>{if(!process.env.WCM_QA)return;await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.getBoundingClientRect().top<innerHeight&&i.getBoundingClientRect().left<innerWidth&&i.width>0&&i.complete).map(i=>i.decode().catch(()=>{}))));await p.screenshot({path:process.env.WCM_QA+'/'+name+'.jpg',quality:89})}
 const fit=async label=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),label+' '+p.url())
 let widths=[1440,1024,768,390,320]
 for(const width of widths){
  await p.setViewportSize({width,height:width<700?844:900})
  await go('/')
  await fit('Home '+width)
  await shot('home-'+width)
  assert.equal(await p.locator('.uk-map img').count(),1)
  for(const name of ['Land Rover Defender 110','Peugeot 206 GTi 180','Porsche 911 Carrera 4 GTS']){
   await btn('Show '+name).click()
   await fit('Featured '+width)
   await p.locator('.hero-picture img').evaluate(i=>i.decode())
   if(width===390&&name.startsWith('Peugeot'))await shot('mobile206')
  }
  await link('View car').click()
  await p.locator('.wc-identity').waitFor()
  await fit('GTS '+width)
  await shot('gts-'+width)
  assert.equal(await p.locator('.wv-thumbs img').count(),83)
  await btn('Next photo').click()
  assert.match(await p.locator('.wv-count').innerText(),/^2 /)
  await btn('Open full-screen gallery').click()
  await p.locator('dialog[open]').waitFor()
  await p.keyboard.press('ArrowRight')
  assert.match(await p.locator('dialog .wv-count').innerText(),/^3 /)
  await p.keyboard.press('Escape')
  await btn('Back').click()
  await p.locator('.quick').waitFor()
  await p.getByLabel('Make',{exact:true}).selectOption('Porsche')
  await p.getByLabel('Model',{exact:true}).selectOption('911 Carrera 4 GTS')
  await btn('Show 1 car').click()
  await p.locator('.wi-search').waitFor()
  assert.equal(await p.locator('.wi-card').count(),1)
  await btn('Clear all').click()
  assert.equal(await p.locator('.wi-card').count(),stock.length)
  await fit('Catalogue '+width)
  await shot('stock-'+width)
  await btn('Filters').click()
  await p.locator('dialog[open]').waitFor()
  await fit('Filters '+width)
  await p.getByLabel('Fuel',{exact:true}).selectOption('Diesel')
  await p.locator('dialog footer .btn').click()
  assert.equal(await p.locator('.wi-card').count(),selectCars(stock,{fuel:'Diesel'}).length)
  await btn('Clear all').click()
  await p.getByLabel('Sort by').selectOption('low')
  assert.equal(await p.locator('.wi-card .wi-price strong').last().innerText(),'POA')
  await p.getByLabel('Search cars').fill('S3')
  await btn('Search').click()
  assert.equal(await p.locator('.wi-card').count(),1)
  await p.locator('.wi-card>a').click()
  await p.locator('.wc-identity').waitFor()
  await btn('Back').click()
  await p.locator('.wi-query').waitFor()
  assert.equal(await p.getByLabel('Search cars').inputValue(),'S3')
  await btn('Clear all').click()
  await p.locator('.wi-card .wi-save').nth(0).click()
  await p.locator('.wi-card .wi-save').nth(1).click()
  await p.locator('.saved-heart').click()
  await p.reload()
  await btn('Compare cars').click()
  await p.getByLabel('Only show differences').check()
  assert.equal(await p.locator('thead th').count(),3)
  await fit('Compare '+width)
  if(width===390)await shot('compare')
  await p.locator('.wi-rail .wi-save').first().click()
  await p.locator('.wi-card .wi-save').click()
  assert(await p.getByText('Your shortlist is empty').isVisible())
  if(width<900){await btn('Open menu').click();await p.locator('.mobile-menu').getByText('Contact',{exact:true}).click();await p.locator('.uk-visit').waitFor()}
  for(const path of ['/contact/','/about/','/finance/','/sell/','/part-exchange/','/reviews/','/customers/','/help/','/privacy/','/car/8455851/']){
   await go(path);await fit(path+' '+width)
   if(path==='/contact/'){
    const directions=new URL(await p.locator('.uk-map').getAttribute('href'))
    assert.equal(directions.href,await p.locator('.uk-location .btn').getAttribute('href'))
    assert.match(directions.searchParams.get('destination'),/Dalry KA24 4HZ/)
    await p.locator('.uk-map img').evaluate(i=>i.decode())
   }
   if(width===390&&path.includes('8455851'))await shot('poa')
   if([1440,390].includes(width)&&!path.includes('car/')){
    await shot(path.split('/')[1]+'-'+width)
   }
   if(path==='/customers/'){
    const tiles=p.locator('.cw-grid button')
    assert.equal(await tiles.count(),handovers.length)
    await tiles.first().click()
    await p.locator('.cw-zoom[open]').waitFor()
    await p.locator('.cw-zoom img').evaluate(i=>i.decode())
    await p.keyboard.press('ArrowLeft')
    assert.equal(await p.locator('.cw-zoom img').getAttribute('src'),handovers.at(-1).src)
    await btn('Next handover').click()
    await p.keyboard.press('Escape')
    await btn('Compact grid').click()
    await fit('Wall compact '+width)
    await btn('Large photos').click()
   }
   if(path==='/finance/'){
    await p.locator('#wf-limit').press('ArrowRight')
    assert.equal(await link('Search live stock').getAttribute('href'),'https://www.wcmotors.co.uk/search_page.php?budget=225')
    await btn('Choose a car').click()
    await p.locator('.wf-select select').selectOption('8071690')
    assert.equal(await link('Open finance calculator').getAttribute('href'),stock.find(c=>c.id==='8071690').listing+'#finance-section')
    await fit('Finance choice '+width)
   }
   if(path==='/sell/'){
    await p.locator('#wv-registration').fill('x')
    await btn('Find my vehicle').click()
    assert(await p.locator('#wv-registration').evaluate(input=>!input.validity.valid))
    await p.locator('#wv-registration').fill('ZZ00 ZZZ')
    // Exercise provider formatting only, cancelling the request on the document.
    const plate=await p.locator('.valuation form').evaluate(form=>{
     const intercept=e=>e.preventDefault()
     document.addEventListener('submit',intercept,{once:true})
     form.requestSubmit()
     return atob(new FormData(form).get('vrm'))
    })
    assert.equal(plate,'ZZ00ZZZ')
   }
   if(path==='/part-exchange/'){
    const vehicle=p.locator('#valuation-car')
    assert.equal(await vehicle.locator('option').count(),stock.filter(c=>c.status==='available').length+1)
    await vehicle.selectOption('8071690')
    assert.equal(await p.locator('a.valuation-photo').getAttribute('href'),'/car/8071690/')
   }
  }
  await go('/car/8071690/')
  await p.locator('.wc-service-links').getByText('Part exchange').click()
  assert.equal(await p.locator('#valuation-car').inputValue(),'8071690')
  await p.goBack()
  await p.locator('.wc-service-links').getByText('Finance options').click()
  assert.equal(await p.locator('.wf-select select').inputValue(),'8071690')
  console.log('Passed',width,'px')
 }
 for(const width of [375,1280]){
  await p.setViewportSize({width,height:850})
  for(const c of stock){
   await go('/car/'+c.id+'/')
   await fit(c.id+' '+width)
   assert.equal(await p.locator('.wv-stage img').getAttribute('src'),c.images[0])
   assert.equal(await p.locator('.wc-personal a[href^="mailto:"]').count(),1)
   assert.equal(await p.locator('.wc-service-links a').count(),c.status!=='available'?0:c.price?2:1)
   assert.equal(await p.locator('.wc-next .outline').getAttribute('href'),c.callbackUrl)
   assert.equal(await p.locator(width<900?'.wc-buy-bar .btn':'.wc-next .btn:not(.outline)').getAttribute('href'),c.reserveUrl||c.listing)
  }
 }
 await go('/#/cars?q=Carrera%204%20GTS')
 await p.locator('.wi-card').first().waitFor()
 assert.equal(await p.locator('.wi-card').count(),1)
 await go('/#/showroom/7921047')
 await p.locator('.wc-identity').waitFor()
 assert.match(p.url(),/car\/7921047/)
 if(process.env.WCM_OFFLINE){
  p.setDefaultTimeout(15000)
  await p.goto(pathToFileURL(process.env.WCM_OFFLINE).href,{timeout:45000})
  await link('View car').click()
  await p.locator('.wc-identity').waitFor()
  await btn('Next photo').click()
  assert(await p.locator('.wv-stage img').evaluate(i=>i.src.startsWith('data:image/')))
 }
 assert.deepEqual(issues,[])
 console.log(routes.length+' static pages, '+stock.length+' vehicle contact paths, small and large listings, shortlist and filters passed.')
}finally{
 if(issues.length)console.log(issues.slice(0,8))
 await b?.close()
 child.kill()
}
