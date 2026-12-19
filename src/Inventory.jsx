import {models} from './modelInfo.js'
import React, {useLayoutEffect, useRef, useState} from 'react'
import {Clapperboard, Play, ChevronDown, ChevronLeft, ChevronRight, Heart, Search, SlidersHorizontal, X} from 'lucide-react'
import {carName, go, goCars, mi, money, monthly, options, selectCars} from './utils.js'
import './inventory.css'

const monthlyPrice = c => money(monthly(c.price)) + '/month'
const paymentNote = 'Illustrative hire purchase over 48 months with a 10% deposit and 10.9% APR. Monthly figures are rounded to the nearest pound.'
const count = n => n === 1 ? '1 car' : n + ' cars'
const prices = [10000,15000,20000,25000,30000,40000,50000,60000,75000,100000]
const budgets = [250,300,350,400,450,500,600,700,800,1000,1250,1500,1750,2000]
const sorts = {low:(a,b)=>a.price-b.price, high:(a,b)=>b.price-a.price,
  newest:(a,b)=>b.year-a.year, mileage:(a,b)=>a.miles-b.miles}
const filterLabels = {q:v=>'“'+v+'”', make:String, model:String, min:v=>'From '+money(v), max:v=>'Up to '+money(v),
  budget:v=>'Up to '+money(v)+'/month', year:v=>v+' onwards', miles:v=>'Up to '+mi(Number(v)),
  body:String, colour:String, fuel:String, gearbox:String, available:()=>'Available now'}
const activeKeys = filters => Object.keys(filterLabels).filter(key=>filters[key])
const isMonthly = f => f.payment === 'monthly' || (!f.payment && !!f.budget)

function Save({car, saved, toggle}) {
  const selected = saved.includes(car.id)
  return <button type="button" className="wi-save" aria-pressed={selected}
    aria-label={(selected?'Remove from saved cars, ':'Save ')+carName(car)}
    onClick={()=>toggle(car.id)}>
    <Heart size={19} strokeWidth={1.7} fill={selected?'currentColor':'none'}/>
  </button>
}

export function CarCard({car, saved, toggle, showroom, payment}) {
  const name = carName(car)
  const monthlyFirst = payment === 'monthly'
  return <article className="wi-card">
    <a href={'#/car/'+car.id} aria-label={'View '+name} aria-description={car.film?"Opens a narrated film followed by original dealer photos.":"View original dealer photos."}>
      <div className="wi-photo">
        <img src={car.images[0]} alt={car.colour+' '+name+', original dealer photo'} loading="lazy" width="1280" height="960"/>
        {(car.film||car.status!=='available')&&<span className="wi-art">{car.film&&<><Play size={12} fill="currentColor" style={{marginRight:6}}/>Film · {Math.round(car.film.seconds)} sec</>}{car.status!=='available'&&<span className="wi-state">{car.status}</span>}</span>}
      </div>
      <h2>{name}</h2>
      <p className="wi-trim">{car.trim}</p>
      <p className="wi-spec">{[car.year, mi(car.miles), car.gearbox, car.fuel].join(' · ')}</p>
      <div className="wi-price">
        <strong>{monthlyFirst ? monthlyPrice(car) : money(car.price)}</strong>
        <span>{monthlyFirst ? money(car.price)+' cash' : 'Est. '+monthlyPrice(car)}</span>
      </div>
    </a>
    <Save {...{car,saved,toggle}}/>
    {showroom && models[car.id] && car.status !== 'sold' && <button type="button" className="wi-view"
      aria-label={'View '+name+' in the cinematic showroom'} onClick={()=>showroom(car)}><Clapperboard size={15}/> Showroom film</button>}
  </article>
}

