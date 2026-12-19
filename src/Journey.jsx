import React, { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, LockKeyhole, X } from 'lucide-react'
import { money, monthly } from './utils.js'
import './journey.css'

const titles = {
  reserve: 'Reserve this car', visit: 'Plan your visit', sell: 'Value your car',
  finance: 'Explore finance', enquire: 'Enquire about this car', contact: 'Get in touch'
}
const confirmations = {
  reserve: 'Demo reservation saved', visit: 'Visit request saved', sell: 'Valuation saved',
  finance: 'Finance request saved', enquire: 'Enquiry saved', contact: 'Message saved'
}
const demo = {name: 'Alex Morgan', email: 'alex@example.com', phone: '07700 900123'}
const vehicleName = v => [v.year, v.make, v.model].join(' ')
const pounds = n => n.toLocaleString('en-GB', {style:'currency', currency:'GBP'})
const iso = date => date.toISOString().slice(0, 10)
const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

// Construct calendar dates in Dalry even when a visitor is in another time zone.
function calendar() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year:'numeric', month:'2-digit', day:'2-digit',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).formatToParts(new Date()).map(x => [x.type, x.value]))
  const today = [parts.year, parts.month, parts.day].join('-')
  const after = n => new Date(Date.parse(today) + n * 86400000)
  return {today, now: parts.hour + ':' + parts.minute, last:iso(after(60)),
    next:iso(after(1).getUTCDay() === 0 ? after(2) : after(1))}
}

function availability(date, leads, cal) {
  const day = new Date(date).getUTCDay()
  const error = message => ({slots:[], message})
  if (!date || isNaN(day) || date < cal.today || date > cal.last)
    return error('Choose a date from today through the next 60 days.')
  if (!day) return error('The showroom is closed on Sundays. Please choose another day.')
  if (day === 1) return date === cal.today && cal.now >= '17:00'
    ? error('Please choose a later date.')
    : {slots:['By arrangement'], message:'Monday visits are by arrangement. A time would need to be agreed separately.'}
  const saturday = day === 6
  const times = Array.from({length: saturday ? 6 : 8}, (_, i) =>
    String(9 + i).padStart(2, '0') + (saturday ? ':30' : ':00'))
  const slots = times.filter(time => (date !== cal.today || time > cal.now) &&
    !leads.some(l => l.type === 'visit' && l.details?.Date === date && l.details.Time === time &&
      !['cancelled','declined','closed','won'].includes(l.status?.toLowerCase())))
  return slots.length ? {slots} : error('There are no times left on this date. Please choose another day.')
}

function Choices({label, options, value, onChange, compact}) {
  return <fieldset className="wj-choice">
    <legend>{label}</legend>
    <div className={compact ? 'wj-options wj-compact' : 'wj-options'}>
      {options.map(option => {
        const [key, info] = Array.isArray(option) ? option : [option]
        return <label key={key} data-selected={key === value}>
          <input type="radio" name={label} value={key} checked={key === value}
            onChange={() => onChange(key)} required />
          <span><span>{key}</span>{info && <small>{info}</small>}</span>
          {!compact && <i>{key === value && <Check size={13} strokeWidth={3} />}</i>}
        </label>
      })}
    </div>
  </fieldset>
}

