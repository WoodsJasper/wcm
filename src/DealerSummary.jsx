import React from 'react'
import {Phone, Play, Heart, ChevronLeft} from 'lucide-react'
import {mi, money, phone} from './utils.js'
import './dealer.css'

function Contact({car,compact=false}) {
  const available=car.status==='available'
  return <div className={compact?'wc-buy-bar':'wc-next'}>
    {compact&&<div><span>{car.year} · {mi(car.miles)}</span><strong>{money(car.price)}</strong></div>}
    {available&&<a className="btn wc-reserve" href={car.reserveUrl} target="_blank" rel="noopener noreferrer"><span>Reserve for £250</span>{compact&&<small>On dealer site</small>}</a>}
    {(!compact||!available)&&<a className="btn outline" href={car.callbackUrl} target="_blank" rel="noopener noreferrer">Request a call back</a>}
  </div>
}

export function DealerToolbar({goBack,replay,saved,toggle}) {
  return <div className="wv-toolbar wc-dealer-toolbar">
    <button onClick={goBack}><ChevronLeft size={17}/>Back</button>
    <button onClick={replay}><Play size={14} fill="currentColor"/>Replay film</button>
    <button onClick={toggle} aria-pressed={saved} aria-label={saved?'Remove from saved cars':'Save car'}>
      <Heart size={18} fill={saved?'currentColor':'none'}/>{saved?'Saved':'Save'}
    </button>
  </div>
}
export function DealerSummary({car}) {
  return <div className="wc-offer">
    <div className="wc-identity">
      <p className="wc-marque">{car.make}</p>
      <h1>{car.model}</h1>
      <p>{car.trim}</p>
    </div>
    <div className="wc-deal">
      <div className="wc-cost"><strong>{money(car.price)}</strong><span>{car.year} · {mi(car.miles)}</span></div>
      {car.status!=='available' && <p className="wc-availability">{car.status}</p>}
      <dl className="wc-stats">
        {[['Engine',car.engine+' flat-six'],['Power',car.power+' bhp'],['Gearbox','PDK'],['Drive','All-wheel']].map(([label,value])=>
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      <Contact car={car}/>
      <p className="wc-hand-off">{car.status==='available'?'Continue on the West Coast Motors website to reserve this car or arrange a call.':'Check availability with West Coast Motors.'}</p>
      <div className="wc-personal">
        <h2>Speak to the team</h2>
        <p>Arrange a test drive, discuss finance or get a part exchange valuation. Quote <b>{car.registration}</b>.</p>
        <a href={phone}><Phone size={17}/>01294 443333</a>
        <a className="wc-advert" href={car.listing} target="_blank" rel="noopener noreferrer">View dealer listing</a>
      </div>
    </div>
  </div>
}
export function MobileReservation({car}) {return <Contact car={car} compact/>}
