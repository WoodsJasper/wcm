import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react'
import {ChevronLeft, Maximize, Minimize, Pause, Play, Volume2, VolumeX} from 'lucide-react'
import {carName} from './utils.js'
import './listingFilm.css'

const asset = url => window.__WCM?.[url] || url
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Keep the film in normal page flow so exiting fullscreen and scrolling never
// creates a second history entry or leaves a dialog over the photographs.
export default function ListingFilm({car,goBack,player,fromCard}) {
  const section = useRef(null), video = useRef(null), timeout = useRef(null)
  const [playing,setPlaying] = useState(false), [muted,setMuted] = useState(false)
  const [screen,setScreen] = useState(false), [quiet,setQuiet] = useState(false)
  const [failed,setFailed] = useState(false), [waiting,setWaiting] = useState(false)
  const [time,setTime] = useState(0), [length,setLength] = useState(car.film.seconds)
  const finished = useRef(false)
  const [interactive,setInteractive] = useState(false)
  const [blocked,setBlocked] = useState(false)
  const completed=useRef(false)
  const reveal = useCallback(() => {
    clearTimeout(timeout.current)
    setQuiet(false)
    timeout.current = setTimeout(() => setQuiet(true),2750)
  },[])
  function enterScreen() {
    const hero = section.current
    if (hero && document.fullscreenEnabled && !document.fullscreenElement)
      hero.requestFullscreen({navigationUI:'hide'}).catch(()=>{})
  }
  async function details() {
    if (finished.current) return
    if (video.current.ended) completed.current=true
    finished.current=true
    setInteractive(false)
    const el=section.current
    video.current?.pause()
    if (document.fullscreenElement===el) await document.exitFullscreen().catch(()=>{})
    if (!el?.isConnected) return
    const listing=document.getElementById('main')
    listing.focus({preventScroll:true})
    window.scrollTo({top:el.offsetHeight,behavior:reduced()?'instant':'smooth'})
  }
  function toggle() {
    const v=video.current
    if (v.paused) {
      if (v.ended) v.currentTime=0
      finished.current=false
      v.play().catch(()=>setPlaying(false))
    } else v.pause()
  }
  function replay() {
    const v=video.current
    if (v.error) { setFailed(false); v.load() }
    section.current.hidden=false
    setInteractive(completed.current)
    setBlocked(false)
    finished.current=false
    window.scrollTo({top:0,behavior:'instant'})
    if (completed.current || v.ended) v.currentTime=0
    v.muted=false
    v.play().catch(()=>setBlocked(true))
    enterScreen()
    section.current.focus({preventScroll:true})
  }
  useLayoutEffect(()=>{
    const v=video.current,el=section.current
    player.current=replay
    const onScreen=()=>setScreen(document.fullscreenElement===el)
    document.addEventListener('fullscreenchange',onScreen)
    // The card's click is handled synchronously so Safari can authorise sound.
    // Keep the narration intact if a browser requires an initial gesture.
    if (fromCard || !reduced()) {
      v.play().catch(error=>{
        if (!el.isConnected || finished.current || error.name!=='NotAllowedError') return
        setBlocked(true)
      })
      if (fromCard) enterScreen()
    } else setBlocked(true)
    // Recover if a system interruption paused an otherwise visible first play.
    // Respect explicit pause on replay and never resume playback below the film.
    const resumeIntro=()=>{
      if (finished.current || completed.current || document.hidden || !v.paused || v.ended || !v.currentTime || v.error) return
      if (el.getBoundingClientRect().bottom < el.offsetHeight*.9) return
      v.play().catch(()=>{if (el.isConnected && !finished.current) setBlocked(true)})
    }
    v.addEventListener('pause',resumeIntro)
    document.addEventListener('visibilitychange',resumeIntro)
    const observer=new IntersectionObserver(([item])=>{
      // Once the handoff completes, remove the black final frame from scrollback.
      if (finished.current && !el.hidden && item.boundingClientRect.bottom<=.5) {
        const offset=Math.max(0,window.scrollY-el.offsetHeight)
        el.hidden=true
        window.scrollTo({top:offset,behavior:'instant'})
        return
      }
      if (item.intersectionRatio<.5 && !v.paused) v.pause()
      else if(item.intersectionRatio>.9) resumeIntro()
    },{threshold:[0,.0001,.5,.9]})
    observer.observe(el)
    return ()=>{
      finished.current=true
      player.current=null
      observer.disconnect()
      v.removeEventListener('pause',resumeIntro)
      document.removeEventListener('visibilitychange',resumeIntro)
      document.removeEventListener('fullscreenchange',onScreen)
      clearTimeout(timeout.current)
      v.pause()
    }
  },[])
  useEffect(()=>{
    if (!interactive) return
    const keys=e=>{
      if(!section.current || section.current.getBoundingClientRect().bottom<innerHeight*.55) return
      if(e.key==='Escape'&&!document.fullscreenElement) details()
      if(e.code==='Space'&&!e.target.closest('button,input,a')){e.preventDefault();toggle()}
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  },[interactive])
  return <section className="wc-film" data-intro={!interactive} ref={section} aria-label={carName(car)+' showroom film'} tabIndex="-1"
    data-quiet={quiet && playing && !waiting} onPointerMove={interactive?reveal:undefined} onFocus={interactive?reveal:undefined}>
    <video ref={video} src={asset(car.film.src)} poster={asset(blocked||failed?car.film.poster:car.film.opening)} preload="auto" playsInline disablePictureInPicture={!interactive} disableRemotePlayback={!interactive}
      aria-label={carName(car)+' narrated film'} onClick={interactive?()=>{reveal();toggle()}:undefined} onContextMenu={interactive?undefined:e=>e.preventDefault()}
      onPlaying={()=>{setBlocked(false);setWaiting(false);setPlaying(true);reveal()}} onPause={()=>setPlaying(false)}
      onWaiting={()=>setWaiting(true)} onCanPlay={()=>setWaiting(false)} onEnded={details}
      onError={()=>{setWaiting(false);setFailed(true)}} onVolumeChange={e=>setMuted(e.currentTarget.muted)}
      onLoadedMetadata={e=>setLength(e.currentTarget.duration)}
      onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}/>
    {interactive&&<div className="wc-film-nav">
      <button type="button" onClick={goBack}><ChevronLeft size={18}/>Back</button>
      <button type="button" className="wc-skip" onClick={()=>{finished.current=false;details()}}>View photos &amp; details</button>
    </div>}
    {failed ? <div className="wc-unavailable"><p>Film unavailable</p><button onClick={replay}>Try again</button><button onClick={details}>View photos</button></div> :
      (blocked || (interactive && !playing && !waiting)) && <button className="wc-play" onClick={interactive ? toggle : replay} aria-label={interactive?"Resume film":"Play film with sound"}><Play size={25} fill="currentColor"/></button>}
    {interactive&&waiting&&!failed&&<div className="wc-buffer" role="status">Loading film…</div>}
    {interactive&&<div className="wc-film-caption"><span>{car.make}</span><strong>{car.model}</strong></div>}
    {interactive && !failed && <div className="wc-film-tools" onPointerDown={reveal}>
      <button type="button" aria-label={playing?'Pause film':'Play film'} onClick={toggle}>{playing?<Pause size={18} fill="currentColor"/>:<Play size={18} fill="currentColor"/>}</button>
      <button type="button" onClick={()=>video.current.muted=!video.current.muted} aria-label={muted?'Turn sound on':'Mute film'}>{muted?<><VolumeX size={20}/><span>Sound on</span></>:<Volume2 size={20}/>}</button>
      <input type="range" aria-label="Film position" min="0" max={length} step=".05" value={time} aria-valuetext={clock(time)+' of '+clock(Math.round(length))}
        onChange={e=>{video.current.currentTime=Number(e.target.value);setTime(Number(e.target.value))}} style={{'--at':100*time/length+'%'}}/>
      <span>{clock(time)} / {clock(Math.round(length))}</span>
      {document.fullscreenEnabled && <button type="button" aria-label={screen?'Exit full screen':'Enter full screen'} onClick={()=>screen?document.exitFullscreen().catch(()=>{}):enterScreen()}>{screen?<Minimize size={18}/>:<Maximize size={18}/>}</button>}
    </div>}
  </section>
}
