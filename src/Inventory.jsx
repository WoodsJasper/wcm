import React, {useLayoutEffect, useRef, useState} from 'react'
import {Images, ChevronDown, ChevronLeft, ChevronRight, Heart, Search, SlidersHorizontal, X} from 'lucide-react'
import {carName, cover, go, goCars, hrefFor, mi, money, options, route, selectCars, thumbnail} from './utils.js'
import './inventory.css'
import {checkedDate} from './stock.js'

const price = car => Number.isFinite(car.price) && car.price > 0 ? money(car.price) : 'POA'
const mileage = car => Number.isFinite(car.miles) ? mi(car.miles) : ''
const choicesFor = (cars,key) => options(cars,key).filter(Boolean)
const count = n => n === 1 ? '1 car' : n + ' cars'
const prices = [10000,15000,20000,25000,30000,40000,50000,60000,75000,100000]
const numericSort = (key, direction=1) => (a,b) => {
  const valid = car => Number.isFinite(car[key]) && (key !== 'price' || car.price > 0)
  return valid(a) && valid(b) ? direction * (a[key]-b[key]) : Number(valid(b))-Number(valid(a))
}
const sorts = {low:numericSort('price'), high:numericSort('price',-1),
  newest:numericSort('year',-1), mileage:numericSort('miles')}
const filterLabels = {q:v=>'“'+v+'”', make:String, model:String, min:v=>'From '+money(v), max:v=>'Up to '+money(v),
  year:v=>v+' onwards', miles:v=>'Up to '+mi(Number(v)),
  body:String, colour:String, fuel:String, gearbox:String, available:()=>'Exclude reserved'}
const activeKeys = filters => Object.keys(filterLabels).filter(key=>filters[key])

function Save({car, saved, toggle}) {
  const selected = saved.includes(car.id)
  return <button type="button" className="wi-save" aria-pressed={selected}
    aria-label={(selected?'Remove from saved cars, ':'Save ')+carName(car)}
    onClick={()=>toggle(car.id)}>
    <Heart size={19} strokeWidth={1.7} fill={selected?'currentColor':'none'}/>
  </button>
}

export function CarCard({car, saved, toggle}) {
  const name = carName(car)
  const specs = [car.year, mileage(car), car.gearbox, car.fuel].filter(Boolean)
  return <article className="wi-card">
    <a href={hrefFor('car/'+car.id)} aria-label={['View '+name, car.trim, car.year, price(car)].filter(Boolean).join(', ')}>
      <div className="wi-photo">
        <img src={cover(car.images[0])} alt={[car.colour,name].filter(Boolean).join(' ')} loading="lazy" width="768" height="576"/>
        {car.status && car.status!=='available' && <span className="wi-state">{car.status}</span>}
        {car.images.length>1 && <span className="wi-photos"><Images size={15} aria-hidden="true"/>{car.images.length}</span>}
      </div>
      <h2>{name}</h2>
      {car.trim && <p className="wi-trim">{car.trim}</p>}
      <p className="wi-spec">{specs.map((item,index)=><span key={index}>{item}</span>)}</p>
      <div className="wi-price"><strong>{price(car)}</strong><span>View car</span></div>
    </a>
    <Save {...{car,saved,toggle}}/>
  </article>
}

