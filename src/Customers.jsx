import React,{useState,useRef,useLayoutEffect} from 'react'
import {ChevronLeft,ChevronRight,X,ArrowUpRight,ArrowRight,Grid2X2,Grid3X3} from 'lucide-react'
import {handovers} from './handovers.js'
import {asset,hrefFor,instagram} from './utils.js'
import './customers.css'

function PhotoViewer({position,select,close}){
 const dialog=useRef(null),touch=useRef()
 useLayoutEffect(()=>{
   const el=dialog.current,html=document.documentElement
   const old=html.style.overflow
   html.style.overflow='hidden'
   el.showModal()
   return ()=>{el.close();html.style.overflow=old}
 },[])
 const move=n=>select((position+n+handovers.length)%handovers.length)
 const photo=handovers[position]
 return <dialog className="cw-zoom" ref={dialog} onCancel={close} aria-label="Customer handovers" onClick={e=>{if(e.currentTarget===e.target)close()}}
  onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
   <div className="cw-zoom-controls"><span aria-live="polite">{position+1} / {handovers.length}</span><button type="button" onClick={close} aria-label="Close handover photo"><X/></button></div>
   <img src={asset(photo.src)} alt={photo.alt} draggable={false}
    onTouchStart={e=>{touch.current=e.touches.length===1?e.touches[0]:null}}
    onTouchEnd={e=>{if(!touch.current||e.touches.length)return
     const dx=e.changedTouches[0].clientX-touch.current.clientX,dy=e.changedTouches[0].clientY-touch.current.clientY
     if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))move(dx>0?-1:1)
     touch.current=null}}/>
   <div className="cw-zoom-arrows"><button type="button" aria-label="Previous handover" onClick={()=>move(-1)}><ChevronLeft/></button><button type="button" aria-label="Next handover" onClick={()=>move(1)}><ChevronRight/></button></div>
 </dialog>
}
export default function Customers({preview=false,reviewsLink=true}){
 const [compact,change]=useState(false)
 const [position,select]=useState(null)
 const photos=preview?handovers.slice(0,15):handovers
 return <section className={'cw-wall'+(preview?' cw-preview':'')}>
  <div className="cw-head wrap">{preview?<><h2>Our customers</h2><div className="actions">{reviewsLink&&<a className="underline" href={hrefFor('reviews')}>Read reviews</a>}<a className="underline inline" href={hrefFor('customers')}>All {handovers.length} photos <ArrowRight size={18}/></a></div></>:
   <><div><h1>Customer wall</h1><div className="cw-stats"><span>{handovers.length} handover photos</span><a className="underline inline" href="https://www.wcmotors.co.uk/gallery.php" target="_blank" rel="noopener noreferrer">See 200+ sold vehicles <ArrowUpRight size={17}/></a></div></div>
   <div className="cw-density" role="group" aria-label="Gallery layout">{[Grid2X2,Grid3X3].map((Icon,i)=>
    <button type="button" key={i} onClick={()=>change(!!i)} aria-pressed={compact===!!i} aria-label={i?'Compact grid':'Large photos'}><Icon size={20}/></button>)}</div></>}
  </div>
  <div className={'cw-grid'+(compact?' cw-compact':'')}>
   {photos.map(({id,src,alt},i)=><button key={id} type="button" aria-label={'Open handover '+(i+1)+' · '+alt} onClick={()=>select(i)}>
    <img loading={preview||i>8?'lazy':'eager'} src={asset(globalThis.__WCM?src:'./wall/'+id+'.webp')}
     srcSet={!globalThis.__WCM&&!compact&&i%8===0&&(!preview||i===0)?'./wall/'+id+'.webp 520w, '+src+' 1000w':undefined}
     sizes="(max-width: 700px) 55vw, 40vw"  alt={alt} decoding="async"/>
   </button>)}
  </div>
  {!preview&&<div className="cw-links wrap"><a href={hrefFor('reviews')} className="btn">Customer reviews</a><a className="inline underline" href={hrefFor('cars')}>Cars for sale</a><a className="inline underline" href={instagram} target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={17}/></a></div>}
  {position!==null&&<PhotoViewer position={position} select={select} close={()=>select(null)}/>}
 </section>
}