function Summary({rows}) {
  return <dl className="wj-summary">{Object.entries(rows).map(([label, value]) =>
    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}

function Quote({car, deposit, months, apr}) {
  const amount = car.price - deposit
  const payment = monthly(car.price, deposit, months, apr)
  const total = payment * months + deposit
  return <>
    <div className="wj-figure" aria-live="polite"><span>Illustrative hire purchase</span>
      <strong>{pounds(payment)} <small>/ month</small></strong></div>
    <Summary rows={{'Cash price':money(car.price), 'Amount borrowed': money(amount),
      'Total interest': pounds(total - car.price), 'Total payable incl. deposit': pounds(total)}} />
    <p className="wj-note">Assumes {months} equal monthly payments at a fixed {apr}% APR with no fees. Illustrative figures only. Rounding may affect the final payment.</p>
  </>
}

function estimateValue(f, year, car) {
  // Illustrative sample prices. An individual vehicle is never looked up or appraised.
  const samplePrice = {'Small car':19000,'Family car':29000,'SUV':38000,'Premium car':51000}[f.segment]
  const condition = {Excellent:1.08, Good:1, Fair:0.78}[f.condition]
  const estimate = Math.max(500, samplePrice * 0.88 ** (year - f.year) * Math.exp(-f.mileage / 250000) * condition)
  const range = [0.9,1.1].map(factor => Math.round(estimate * factor / 50) * 50)
  const result = {Estimate:range.map(money).join(' – ')}
  if (car) {
    const [low,high] = [range[1],range[0]].map(value => Math.max(0, car.price - value))
    result['Estimated balance to pay'] = low === high ? money(low) : money(low) + ' – ' + money(high)
  }
  return result
}

function JourneyForm({mode, car, cars = [], onClose, onSubmit, initial = {}, leads = []}) {
  const dialog = useRef(null)
  const heading = useRef(null)
  const panel = useRef(null)
  const [review, setReview] = useState(false)
  const [receipt, setReceipt] = useState(null)
  const [error, setError] = useState('')
  const cal = calendar()
  const available = cars.filter(c => c.status === 'available')
  const selected = car || available[0]
  const subject = initial.subject || ''
  const [f, setFields] = useState(() => ({
    ...demo, carId:selected?.id, method:'Collection', postcode:'', date:cal.next, time:'',
    appointment:car || /test/i.test(subject) ? 'Test drive' : 'Showroom visit',
    subject:/video/i.test(subject) ? 'Personalised video' : subject || 'General enquiry', message:'',
    vehicle:'', year:'', mileage:'', segment:'Family car', condition:'Good',
    deposit:initial.deposit ?? Math.round((selected?.price || 0) / 10),
    months:initial.months || 48, apr:initial.apr ?? 10.9,
    request:/apply|application/i.test(subject) ? 'Finance application' : 'Soft credit check'
  }))
  const set = patch => {setFields(prev => ({...prev,...patch})); setError('')}
  const bind = key => ({value:f[key], onChange:e => set({[key]:e.target.value})})
  const choose = key => ({value:f[key], onChange:value => set({[key]:value})})
  const needsCar = mode === 'finance' || (mode === 'visit' && f.appointment === 'Test drive')
  const vehicle = car || (needsCar ? available.find(c => c.id === f.carId) : null)
  const unavailable = ((needsCar || mode === 'reserve') && vehicle?.status !== 'available') ||
    (mode === 'reserve' && vehicle?.price < 250)
  const {slots, message} = availability(f.date, leads, cal)
  const time = slots[0] === 'By arrangement' ? slots[0] : f.time
  const year = Number(cal.today.slice(0, 4))
  const maxDeposit = (vehicle?.price || 1) - 1
  const deposit = clamp(Number(f.deposit),0,maxDeposit)
  const months = Number(f.months)
  const apr = clamp(Number(f.apr),0,40)
  const valuation = mode === 'sell' ? estimateValue(f, year, car) : null
  const details = () => {
    switch (mode) {
      case 'reserve': return {Method:f.method, ...(f.method === 'Delivery' && {'Postcode area':f.postcode.trim().toUpperCase()}),
        'Simulated deposit':'£250', 'Remaining balance':money(vehicle.price - 250)}
      case 'visit': return {Appointment:f.appointment, Date:f.date, Time:time}
      case 'sell': return {Request:car ? 'Part exchange' : 'Sell my car', Vehicle:f.vehicle.trim(),
        Year:Number(f.year), Mileage:Number(f.mileage), Type:f.segment, Condition:f.condition, ...valuation}
      case 'finance': return {Request:f.request, Deposit:money(deposit), Term:months + ' months',
        APR:apr + '%', 'Illustrative monthly payment':pounds(monthly(vehicle.price, deposit, months, apr))}
      default: return {Subject:f.subject, ...(f.message.trim() && {Message:f.message.trim()})}
    }
  }
  useLayoutEffect(() => {
    const el = dialog.current
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    el.showModal()
    return () => {el.close(); root.style.overflow = previous}
  }, [])
  useLayoutEffect(() => {
    panel.current.scrollTop = 0
    heading.current.focus({preventScroll:true})
  }, [review, receipt])

  function proceed(e) {
    e.preventDefault()
    if (unavailable || receipt) return
    if (mode === 'visit' && !availability(f.date, leads, calendar()).slots.includes(time)) {
      setReview(false)
      setError('Select an available time for your visit.')
      return
    }
    if (!review && ['contact','enquire'].includes(mode) && f.subject !== 'Personalised video' && !f.message.trim()) {
      setError('Please write a message.')
      return
    }
    if (!review) {
      setError('')
      setReview(true)
      return
    }
    const result = onSubmit({type:mode, carId:vehicle?.id || null, name:f.name.trim(),
      email:f.email.trim(), phone:f.phone.trim(), details:details()})
    if (result?.conflict) setError('The price or availability changed. Reopen the listing for the current details.')
    else if (result) setReceipt(result)
    else if (mode === 'visit') {
      setFields(prev => ({...prev, time:''}))
      setReview(false)
      setError('That time has just been taken. Please choose another time or date.')
    } else setError('The price or availability has changed. Please reopen the listing before reserving.')
  }

  const title = receipt ? confirmations[mode] : review ? 'Review your request'
    : mode === 'sell' && car ? 'Part exchange' : titles[mode]
  const next = {sell:'See my estimate', finance:'Review illustration'}[mode] || 'Continue'
  const action = {reserve:'Simulate £250 reservation', finance:'Save demo request', sell:'Save valuation',
    visit:'Save visit request', enquire:'Save enquiry', contact:'Save message'}[mode]
  const visitFields = mode === 'visit' && <Choices label="Appointment" options={['Test drive','Showroom visit']}
    {...choose('appointment')} compact />
  const receiptNote = {
    reserve:'No money has been taken. The reservation applies to this demo only.',
    finance:'No credit search was made and no application went to a lender.',
    visit:'This is a demo request. No appointment has been booked with the showroom.',
    sell:'This illustrative estimate is saved on this device. No offer has been made.'
  }[mode] || 'Your demo message is stored in this browser. Nothing was sent to the showroom.'

  return <dialog ref={dialog} className="wj-dialog" aria-labelledby="wj-title"
    onCancel={e => {e.preventDefault(); onClose()}}
    onClick={e => {if (e.target === dialog.current && e.clientX < dialog.current.getBoundingClientRect().left) onClose()}}>
    <div className="wj-shell">
      <header className="wj-head">
        {review && !receipt && <button type="button" aria-label="Go back" onClick={() => {setReview(false); setError('')}}><ArrowLeft size={20}/></button>}
        <span>{receipt ? 'Complete' : review ? 'Step 2 of 2' : 'Step 1 of 2'}</span>
        <button type="button" aria-label="Close" onClick={onClose}><X size={21}/></button>
      </header>
      <form onSubmit={proceed} autoComplete="off">
        <div className="wj-scroll" ref={panel}>
          <div className="wj-demo"><LockKeyhole size={13}/> Demo only · Saved in this browser</div>
          {receipt && <CheckCircle2 size={34} strokeWidth={1.35} className="wj-success"/>}
          <h2 ref={heading} tabIndex={-1} id="wj-title">{title}</h2>
          {receipt && <><p className="wj-copy">{receiptNote}</p>
            <div className="wj-ref"><span>Reference</span><strong>{receipt.id}</strong></div></>}
          {!review && visitFields}
          {!review && !car && needsCar && available.length > 0 && <label>Choose a car
            <select value={f.carId ?? ''} required onChange={e => {
              const nextCar = available[e.target.selectedIndex]
              set({carId:nextCar.id, deposit:Math.round(nextCar.price / 10)})
            }}>{available.map(c => <option key={c.id} value={c.id}>{vehicleName(c)} · {money(c.price)}</option>)}</select>
          </label>}
          {vehicle && <div className="wj-vehicle">
            {vehicle.images?.[0] && <img src={vehicle.images[0]} alt=""/>}
            <div><b>{vehicleName(vehicle)}</b><small>{vehicle.trim}</small><strong>{money(vehicle.price)}</strong></div>
          </div>}
          {receipt ? <Summary rows={receipt.details}/> : unavailable ? <p role="alert" className="wj-warning">This selection is unavailable. Please choose another car.</p> :
            review ? <>
              {mode === 'sell' && <><div className="wj-figure"><span>Illustrative valuation</span><strong>{valuation.Estimate}</strong></div>
                <p className="wj-note">Based on the vehicle type, age, mileage and condition you entered. This demo uses sample prices. A firm offer would require an inspection.</p></>}
              <Summary rows={details()} />
              {mode === 'reserve' && <p className="wj-note">This simulates a £250 deposit towards the purchase price. No card details or payment are required.</p>}
              {mode === 'finance' && <div className="wj-contact">
                <h3>{f.request === 'Soft credit check' ? 'Checking eligibility' : 'Applying for finance'}</h3>
                <p className="wj-note">{f.request === 'Soft credit check'
                  ? 'A provider would ask for your permission and verify your identity before checking eligibility. This demo skips those steps and makes no search.'
                  : 'A lender would need to verify your identity, assess affordability and ask to search your credit file. This demo collects no financial records and submits nothing.'}</p>
              </div>}
              <div className="wj-contact"><h3>Contact details</h3>
                <p className="wj-note">We’ve filled in sample details. Please use fictional information only.</p></div>
              <label>Full name<input {...bind('name')} required pattern=".*\S.*" maxLength={80} /></label>
              <label>Email address<input {...bind('email')} required type="email" maxLength={150} /></label>
              <label>Phone number<input {...bind('phone')} type="tel" required pattern="\+?(?=(?: *[0-9]){7})[0-9 ]{7,20}" title="Use digits, spaces and an optional leading plus." /></label>
            </> : <>
              {mode === 'reserve' && <>
                <p className="wj-copy">Try a £250 reservation. The deposit comes off the car price in this demo. No payment will be taken.</p>
                <Choices label="How would you like to get your car?" {...choose('method')}
                  options={[[ 'Collection','From our Dalry showroom'],['Delivery','Request a separate delivery quote']]} />
                {f.method === 'Delivery' && <label>Postcode area<input {...bind('postcode')} required placeholder="e.g. KA24" pattern="[A-Za-z]{1,2}[0-9][A-Za-z0-9]?" title="Enter the first part of a UK postcode, such as KA24." maxLength={4}/></label>}
                <Summary rows={{'Simulated deposit':'£250', 'Remaining balance':money(vehicle.price-250)}} />
              </>}
              {mode === 'visit' && <>
                <label>Preferred date<input type="date" value={f.date} required min={cal.today} max={cal.last}
                  onChange={e => set({date:e.target.value,time:''})}/></label>
                {message && <p role="status" className={slots.length ? 'wj-note' : 'wj-warning'}>{message}</p>}
                {slots.length > 0 && slots[0] !== 'By arrangement' && <Choices label="Preferred time (UK)" options={slots} {...choose('time')} compact/>}
                <p className="wj-note">Dalry showroom · Tuesday to Friday 09:00–17:00, Saturday 09:30–15:30. Monday by arrangement. Closed Sunday.</p>
              </>}
              {mode === 'sell' && <>
                <p className="wj-copy">Get an illustrative estimate using sample vehicle prices.</p>
                <label>Make and model<input {...bind('vehicle')} placeholder="e.g. Ford Fiesta" required pattern=".*\S.*" maxLength={80}/></label>
                <div className="wj-pair">
                  <label>Year<input type="number" inputMode="numeric" {...bind('year')} required min={1980} max={year} placeholder="2019" /></label>
                  <label>Mileage<input type="number" inputMode="numeric" {...bind('mileage')} required min={0} max={999999} placeholder="42000" /></label>
                </div>
                <label>Vehicle type<select {...bind('segment')}>{['Small car','Family car','SUV','Premium car'].map(x => <option key={x}>{x}</option>)}</select></label>
                <Choices label="Overall condition" options={['Excellent','Good','Fair']} {...choose('condition')} compact/>
              </>}
              {mode === 'finance' && <>
                <label>Deposit (£)<input type="number" inputMode="numeric" required min={0} max={maxDeposit} {...bind('deposit')}/></label>
                <input type="range" aria-label="Adjust deposit" min={0} max={maxDeposit} value={deposit} onChange={e => set({deposit:Number(e.target.value)})}/>
                <div className="wj-pair">
                  <label>Term (months)<select {...bind('months')}>{[...new Set([12,24,36,48,60,months])].sort((a,b) => a-b).map(x => <option key={x}>{x}</option>)}</select></label>
                  <label>APR (%)<input type="number" inputMode="decimal" required min="0" max="40" step="0.01" {...bind('apr')} /></label>
                </div>
                <Quote car={vehicle} {...{deposit, months, apr}} />
                <Choices label="Explore the next step" {...choose('request')} options={[
                  ['Soft credit check','See how an eligibility enquiry would work.'],
                  ['Finance application','See how to request a full finance application.']]}/>
                <p className="wj-note">The next screen explains the process. No credit search, lending decision or application will take place.</p>
              </>}
              {(mode === 'enquire' || mode === 'contact') && <>
                <label>Subject<select {...bind('subject')}>{[...new Set(['General enquiry',
                  ...(mode === 'enquire' ? ['Personalised video','Vehicle history','Part exchange'] : ['Finding a car','Aftersales']),
                  'Delivery','Finance',f.subject])].map(x => <option key={x}>{x}</option>)}</select></label>
                <label>{f.subject === 'Personalised video' ? 'What would you like to see? (optional)' : 'Your message'}
                  <textarea {...bind('message')} required={f.subject !== 'Personalised video'} maxLength={1000} rows={5}
                    placeholder={f.subject === 'Personalised video' ? 'e.g. Boot space and the rear seats' : 'How can we help?'}/>
                </label>
              </>}
            </>}
        </div>
        <footer className="wj-foot">
          {error && <p className="wj-warning" role="alert">{error}</p>}
          {receipt || unavailable ? <button type="button" onClick={onClose}>{receipt ? 'Done' : 'Close'}<Check size={17}/></button>
            : <button type="submit" disabled={mode === 'visit' && !slots.length}>{review ? action : next}<ArrowRight size={18}/></button>}
        </footer>
      </form>
    </div>
  </dialog>
}

export default function Journey(props) {
  return <JourneyForm key={props.mode + '-' + props.car?.id} {...props} />
}
