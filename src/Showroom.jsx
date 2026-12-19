import React, {useEffect, useLayoutEffect, useRef, useState} from 'react'
import {CalendarDays, ChevronLeft, ChevronRight, Expand, Gauge, Grid2X2, Heart, Pause, Play, RotateCcw, Settings2, X} from 'lucide-react'
import {money, mi, carName, pad} from './utils.js'
import {featuredIds, models} from './modelInfo.js'
import './showroom.css'

const asset = path => window.__WCM?.[path] || path
const portrait = '(max-width: 760px) and (orientation: portrait)'
const reduce = '(prefers-reduced-motion: reduce)'
const rally = '7921047'
const posterFor = path => asset(path + (path.endsWith('/'+rally) ? '.webp' : '.jpg'))
const names = {
  '7921047':['Peugeot 206', 'GTi 180 WRC Replica'],
  '8439397':['Porsche 911', 'Carrera S · 3.8 PDK'],
  '8430836':['Volkswagen', 'Golf R · 2.0 TSI 4MOTION'],
  '8361107':['Land Rover', 'Defender 110 · D300 X-Dynamic HSE']
}
function Thumb({car}){
  const {id,rect:[x,y,w,h]}=models[car.id]
  return <span className="show-thumb" style={{'--ratio':w/(h*.75)}}><span style={{width:100/w+'%',height:100/h+'%',left:-x/w*100+'%',top:-y/h*100+'%',backgroundImage:'url('+asset('./shots/'+id+'-cutout.webp')+')'}}/></span>
}

export function Film({car, close}){
  const dialog=useRef(null), motion=useRef(null)
  const [failed, setFailed]=useState(false)
  const id=car.id
  const source='./films/'+id+(id===rally?'-ignition':'')+'.mp4'
  useLayoutEffect(()=>{
    const d=dialog.current, v=motion.current, root=document.documentElement
    const overflow=root.style.overflow
    d.showModal()
    root.style.overflow='hidden'
    v.play().catch(()=>{ if(v.error)setFailed(true) })
    return ()=>{v.pause();d.close();root.style.overflow=overflow}
  },[id])
  return <dialog ref={dialog} className="cinema" aria-label={carName(car)+' showroom film'}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current)close()}}>
    <div className="cinema-content">
      <header><div><strong>{carName(car)}</strong><span>3D showroom film</span></div>
        <button className="round-control" onClick={close} aria-label="Close film"><X size={23}/></button>
      </header>
      <video ref={motion} playsInline controls preload="auto" src={asset(source)} aria-label={carName(car)+' film'}
        poster={posterFor('./films/'+id)} onError={()=>setFailed(true)}/>
      {failed?<p role="alert">We couldn't play this film. <a href={'#/car/'+id} onClick={close}>See the vehicle photos</a></p>:
        <div className="cinema-foot"><span>Vehicle visualisation{id===rally?' · Synthesised engine sound':''}</span>
          <a href={'#/car/'+id} onClick={close}>View car</a></div>}
    </div>
  </dialog>
}

