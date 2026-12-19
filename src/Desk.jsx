import React, {useEffect, useRef, useState} from 'react'
import {ArrowLeft, ArrowUpRight, CarFront, Check, ChevronRight, Download, Inbox, Mail, Phone, Plug, RotateCcw, Search, Upload, X} from 'lucide-react'
import {money} from './utils.js'
import './desk.css'

const types = {reserve:'Reservation', visit:'Viewing', enquire:'Vehicle enquiry', finance:'Finance', sell:'Sell a car', contact:'General enquiry'}
const stages = ['New', 'Contacted', 'Appointment', 'Won', 'Closed']
const availability = ['available', 'reserved', 'sold']
const title = value => value[0].toUpperCase() + value.slice(1)
const model = car => [car.make, car.model].join(' ')
const activeReservation = lead => lead.type === 'reserve' && !['Won','Closed'].includes(lead.status)
const timestamp = iso => new Date(iso).toLocaleString('en-GB', {day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/London'})
const maxPrice = 9999999

function Status({value}) {
  return <span className="wd-status" data-value={value}>{title(value)}</span>
}

function RecordPanel({heading, close, children}) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="wd-panel" ref={ref} aria-label={heading} onCancel={close}
    onClick={event => { if(event.target === ref.current) close() }}>
    <div>
      <header><h2>{heading}</h2><button type="button" onClick={close} aria-label="Close panel"><X size={21}/></button></header>
      {children}
    </div>
  </dialog>
}

function LeadEditor({lead, car, save, go}) {
  const [status, setStatus] = useState(lead.status)
  const [notes, setNotes] = useState(lead.notes || '')
  const reserved = activeReservation(lead) && car?.status === 'reserved'
  const historical = lead.type === 'reserve' && !reserved
  const details = Object.entries(lead.details || {}).filter(([,v]) => v != null && v !== '')
  return <form onSubmit={event => { event.preventDefault(); save({status, notes}) }}>
    <div className="wd-intro">
      <small>{types[lead.type]} · {timestamp(lead.createdAt)}</small>
      <h3>{lead.name}</h3>
      <small>Reference {lead.id}</small>
      {lead.email && <a href={'mailto:' + lead.email}><Mail size={15}/> {lead.email}</a>}
      {lead.phone && <a href={'tel:' + lead.phone}><Phone size={15}/> {lead.phone}</a>}
    </div>
    {car && <button className="wd-vehicle" type="button" onClick={() => go('car/' + car.id)}>
      <img src={car.images[0]} alt=""/><span><strong>{model(car)}</strong><small>{car.year} · {money(car.price)} · {title(car.status)}</small></span><ArrowUpRight size={18}/>
    </button>}
    {details.length > 0 && <dl>{details.map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{String(value)}</dd></div>)}</dl>}
    <label>Stage<select value={status} disabled={historical} onChange={e => setStatus(e.target.value)}>
      {stages.map(s => <option key={s}>{s}</option>)}
    </select></label>
    {historical && <small>This reservation has ended. You can still update its notes.</small>}
    {reserved && <small>{status === 'Won' ? 'Saving will mark the vehicle as sold.' : status === 'Closed' ? 'Saving will release the vehicle for sale.' : 'Choose Won to mark this vehicle as sold or Closed to release it.'}</small>}
    <label>Internal notes<textarea value={notes} rows="4" onChange={e => setNotes(e.target.value)} placeholder="Add a follow-up or a note for the team"/></label>
    <footer>
      <button className="wd-primary" disabled={status === lead.status && notes === (lead.notes || '')}>Save changes</button>
      {reserved && <button type="button" className="wd-secondary" onClick={() => {
        if(window.confirm('Close this reservation and make the car available again?')) save({status:'Closed', notes})
      }}>Release reservation</button>}
    </footer>
  </form>
}

