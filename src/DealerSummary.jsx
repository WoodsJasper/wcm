import React from 'react'
import {Phone, Mail, Heart, ChevronLeft} from 'lucide-react'
import {mi, money, phone, enquiryHref, hrefFor} from './utils.js'
import './dealer.css'
import {checkedDate} from './stock.js'

export function DealerToolbar({goBack, saved, toggle}) {
  return <div className="wv-toolbar">
    <button onClick={goBack}><ChevronLeft size={18} aria-hidden="true"/>Back</button>
    <button onClick={toggle} aria-pressed={saved} aria-label={saved?'Remove from saved cars':'Save car'}>
      <Heart size={18} fill={saved?'currentColor':'none'} aria-hidden="true"/>{saved?'Saved':'Save car'}
    </button>
  </div>
}

function canReserve(car) {
  return car.status === 'available' && Boolean(car.reserveUrl)
}

function PrimaryAction({car}) {
  if (canReserve(car)) {
    return <a className="btn" href={car.reserveUrl} target="_blank" rel="noopener noreferrer">Reserve for £250</a>
  }
  if (car.listing) {
    return <a className="btn" href={car.listing} target="_blank" rel="noopener noreferrer">Check availability</a>
  }
  return <a className="btn" href={enquiryHref(car)}>Email enquiry</a>
}

function Price({car}) {
  return <div className="wc-cost">
    <strong>{car.price ? money(car.price) : <abbr title="Price on application">POA</abbr>}</strong>
    <span>{[car.year, Number.isFinite(car.miles) && mi(car.miles)].filter(Boolean).join(' · ')}</span>
  </div>
}

export function DealerSummary({car}) {
  const stats = [['Engine',car.engine], ['Gearbox',car.gearbox], ['Fuel',car.fuel]].filter(([,value])=>value)
  return <div className="wc-offer">
    <div className="wc-identity">
      <h1><span>{car.make}</span> {car.model}</h1>
      {car.trim && <p>{car.trim}</p>}
    </div>
    <div className="wc-deal">
      <Price car={car}/>
      {car.status && car.status!=='available' && <p className="wc-availability">{car.status}</p>}
      {stats.length > 0 && <dl className="wc-stats">
        {stats.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>}
      <div className="wc-next">
        <PrimaryAction car={car}/>
        {car.callbackUrl && <a className="btn outline" href={car.callbackUrl} target="_blank" rel="noopener noreferrer">Request a call back</a>}
      </div>
      {car.listing && (canReserve(car) ?
        <p className="wc-hand-off">Checked {checkedDate} · <a href={car.listing} target="_blank" rel="noopener noreferrer">Availability and terms</a></p> :
        <p className="wc-hand-off wc-listing-note">Checked {checkedDate}</p>)}
      {car.status==='available'&&<div className="wc-service-links">
        {car.price>0&&<a href={hrefFor('finance?car='+car.id)}>Finance options</a>}
        <a href={hrefFor('part-exchange?car='+car.id)}>Part exchange</a>
      </div>}
      <div className="wc-personal">
        {car.registration && <p>Registration <b>{car.registration}</b></p>}
        <div>
          <a href={phone}><Phone size={17} aria-hidden="true"/>01294 443333</a>
          {car.listing && <a href={enquiryHref(car)}><Mail size={17} aria-hidden="true"/>Email enquiry</a>}
        </div>
      </div>
    </div>
  </div>
}

export function MobileContact({car}) {
  return <div className="wc-buy-bar">
    <Price car={car}/>
    <a className="wc-call" href={phone} aria-label="Call West Coast Motors on 01294 443333"><Phone size={19} aria-hidden="true"/></a>
    <PrimaryAction car={car}/>
  </div>
}
