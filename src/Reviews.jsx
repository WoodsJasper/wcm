import React from 'react'
import {ArrowUpRight} from 'lucide-react'
import Customers from './Customers.jsx'
import './reviews.css'

// Dealer Google reviews, cross-checked against the dated excerpts on
// https://wanderlog.com/place/details/12037459/west-coast-motors
const google='https://www.google.com/maps/place/@55.711058,-4.705205,17z/data=!4m10!3m9!1s0x4889c7b44593a3a7:0xd08550ab34829964!5m2!4m1!1i2!8m2!3d55.711058!4d-4.705205!9m1!1b1'
const autoTrader='https://www.autotrader.co.uk/dealers/ayrshire/west-kilbride/west-coast-motors-ltd-10029215'
const entries=[
 ['Nick B','10 June 2025','Vehicle was immaculately presented, and exactly as described.'],
 ['Heather H','15 November 2025','…this is now our second sale with them.'],
 ['Adam B','1 November 2025','…came back after closing to hand over the keys.']
]
function Excerpts(){
 return <div className="wr-quotes">{entries.map(([author,date,words])=><figure key={author}>
  <blockquote cite={google}>“{words}”</blockquote>
  <figcaption><strong>{author}</strong><a href={google} target="_blank" rel="noopener noreferrer">Google review <ArrowUpRight aria-hidden="true" size={15}/></a><span>{date}</span></figcaption>
 </figure>)}</div>
}
export default function Reviews(){
 return <><section className="wrap visit wr-page">
  <h1>Customer reviews</h1>
  <Excerpts/>
  <div className="actions">
   <a className="btn" href={google} target="_blank" rel="noopener noreferrer">All Google reviews <ArrowUpRight size={18} aria-hidden="true"/></a>
   <a className="underline" href={autoTrader} target="_blank" rel="noopener noreferrer">Auto Trader <ArrowUpRight size={17} aria-hidden="true"/></a>
   <a className="underline" href="https://www.wcmotors.co.uk/testimonials.php" rel="noopener noreferrer" target="_blank">Leave a review <ArrowUpRight size={17} aria-hidden="true"/></a>
  </div>
 </section><Customers preview reviewsLink={false}/></>
}
