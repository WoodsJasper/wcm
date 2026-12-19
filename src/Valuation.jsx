import React, {useState,useEffect} from 'react'
import {ArrowUpRight, ChevronDown, Phone} from 'lucide-react'
import {asset, carName, hrefFor, phone} from './utils.js'
import './valuation.css'

// The two destinations are the dealer's "Enter reg" service and the form
// on partex.php. Keep provider scripts and customer data off our pages.
const sell='https://quick-sale-scotland.sell-my-vehicle.co.uk'
const exchange='https://www.vehicle-enquiry.co.uk/forms/partx/index.php'
const external={target:'_blank',rel:'noopener noreferrer'}

function Registration(){
  const [ready,setReady]=useState(false)
  useEffect(()=>{setReady(true)},[])
  function prepare(event){
    const form=event.currentTarget
    const input=form.querySelector('#wv-registration')
    const registration=input.value.replace(/\s/g,'').toUpperCase()
    if(!/^[A-Z0-9]{2,7}$/.test(registration)){
      event.preventDefault()
      input.setCustomValidity('Enter 2 to 7 letters or numbers, with or without a space.')
      input.reportValidity()
      return
    }
    // The provider expects a base64 VRM. Only the hidden field is submitted.
    form.elements.namedItem('vrm').value=btoa(registration)
  }
  return <>
    <form action={sell+'/vrm-lookup'} method="get" {...external} onSubmit={prepare}>
      <input type="hidden" name="utm_source" value="direct"/>
      <input type="hidden" name="vrm" defaultValue=""/>
      <label htmlFor="wv-registration">Your registration</label>
      <div className="valuation-lookup">
        <input id="wv-registration" type="text" placeholder="AB12 CDE" autoComplete="off" autoCapitalize="characters"
          spellCheck={false} maxLength={9} aria-describedby="valuation-provider" required
          pattern="[a-zA-Z0-9 ]+" title="Use letters, numbers and spaces only" onInput={e=>e.currentTarget.setCustomValidity('')}/>
        <button disabled={!ready} className="btn">Find my vehicle <ArrowUpRight size={18} aria-hidden="true"/></button>
      </div>
      <p id="valuation-provider">This sends your registration to Quick Sale Scotland for a lookup using Auto Trader Valuations. <a href={sell+'/legal/privacy-policy'} {...external}>Privacy policy</a></p>
    </form>
    <a className="underline" href={sell+'/manual-lookup'} {...external}>Enter vehicle details manually <ArrowUpRight size={17} aria-hidden="true"/></a>
  </>
}

function Exchange({options,selected,onSelect}){
  return <form action={exchange} method="get" {...external}>
    <input type="hidden" name="url" value="https://www.wcmotors.co.uk"/>
    <input type="hidden" name="hideGeneralSelect" value="0"/>
    <label htmlFor="valuation-car">Which car are you interested in?</label>
    <div className="valuation-choice">
      <select name="partex_vehicle_id" id="valuation-car" value={selected?.id||'0'} onChange={e=>onSelect(e.target.value)}>
        <option value="0">I haven’t decided yet</option>
        {options.map(c=><option value={c.id} key={c.id}>{carName(c)} · {c.year}</option>)}
      </select>
      <ChevronDown size={19} aria-hidden="true"/>
    </div>
    <button className="btn">Get a part exchange quote <ArrowUpRight size={18} aria-hidden="true"/></button>
    <p>Our form opens on vehicle-enquiry.co.uk. Have your mileage, MOT date and service history to hand.</p>
  </form>
}

export default function Valuation({part=false,car,cars=[]}){
  const options=cars.filter(c=>c.status==='available').sort((a,b)=>carName(a).localeCompare(carName(b),'en-GB')||b.year-a.year)
  const [choice,setChoice]=useState(car?.id)
  const selected=part&&options.find(c=>c.id===choice)
  return <section className="valuation wrap">
    <div>
      <nav aria-label="Valuation options">
        <a href={hrefFor('sell')} aria-current={!part?'page':undefined}>Sell outright</a>
        <a href={hrefFor('part-exchange')} aria-current={part?'page':undefined}>Part exchange</a>
      </nav>
      <h1>{part?'Part exchange':'Sell your car'}</h1>
      <p>{part?'Put the value of your current car towards your next one. We’ll contact you with a free quote.':'Get a free, no-obligation valuation for your car, van or pickup.'}</p>
      {part?<Exchange options={options} selected={selected} onSelect={setChoice}/>:<Registration/>}
      <div className="valuation-contact"><a href={phone} className="inline"><Phone size={17} aria-hidden="true"/>01294 443333</a>
        <a href={hrefFor('contact')} className="underline">Opening hours</a>
      </div>
    </div>
    {selected?<a href={hrefFor('car/'+selected.id)} className="valuation-photo">
      <img src={selected.images[0]} alt=""/>
      <span>{selected.year} {carName(selected)}<span>View car</span></span>
    </a>:<img className="valuation-photo" src={asset('./assets/porsche-exterior.webp')} alt="Porsche 911 Carrera 4 GTS at West Coast Motors"/>}
  </section>
}