function Select({label, value, onChange, items, any, format=String, className=''}) {
  const choices = value && !items.some(v=>String(v)===value) ? [...items,value] : items
  return <div className={'wi-select '+className}>
    <select aria-label={label} value={value||''} onChange={e=>onChange(e.target.value)}>
      <option value="">{any}</option>
      {choices.map(v=><option key={v} value={v}>{format(v)}</option>)}
    </select>
    <ChevronDown size={16} strokeWidth={1.7}/>
  </div>
}

function FilterDialog({cars, filters, close}) {
  const ref = useRef(null)
  const [draft,set] = useState(filters)
  const patch = changes => set(prev=>({...prev,...changes}))
  const models = draft.make ? cars.filter(c=>c.make===draft.make) : cars
  const results = selectCars(cars,draft)
  const field = (key,label,any,items=options(cars,key),format) =>
    <div><span>{label}</span><Select {...{label,any,items,format}} value={draft[key]}
      onChange={value=>patch(key==='make'?{make:value,model:''}:{[key]:value})}/></div>
  const amount = (key,label) => <label>{label}
    <input type="number" inputMode="numeric" placeholder="Any" min="0" max="9999999"
      value={draft[key]||''} onChange={e=>patch({[key]:e.target.value})}/></label>
  useLayoutEffect(()=>{
    const el=ref.current
    const root=document.documentElement
    const previous=root.style.overflow
    root.style.overflow='hidden'
    el.showModal()
    return ()=>{el.close();root.style.overflow=previous}
  },[])
  return <dialog className="wi-dialog" ref={ref} aria-labelledby="wi-filter-title"
    onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <form onSubmit={e=>{e.preventDefault();close();goCars(draft)}}>
      <header><h2 id="wi-filter-title">Filter cars</h2>
        <button type="button" onClick={close} aria-label="Close filters"><X size={21}/></button></header>
      <div className="wi-fields">
        <label className="wi-wide">Search<input type="search" value={draft.q||''}
          placeholder="Make, model or keyword" onChange={e=>patch({q:e.target.value})}/></label>
        {field('make','Make','Any make')}
        {field('model','Model','Any model',options(models,'model'))}
        {amount('min','Minimum price (£)')}
        {amount('max','Maximum price (£)')}
        {draft.min && draft.max && +draft.min>+draft.max &&
          <p className="wi-wide" role="alert">The maximum price is lower than your minimum.</p>}
        {amount('budget','Monthly limit (£)')}
        {field('year','Year from','Any year',options(cars,'year').reverse())}
        {field('miles','Maximum mileage','Any mileage',[30000,40000,50000,60000,70000,80000,90000,100000],n=>mi(Number(n)))}
        {field('body','Body style','Any body style')}
        {field('gearbox','Gearbox','Any gearbox')}
        {field('fuel','Fuel','Any fuel')}
        {field('colour','Colour','Any colour')}
        <label className="wi-check"><input type="checkbox" checked={!!draft.available}
          onChange={e=>patch({available:e.target.checked?'1':''})}/>Available now</label>
        <p className="wi-wide wi-note">{paymentNote}</p>
      </div>
      <footer><button type="button" className="wi-clear" onClick={()=>set({sort:draft.sort})}>Reset filters</button>
        <button className="btn" disabled={!results.length}>{results.length?'Show '+count(results.length):'No matches'}</button></footer>
    </form>
  </dialog>
}

