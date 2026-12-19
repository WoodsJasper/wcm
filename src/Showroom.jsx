import React,{useEffect,useState,useRef,useLayoutEffect} from 'react'
import {Heart,Pause,Play,Expand,Shrink,Grid2X2,RotateCcw} from 'lucide-react'
import {money,monthly,mi,carName,pad} from './utils.js'
import {featuredIds,models} from './modelInfo.js'
import './showroom.css'
const asset=url=>window.__WCM?.[url]||url
const portrait='(max-width: 760px) and (orientation: portrait)'
const reduce='(prefers-reduced-motion: reduce)'
function Thumb({car}){
 const {id,rect:[x,y,w,h]}=models[car.id]
 return <span className="show-thumb" style={{'--ratio':w/(h*.75)}}><span style={{width:100/w+'%',height:100/h+'%',left:-x/w*100+'%',top:-y/h*100+'%',backgroundImage:'url('+asset('./shots/'+id+'-small.webp')+')',maskImage:'url('+asset('./shots/'+id+'-mask.webp')+')'}}/></span>
}
export default function Showroom(props){
 const selection=featuredIds.map(id=>props.cars.find(c=>c.id===id)).filter(Boolean)
 if(!selection.length)return <section className="garage-none"><h1>West Coast Motors</h1><a className="btn" href="#/cars">Browse the collection</a></section>
 return <Carousel {...props} selection={selection}/>
}
function Carousel({selection,focus,onFocus,saved,toggle,open}){
 const selected=Math.max(0,selection.findIndex(c=>c.id===focus))
 const car=selection[selected],chosen=saved.includes(car.id)
 const [phone,setPhone]=useState(()=>matchMedia(portrait).matches)
 const [play,setPlay]=useState(()=>!matchMedia(reduce).matches&&!navigator.connection?.saveData)
 const [full,setFull]=useState(false),[visible,setVisible]=useState(!document.hidden)
 const [failed,error]=useState(''),[loaded,ready]=useState('')
 const film='./films/'+car.id+(phone?'-phone':'')
 const missing=failed===film
 const frame=useRef(null),video=useRef(null),drag=useRef(null),progress=useRef(null)
 const pick=inc=>onFocus(selection[(selected+inc+selection.length)%selection.length].id)
 function restart(){
  if(missing)error('')
  if(video.current)video.current.currentTime=0
  setPlay(true)
 }
 useEffect(()=>{
  const mq=matchMedia(portrait),rm=matchMedia(reduce)
  const size=()=>setPhone(mq.matches),motion=()=>{if(rm.matches)setPlay(false)}
  let within=true
  const check=()=>setVisible(within&&!document.hidden)
  const io=new IntersectionObserver(([v])=>{within=v.isIntersecting;check()})
  io.observe(frame.current)
  document.addEventListener('visibilitychange',check)
  mq.addEventListener('change',size);rm.addEventListener('change',motion)
  return()=>{io.disconnect();document.removeEventListener('visibilitychange',check);mq.removeEventListener('change',size);rm.removeEventListener('change',motion)}
 },[])
 useLayoutEffect(()=>{
  if(progress.current)progress.current.style.transform='scaleX(0)'
  ready('')
 },[film])
 useEffect(()=>{
   const el=video.current
   if(!el)return
   let current=true
   if(play&&visible){
    el.muted=true
    el.play()?.catch(e=>{if(current&&e.name!=='AbortError')setPlay(false)})
   }else el.pause()
   return()=>{current=false;el.pause()}
 },[film,play,visible,missing])
 useLayoutEffect(()=>{
  if(!full)return
  const root=document.documentElement,old=root.style.overflow;root.style.overflow='hidden'
  const focusReturn=document.activeElement
  const outside=[...document.querySelectorAll('.topbar,.footer,.skip,main> :not(.garage)')]
  outside.forEach(node=>node.inert=true)
  frame.current?.querySelector('.screen-btn')?.focus({preventScroll:true})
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
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(e.key==='ArrowRight'?1:-1)}
   if(e.code==='Space'&&e.target===document.body){e.preventDefault();setPlay(p=>!p)}
  }
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)
 })
 function down(e){if(e.button!==0||!e.isPrimary)return;drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}
 function up(e){if(!drag.current)return
  const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;drag.current=null
  if(e.type==='pointercancel')return
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.2)pick(dx<0?1:-1)
  else if(Math.abs(dx)<6&&Math.abs(dy)<6)missing?restart():setPlay(v=>!v)
 }
 return <section className={'garage'+(full?' cinema':'')+(phone?' portrait':'')+(missing?' limited':'')} ref={frame} aria-label="Cinematic showroom">
 <div className="stage" onPointerDown={down} onPointerUp={up} onPointerCancel={up}>
   <div className="film-window" key={film}>
   <img className={'film-poster'+(loaded===film?' loaded':'')} fetchPriority="high" draggable="false" src={asset(film+'.jpg')} alt={carName(car)+' in the Dalry showroom'} onError={e=>{e.currentTarget.onerror=null;if(!e.currentTarget.dataset.backup){e.currentTarget.dataset.backup=1;e.currentTarget.src=asset(car.images[0])}}}/>
   {!missing&&<video ref={video} aria-label={carName(car)+' · 3D recreation'} muted playsInline loop disablePictureInPicture controlsList="nodownload" preload={play&&visible?'auto':'none'} src={asset(film+'.mp4')} poster={asset(film+'.jpg')}
     onPlaying={()=>ready(film)} onError={()=>{error(film);setPlay(false)}}
     onTimeUpdate={e=>{const v=e.currentTarget;if(progress.current&&v.duration)progress.current.style.transform='scaleX('+v.currentTime/v.duration+')'}}/>}
   </div>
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
   <span className="angle-name">{missing?'Film unavailable':'3D recreation'}</span>
   <span className="film-track" aria-hidden="true"><i ref={progress}/></span>
   <button className="pause-shot" aria-label={missing?'Retry film':play?'Pause film':'Play film'} onClick={()=>missing?restart():setPlay(v=>!v)}>{missing?<RotateCcw size={16}/>:play?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}</button>
   <button className="screen-btn" aria-label={full?'Exit cinema view':'Cinema view'} title={full?'Exit cinema view':'Cinema view'} onClick={()=>setFull(!full)}>{full?<Shrink size={19}/>:<Expand size={19}/>}</button>
 </div>
 {!full&&<div className="car-rail wrap">
   <div className="rail-meta"><div><span>Virtual showroom</span><span className="rail-count">{pad(selected+1)} <span>/</span> {pad(selection.length)}</span></div><a href="#/cars"><Grid2X2 size={16}/>All stock</a></div>
   <div className="cars-row" style={{'--count':selection.length}}>
    {selection.map(c=><button key={c.id} className="rail-choice" onClick={()=>c.id===car.id?restart():onFocus(c.id)} aria-label={'Show '+carName(c)} aria-pressed={c.id===car.id}>
     <Thumb car={c}/><span className="rail-label"><span>{c.make}</span><b>{c.model}</b></span>
    </button>)}
   </div>
 </div>}
 </section>
}
