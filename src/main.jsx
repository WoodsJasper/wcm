import React,{useState,useEffect,useLayoutEffect,useRef} from 'react'
import {flushSync} from 'react-dom'
import ListingFilm from './ListingFilm.jsx'
import{createRoot}from'react-dom/client'
import {Heart,Phone,MapPin,Instagram,Menu,X,ChevronDown,Search,SlidersHorizontal,Grid2X2,Clock3,Mail,MapPinned,Navigation,MessageCircle,CircleHelp,Check,Plus} from 'lucide-react'
import './site.css'
import {stock} from './stock.js'
import {money,monthly,go,goCars,selectCars,options,phone,email,instagram,map,carName,distance} from './utils.js'
import Journey from './Journey.jsx'
import Desk from './Desk.jsx'
import Inventory,{Saved,CarCard} from './Inventory.jsx'
import Vehicle from './Vehicle.jsx'
import Showroom, {Film} from './Showroom.jsx'
import {featuredIds} from './modelInfo.js'
import './finish.css'

const asset=url=>window.__WCM?.[url]||url
const key='wcm-demo-v2'
const makeDemo=()=>({
  edits:{},saved:[],leads:[
    ['enquire','Jamie Clarke','8430836','New',{Subject:'Personalised video',Message:'Can you show me the wheels and the front seats?'}],
    ['finance','Lou Campbell','8436204','Contacted',{Request:'Finance application',Deposit:'£2,000',Term:'48 months',APR:'10.9%'}],
    ['sell','Sam Blake',null,'New',{Vehicle:'2018 Audi A3',Mileage:52000,Condition:'Good',Request:'Sell my car'}]
  ].map(([type,name,carId,status,details],i)=>({type,name,carId,status,details,id:'WCM-1000'+(3-i),createdAt:new Date(Date.now()-(i*9+1)*3600000).toISOString(),email:name.split(' ')[0].toLowerCase()+'@example.com',phone:'07700 90023'+i}))
})
function loadState(){try{const s=JSON.parse(localStorage.getItem(key));if(s?.edits&&Array.isArray(s.saved)&&Array.isArray(s.leads))return s}catch{}return null}
function route(){return location.hash.replace(/^#\/?/,'')}
function Brand(){return <a href="#/" className="wordmark" aria-label="West Coast Motors home">
  <img src={asset('./assets/west-coast.webp')} alt="West Coast Motors"/>
</a>}
const links=[['','Showroom'],['cars','Our cars'],['sell','Sell your car'],['finance','Finance'],['about','About us'],['contact','Contact']]
function Header({page,saved,open}){
  const [expanded,setExpanded]=useState(false)
  const dialog=useRef(null)
  useEffect(()=>{if(!expanded)return;const n=dialog.current,style=document.documentElement.style;const old=style.overflow;style.overflow='hidden';n.showModal();return()=>{style.overflow=old;n.close()}},[expanded])
  const list=links.map(([k,value])=><a key={k} href={'#/'+k} aria-current={page===k?'page':undefined} onClick={()=>setExpanded(false)}>{value}</a>)
  return <header className={'topbar wrap '+(!page?'overlay':'')}>
    <Brand/><nav aria-label="Main">{list}</nav><div className="utilities">
    <a className="header-call" href={phone} aria-label="Call West Coast Motors on 01294 443333"><Phone size={16}/><span>01294 443333</span></a>
    <a className="saved-heart" href="#/saved" aria-label={'Saved cars ('+saved.length+')'}><Heart size={22} fill={saved.length?'currentColor':'none'}/>{!!saved.length&&<b>{saved.length}</b>}</a>
    <button aria-label="Open menu" className="mobile-open" onClick={()=>setExpanded(true)}><Menu size={25}/></button></div>
    {expanded&&<dialog className="mobile-menu" ref={dialog} onCancel={()=>setExpanded(false)}><div><Brand/><button aria-label="Close menu" onClick={()=>setExpanded(false)}><X/></button></div><nav>{list}<a href="#/saved" onClick={()=>setExpanded(false)}>Saved cars ({saved.length})</a></nav><a href={phone}><Phone size={18}/> 01294 443333</a></dialog>}
  </header>
}
function Footer({open}){
  return <footer className="footer wrap">
    <div className="foot-top"><div><Brand/><p>Carsehead, Old Row<br/>Dalry, Ayrshire KA24 4HZ</p><a className="inline" href={map} target="_blank" rel="noreferrer"><MapPin size={17}/>Get directions</a></div>
      <div><h3>Explore</h3><a href="#/">Showroom</a><a href="#/cars">Our cars</a><a href="#/saved">Saved cars</a><a href="#/about">About us</a></div>
      <div><h3>Services</h3><a href="#/sell">Sell your car</a><a href="#/finance">Finance</a><button onClick={()=>open('visit')}>Book a visit</button><a href="#/help">Buying guide</a></div>
      <div><h3>Talk to us</h3><a href={phone}>01294 443333</a><a href={email}>westcoastmotors2020@gmail.com</a><a href="#/contact">Opening hours</a><a className="inline" href={instagram} target="_blank" rel="noreferrer"><Instagram size={17}/>@west_coastmotors</a></div>
    </div>
    <div className="foot-base"><div><b>Private demonstration</b> · Selected stock, illustrative finance and simulated transactions. Use fictional details only. Calls, maps, email and Instagram open real services. The Carrera 4 GTS links to the dealer for reservations and call backs.</div>
      <div><a href="#/privacy">Privacy &amp; credits</a><a href="#/desk">Dealer desk</a></div></div>
    <p className="small-print">West Coast Motors Ltd · Registered in Scotland SC679033 · Credit broker · FCA reference 949908. The dealership arranges finance through selected lenders. All finance is subject to status and income. No credit is offered through this demo.</p>
  </footer>
}
function Dropdown({label,options:values,empty,value,onChange}){
  return <label className="quick-field"><span>{label}</span><select aria-label={label} value={value||''} onChange={e=>onChange(e.target.value)}><option value="">{empty}</option>{values.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}</select><ChevronDown size={17}/></label>
}
function QuickSearch({cars}){
 const [f,set]=useState({})
 const matches=selectCars(cars,f)
 const byMake=selectCars(cars,{make:f.make})
 return <form onSubmit={e=>{e.preventDefault();if(matches.length)goCars(f);else set({})}} className="quick wrap">
 <h2>Find your car</h2>
 <Dropdown label="Make" value={f.make} empty="All makes" options={options(cars,'make')} onChange={make=>set({...f,make,model:''})}/>
 <Dropdown label="Model" value={f.model} empty="All models" options={options(byMake,'model')} onChange={model=>set({...f,model})}/>
 <Dropdown label="Max price" value={f.max} empty="Any price" options={[10000,15000,20000,25000,30000,40000,50000,60000,80000].map(n=>[n,money(n)])} onChange={max=>set({...f,max})}/>
 <button className="btn"><Search size={18}/>{matches.length?'Show '+matches.length+(matches.length===1?' car':' cars'):'No matches · Reset'}</button>
 </form>
}
function Home({cars,...shared}){
 const visible=cars.filter(c=>c.status!=='sold')
 const picks=['8430836','8436204','8389299'].map(id=>visible.find(c=>c.id===id)).filter(c=>c&&c.status==='available'&&c.price<=20000)
 const featured=[...new Set([...picks,...visible.filter(c=>c.status==='available'&&c.price<=20000)])].slice(0,3)
 return <>
 <Showroom cars={visible} {...shared}/>
 <QuickSearch cars={visible}/>
 {featured.length>0&&<section className="collection wrap"><div className="section-top"><div><div className="eyebrow">Selected in Dalry</div><h2>Under £20,000</h2></div><button className="underline" onClick={()=>goCars({max:20000,available:1})}>View all under £20,000</button></div>
 <div className="three">{featured.map(c=><CarCard key={c.id} car={c} saved={shared.saved} toggle={shared.toggle} showroom={shared.showroom}/>)}</div>
 <p className="note">Illustrative HP payments assume a 10% deposit and 48 months at 10.9% APR. <a href="#/finance">Explore finance</a></p></section>}
 <section className="promos">{[['detail','Sell or part exchange','Value my car','sell'],['cabin','Spread the cost','Explore finance','finance']].map(([img,h,label,path])=><a href={'#/'+path} key={img}><img src={asset('./assets/'+img+'.webp')} loading="lazy" alt=""/><div><h2>{h}</h2><span className="underline">{label}</span></div></a>)}</section>
 <section className="welcome wrap"><div><div className="eyebrow">West Coast Motors</div><h2>Come and see us<br/><em>in Dalry.</em></h2><p>Take a closer look, get behind the wheel or ask for a video of the details you want to see.</p>
 <div className="actions"><button className="btn" onClick={()=>shared.open('visit')}>Book a visit</button><a className="underline" href="#/contact">Plan your trip</a></div></div><img src={asset("./assets/highlands.webp")} alt="Defender on an open stretch of water below the hills" loading="lazy"/></section></>
}
function Service({page,open}){
 const selling=page==='sell',finance=page==='finance'
 const [budget,setBudget]=useState(500)
 const tasks=selling?[['Tell us about your car','Choose a vehicle type and add its year, mileage and condition. The demo gives you an example range.'],['See the difference','For a part exchange, start on the car you want. You’ll see what’s left to pay after the estimated value of your own car.'],['Agree a valuation','An in-person inspection, service history and any outstanding finance would determine a final offer.']]:finance?[['Choose a car','Start with a monthly budget or pick a car to see how your deposit affects the payment.'],['Adjust the figures','Change the term, deposit and interest rate to see your monthly payment and the total cost of hire purchase.'],['Consider the next step','Explore a soft eligibility check or full application with sample details. A live application could involve a hard credit search.']]:[['Find the right car','From hot hatches to family 4x4s, our independent dealership sources cars across the UK.'],['Inspect it your way','Ask for a personal walkaround of the car, book a test drive or visit us at Carsehead in Dalry.'],['Looking for something specific?','Tell us which model, specification and budget you have in mind so we can help with your search.']]
 const img=selling?'rain':finance?'cabin':'coast'
 return <><section className="story wrap"><div><div className="eyebrow">{selling?'Sell or part exchange':finance?'Hire purchase':'Dalry · North Ayrshire'}</div>
 <h1>{selling?'Sell your car':finance?'Car finance':'West Coast Motors'}</h1><p>{selling?'Get an indicative value, or put your current car towards the next one.':finance?'Explore what you could drive for a monthly budget that suits you.':'Specialists in performance, prestige and four-wheel drive cars on Scotland’s west coast.'}</p>
 <div className="actions"><button className="btn" onClick={()=>open(selling?'sell':finance?'finance':'visit')}>{selling?'Value my car':finance?'Calculate payments':'Book a visit'}</button><a href={selling||finance?'#/cars':'#/contact'} className="underline">{selling?'Find a part exchange':finance?'Browse cars':'Get directions'}</a></div></div>
 <img alt="" src={asset('./assets/'+img+'.webp')}/></section>
 {finance&&<section className="budget wrap"><h2>Shop by monthly budget</h2><label>Up to <strong>{money(budget)}</strong> per month<input aria-label="Monthly budget" type="range" value={budget} min="150" max="2000" step="25" onChange={e=>setBudget(+e.target.value)}/></label><button className="btn" onClick={()=>goCars({budget,payment:'monthly',available:1})}>Show matching cars</button><p className="note">Illustrative HP only. Assumes a 10% deposit and 48 months at 10.9% APR with no fees. No application is sent and no credit search is run.</p></section>}
 <section className="info-blocks wrap">{tasks.map(([h,p])=><div key={h}><h3>{h}</h3><p>{p}</p></div>)}</section>
 <div className="actions centred"><button className="btn outline" onClick={()=>open('contact')}>Ask a question</button><a className="underline" href="#/help">Buying guide</a></div></>
}
function Contact({open}){
 const [outcode,setOutcode]=useState(''),[msg,setMsg]=useState('')
 async function check(e){
  e.preventDefault();const code=outcode.toUpperCase().trim()
  if(!/^[A-Z]{1,2}[0-9][0-9A-Z]?$/.test(code)){setMsg('Enter only the first part of a UK postcode, such as G1.');return}
  setMsg('Checking…')
  try{const response=await fetch('https://api.postcodes.io/outcodes/'+code,{referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6500)})
  if(response.status===404){setMsg('Area not found. Check the first part of your postcode.');return}
  const {result}=await response.json();if(!Number.isFinite(result?.latitude)||!Number.isFinite(result?.longitude))throw Error()
  const n=distance(result.latitude,result.longitude)
  setMsg('About '+(n||'½')+' mile'+(n===1?'':'s')+' in a straight line from central '+code+'. Check directions for the road journey.')
  }catch{setMsg('Area lookup is unavailable. Use the directions link to plan your visit.')}
 }
 return <section className="visit wrap"><div className="eyebrow">Dalry, Ayrshire</div><h1>Visit the showroom</h1>
 <div className="contact-grid"><div><h3>West Coast Motors</h3><p>Carsehead, Old Row<br/>Dalry, Ayrshire<br/>KA24 4HZ</p>
 <a className="inline" href={phone}><Phone/>01294 443333</a><a href={email} className="inline"><Mail/>westcoastmotors2020@gmail.com</a><a className="inline" href={instagram} target="_blank" rel="noreferrer"><Instagram/>@west_coastmotors</a>
 <button className="btn" onClick={()=>open('contact')}>Send an enquiry</button></div><div><h3>Opening hours</h3><dl>{[['Monday','By appointment'],['Tuesday – Friday','09:00 – 17:00'],['Saturday','09:30 – 15:30'],['Sunday','Closed']].map(([day,time])=><div key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl><button className="btn" onClick={()=>open('visit')}>Book a visit</button></div>
 <div><h3>How far away are we?</h3><form onSubmit={check}><label htmlFor="area">Postcode area</label><div><input id="area" placeholder="e.g. G1" value={outcode} onChange={e=>setOutcode(e.target.value)} maxLength="4" required/><button className="btn" disabled={msg==='Checking…'}>Check</button></div><p role="status">{msg}</p><small>Only the first part of your postcode goes to Postcodes.io when you check.</small></form><a className="inline underline" href={map} target="_blank" rel="noreferrer"><Navigation/>Get driving directions</a></div></div></section>
}
const faq=[['How can I see more of a car?','Open the car and choose a personal video request. You can specify details such as seat wear, wheel condition, a cold start or boot space.'],['Can I arrange a test drive?','Choose Book a test drive on a car and select a time. A request in this demonstration stays in this browser. For an actual appointment, call the dealership.'],['What does a reservation do?','For the Carrera 4 GTS, the £250 reservation opens the dealer’s own website. Check availability and terms there before paying. All other reservations are browser-only simulations with no payment.'],['Can I part exchange my car?','Choose a car and open part exchange. A sample value is deducted from the price to show the balance. A real valuation requires an inspection.'],['Can I arrange delivery?','Collection in Dalry and a delivery enquiry are both available in the reservation demonstration. Ask the team about real availability and charges before arranging your journey.'],['What about warranty and service history?','Cover and service records vary by vehicle. Contact the team about the specific car and ask for the written terms before buying.']]
function Guide({page,open}){
 return <section className="guide wrap"><h1>{page==='privacy'?'Privacy & credits':'Buying guide'}</h1>{page==='privacy'?<>
 <h3>Using this demonstration</h3><p>Use fictional data. Saved cars, vehicle changes and sample enquiries are kept in local storage in this browser. Anyone using this browser profile can view them in the dealer desk. Reset the demo there to remove them. This demo submits no payments, applications or messages. The GTS links open the dealer’s own reservation and call back pages, where real transactions are possible.</p>
 <h3>External services</h3><p>The optional distance check sends a postcode area to <a href="https://postcodes.io/">Postcodes.io</a>. Map, Instagram, telephone and email links open real external services. No advertising or behavioural tracking is built into the demo.</p>
 <p>Contains OS data © Crown copyright and database right 2026. Contains Royal Mail data © Royal Mail copyright and database right 2026. Contains National Statistics data © Crown copyright and database right 2026.</p>
 <h3>Showroom and stock</h3><p>Showroom films are CGI interpretations. Check the original dealer photographs for condition. The Carrera 4 GTS reservation and call back links take you to the dealership’s website.</p><p>The virtual space is an interpretation of the Dalry industrial site. The films show 3D recreations of five advertised cars. The Peugeot film includes a synthesised engine track. We built the 206 from dealer photographs and adapted four licensed vehicle models. Bodywork, lettering and cabin details are approximate. Use the listing photos to inspect individual vehicles. Stock and photographs come from <a href="https://www.wcmotors.co.uk/">West Coast Motors</a> and its syndicated listings. Specifications, prices and availability are illustrative.</p>
 <p><a href={window.__WCM?.credits||"./credits.txt"} target="_blank" rel="noreferrer">Photography and 3D credits</a></p></>:<>{faq.map(([q,a])=><details key={q}><summary>{q}<Plus size={20}/></summary><p>{a}</p></details>)}<button className="btn" onClick={()=>open('contact')}>Ask a question</button></>}</section>
}
function App(){
 const [path,setPath]=useState(route)
 const [section,id]=path.split('?')[0].split('/')
 const page=section==='showroom'?'':section
 const filters=Object.fromEntries(new URLSearchParams(path.split('?')[1]||''))
 const [db,setDB]=useState(()=>loadState()||makeDemo())
 const [memoryOnly,setMemoryOnly]=useState(false)
 const [journey,modal]=useState(null)
 const [film,showFilm]=useState(null)
 const [revision,refresh]=useState(0)
 const [focus,setFocus]=useState(()=>section==='showroom'?id:'')
 const prev=useRef(''),seen=useRef(path)
 const player=useRef(null),pendingCard=useRef(null)
 const state=useRef(db)
 const save=change=>{
   const next=change(loadState()||state.current)
   state.current=next;setDB(next)
   try{localStorage.setItem(key,JSON.stringify(next))}catch{setMemoryOnly(true)}
 }
 useEffect(()=>{
   const routeChange=()=>{pendingCard.current=null;modal(null);showFilm(null);if(route().startsWith('showroom/'))setFocus(route().split('/')[1]);prev.current=seen.current;seen.current=route();setPath(route())}
   const sync=e=>{if(e.key===key){const updated=loadState()||makeDemo();state.current=updated;setDB(updated);refresh(n=>n+1)}}
   window.addEventListener('hashchange',routeChange);window.addEventListener('storage',sync)
   return()=>{window.removeEventListener('hashchange',routeChange);window.removeEventListener('storage',sync)}
 },[])
 const cars=stock.map(c=>c.reserveUrl?c:({...c,...db.edits[c.id]})),car=cars.find(c=>c.id===id)
 useLayoutEffect(()=>{
   const name=(page==='car'||section==='showroom')&&car?carName(car):links.find(l=>l[0]===page)?.[1]||({desk:'Dealer desk',saved:'Saved cars',help:'Buying guide',privacy:'Privacy & credits'})[page]||'Showroom'
   document.title=name+' | West Coast Motors'
   if(page!=='cars'||!prev.current.startsWith('cars'))window.scrollTo(0,0)
 },[path])
 const open=(mode,c=null,initial={})=>modal({mode,car:c,initial})
 const toggle=id=>save(s=>({...s,saved:s.saved.includes(id)?s.saved.filter(x=>x!==id):[...s.saved,id]}))
 const showroom=c=>showFilm(c)
 function submit(input){
   let lead=null
   save(s=>{
    const c=stock.find(c=>c.id===input.carId)
    const reserve=input.type==='reserve'
    if(reserve&&s.leads.some(l=>l.type==='reserve'&&l.carId===input.carId&&!['Closed','Won'].includes(l.status)))return s
    if(c&&['finance','visit'].includes(input.type)&&((s.edits[c.id]?.status||c.status)!=='available'||(s.edits[c.id]?.price??c.price)!==(journey.car?.price??cars.find(v=>v.id===c.id)?.price))){lead={conflict:true};return s}
    if(reserve&&(!c||(s.edits[c.id]?.status||c.status)!=='available'||(s.edits[c.id]?.price??c.price)!==journey.car?.price))return s
    if(input.type==='visit'&&input.details.Time!=='By arrangement'&&s.leads.some(l=>l.type==='visit'&&!['Closed','Won'].includes(l.status)&&l.details.Date===input.details.Date&&l.details.Time===input.details.Time))return s
    lead={...input,id:'WCM-'+(10001+s.leads.length),status:'New',createdAt:new Date().toISOString()}
    return {...s,leads:[lead,...s.leads],edits:reserve?{...s.edits,[c.id]:{...s.edits[c.id],status:'reserved'}}:s.edits}
   })
   return lead
 }
 // Preserve the original user gesture for audible playback and fullscreen.
 function followListing(e){
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return
   const link=e.target.closest('a[href^="#/car/"]')
   if(!link || link.target || !cars.some(c=>c.film && link.hash==='#/car/'+c.id))return
   e.preventDefault()
   history.pushState(null,'',link.hash)
   prev.current=seen.current;seen.current=route();pendingCard.current=route()
   flushSync(()=>{modal(null);showFilm(null);setPath(route())})
 }
 const shared={cars,open,saved:db.saved,toggle,showroom}
 const goBack=()=>{if(/^(cars|saved)(\?|$)/.test(prev.current)||(car?.film&&prev.current.startsWith('car/')))history.back();else if(car && featuredIds.includes(car.id)){setFocus(car.id);go('showroom/'+car.id)}else go('cars')}
 if(page==='desk')return <Desk revision={revision} cars={cars} leads={db.leads} onCar={(id,patch)=>save(s=>({...s,edits:{...s.edits,[id]:{...s.edits[id],...patch}}}))} onLead={(id,patch)=>save(s=>({...s,leads:s.leads.map(l=>l.id===id?{...l,...patch}:l)}))} onReset={()=>{save(makeDemo);setFocus('')}} go={go}/>
 const screen=!page?<Home {...shared} focus={focus} onFocus={id=>{setFocus(id);const next='showroom/'+id;history.replaceState(null,'','#/'+next);seen.current=next;setPath(next)}}/>:
 page==='cars'?<Inventory {...shared} filters={filters}/>:page==='saved'?<Saved {...shared}/>:
 page==='car'&&car?<Vehicle key={id} {...shared} car={car} goBack={goBack} replay={()=>player.current?.()}/>:
 page==='contact'?<Contact open={open}/>:['finance','sell','about'].includes(page)?<Service page={page} key={page} open={open}/>:['privacy','help'].includes(page)?<Guide page={page} open={open}/>:<section className="guide wrap"><h1>Page not found</h1><a className="btn" href="#/cars">Browse all cars</a></section>
 return <>{page==='car'&&car?.film&&<ListingFilm key={id} car={car} player={player} goBack={goBack} fromCard={pendingCard.current===path}/>}<a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main').focus()}}>Skip to main content</a><Header key={page} page={page} saved={db.saved} open={open}/><main id="main" tabIndex="-1" onClick={followListing}>{screen}</main><Footer open={open}/>
 {memoryOnly&&<div role="alert" className="storage-note">Storage unavailable. Changes last until you reload.</div>}
 {film&&<Film car={film} close={()=>showFilm(null)}/>}
 {journey&&<Journey {...journey} cars={cars} leads={db.leads} onClose={()=>modal(null)} onSubmit={submit}/>}</>
}
createRoot(document.getElementById('root')).render(<App/>)
