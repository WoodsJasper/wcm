import {models} from './modelInfo.js'
import React, {useLayoutEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowUpRight, Clapperboard, Check, ChevronLeft, ChevronRight, Heart, Maximize2, Video, X} from 'lucide-react'
import {money, monthly, carName, mi, go} from './utils.js'
import {CarCard} from './Inventory.jsx'
import './vehicle.css'
import {DealerToolbar,DealerSummary,MobileReservation} from './DealerSummary.jsx'

function Viewer({name, close, children}) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const el = dialog.current
    const root = document.documentElement
    const previous = root.style.overflow
    root.style.overflow = 'hidden'
    el.showModal()
    return () => {el.close(); root.style.overflow = previous}
  }, [])
  return <dialog ref={dialog} className="wv-viewer" aria-label={name + ' photos'} onCancel={close}>
    <div className="wv-full">
      <header><span>{name}</span><button onClick={close} aria-label="Close gallery"><X size={24}/></button></header>
      {children}
    </div>
  </dialog>
}

function PhotoStrip({car, index, setIndex, active}) {
  const rail = useRef(null)
  const groups = car.photoGroups.length ? car.photoGroups : [{label:'Dealer photos', start:0, count:car.images.length}]
  useLayoutEffect(() => {
    const node = rail.current
    if (!active) return
    const align = () => {
      const button = node.children[index]
      // Keep the photo in view without scrolling the whole page or its dialog.
      const left = button.offsetLeft, right = left + button.offsetWidth
      if (left < node.scrollLeft || right > node.scrollLeft + node.clientWidth) {
        node.scrollLeft = left - (node.clientWidth - button.offsetWidth) / 2
      }
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(node)
    return () => observer.disconnect()
  }, [index, active])
  return <div className="wv-strip">
    <div className="wv-groups" role="group" aria-label="Photo categories">
      {groups.map(({label, start, count}) =>
        <button key={label} onClick={() => setIndex(start)} aria-pressed={index >= start && index < start + count}>
          {label}<span aria-hidden="true">{count}</span>
        </button>)}
    </div>
    <div className="wv-thumbs" ref={rail} role="group" aria-label="Original dealer photos">
      {car.images.map((src,i) => <button key={src} aria-label={'Show photo ' + (i+1)}
        aria-current={i === index ? 'true' : undefined} tabIndex={i === Math.max(0,index) ? 0 : -1} onClick={() => setIndex(i)}>
        <img src={src} alt="" loading={i<10||Math.abs(i-index)<6?"eager":"lazy"} decoding="async" draggable={false}/>
      </button>)}
    </div>
  </div>
}

function Gallery({car}) {
  const [index, setIndex] = useState(0)
  const [full, setFull] = useState(false)
  const start = useRef(null)
  const name = carName(car)
  const count = car.images.length
  const change = step => setIndex(i => (i + step + count) % count)
  function onKeys(e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowLeft' ? -1 : 1
    const rail = e.target.closest('.wv-thumbs')
    if (!rail) return change(dir)
    const next = (Array.from(rail.children).indexOf(e.target.closest('button')) + count + dir) % count
    setIndex(next)
    rail.children[next].focus({preventScroll:true})
  }
  function endSwipe(e) {
    const first = start.current
    start.current = null
    if (!first || e.touches.length) return
    const dx = e.changedTouches[0].clientX - first.clientX
    const dy = e.changedTouches[0].clientY - first.clientY
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) change(dx > 0 ? -1 : 1)
  }
  function photos(expanded) {
    const image = <img src={car.images[index]} alt={name + ', dealer photo ' + (index+1)} fetchPriority="high" draggable={false}/>
    return <>
      <div className="wv-stage" onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
        onTouchEnd={endSwipe} onTouchCancel={() => {start.current = null}}>
        {expanded ? image : <button aria-label="Open full-screen gallery" className="wv-open" onClick={() => setFull(true)}>
          {image}<span><Maximize2 size={17}/></span>
        </button>}
        <span className="wv-count" aria-live="polite">{(index+1)+' / '+count}</span>
        {count > 1 && <>
          <button className="wv-prev" aria-label="Previous photo" onClick={() => change(-1)}><ChevronLeft size={21}/></button>
          <button className="wv-next" aria-label="Next photo" onClick={() => change(1)}><ChevronRight size={21}/></button>
        </>}
      </div>
      <PhotoStrip car={car} index={index} setIndex={setIndex} active={expanded === full}/>
    </>
  }
  return <section className="wv-gallery" aria-label="Vehicle photos" onKeyDown={onKeys}>
    {photos(false)}
    {full && <Viewer name={name} close={() => setFull(false)}>{photos(true)}</Viewer>}
  </section>
}