function SearchBar({cars,filters}) {
  const [query,setQuery] = useState(filters.q||'')
  const [expanded,expand] = useState(false)
  const monthlyMode = isMonthly(filters)
  const current = {...filters,q:query.trim()}
  const apply = patch=>goCars({...current,...patch})
  const keys = activeKeys(filters)
  return <>
    <form className="wi-search" role="search" onSubmit={e=>{e.preventDefault(); apply({})}}>
      <div className="wi-query">
        <input value={query} type="search" aria-label="Search cars" placeholder="Make, model or keyword"
          onChange={e=>setQuery(e.target.value)}/>
        <button aria-label="Search"><Search size={19} strokeWidth={1.7}/></button>
      </div>
      <Select any="Any make" label="Make" items={options(cars,'make')} value={filters.make}
        onChange={make=>apply({make,model:''})}/>
      {monthlyMode ? <Select any="Any monthly price" label="Monthly limit" items={budgets} value={filters.budget}
        format={v=>'Up to '+money(v)+'/mo'} onChange={budget=>apply({budget,payment:'monthly'})}/>
        : <Select any="Any price" label="Maximum price" items={prices} value={filters.max}
          format={v=>'Up to '+money(v)} onChange={max=>apply({max})}/>}
      <button type="button" className="wi-more" aria-haspopup="dialog" onClick={()=>expand(true)}>
        <SlidersHorizontal size={17}/> Filters{keys.length ? ' ('+keys.length+')':''}
      </button>
    </form>
    {keys.length>0 && <div className="wi-chips">
      {keys.map(key=><button key={key} aria-label={'Remove '+filterLabels[key](filters[key])}
        onClick={()=>goCars({...filters,[key]:''})}>{filterLabels[key](filters[key])}<X size={14}/></button>)}
      <button className="wi-clear" onClick={()=>goCars({sort:filters.sort})}>Clear all</button>
    </div>}
    {expanded && <FilterDialog cars={cars} filters={current} close={()=>expand(false)}/>}
  </>
}

export default function Inventory({cars,filters={},saved,toggle,showroom}) {
  const listings = cars.filter(c=>c.status!=='sold')
  const results = selectCars(listings,filters)
  if (Object.keys(sorts).includes(filters.sort)) results.sort(sorts[filters.sort])
  const monthlyMode = isMonthly(filters)
  return <div className="wrap wi-page">
    <div className="wi-title"><h1>Our cars</h1>
      <a href="#/saved" className="wi-link"><Heart size={17}/> Saved ({saved.length})</a>
    </div>
    <p className="wi-stock-note">A selection from Dalry. <a href="https://www.wcmotors.co.uk/used-cars" target="_blank" rel="noreferrer">See all stock on the dealer site</a></p>
    <SearchBar key={JSON.stringify(filters)} cars={listings} filters={filters}/>
    <div className="wi-tools">
      <span role="status">{count(results.length)}</span>
      <div className="wi-payment" role="group" aria-label="Display prices">
        {['Cash','Monthly'].map((v,i)=><button key={v} aria-pressed={monthlyMode===!!i}
          onClick={()=>goCars({...filters,payment:v.toLowerCase()})}>{v}</button>)}
      </div>
      <Select className="wi-sort" label="Sort by" any="Featured" value={filters.sort}
        items={Object.keys(sorts)} onChange={sort=>goCars({...filters,sort})}
        format={key=>({low:'Price low to high',high:'Price high to low',newest:'Newest first',mileage:'Lowest mileage'})[key]||'Featured'}/>
    </div>
    {results.length ? <>
      <div className="wi-grid">{results.map(car=><CarCard key={car.id} payment={monthlyMode?'monthly':'cash'} {...{car,saved,toggle,showroom}}/>)}</div>
      <p className="wi-note">{paymentNote}</p>
    </> : <div className="wi-empty"><h2>No matching cars</h2>
      <p>Try another make, or widen your price range.</p>
      <button className="btn" onClick={()=>goCars({})}>Clear search</button></div>}
  </div>
}

const compareRows = [
  ['Cash price',c=>money(c.price)],['Monthly',monthlyPrice],['Availability',c=>c.status[0].toUpperCase()+c.status.slice(1)],
  ['Year',c=>c.year],['Mileage',c=>mi(c.miles)],['Trim',c=>c.trim],['Engine',c=>c.engine],
  ['Power',c=>c.power+' bhp'],['Fuel',c=>c.fuel],['Gearbox',c=>c.gearbox],['Drive',c=>c.drive],
  ['Body',c=>c.body],['Colour',c=>c.colour],['Seats',c=>c.seats],['Doors',c=>c.doors]
]

