import React, {useLayoutEffect, useRef, useState} from 'react'
import {Check, ChevronLeft, ChevronRight, Maximize2, X} from 'lucide-react'
import {carName, thumbnail, hrefFor} from './utils.js'
import {CarCard} from './Inventory.jsx'
import './vehicle.css'
import {DealerToolbar,DealerSummary,MobileContact} from './DealerSummary.jsx'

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
  const groups = car.photoGroups || []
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
    {groups.length > 1 && <div className="wv-groups" role="group" aria-label="Photo categories">
      {groups.map(({label, start, count}) =>
        <button key={label} onClick={() => setIndex(start)} aria-pressed={index >= start && index < start + count}>
          {label}<span aria-hidden="true">{count}</span>
        </button>)}
    </div>}
    <div className="wv-thumbs" ref={rail} role="group" aria-label="Original dealer photos">
      {car.images.map((src,i) => <button key={src} aria-label={'Show photo ' + (i+1)}
        aria-current={i === index ? 'true' : undefined} tabIndex={i === index ? 0 : -1} onClick={() => setIndex(i)}>
        <img src={thumbnail(src)} alt="" loading={Math.abs(i-index)<2?"eager":"lazy"} fetchPriority="low" decoding="async" draggable={false}/>
      </button>)}
    </div>
  </div>
}

function Gallery({car}) {
  const [index, setIndex] = useState(0)
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(null)
  const start = useRef(null)
  const lastSwipe = useRef(-Infinity)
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
    if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) {
      lastSwipe.current = performance.now()
      change(dx > 0 ? -1 : 1)
    }
  }
  function photos(expanded) {
    const image = <img key={index} src={car.images[index]} onError={()=>setFailed(index)} alt={name + ', dealer photo ' + (index+1)} fetchPriority="high" draggable={false}/>
    return <>
      <div className="wv-stage" onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
        onTouchEnd={endSwipe} onTouchCancel={() => {start.current = null}}
        onClickCapture={e => {
          // Some touch browsers dispatch a click at the end of a swipe.
          if (e.detail && performance.now() - lastSwipe.current < 350) e.stopPropagation()
        }}>
        {failed === index ? <div className="wv-unavailable">
          <span role="status">This photo couldn’t load.</span>
          <button onClick={() => setFailed(null)}>Try again</button>
        </div> : expanded ? image : <button aria-label="Open full-screen gallery" className="wv-open" onClick={() => setFull(true)}>
          {image}<span><Maximize2 size={17}/></span>
        </button>}
        <span className="wv-count" aria-live={expanded === full ? "polite" : "off"} aria-atomic="true">{(index+1)+' / '+count}</span>
        {count > 1 && <>
          <button className="wv-prev" aria-label="Previous photo" onClick={() => change(-1)}><ChevronLeft size={21}/></button>
          <button className="wv-next" aria-label="Next photo" onClick={() => change(1)}><ChevronRight size={21}/></button>
        </>}
      </div>
      {count > 1 && <PhotoStrip car={car} index={index} setIndex={setIndex} active={expanded === full}/>}
    </>
  }
  return <section className="wv-gallery" aria-label="Vehicle photos" onKeyDown={onKeys}>
    {photos(false)}
    {full && <Viewer name={name} close={() => setFull(false)}>{photos(true)}</Viewer>}
  </section>
}

function Details({car}) {
  const specs = Object.entries({
    'Body style':car.body, 'Power':car.power ? car.power+' bhp' : null, 'Drive':car.drive,
    'Colour':car.colour, 'Doors':car.doors, 'Seats':car.seats
  }).filter(([,value]) => value)
  const hasOverview = car.description || car.features?.length
  if (!hasOverview && !specs.length) return null
  return <section className="wv-details">
    {hasOverview ? <div>
      <h2>About this car</h2>
      {car.description && <p>{car.description}</p>}
      {car.features?.length > 0 && <ul>{car.features.map(feature =>
        <li key={feature}><Check size={17} strokeWidth={1.6} aria-hidden="true"/>{feature}</li>)}</ul>}
    </div> : null}
    {specs.length > 0 && <div>
      <h2>Specification</h2>
      <dl>{specs.map(([label,value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </div>}
  </section>
}

export default function Vehicle({car,cars,saved,toggle,goBack}) {
  const distance = c => car.price && c.price ? Math.abs(c.price-car.price) : Number.MAX_SAFE_INTEGER
  const related = cars.filter(c => c.id !== car.id && c.status === 'available')
    .sort((a,b) => Number(b.body === car.body) - Number(a.body === car.body) ||
      distance(a) - distance(b)).slice(0,3)
  return <article className="wv-page wrap wc-listing">
    <DealerToolbar goBack={goBack} saved={saved.includes(car.id)} toggle={()=>toggle(car.id)}/>
    <div className="wv-main">
      <div className="wv-hero">
        <Gallery car={car} key={car.id}/>
        <DealerSummary car={car}/>
      </div>
      <Details car={car}/>
      <MobileContact car={car}/>
    </div>
    {related.length > 0 && <section className="wv-related">
      <div><h2>Similar cars</h2><a className="wv-link" href={hrefFor('cars')}>View all cars</a></div>
      <div className="wi-grid">{related.map(c => <CarCard key={c.id} car={c} saved={saved} toggle={toggle}/>)}</div>
    </section>}
  </article>
}