function Summary({car,open}) {
  const available = car.status === 'available'
  const terms = {deposit:Math.min(Math.round(car.price / 10), car.price-1), months:48, apr:10.9}
  const payment = monthly(car.price, terms.deposit, terms.months, terms.apr)
  return <div className="wv-summary">
    <div className="wv-meta">
      <span>{car.year} · {car.body}</span>
      <span className="wv-status" data-state={car.status}>{car.status}</span>
    </div>
    <h1>{carName(car)}</h1>
    <p className="wv-trim">{car.trim}</p>
    <dl className="wv-basics">
      {Object.entries({Mileage:mi(car.miles),Gearbox:car.gearbox,Fuel:car.fuel}).map(([k,v]) =>
        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
    </dl>
    <div className="wv-price">{money(car.price)}</div>
    {available && <>
      <div className="wv-payment">
        <span>{money(payment)}/month</span>
        <button className="wv-link" onClick={() => open('finance',car,terms)}>Explore finance</button>
      </div>
      <p className="wv-small">Illustrative hire purchase · {money(terms.deposit)} deposit · {terms.months} months · {terms.apr}% APR</p>
    </>}
    <div className="wv-actions" data-sticky-enquiry={!available || car.price < 250}>
      {available && car.price >= 250 && <button className="btn wv-reserve" onClick={() => open('reserve',car)}>Reserve for £250</button>}
      {available && <button className="btn outline" onClick={() => open('visit',car)}>Book a test drive</button>}
      <button className={'btn wv-enquire ' + (available ? 'outline' : '')} onClick={() => open('enquire',car)}>Enquire</button>
      {!available && <button className="btn outline" onClick={() => go('cars')}>Browse stock</button>}
    </div>
    {available && car.price >= 250 && <p className="wv-small wv-disclaimer">Demo reservation. No payment is taken.</p>}
    {car.listing && <a className="wv-dealer" href={car.listing} target="_blank" rel="noopener noreferrer">
      View dealer listing <ArrowUpRight size={17} aria-hidden="true"/>
    </a>}
    {available && <div className="wv-exchange"><span>Part exchange</span>
      <button className="wv-link" onClick={() => open('sell',car)}>Value your car</button></div>}
  </div>
}

function Details({car}) {
  const specs = {'Engine':car.engine, 'Power':car.power+' bhp', 'Drive':car.drive, 'Colour':car.colour, 'Doors':car.doors, 'Seats':car.seats}
  return <section className="wv-details">
    <div>
      <h2>About this car</h2>
      <p>{car.description}</p>
      <ul>{car.features.map(feature => <li key={feature}><Check size={17} strokeWidth={1.6}/>{feature}</li>)}</ul>
      {car.film?.transcript && <details className="wc-transcript"><summary>Film transcript</summary><p>{car.film.transcript}</p></details>}
    </div>
    <div>
      <h2>Specification</h2>
      <dl>{Object.entries(specs).map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>
  </section>
}

export default function Vehicle({car,cars,saved,toggle,open,showroom,goBack,replay}) {
  const selected = saved.includes(car.id)
  const available = car.status === 'available'
  const reserve = available && car.price >= 250
  const canView = showroom && models[car.id] && car.status !== 'sold'
  const related = cars.filter(c => c.id !== car.id && c.status === 'available')
    .sort((a,b) => Number(b.body === car.body) - Number(a.body === car.body) ||
      Math.abs(a.price-car.price) - Math.abs(b.price-car.price)).slice(0,3)
  return <article className={'wv-page wrap'+(car.film?' wc-listing':'')}>
    {car.film?<DealerToolbar goBack={goBack} replay={replay} saved={selected} toggle={()=>toggle(car.id)}/>:<div className="wv-toolbar">
      <button onClick={goBack}><ArrowLeft size={18}/> Back</button>
      {canView && <button className="wv-mobile-view" aria-label="Watch showroom film" onClick={() => showroom(car)}><Clapperboard size={17}/> Showroom film</button>}
      <button onClick={() => toggle(car.id)} aria-pressed={selected} aria-label={selected ? 'Remove from saved cars' : 'Save car'}>
        <Heart size={18} strokeWidth={1.7} fill={selected ? 'currentColor' : 'none'}/>{selected ? 'Saved' : 'Save'}
      </button>
    </div>}
    <div className="wv-main">
      <div className="wv-hero">
        <Gallery car={car} key={car.id}/>
        {car.film?<DealerSummary car={car}/>:<Summary car={car} open={open}/>}
        {!car.film && (available || canView) && <div className="wv-extras">
          {canView && <button className="wv-desktop-view" onClick={() => showroom(car)}><Clapperboard size={19}/> Watch showroom film</button>}
          {available && <button onClick={() => open('enquire',car,{subject:'Personalised video'})}><Video size={19}/> Request a video</button>}
        </div>}
      </div>
      <Details car={car}/>
      {car.film?<MobileReservation car={car}/>:<div className="wv-mobile">
        <div><strong>{money(car.price)}</strong><span>{reserve ? 'Demo reservation' : car.status}</span></div>
        <button className="btn" onClick={() => open(reserve ? 'reserve' : 'enquire',car)}>{reserve ? 'Reserve for £250' : 'Enquire'}</button>
      </div>}
    </div>
    {related.length > 0 && <section className="wv-related">
      <div><h2>You may also like</h2><button className="wv-link" onClick={() => go('cars')}>View all cars</button></div>
      <div className="wi-grid">{related.map(c => <CarCard key={c.id} car={c} {...{saved,toggle,showroom}}/>)}</div>
      <p className="wv-small">Monthly figures illustrate hire purchase over 48 months with a 10% deposit and 10.9% APR.</p>
    </section>}
  </article>
}
