import React,{useState,useEffect,useLayoutEffect,useRef} from 'react'
import {Heart,Phone,MapPin,Instagram,Menu,X} from 'lucide-react'
import './site.css'
import {stock} from './stock.js'
import {asset,go,hrefFor,route,phone,email,instagram,map,carName,money,mi} from './utils.js'
import Inventory,{Saved} from './Inventory.jsx'
import Vehicle from './Vehicle.jsx'
import {Home,About,Guide,Contact,External,destinations,fullStock} from './Pages.jsx'
import Customers from './Customers.jsx'
import Reviews from './Reviews.jsx'
import Finance from './Finance.jsx'
import Valuation from './Valuation.jsx'
import './finish.css'
import './home.css'

const links=[['','Home'],['cars','Our cars'],['sell','Sell your car'],['finance','Finance'],['about','About us'],['customers','Customers'],['contact','Contact']]
const headings=Object.fromEntries([...links,['reviews','Customer reviews'],['part-exchange','Part exchange'],['saved','Saved cars'],['privacy','Privacy & site information'],['help','Buying guide']])
const summary={
 '':'Used cars for sale at West Coast Motors in Dalry, North Ayrshire. Search by make, model and budget, compare cars or arrange a viewing.',
 cars:'Browse used cars in Dalry. Filter by make, model, mileage and budget, compare your favourites and contact West Coast Motors.',
 about:'Meet the West Coast Motors team in Dalry, North Ayrshire. Find out who to ask about sales, finance and vehicle preparation.',
 customers:'Browse our customer handover photographs and see vehicles previously sold by West Coast Motors in Ayrshire.',
 reviews:'Read customer reviews of West Coast Motors in Dalry and see feedback on Google and Auto Trader.',
 'part-exchange':'Choose your next car and request a part exchange valuation for your current vehicle from West Coast Motors.',
 contact:'Contact West Coast Motors on 01294 443333. Find directions, opening hours and our showroom on Carsehead Old Row, Dalry, KA24 4HZ.',
 finance:'Discuss car finance with the West Coast Motors team in Dalry. Ask for a written quotation for the car you have in mind.',
 sell:'Request a valuation to sell or part exchange your car with West Coast Motors in Dalry.',
 help:'Find out about viewing a car, reservations, valuations, delivery and finance at West Coast Motors.'
}
export const routes=[...Object.keys(headings),...stock.map(c=>'car/'+c.id)]
export function metadata(path){
 const key=path.split('?')[0]
 const car=key.startsWith('car/')?stock.find(c=>'car/'+c.id===key):null
 const label=car?[car.year,carName(car),car.trim].filter(Boolean).join(' '):key===''?'Used cars in Dalry, North Ayrshire':headings[key]||'Page not found'
 const title=label+' | West Coast Motors'
 const description=car?[label,mi(car.miles),money(car.price),'View photographs and specifications or arrange a visit to West Coast Motors in Dalry.'].join(' · '):summary[key]||title
 return {title,description,image:car?.images[0]||'./assets/dalry-forecourt.webp',car}
}
const savedKey='west-coast-motors:favourites:1'
const ids=new Set(stock.map(c=>c.id))
function loadSaved(){
 try{const list=JSON.parse(localStorage.getItem(savedKey));if(Array.isArray(list))return [...new Set(list)].filter(id=>ids.has(id))}catch{}
 return []
}
function Brand({onClick}){
 return <a href={hrefFor()} onClick={onClick} className="wordmark" aria-label="West Coast Motors home"><img src={asset('./assets/west-coast.webp')} width="124" height="58" alt="West Coast Motors"/></a>
}
function Header({page,saved}){
 const [expanded,setExpanded]=useState(false)
 const dialog=useRef(null)
 const close=()=>setExpanded(false)
 useLayoutEffect(()=>{
  if(!expanded)return
  const n=dialog.current,style=document.documentElement.style,old=style.overflow
  style.overflow='hidden'
  n.showModal()
  return()=>{style.overflow=old;n.close()}
 },[expanded])
 const list=links.map(([k,value])=><a key={k} href={hrefFor(k)} aria-current={page===k?'page':undefined} onClick={close}>{value}</a>)
 return <header className="topbar wrap">
  <Brand/><nav aria-label="Main">{list}</nav>
  <div className="utilities">
    <a className="header-call" href={phone} aria-label="Call West Coast Motors on 01294 443333"><Phone size={16}/><span>01294 443333</span></a>
    <a className="saved-heart" href={hrefFor('saved')} aria-label={'Saved cars ('+saved.length+')'}><Heart size={22} fill={saved.length?'currentColor':'none'}/>{!!saved.length&&<b>{saved.length}</b>}</a>
    <button aria-label="Open menu" className="mobile-open" aria-expanded={expanded} onClick={()=>setExpanded(true)}><Menu size={25}/></button>
  </div>
  {expanded&&<dialog className="mobile-menu" aria-label="Main menu" ref={dialog} onCancel={close} onClick={e=>{if(e.target===e.currentTarget)close()}}>
   <div><Brand onClick={close}/><button aria-label="Close menu" onClick={close}><X/></button></div>
   <nav>{list}<a href={hrefFor('part-exchange')} onClick={close}>Part exchange</a><a href={hrefFor('reviews')} onClick={close}>Reviews</a><a href={hrefFor('saved')} onClick={close}>Saved cars ({saved.length})</a></nav>
   <a href={phone}><Phone size={18}/> 01294 443333</a>
  </dialog>}
 </header>
}
function Footer(){
 return <footer className="footer wrap">
  <div className="foot-top"><div><Brand/><p>Carsehead Old Row<br/>Dalry, North Ayrshire KA24 4HZ</p><External className="inline" href={map}><MapPin size={17}/>Get directions</External></div>
   <div><h2>Vehicles</h2><a href={hrefFor('cars')}>Our cars</a><External href={destinations.vans}>Vans</External><External href={destinations.trade}>Trade stock</External><a href={hrefFor('saved')}>Saved cars &amp; compare</a><External href={destinations.gallery}>Previously sold</External></div>
   <div><h2>Services</h2><a href={hrefFor('sell')}>Sell your car</a><a href={hrefFor('part-exchange')}>Part exchange</a><a href={hrefFor('finance')}>Finance</a><External href={destinations.warranty}>Warranty</External><External href={destinations.source}>Vehicle sourcing</External></div>
   <div><h2>Dealership</h2><a href={hrefFor('about')}>About &amp; team</a><a href={hrefFor('customers')}>Customer wall</a><a href={hrefFor('reviews')}>Reviews</a><a href={hrefFor('help')}>Buying guide</a><a href={hrefFor('contact')}>Contact</a></div>
   <div><h2>Talk to us</h2><a href={phone}>01294 443333</a><a href={email}>westcoastmotors2020@gmail.com</a><a href={hrefFor('contact')}>Opening hours</a><External className="inline" href={instagram}><Instagram size={17}/>@west_coastmotors</External></div>
  </div>
  <div className="foot-base"><div>© West Coast Motors Ltd · Registered in Scotland SC679033</div><div><a href={hrefFor('privacy')}>Privacy</a><External href={destinations.terms}>Terms of use</External><External href={destinations.cookies}>Cookies</External></div></div>
  <p className="small-print">West Coast Motors Ltd is a credit broker authorised and regulated by the Financial Conduct Authority (reference 949908). We arrange finance through a panel of lenders and do not lend directly. Finance is subject to status and income. Written quotations are available on request. An administration fee may apply if you choose a lender outside our panel.</p>
 </footer>
}
function followInternal(event){
 if(event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey)return
 const a=event.target.closest('a[href]')
 if(!a||a.target||a.hasAttribute('download'))return
 const href=a.getAttribute('href')
 if(href.startsWith('#/')){event.preventDefault();go(href.slice(2));return}
 const base=hrefFor()
 if(!href.startsWith(base)||a.origin!==location.origin||a.hash)return
 const name=a.pathname.slice(base.length).replace(/\/$/,'')
 if(routes.includes(name)){event.preventDefault();go(name+a.search)}
}
function canonicalPath(){
 const value=route()
 return value.startsWith('showroom/')?'car/'+value.split('/')[1]:value
}
export default function App({initialRoute}){
 const [path,setPath]=useState(initialRoute)
 const [saved,setSaved]=useState([])
 const [memoryOnly,setMemoryOnly]=useState(false)
 const restored=useRef(null)
 const last=useRef(path)
 const routeKey=path.split('?')[0]
 const page=routeKey.startsWith('car/')?'car':routeKey
 const filters=Object.fromEntries(new URLSearchParams(path.split('?').slice(1).join('?')))
 const {car,title,description}=metadata(path)
 useEffect(()=>{
  const sync=e=>{if(!e||e.key===savedKey||e.key===null)setSaved(loadSaved())}
  const navigate=e=>{
   const next=canonicalPath()
   if(!globalThis.__WCM&&location.hash.startsWith('#/')&&routes.includes(next.split('?')[0]))history.replaceState(history.state,'',hrefFor(next))
   restored.current=e?.type==='popstate'?history.state?.y:null
   setPath(next)
  }
  sync();navigate()
  const old=history.scrollRestoration
  history.scrollRestoration='manual'
  window.addEventListener('wcm:navigate',navigate)
  window.addEventListener('popstate',navigate)
  window.addEventListener('hashchange',navigate)
  window.addEventListener('storage',sync)
  return()=>{
   history.scrollRestoration=old
   window.removeEventListener('wcm:navigate',navigate)
   window.removeEventListener('popstate',navigate)
   window.removeEventListener('hashchange',navigate)
   window.removeEventListener('storage',sync)
  }
 },[])
 useLayoutEffect(()=>{
  document.title=title
  document.querySelector('meta[name="description"]').content=description
  if(last.current!==path){
   const sameList=page==='cars'&&last.current.split('?')[0]==='cars'
   if(!sameList||restored.current!=null){
    window.scrollTo(0,restored.current||0)
    document.getElementById('main')?.focus({preventScroll:true})
   }
   last.current=path
  }
 },[path,title,description,page])
 function toggle(id){
  const current=memoryOnly?saved:loadSaved()
  const next=current.includes(id)?current.filter(v=>v!==id):[...current,id]
  setSaved(next)
  try{if(next.length)localStorage.setItem(savedKey,JSON.stringify(next));else localStorage.removeItem(savedKey)}catch{setMemoryOnly(true)}
 }
 const goBack=()=>typeof history.state?.previous==='string'?history.back():go('cars')
 const shared={cars:stock,saved,toggle}
 const serviceProps={cars:stock,car:stock.find(c=>c.id===filters.car)}
 const screen=page===''?<Home {...shared}/>:page==='cars'?<Inventory {...shared} filters={filters}/>:page==='saved'?<Saved {...shared}/>:
  page==='car'&&car?<Vehicle key={car.id} {...shared} car={car} goBack={goBack}/>:
  page==='finance'?<Finance key={path} {...serviceProps}/>:['sell','part-exchange'].includes(page)?<Valuation key={path} part={page==='part-exchange'} {...serviceProps}/>:
  page==='reviews'?<Reviews/>:page==='customers'?<Customers/>:page==='contact'?<Contact/>:page==='about'?<About/>:['privacy','help'].includes(page)?<Guide privacy={page==='privacy'}/>:
  <section className="guide wrap"><h1>{page==='car'?'This car is no longer listed':'Page not found'}</h1><a className="btn" href={hrefFor('cars')}>Browse cars</a> <External className="underline" href={fullStock}>Check all stock</External></section>
 return <div onClick={followInternal}><a className="skip" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main').focus()}}>Skip to main content</a>
  <Header key={page} page={({car:'cars','part-exchange':'sell',reviews:'customers'})[page]||page} saved={saved}/><main id="main" tabIndex="-1">{screen}</main><Footer/>
  {memoryOnly&&<div role="status" className="storage-note">Browser storage is unavailable. Saved cars will clear when you reload.</div>}
 </div>
}
