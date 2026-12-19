import React, {useState} from 'react'
import {ArrowUpRight, ChevronDown, Phone} from 'lucide-react'
import {asset, carName, hrefFor, money, phone} from './utils.js'
import './finance.css'

const provider='https://www.wcmotors.co.uk/'
const vehicleLabel=c=>carName(c)+' · '+c.year+' · '+money(c.price)
const available=c=>c.status==='available'&&c.listing&&c.price>0
export const calculatorUrl=c=>c&&available(c)?c.listing+'#finance-section':null

function FinanceLink({children,href,className='btn'}){
  return <a className={className} href={href} rel="noopener noreferrer" target="_blank">{children}<ArrowUpRight size={18} aria-hidden="true"/></a>
}

export default function Finance({cars,car}){
  const vehicles=cars.filter(available).sort((a,b)=>vehicleLabel(a).localeCompare(vehicleLabel(b),'en-GB',{numeric:true}))
  const [id,select]=useState(car?.id||'')
  const [budget,setBudget]=useState(200)
  const [byCar,setByCar]=useState(Boolean(car))
  const selected=byCar&&vehicles.find(c=>c.id===id)
  return <div className="wf wrap">
    <section className="wf-tools">
      <div>
        <h1>Car finance</h1>
        <div role="group" aria-label="Finance options" className="wf-method">
          <button aria-pressed={!byCar} onClick={()=>setByCar(false)}>Monthly budget</button>
          <button aria-pressed={byCar} onClick={()=>setByCar(true)}>Choose a car</button>
        </div>
        {byCar?<div>
          <label className="wf-select">Vehicle
            <select value={selected?.id||''} onChange={event=>select(event.target.value)}>
              <option value="">Select a car</option>
              {vehicles.map(c=><option key={c.id} value={c.id}>{vehicleLabel(c)}</option>)}
            </select>
            <ChevronDown size={18} aria-hidden="true"/>
          </label>
          <p>Check the available terms and monthly payments for this car. Call us if you need a written quote.</p>
          <div className="actions">
            {selected?<><FinanceLink href={calculatorUrl(selected)}>Open finance calculator</FinanceLink>
              <a className="underline" href={hrefFor('car/'+selected.id)}>View car</a></>:<a className="underline" href={hrefFor('cars')}>Browse our cars</a>}
          </div>
        </div>:<div>
          <div className="wf-range">
            <label htmlFor="wf-limit">Maximum per month</label>
            <output htmlFor="wf-limit">{money(budget)}</output>
            <input id="wf-limit" type="range" min="100" max="1375" step="25" value={budget}
              aria-valuetext={money(budget)+' a month'} onChange={e=>setBudget(Number(e.target.value))}/>
          </div>
          <p>Search by the monthly payments shown in our representative examples. Your quote may differ.</p>
          <FinanceLink href={provider+'search_page.php?budget='+budget}>Search live stock</FinanceLink>
        </div>}
      </div>
      <img src={selected?selected.images[0]:asset('./assets/porsche-interior.webp')} alt={selected?carName(selected):''}/>
    </section>
    <section className="wf-apply">
      <div>
        <h2>Apply for finance</h2>
        <p>Submitting the Codeweavers application on wcmotors.co.uk triggers a hard credit search. Other lenders can see this on your credit file.</p>
      </div>
      <div>
        <FinanceLink href={provider+'finance.php'} className="btn outline">Start application</FinanceLink>
        <a href={phone} className="inline"><Phone size={17} aria-hidden="true"/>01294 443333</a>
      </div>
    </section>
  </div>
}
