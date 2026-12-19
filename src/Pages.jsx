import React, {useState} from 'react'
import {ChevronDown, Instagram, Mail, MessageCircle, Navigation, Phone, Plus, Search} from 'lucide-react'
import {asset, carName, email, goCars, hrefFor, instagram, map, mi, money, options, phone, selectCars} from './utils.js'
import './visit.css'
import Customers from './Customers.jsx'
import {CarCard} from './Inventory.jsx'

const dealer='https://www.wcmotors.co.uk/'
const address = <>Carsehead Old Row<br/>Dalry, North Ayrshire<br/>KA24 4HZ</>
export const fullStock=dealer+'used-cars'
export const destinations={
  vans:dealer+'used-vans',gallery:dealer+'gallery.php',trade:dealer+'used-vehicles?location_id=2',
  privacy:dealer+'privacy-policy.php', cookies:dealer+'cookie-policy.php',
  terms:dealer+'terms-of-use.php', warranty:dealer+'warranty_warrantywise.php',
  source:dealer+'car_locator.php'
}
export const availability='Please confirm the price and availability with us before travelling.'
export function External({children,href,...rest}){
 return <a href={href} {...(href.startsWith('https://')?{target:'_blank',rel:'noopener noreferrer'}:{})} {...rest}>{children}</a>
}
function Dropdown({label,options:values,empty,value,onChange}){
 return <label className="quick-field"><span>{label}</span><select name={label==='Max price'?'max':label.toLowerCase()} value={value||''} aria-label={label} onChange={e=>onChange(e.target.value)}>
  <option value="">{empty}</option>
  {values.map(o=>Array.isArray(o)?<option key={o[0]} value={o[0]}>{o[1]}</option>:<option key={o}>{o}</option>)}
 </select><ChevronDown size={17} aria-hidden="true"/></label>
}
function QuickSearch({cars}){
 const [f,set]=useState({})
 const matches=selectCars(cars,f)
 const selected=selectCars(cars,{make:f.make})
 return <form method="get" action={hrefFor('cars')} role="search" aria-label="Find your car" className="quick wrap" onSubmit={e=>{e.preventDefault();if(matches.length)goCars(f);else set({})}}>
  <h2>Find your car</h2>
  <Dropdown label="Make" value={f.make} empty="All makes" options={options(cars,'make')} onChange={make=>set({...f,make,model:''})}/>
  <Dropdown label="Model" value={f.model} empty="All models" options={options(selected,'model')} onChange={model=>set({...f,model})}/>
  <Dropdown label="Max price" value={f.max} empty="Any price" options={[5000,10000,15000,20000,25000,30000,40000,50000,60000,75000].map(n=>[n,money(n)])} onChange={max=>set({...f,max})}/>
  <button className="btn"><Search size={18} aria-hidden="true"/><span aria-live="polite">{matches.length?'Show '+matches.length+(matches.length===1?' car':' cars'):'Reset search'}</span></button>
 </form>
}
function Hero({cars}){
 const heroes=[['8071690','./cars/gts/10.webp','Porsche 911','Carrera 4 GTS'],['8361107',null,'Land Rover','Defender 110'],['7921047',null,'Peugeot 206','WRC replica']].flatMap(([id,image,first,second])=>{
  const car=cars.find(c=>c.id===id&&c.status==='available')
  return car?[{car,first,second,image:asset(image||car.images[0])}]:[]
 })
 const [index,choose]=useState(0)
 const {car,image,first,second}=heroes[index]||{car:cars[0],image:cars[0]?.images[0],first:cars[0]?.make,second:cars[0]?.model}
 if(!car)return <section className="guide wrap"><h1>West Coast Motors</h1><External className="btn" href={fullStock}>Check stock</External></section>
 return <section className="hero wrap" aria-label="Featured cars">
  <a href={hrefFor('car/'+car.id)} tabIndex="-1" className="hero-picture" aria-label={'View '+carName(car)}><img src={image} fetchPriority="high" alt={carName(car)}/></a>
  <div className="hero-copy" aria-live="polite">
   <h1>{first}<br/>{second}</h1>
   <p className="hero-spec">{car.year}<span>·</span>{mi(car.miles)}<span>·</span>{car.gearbox}</p>
   <p className="hero-price">{money(car.price)}</p>
   <div className="actions"><a href={hrefFor('car/'+car.id)} className="btn">View car</a><a className="inline" href={hrefFor('cars')}>Browse all cars</a></div>
  </div>
  <div className="hero-controls">
   <div className="hero-tabs" role="group" aria-label="Choose featured car">{heroes.map(({car:c},i)=>
    <button key={c.id} type="button" aria-label={'Show '+carName(c)} aria-pressed={index===i} onClick={()=>choose(i)}><span/></button>)}</div>
  </div>
 </section>
}
export function Home({cars,saved,toggle}){
 const visible=cars.filter(c=>c.status!=='sold')
 const picks=['8430836','8356902','8436204'].map(id=>visible.find(c=>c.id===id))
 const featured=[...new Set([...picks,...visible])].filter(c=>c?.status==='available'&&c.price>0&&c.price<=20000).slice(0,3)
 return <>
  <Hero cars={visible}/>
  <QuickSearch cars={visible}/>
  {featured.length>0&&<section className="collection wrap"><div className="section-top"><h2>Cars up to £20,000</h2><a className="underline" href={hrefFor('cars?max=20000')}>View all ({selectCars(visible,{max:20000}).length})</a></div>
  <div className="three">{featured.map(c=><CarCard key={c.id} car={c} saved={saved} toggle={toggle}/>)}</div></section>}
  <section className="promos">{[['./assets/porsche-exterior.webp','Sell or part exchange','Get a valuation','sell'],['./assets/porsche-interior.webp','Car finance','Explore finance','finance']].map(([img,h,label,path])=>
   <a href={hrefFor(path)} key={path}><img src={asset(img)} loading="lazy" alt=""/><div><h2>{h}</h2><span className="underline">{label}</span></div></a>)}</section>
  <Customers preview/>
  <Visit home/>
 </>
}
const team=[
 ['ollie','Ollie Woods','Director, sales & stock'],
 ['jamie','Jamie McCrindle','Director, finance & sales'],
 ['chris','Chris','Valeting & detailing'],
 ['alan','Alan','Customer liaison & preparation']
]
export function About(){
 return <>
  <section className="story wrap"><div>
   <h1>West Coast Motors</h1>
   <p>We’re based in Dalry, North Ayrshire. Ollie and Jamie source cars across the UK, from hot hatches and classic sports cars to 4x4s. If you’re looking for a particular model or specification, tell us what’s on your list.</p>
   <div className="actions"><a className="btn" href={hrefFor('contact')}>Plan your visit</a><External className="underline" href={destinations.source}>Ask us to find a car</External></div>
  </div><img src={asset('./assets/dalry-forecourt.webp')} alt="Three Ford Focus RS cars at our showroom in Dalry"/></section>
  <section className="team wrap">
   <div className="section-top"><h2>Meet the team</h2><a className="underline" href={phone}>01294 443333</a></div>
   <div>{team.map(([file,name,role])=><figure key={file}>
    <img src={asset('./assets/team-'+file+'.webp')} alt={name} width="380" height="385" loading="lazy"/>
    <figcaption>{name}<span>{role}</span></figcaption>
   </figure>)}</div>
  </section>
  <Customers preview/>
 </>
}
const openingHours=[['Monday','By appointment'],['Tuesday – Friday','09:00 – 17:00'],['Saturday','09:30 – 15:30'],['Sunday','Closed']]
function Visit({home=false}){
 const Title=home?'h2':'h1'
 const Subtitle=home?'h3':'h2'
 return <section className="uk-visit wrap">
  <div className="uk-layout">
   <div className="uk-location">
    <Title>Visit us in Dalry</Title>
    <address>{address}</address>
    <div className="actions">
     <External className="btn" href={map}><Navigation size={17} aria-hidden="true"/>Get directions</External>
     <a className="inline" href={phone}><Phone size={17} aria-hidden="true"/>01294 443333</a>
    </div>
   </div>
   <External className="uk-map" href={map} aria-label="Get directions to West Coast Motors in Dalry">
    <img width="710" height="750" loading={home?'lazy':'eager'} src={asset('./assets/west-coast-uk.svg')} alt="UK map showing our showroom in Dalry, North Ayrshire, with a heart at Inveraray and pink peaks marking the mountains."/>
   </External>
   <div className="uk-details">
    <Subtitle>Opening hours</Subtitle>
    <dl>{openingHours.map(([day,time])=><div key={day}><dt>{day}</dt><dd>{time}</dd></div>)}</dl>
    {home?<a className="underline" href={hrefFor('contact')}>Contact the team</a>:
     <div className="uk-links">
      <a href={email}><Mail size={18} aria-hidden="true"/>westcoastmotors2020@gmail.com</a>
      <External href="https://wa.me/447418609703"><MessageCircle size={18} aria-hidden="true"/>WhatsApp</External>
      <External href={instagram}><Instagram size={18} aria-hidden="true"/>@west_coastmotors</External>
     </div>}
   </div>
  </div>
 </section>
}
export function Contact(){
 return <>
  <Visit/>
  <a className="uk-forecourt" href={hrefFor('about')}>
   <img className="visit-photo" loading="lazy" src={asset('./assets/dalry-forecourt.webp')} alt="The West Coast Motors building and forecourt in Dalry"/>
   <span className="underline">Meet the team</span>
  </a>
 </>
}
const faq=[
 ['Can I view or test drive a car?',<>Call <a href={phone}>01294 443333</a> with the model or registration to check the car is here and agree a time. <a href={hrefFor('contact')}>See our opening hours and directions.</a></>],
 ['How do I reserve a car?',<>Check the full listing for availability, the deposit and the reservation terms. Where online reservation is offered, you’ll complete it on the dealer’s booking service. Saving a car with the heart icon doesn’t hold it for you.</>],
 ['Can I part exchange my car?',<>Yes. <a href={hrefFor('part-exchange')}>Request a part exchange valuation</a> with your registration and mileage. If you’re selling outright, <a href={hrefFor('sell')}>get a valuation here</a>.</>],
 ['Can I buy from further away?',<>Ask us for a walkaround or photographs of any details you want to check. Call to discuss collection, delivery options and costs for your address.</>],
 ['What about finance and warranty?',<>Ask the team what applies to the car you’ve chosen. Read about <a href={hrefFor('finance')}>finance</a> and <External href={destinations.warranty}>warranty options</External> before you decide.</>]
]
export function Guide({privacy}){
 return <section className="guide wrap"><h1>{privacy?'Privacy & site information':'Buying guide'}</h1>
  {privacy?<><h2>Saved cars</h2>
   <p>When you save a car we store its listing number in this browser so you can find it again. Remove it with the heart icon or clear this site’s data in your browser. Saving a car doesn’t send an enquiry.</p>
   <h2>Enquiries and reservations</h2><p>Phone, WhatsApp and email links open your apps. When you choose “Find my vehicle”, we pass your registration to Quick Sale Scotland for the valuation. We don’t save it here.</p>
   <p>Our part exchange, finance and reservation links open external services for the selected vehicle. You enter any personal, credit or payment details on the provider’s site. Check its privacy information before submitting a form.</p>
   <p>Read the dealership’s <External href={destinations.privacy}>privacy policy</External>, <External href={destinations.cookies}>cookie policy</External> and <External href={destinations.terms}>terms of use</External> for its services.</p>
   <h2>Vehicle information</h2><p>These are selected listings and photographs from West Coast Motors. Prices and stock can change. {availability} <External href={fullStock}>See current stock.</External></p></>
  :<>{faq.map(([q,a])=><details key={q}><summary>{q}<Plus size={20}/></summary><p>{a}</p></details>)}<a href={hrefFor('contact')} className="btn">Contact the team</a></>}
 </section>
}