function Compare({cars,saved,toggle,open}) {
  const [different,hideSame] = useState(false)
  const rail=useRef(null)
  const [edges,setEdges]=useState([true,true])
  function update() {
    const el=rail.current
    setEdges([el.scrollLeft<1,el.scrollLeft+el.clientWidth>=el.scrollWidth-1])
  }
  useLayoutEffect(()=>{
    const observer=new ResizeObserver(update)
    observer.observe(rail.current)
    update()
    return ()=>observer.disconnect()
  },[cars.length])
  const move=dir=>rail.current.scrollBy({left:dir*rail.current.querySelector('thead th:nth-child(2)').offsetWidth})
  const rows=compareRows.filter(([,format])=>!different || new Set(cars.map(format)).size>1)
  return <>
    <div className="wi-compare-tools"><label className="wi-check">
      <input type="checkbox" checked={different} onChange={e=>hideSame(e.target.checked)}/>Only show differences</label>
      {!edges.every(Boolean) && <div>
        <button aria-label="Previous cars" onClick={()=>move(-1)} disabled={edges[0]}><ChevronLeft size={18}/></button>
        <button aria-label="Next cars" onClick={()=>move(1)} disabled={edges[1]}><ChevronRight size={18}/></button>
      </div>}
    </div>
    <div className="wi-rail" ref={rail} onScroll={update} tabIndex={0} role="region" aria-label="Car comparison">
      <table style={{'--cars':cars.length}}>
        <thead><tr><th scope="col">Compare</th>{cars.map(car=><th scope="col" key={car.id}>
          <a href={'#/car/'+car.id}><img src={car.images[0]} alt="Dealer photograph"/>{carName(car)}</a>
          <Save {...{car,saved,toggle}}/>
        </th>)}</tr></thead>
        <tbody>{rows.map(([label,format])=><tr key={label}><th scope="row">{label}</th>
          {cars.map(car=><td key={car.id}>{format(car)}</td>)}</tr>)}
          <tr><th scope="row">Details</th>{cars.map(c=><td key={c.id}>
            <a href={'#/car/'+c.id}>View car</a>
            {c.status!=='sold' && <button onClick={()=>open('enquire',c,{subject:'Video'})}>Request video</button>}
          </td>)}</tr>
        </tbody>
      </table>
    </div>
    <p className="wi-note">{paymentNote}</p>
  </>
}

export function Saved({cars,saved,toggle,open,showroom}) {
  const list=saved.map(id=>cars.find(c=>c.id===id)).filter(Boolean)
  const comparing=list.length>1 && new URLSearchParams(location.hash.split('?')[1]).get('compare')==='1'
  return <div className="wrap wi-page">
    <div className="wi-title"><h1>Saved cars</h1><a href="#/cars" className="wi-link">Browse cars</a></div>
    {!list.length ? <div className="wi-empty">
      <Heart size={36} strokeWidth={1.4}/><h2>Your shortlist is empty</h2>
      <p>Use the heart on a car to save it here. Save two or more to compare them side by side.</p>
      <a className="btn" href="#/cars">Find a car</a>
    </div> : <>
      <div className="wi-saved-tools"><span role="status">{count(list.length)} saved</span>
        {list.length>1 ? <button className="btn" onClick={()=>go(comparing?'saved':'saved?compare=1')}>
          {comparing?'Show saved cars':'Compare cars'}</button> : <a href="#/cars">Save another car to compare</a>}
      </div>
      {comparing ? <Compare cars={list} {...{saved,toggle,open}}/> : <>
        <div className="wi-grid">{list.map(car=><CarCard key={car.id} {...{car,saved,toggle,showroom}}/>)}</div>
        <p className="wi-note">{paymentNote}</p>
      </>}
    </>}
  </div>
}