export default function Showroom(props){
  const selection=featuredIds.map(id=>props.cars.find(c=>c.id===id)).filter(Boolean)
  if(!selection.length)return <section className="garage-none"><h1>West Coast Motors</h1><a className="btn" href="#/cars">Browse the collection</a></section>
  return <Carousel {...props} selection={selection}/>
}
function Carousel({selection,focus,onFocus,saved,toggle,showroom}){
  const selected=Math.max(0,selection.findIndex(c=>c.id===focus))
  const car=selection[selected], chosen=saved.includes(car.id)
  const [title,variant]=names[car.id]
  const [phone,setPhone]=useState(()=>matchMedia(portrait).matches)
  const [play,setPlay]=useState(()=>!matchMedia(reduce).matches&&!navigator.connection?.saveData)
  const [visible,setVisible]=useState(!document.hidden)
  const [failed,error]=useState(''), [loaded,ready]=useState('')
  const film='./films/'+car.id+(phone && car.id!==rally?'-phone':'')
  const missing=failed===film
  const frame=useRef(null),video=useRef(null),drag=useRef(null),progress=useRef(null)
  const pick=inc=>onFocus(selection[(selected+inc+selection.length)%selection.length].id)
  const playOrPause=()=>{
    if(missing){error('');setPlay(true)}
    else setPlay(v=>!v)
  }
  useEffect(()=>{
    const mq=matchMedia(portrait),rm=matchMedia(reduce)
    const size=()=>setPhone(mq.matches),motion=()=>{if(rm.matches)setPlay(false)}
    let within=true
    const check=()=>setVisible(within&&!document.hidden&&!document.querySelector('dialog[open]'))
    const io=new IntersectionObserver(([v])=>{within=v.isIntersecting;check()})
    io.observe(frame.current)
    const dialogs=new MutationObserver(check)
    dialogs.observe(document.getElementById('root'),{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
    document.addEventListener('visibilitychange',check)
    mq.addEventListener('change',size);rm.addEventListener('change',motion)
    return()=>{io.disconnect();dialogs.disconnect();document.removeEventListener('visibilitychange',check);mq.removeEventListener('change',size);rm.removeEventListener('change',motion)}
  },[])
  useLayoutEffect(()=>{
    if(progress.current)progress.current.style.strokeDashoffset=1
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
  useEffect(()=>{
    const key=e=>{
      if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||frame.current?.getBoundingClientRect().bottom<100)return
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pick(e.key==='ArrowRight'?1:-1)}
      if(e.code==='Space'&&e.target===document.body){e.preventDefault();playOrPause()}
    }
    window.addEventListener('keydown',key)
    return()=>window.removeEventListener('keydown',key)
  })
  function down(e){
    if(e.button!==0||!e.isPrimary)return
    drag.current={x:e.clientX,y:e.clientY}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function up(e){
    if(!drag.current)return
    const dx=e.clientX-drag.current.x,dy=e.clientY-drag.current.y;drag.current=null
    if(e.type==='pointercancel')return
    if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.2)pick(dx<0?1:-1)
    else if(Math.abs(dx)<6&&Math.abs(dy)<6)playOrPause()
  }
  return <section className={'garage '+(car.id===rally?'rally':'orbit')} ref={frame} aria-label="Cinematic showroom">
    <div className="scene">
      <div className="stage" onPointerDown={down} onPointerUp={up} onPointerCancel={up}>
        <div className="film-window" key={film}>
          <img className={'film-poster'+(loaded===film?' loaded':'')} fetchPriority="high" draggable="false" src={posterFor(film)} alt={carName(car)+' in the Dalry showroom'} onError={e=>{if(!e.currentTarget.dataset.backup){e.currentTarget.dataset.backup=1;e.currentTarget.src=car.images[0]}}}/>
          {!missing&&<video ref={video} aria-label={carName(car)+' · 3D recreation'} muted playsInline loop disablePictureInPicture controlsList="nodownload" preload={play&&visible?'auto':'none'} src={asset(film+'.mp4')} poster={posterFor(film)}
            onPlaying={()=>ready(film)} onError={()=>{error(film);setPlay(false)}}
            onTimeUpdate={e=>{const v=e.currentTarget;if(progress.current&&v.duration)progress.current.style.strokeDashoffset=1-v.currentTime/v.duration}}/>}
        </div>
      </div>
      <div className="featured-copy" key={car.id} aria-live="polite">
        <div className="flag-label"><i/>Featured car</div>
        <h1>{title}</h1>
        <p className="variant">{variant}</p>
        <div className="garage-specs">
          <span><CalendarDays/>{car.year}</span><span><Gauge/>{mi(car.miles)}</span><span><Settings2/>{car.gearbox}</span>
        </div>
        <div className="hero-pricing"><strong>{money(car.price)}</strong>{car.status==='reserved'&&<span>Reserved</span>}</div>
        <div className="hero-act">
          <a className="btn" href={'#/car/'+car.id}>View car</a>
          <button className="watch-link" onClick={()=>showroom(car)}><span><Play size={14} fill="currentColor"/></span>Watch film</button>
          <button className="hero-save" onClick={()=>toggle(car.id)} aria-label={chosen?'Remove from saved cars':'Save car'} aria-pressed={chosen}><Heart fill={chosen?'currentColor':'none'} size={21}/></button>
        </div>
      </div>
      <div className="show-controls wrap">
        <div className="pager">
          <button className="round-control" aria-label="Previous car" onClick={()=>pick(-1)}><ChevronLeft size={21}/></button>
          <span className="page-num">{pad(selected+1)}</span>
          <div className="slide-track" aria-hidden="true"><i style={{width:100/selection.length+'%',transform:'translateX('+100*selected+'%)'}}/></div>
          <span className="page-total">{pad(selection.length)}</span>
          <button className="round-control" aria-label="Next car" onClick={()=>pick(1)}><ChevronRight size={21}/></button>
        </div>
        <div className="camera-tools">
          <span className="angle-name">{missing?'Film unavailable':'3D showroom'}</span>
          <button className="round-control pause-shot" aria-label={missing?'Retry film':play?'Pause film':'Play film'} onClick={playOrPause}>
            <svg viewBox="0 0 42 42" className="timer" aria-hidden="true"><circle ref={progress} cx="21" cy="21" r="20.4" pathLength="1"/></svg>
            {missing?<RotateCcw size={16}/>:play?<Pause size={14} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}
          </button>
          <button className="round-control screen-btn" aria-label="Cinema view" title="Cinema view" onClick={()=>showroom(car)}><Expand size={17}/></button>
        </div>
      </div>
    </div>
    <div className="car-rail wrap">
      <div className="rail-meta"><h2>In the showroom</h2><a href="#/cars"><Grid2X2 size={16}/>Browse all cars</a></div>
      <div className="cars-row" style={{'--count':selection.length}}>
        {selection.map(c=><button key={c.id} className="rail-choice" onClick={()=>{if(c.id===car.id){if(video.current)video.current.currentTime=0;error('');setPlay(true)}else onFocus(c.id)}} aria-label={'Show '+carName(c)} aria-pressed={c.id===car.id}>
          <Thumb car={c}/><span className="rail-label"><span>{c.make}</span><b>{c.model}</b></span>
        </button>)}
      </div>
    </div>
  </section>
}