function Select({label, name, value, onChange, items, any, format=String, className=''}) {
  const choices = value && !items.some(v=>String(v)===String(value)) ? [...items,value] : items
  return <div className={'wi-select '+className}>
    <select name={name} aria-label={label} value={value||''} onChange={e=>onChange(e.target.value)}>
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
  const field = (key,label,any,items=choicesFor(cars,key),format) =>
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
    <form onSubmit={e=>{e.preventDefault();if(results.length){close();goCars({...draft,q:draft.q?.trim()})}}}>
      <header><h2 id="wi-filter-title">Filter cars</h2>
        <button type="button" onClick={close} aria-label="Close filters"><X size={21}/></button></header>
      <div className="wi-fields">
        <label className="wi-wide">Search<input type="search" value={draft.q||''}
          placeholder="Make, model or keyword" onChange={e=>patch({q:e.target.value})}/></label>
        {field('make','Make','Any make')}
        {field('model','Model','Any model',choicesFor(models,'model'))}
        {amount('min','Minimum price (£)')}
        {amount('max','Maximum price (£)')}
        {draft.min && draft.max && +draft.min>+draft.max &&
          <p className="wi-wide" role="alert">The maximum price is lower than your minimum.</p>}
        {field('year','Year from','Any year',choicesFor(cars,'year').reverse())}
        {field('miles','Maximum mileage','Any mileage',[10000,20000,30000,40000,50000,60000,70000,80000,90000,100000,125000,150000],n=>mi(Number(n)))}
        {field('body','Body style','Any body style')}
        {field('gearbox','Gearbox','Any gearbox')}
        {field('fuel','Fuel','Any fuel')}
        {field('colour','Colour','Any colour')}
        {(draft.available || cars.some(c=>c.status==='reserved')) && <label className="wi-check wi-wide"><input type="checkbox" checked={!!draft.available}
          onChange={e=>patch({available:e.target.checked?'1':''})}/>Exclude reserved cars</label>}
      </div>
      <footer><button type="button" className="wi-clear" onClick={()=>set({sort:draft.sort})}>Reset filters</button>
        <button className="btn" disabled={!results.length}><span role="status">{results.length?'Show '+count(results.length):'No matches'}</span></button></footer>
    </form>
  </dialog>
}

function SearchBar({cars,filters}) {
  const [query,setQuery] = useState(filters.q||'')
  const [expanded,expand] = useState(false)
  const current = {...filters,q:query.trim()}
  const apply = patch=>goCars({...current,...patch})
  const keys = activeKeys(filters)
  return <>
    <form className="wi-search" action={hrefFor('cars')} method="get" role="search" onSubmit={e=>{e.preventDefault(); apply({})}}>
      <div className="wi-query">
        <input name="q" value={query} type="search" aria-label="Search cars" placeholder="Make, model or keyword"
          onChange={e=>setQuery(e.target.value)}/>
        <button aria-label="Search"><Search size={19} strokeWidth={1.7}/></button>
      </div>
      <Select name="make" any="Any make" label="Make" items={choicesFor(cars,'make')} value={filters.make}
        onChange={make=>apply({make,model:''})}/>
      <Select name="max" any="Any price" label="Maximum price" items={prices} value={filters.max}
        format={v=>'Up to '+money(v)} onChange={max=>apply({max})}/>
      <button type="button" className="wi-more" aria-haspopup="dialog" onClick={()=>expand(true)}>
        <SlidersHorizontal size={17}/> Filters{keys.length ? ' ('+keys.length+')':''}
      </button>
    </form>
    {keys.length>0 && <div className="wi-chips">
      {keys.map(key=><button key={key} aria-label={'Remove '+filterLabels[key](filters[key])}
        onClick={()=>goCars({...filters,[key]:'',...(key==='make'?{model:''}:{})})}>{filterLabels[key](filters[key])}<X size={14}/></button>)}
      <button className="wi-clear" onClick={()=>goCars({sort:filters.sort})}>Clear all</button>
    </div>}
    {expanded && <FilterDialog cars={cars} filters={current} close={()=>expand(false)}/>}
  </>
}

export default function Inventory({cars,filters:input={},saved,toggle}) {
  const filters = Object.fromEntries(Object.entries(input).filter(([k,v])=>
    k==='sort' ? Object.keys(sorts).includes(v) : Object.keys(filterLabels).includes(k) &&
      (!['max','min','year','miles'].includes(k) || /^\d{1,7}$/.test(v))))
  const listings = cars.filter(c=>c.status!=='sold')
  const results = selectCars(listings,filters)
  if (Object.keys(sorts).includes(filters.sort)) results.sort(sorts[filters.sort])
  return <div className="wrap wi-page">
    <div className="wi-title"><h1>Our cars</h1>
      <a href={hrefFor('saved')} className="wi-link"><Heart size={17}/> Saved ({saved.length})</a>
    </div>
    <p className="wi-stock-note">Stock checked {checkedDate} · <a href="https://www.wcmotors.co.uk/used-cars" target="_blank" rel="noopener noreferrer">See live stock</a></p>
    <SearchBar key={JSON.stringify(filters)} cars={listings} filters={filters}/>
    <div className="wi-tools">
      <span role="status">{count(results.length)}</span>
      <Select className="wi-sort" label="Sort by" any="Featured" value={filters.sort}
        items={Object.keys(sorts)} onChange={sort=>goCars({...filters,sort})}
        format={key=>({low:'Price low to high',high:'Price high to low',newest:'Newest first',mileage:'Lowest mileage'})[key]||'Featured'}/>
    </div>
    {results.length ?
      <div className="wi-grid">{results.map(car=><CarCard key={car.id} {...{car,saved,toggle}}/>)}</div>
     : <div className="wi-empty"><h2>No matching cars</h2>
      <p>Try another make, or widen your price range.</p>
      <button className="btn" onClick={()=>goCars({})}>Clear search</button></div>}
  </div>
}

