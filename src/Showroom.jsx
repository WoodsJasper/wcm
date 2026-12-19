import React,{useEffect,useState,useRef,useLayoutEffect} from 'react'
import {Heart,Pause,Play,ChevronLeft,ChevronRight,Expand,Shrink,Grid2X2,Camera,Rotate3D,Images,Clapperboard,CarFront} from 'lucide-react'
import {money,monthly,mi,go,carName,pad} from './utils.js'
import {featuredIds} from './modelInfo.js'
import shots from './shots.json'
import {createStage} from './stage.js'
import './showroom.css'
const asset=url=>window.__WCM?.[url]||url
const shotLabel=['Front three-quarter','Rear three-quarter','Front','Detail','Profile','Opposite side','Interior','Wide']
function Thumb({car}){
 const {id,rect:[x,y,w,h]}=shots[car.id][0]
 return <span className="show-thumb" style={{'--ratio':w/(h*.75)}}><span style={{width:100/w+'%',height:100/h+'%',left:-x/w*100+'%',top:-y/h*100+'%',backgroundImage:'url('+asset('./shots/'+id+'-small.webp')+')',maskImage:'url('+asset('./shots/'+id+'-mask.webp')+')'}}/></span>
}
export default function Showroom(props){
 const selection=featuredIds.map(id=>props.cars.find(c=>c.id===id)).filter(Boolean)
 if(!selection.length)return <section className="garage-none"><h1>West Coast Motors</h1><a className="btn" href="#/cars">Browse the collection</a></section>
 return <Carousel {...props} selection={selection}/>
}
function Carousel({selection,focus,onFocus,saved,toggle,open}){
 const selected=Math.max(0,selection.findIndex(c=>c.id===focus))
 const car=selection[selected]
 const [play,setPlay]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData)
 const [full,setFull]=useState(false),[shot,setShot]=useState(0),[duration,timing]=useState(9)
 const [shown,setShown]=useState(''),[offline,setOffline]=useState(location.protocol==='file:'&&!window.__WCM)
 
 const canvas=useRef(null),engine=useRef(null),drag=useRef(),frame=useRef(null)
 const pick=inc=>{const next=selection[(selected+inc+selection.length)%selection.length];onFocus(next.id)}
 const step=inc=>{if(offline)setShot(i=>(i+inc+8)%8);else engine.current?.advance(inc)}
 useLayoutEffect(()=>{
  if(offline)return
  try{
   const e=createStage(canvas.current,{ready:id=>setShown(id),fail:()=>setOffline(true),onShot:(i,d)=>{setShot(i);timing(d)}})
   engine.current=e;e.play(play)
   return ()=>{e.destroy();engine.current=null}
  }catch(e){console.warn('Showing still photography',e.message);setOffline(true)}
 },[offline])
 useEffect(()=>{if(!offline)engine.current?.change(car);setShot(0);timing(9)},[car.id,offline])
 useEffect(()=>{engine.current?.play(play)},[play,offline])
 useEffect(()=>{if(offline&&play){const timeout=setTimeout(()=>step(1),5500);return()=>clearTimeout(timeout)}},[play,shot,car.id,offline])
 useLayoutEffect(()=>{
  engine.current?.full(full)
  if(!full)return
  const root=document.documentElement,old=root.style.overflow;root.style.overflow='hidden'
  const focusReturn=document.activeElement
  const viewport=frame.current
  const outside=[...document.querySelectorAll('.topbar,.footer,.skip,main> :not(.garage)')]
  outside.forEach(node=>node.inert=true)
  viewport?.querySelector('.screen-btn')?.focus({preventScroll:true})
  return()=>{root.style.overflow=old;outside.forEach(node=>node.inert=false);focusReturn?.focus?.({preventScroll:true})}
 },[full])
 useEffect(()=>{
  const key=e=>{
   if(full&&e.key==='Escape'){e.preventDefault();setFull(false);return}
   if(full&&e.key==='Tab'){
    const controls=[...frame.current.querySelectorAll('button')]
    const pos=controls.indexOf(document.activeElement)
    e.preventDefault();controls[(pos+(e.shiftKey?-1:1)+controls.length)%controls.length]?.focus();return
   }
   if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||frame.current?.getBoundingClientRect().bottom<100)return
   
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const inc=e.key==='ArrowRight'?1:-1;full?step(inc):pick(inc)}
   if(e.code==='Space'&&e.target===document.body){e.preventDefault();setPlay(p=>!p)}
  }
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 })
 function down(e){if(e.button!==0)return;drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);engine.current?.start()}
 function move(e){if(!drag.current)return;engine.current?.scrub((e.clientX-drag.current.x)/Math.max(260,window.innerWidth)*.48)}
 function up(e){if(!drag.current)return
  const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y
  drag.current=null;engine.current?.end();engine.current?.scrub(0)
  if(e.type==='pointercancel')return
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.15){step(dx<0?1:-1)}
  else if(Math.abs(dx)<5&&Math.abs(dy)<5)step(1)
 }
 const chosen=saved.includes(car.id)
 const real=offline?car.images[shot%car.images.length]:null
 return <section className={'garage'+(full?' cinema':'')+(offline?' limited':'')+(shot===3||shot===6?' macro':'')} ref={frame} aria-label="Interactive showroom">
 <div className="stage" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
   <canvas ref={canvas} className={shown===car.id&&!offline?'loaded':''} aria-label={carName(car)+' showroom camera'} />
   {offline?<img className="still-shot" key={real} src={real} alt={carName(car)}/>:shown!==car.id&&<div className="loading-car"><Thumb car={car}/></div>}
 </div>
 <div className="garage-shade"/>
 {!full&&<div className="featured-copy" key={car.id} aria-live="polite">
  <p className="make"><i/>{car.make}</p>
  <h1>{car.model}</h1>
  <p className="variant">{car.trim}</p>
  <div className="garage-specs"><span>{car.year}</span><span>{mi(car.miles)}</span><span>{car.power} bhp</span></div>
  <div className="hero-buy"><div className="hero-pricing"><strong>{money(car.price)}</strong>{car.status==='reserved'?<span>Reserved</span>:<button onClick={()=>open('finance',car)} title="Illustrative HP with a 10% deposit over 48 months at 10.9% APR">Est. {money(monthly(car.price))}/mo</button>}</div>
   <div className="hero-act"><a className="btn" href={'#/car/'+car.id}>View car</a><button className="hero-save" onClick={()=>toggle(car.id)} aria-label={chosen?'Remove from saved cars':'Save car'} aria-pressed={chosen}><Heart fill={chosen?'currentColor':'none'} size={21}/></button></div></div>
 </div>}
 {full&&<div className="cinema-name"><p className="make"><i/>{car.make}</p><strong>{car.model}</strong></div>}
 <div className="camera-tools">
   <div className="angle-name">{offline?'Gallery':shot===3&&car.id==='7921047'?'Rally graphics':shotLabel[shot]}</div>
   <button aria-label="Previous camera angle" title="Previous angle" onClick={()=>step(-1)}><ChevronLeft/></button>
   <button className="pause-shot" aria-label={play?'Pause camera':'Play camera'} title={play?'Pause camera':'Play camera'} onClick={()=>setPlay(!play)}>{play?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}</button>
   <button aria-label="Next camera angle" title="Next angle" onClick={()=>step(1)}><ChevronRight/></button>
   <button className="screen-btn" aria-label={full?'Exit cinema view':'Cinema view'} title={full?'Exit cinema view':'Cinema view'} onClick={()=>setFull(!full)}>{full?<Shrink size={19}/>:<Expand size={19}/>}</button>
 </div>
 {!full&&<div className="car-rail wrap">
   <div className="rail-meta"><div><span>{offline?'Featured cars':'Virtual showroom'}</span><span className="rail-count">{pad(selected+1)} <span>/</span> {pad(selection.length)}</span></div><a href="#/cars"><Grid2X2 size={16}/>All stock</a></div>
   <div className="cars-row" style={{'--count':selection.length}}>
    {selection.map(c=><button key={c.id} className="rail-choice" onClick={()=>{if(c.id===car.id){if(offline)setShot(0);else engine.current?.advance(-shot)}else onFocus(c.id)}} aria-label={'Show '+carName(c)} aria-pressed={c.id===car.id}>
     <Thumb car={c}/><span className="rail-label"><span>{c.make}</span><b>{c.model}</b></span>
    </button>)}
   </div>
 </div>}
 </section>
}