function StockEditor({car, lead, save, go}) {
  const [price, setPrice] = useState(String(car.price))
  const [status, setStatus] = useState(car.status)
  const [description, setDescription] = useState(car.description || '')
  if(car.reserveUrl) return <div className="wd-intro">
    <img className="wd-photo" src={car.images[0]} alt={model(car)}/>
    <h3>{model(car)}</h3><p>{money(car.price)} · {car.registration}</p>
    <p>This listing links to the dealer’s reservation service. Demo edits are disabled for this car.</p>
    <button type="button" onClick={()=>go('car/'+car.id)}>View listing</button>
  </div>
  return <form onSubmit={event => { event.preventDefault(); save({price:Number(price), status, description}) }}>
    <img className="wd-photo" src={car.images[0]} alt={model(car)}/>
    <div className="wd-intro">
      <small>Stock ID {car.id}</small>
      <h3>{model(car)}</h3>
      <p>{car.year} · {car.trim} · {car.miles.toLocaleString('en-GB')} miles</p>
      <button type="button" onClick={() => go('car/' + car.id)}>View listing <ArrowUpRight size={15}/></button>
    </div>
    <div className="wd-fields">
      <label>Price (£)<input type="number" min="1" max={maxPrice} required value={price} onChange={e => setPrice(e.target.value)}/></label>
      <label>Availability<select value={status} onChange={e => setStatus(e.target.value)}>
        {availability.map(s => <option key={s} value={s}>{title(s)}</option>)}
      </select></label>
    </div>
    {lead && <small>Reserved for {lead.name}. {status === 'reserved' ? 'Making the car available will close this reservation.' : 'Saving will mark this reservation as ' + (status === 'sold' ? 'Won.' : 'Closed.')}</small>}
    <label>Description<textarea rows="6" value={description} onChange={e => setDescription(e.target.value)}/></label>
    <footer><button className="wd-primary" disabled={Number(price) === car.price && status === car.status && description === (car.description || '')}>Save changes</button></footer>
  </form>
}