const compareRows = [
  ['Cash price',price],
  ['Year',c=>c.year],['Mileage',mileage],['Trim',c=>c.trim],['Engine',c=>c.engine],
  ['Power',c=>c.power?c.power+' bhp':''],['Fuel',c=>c.fuel],['Gearbox',c=>c.gearbox],['Drive',c=>c.drive],
  ['Body',c=>c.body],['Colour',c=>c.colour],['Seats',c=>c.seats],['Doors',c=>c.doors]
]

function Compare({cars,saved,toggle}) {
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
  const rows=compareRows.map(([label,format])=>[label,cars.map(c=>format(c)||'—')])
    .filter(([,values])=>values.some(v=>v!=='—') && (!different || new Set(values).size>1))
  return <>
    <div className="wi-compare-tools"><label className="wi-check">
      <input type="checkbox" checked={different} onChange={e=>hideSame(e.target.checked)}/>Only show differences</label>
      {!edges.every(Boolean) && <div>
        <button aria-label="Previous cars" onClick={()=>move(-1)} disabled={edges[0]}><ChevronLeft size={18}/></button>
        <button aria-label="Next cars" onClick={()=>move(1)} disabled={edges[1]}><ChevronRight size={18}/></button>
      </div>}
    </div>
    <div className="wi-rail" ref={rail} onScroll={update} tabIndex={0} role="region" aria-label="Car comparison">
      <table aria-label="Saved car specifications" style={{'--cars':cars.length}}>
        <thead><tr><th scope="col">Compare</th>{cars.map(car=><th scope="col" key={car.id}>
          <a href={hrefFor('car/'+car.id)}><img src={thumbnail(car.images[0])} alt="" loading="lazy"/>{carName(car)}</a>
          <Save {...{car,saved,toggle}}/>
        </th>)}</tr></thead>
        <tbody>{rows.map(([label,values])=><tr key={label}><th scope="row">{label}</th>
          {cars.map((car,index)=><td key={car.id}>{values[index]}</td>)}</tr>)}
          {!rows.length && <tr><td colSpan={cars.length+1}>All listed specifications match.</td></tr>}
          <tr><th scope="row">Details</th>{cars.map(c=><td key={c.id}>
            <a href={hrefFor('car/'+c.id)}>View car</a>
          </td>)}</tr>
        </tbody>
      </table>
    </div>
  </>
}

export function Saved({cars,saved,toggle}) {
  const list=saved.map(id=>cars.find(c=>c.id===id)).filter(Boolean)
  const comparing=list.length>1 && new URLSearchParams(route().split('?')[1]).get('compare')==='1'
  return <div className="wrap wi-page">
    <div className="wi-title"><h1>Saved cars</h1><a href={hrefFor('cars')} className="wi-link">Browse cars</a></div>
    {list.length>0 && <p className="wi-stock-note">Saved in this browser.</p>}
    {!list.length ? <div className="wi-empty">
      <Heart size={36} strokeWidth={1.4}/><h2>Your shortlist is empty</h2>
      <p>Use the heart on a car to save it here. Save two or more to compare them side by side.</p>
      <a className="btn" href={hrefFor('cars')}>Find a car</a>
    </div> : <>
      <div className="wi-saved-tools"><span role="status">{count(list.length)} saved</span>
        {list.length>1 ? <button className="btn" onClick={()=>go(comparing?'saved':'saved?compare=1')}>
          {comparing?'Show saved cars':'Compare cars'}</button> : <a href={hrefFor('cars')}>Save another car to compare</a>}
      </div>
      {comparing ? <Compare cars={list} {...{saved,toggle}}/> :
        <div className="wi-grid">{list.map(car=><CarCard key={car.id} {...{car,saved,toggle}}/>)}</div>
      }
    </>}
  </div>
}