function download(filename, data, type) {
  const url = URL.createObjectURL(new Blob([data], {type}))
  const a = document.createElement('a')
  a.download = filename
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Each column is a single identifier, whole price or status. Reject extra cells.
function readStock(csv, cars) {
  const lines = csv.trim().split(/\r?\n/)
  const cells = line => line.split(',').map(cell => cell.trim().replace(/^"([^"]*)"$/, '$1'))
  if (cells(lines.shift()).join(',') !== 'id,price,status' || !lines.length) throw Error('Use the stock template with at least one vehicle.')
  const seen = new Set()
  const changes = []
  lines.forEach((line,index) => {
    const [id, price, status, extra] = cells(line)
    const car = cars.find(c => c.id === id)
    const error = reason => { throw Error('Row ' + (index + 2) + ' — ' + reason) }
    if(extra !== undefined || !car) error('Check the stock ID and number of columns.')
    if(seen.has(id)) error('Duplicate stock ID.')
    if(!/^\d+$/.test(price) || Number(price) < 1 || Number(price) > maxPrice) error('Enter a whole price between £1 and £9,999,999 without commas or currency symbols.')
    if(!availability.includes(status)) error('Use available, reserved or sold.')
    seen.add(id)
    if(car.reserveUrl && (car.price !== Number(price) || car.status !== status)) error('This listing links to the dealer and cannot be edited here.')
    if(car.price !== Number(price) || car.status !== status) changes.push({car, patch:{price:Number(price), status}})
  })
  return changes
}

function DataTools({cars, leads, apply, reset}) {
  const [preview, setPreview] = useState([])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const input = useRef(null)
  async function read(event) {
    const file = event.target.files[0]
    if (!file) return
    event.target.value = ''
    setLoading(true)
    setPreview([])
    setMessage('')
    try {
      if (file.size > 1000000) throw Error('Choose a CSV under 1 MB.')
      const changes = readStock(await file.text(), cars)
      if (!changes.length) setMessage('All rows already match your stock.')
      setPreview(changes)
    } catch(error) {
      setMessage(error.message + ' No changes applied.')
    } finally {
      setLoading(false)
    }
  }
  return <div className="wd-data">
    <section>
      <h2>Stock updates</h2>
      <p>Download current prices and availability. Edit the CSV, keep the stock IDs and headings unchanged, then upload it to review the changes.</p>
      <div className="wd-actions">
        <button className="wd-secondary" onClick={() => download('wcm-stock.csv', ['id,price,status', ...cars.map(c => [c.id,c.price,c.status].join(','))].join('\r\n'), 'text/csv')}><Download size={16}/> Stock CSV</button>
        <input type="file" hidden ref={input} accept=".csv,text/csv" onChange={read}/>
        <button className="wd-primary" disabled={loading} onClick={() => input.current.click()}><Upload size={16}/> Import CSV</button>
      </div>
      {message && <p role="status">{message}</p>}
      {preview.length > 0 && <div className="wd-preview">
        {preview.map(({car,patch}) => <p key={car.id}><strong>{model(car)} · {car.id}</strong><br/>{money(car.price)} · {car.status} → {money(patch.price)} · {patch.status}</p>)}
        <p>Releasing a reservation closes the enquiry. Selling a reserved car marks that enquiry as won.</p>
        <div className="wd-actions">
          <button className="wd-primary" onClick={() => {apply(preview);setPreview([])}}>Apply {preview.length} {preview.length === 1 ? 'update' : 'updates'}</button>
          <button className="wd-secondary" onClick={() => setPreview([])}>Cancel</button>
        </div>
      </div>}
      <hr/>
      <h2>Enquiry export</h2>
      <p>Includes contact details and internal notes. Use fictional customer data in this demo.</p>
      <button className="wd-secondary" onClick={() => download('wcm-enquiries.json', JSON.stringify(leads, null, 2), 'application/json')}><Download size={16}/> Enquiries JSON</button>
    </section>
    <section>
      <h2>Connections</h2>
      <p>This demo stores changes in this browser. Live services are disconnected.</p>
      <h3>Autotrader Connect</h3><p>Stock synchronisation requires partner access and dealer authorisation.</p>
      <h3>Codeweavers</h3><p>Live finance quotes and applications require provider approval and configuration.</p>
      <h3>Vehicle data</h3><p>Registration lookups and valuations require an approved data provider.</p>
      <hr/>
      <h2>Reset demo</h2><p>Restore sample stock and enquiries. Your local edits and new enquiries will be deleted.</p>
      <button className="wd-secondary" disabled={loading} onClick={() => {
        if(window.confirm('Restore the original demo and delete all local changes and enquiries?')) {
          setPreview([]); setMessage(''); reset()
        }
      }}><RotateCcw size={15}/> Restore demo data</button>
    </section>
  </div>
}

export default function Desk({revision=0,cars, leads, onCar, onLead, onReset, go}) {
  const [page,setPage] = useState('Enquiries')
  const [stage,setStage] = useState('')
  const [type,setType] = useState('')
  const [query,setQuery] = useState('')
  const [selected,setSelected] = useState(null)
  const [notice,setNotice] = useState('')
  const stock = page === 'Stock'
  const lastRevision=useRef(revision)
  useEffect(()=>{
    if(lastRevision.current===revision)return
    lastRevision.current=revision
    setSelected(null)
    setNotice('Demo updated in another tab. Review the latest values before editing.')
  },[revision])
  const carFor = lead => cars.find(c => c.id === lead.carId)
  const reservation = car => leads.find(l => activeReservation(l) && l.carId === car.id)
  const list = stock ? cars : [...leads].sort((a,b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  const matching = list.filter(item => {
    const car = stock ? item : carFor(item)
    const text = [item.id,item.name,item.email,item.phone,car?.make,car?.model,car?.trim,car?.year,car?.id].join(' ').toLowerCase()
    return (!type || item.type === type) && text.includes(query.toLowerCase().trim())
  })
  const filtered = matching.filter(item => !stage || item.status === stage)
  function clear() {setQuery('');setType('');setStage('')}
  function saved(text) {setSelected(null);setNotice(text)}
  function updateStock(car,patch) {
    onCar(car.id, patch)
    const lead = reservation(car)
    if(lead && car.status === 'reserved' && patch.status !== 'reserved') onLead(lead.id,{status:patch.status === 'sold' ? 'Won' : 'Closed'})
  }
  function saveLead(patch) {
    onLead(selected.id,patch)
    const car = carFor(selected)
    if(activeReservation(selected) && car?.status === 'reserved' && ['Closed','Won'].includes(patch.status)) {
      onCar(car.id,{status:patch.status === 'Won' ? 'sold' : 'available'})
    }
    saved('Enquiry updated')
  }
  useEffect(() => {
    if(!notice) return
    const timer = setTimeout(() => setNotice(''), 3200)
    return () => clearTimeout(timer)
  },[notice])
  return <div className="wd-root">
    <header className="wd-top"><div className="wd-wrap">
      <strong>West Coast Motors</strong>
      <button onClick={() => go('')}><ArrowLeft size={16}/> Back to showroom</button>
    </div></header>
    <main className="wd-wrap">
      <div className="wd-heading"><h1>Dealer desk</h1><span>Local demo</span></div>
      <nav aria-label="Dealer desk">
        {[['Enquiries',Inbox],['Stock',CarFront],['Data & connections',Plug]].map(([name,Icon]) =>
          <button key={name} aria-current={page === name ? 'page' : undefined} onClick={() => {setPage(name); clear()}}><Icon size={18}/>{name}</button>)}
      </nav>
      {page === 'Data & connections' ? <DataTools key={revision} cars={cars} leads={leads}
        apply={rows => {rows.forEach(({car,patch}) => updateStock(car,patch));saved('Stock updated')}}
        reset={() => {onReset();saved('Demo data restored')}}/> : <>
        <div className="wd-counts">
          {['', ...(stock ? availability : stages)].map(s =>
            <button key={s} aria-pressed={stage === s} onClick={() => setStage(s)}>
              <span>{s ? title(s) : 'All ' + (stock ? 'vehicles' : 'enquiries')}</span>
              <strong>{s ? matching.filter(item => item.status === s).length : matching.length}</strong>
            </button>)}
        </div>
        <div className="wd-tools">
          <label><Search size={17}/><input type="search" value={query} aria-label={'Search ' + page.toLowerCase()} onChange={e => setQuery(e.target.value)} placeholder={stock ? 'Search by vehicle or ID' : 'Customer, vehicle or reference'}/></label>
          {!stock && <select aria-label="Enquiry type" value={type} onChange={e => setType(e.target.value)}>
            <option value="">All enquiry types</option>
            {Object.entries(types).map(([key,label]) => <option key={key} value={key}>{label}</option>)}
          </select>}
        </div>
        <div className={'wd-list' + (stock ? ' wd-stock' : '')}>
          <div className="wd-head">{(stock ? ['Vehicle','Mileage','Price','Availability'] : ['Customer','Enquiry','Vehicle','Received','Stage']).map(h => <span key={h}>{h}</span>)}</div>
          {filtered.map(item => {
            const car = stock ? item : carFor(item)
            return <button key={item.id} className="wd-row" onClick={() => setSelected(item)}>
              {stock ? <>
                <span className="wd-thumb"><img src={car.images[0]} loading="lazy" alt=""/><span><strong>{model(car)}</strong><small>{car.year} · {car.trim}</small></span></span>
                <span>{car.miles.toLocaleString('en-GB')} mi</span><strong>{money(car.price)}</strong>
              </> : <>
                <span><strong>{item.name}</strong><small>{item.email || item.phone}</small></span>
                <span>{types[item.type]}<small>{item.id}</small></span>
                <span className="wd-thumb">{car ? <><img src={car.images[0]} alt=""/><span>{model(car)}</span></> : '—'}</span>
                <time dateTime={item.createdAt}>{timestamp(item.createdAt)}</time>
              </>}
              <Status value={item.status}/><ChevronRight size={17}/>
            </button>
          })}
          {!filtered.length && <div className="wd-empty"><h2>{list.length ? 'No matches' : 'No ' + page.toLowerCase() + ' yet'}</h2>
            {list.length > 0 && <button className="wd-secondary" onClick={clear}>Clear filters</button>}</div>}
        </div>
      </>}
      <p className="wd-foot">Demo only · Changes stay in this browser · Use fictional customer details</p>
    </main>
    {selected && <RecordPanel heading={stock ? 'Edit vehicle' : 'Enquiry details'} close={() => setSelected(null)}>
      {stock ? <StockEditor car={selected} lead={reservation(selected)} go={go} save={patch => {updateStock(selected,patch);saved('Vehicle updated')}}/>
        : <LeadEditor lead={selected} car={carFor(selected)} save={saveLead} go={go}/>}
    </RecordPanel>}
    {notice && <div role="status" className="wd-notice"><Check size={17}/>{notice}</div>}
  </div>
}
