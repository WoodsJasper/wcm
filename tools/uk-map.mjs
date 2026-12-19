// One-off export. The normal website build uses the finished SVG and needs no geo service.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
const source='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson'
const file='work/cartography/countries.json'
await mkdir('work/cartography',{recursive:true})
let data
try{data=await readFile(file)}catch{
 const response=await fetch(source)
 if(!response.ok)throw Error('Natural Earth download failed')
 data=await response.text()
 await writeFile(file,data)
}
const {features}=JSON.parse(data)
const xy=([lon,lat])=>[(lon+10.65)*43+27,(61-lat)*64+15]
const round=n=>Math.round(n*10)/10
const pt=a=>a.map(round).join(' ')
// Round small coastal details for a legible illustration. Keep the island groups in place.
function ring(points){
 const arr=points.slice(0,-1).map(xy)
 const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2)
 return 'M'+pt(mid(arr.at(-1),arr[0]))+arr.map((p,i)=>'Q'+pt(p)+' '+pt(mid(p,arr[(i+1)%arr.length]))).join('')+'Z'
}
function land(code){
 const country=features.find(f=>f.properties.ADM0_A3===code)
 const polygons=country.geometry.type==='Polygon'?[country.geometry.coordinates]:country.geometry.coordinates
 return polygons.map(([outline])=>ring(outline)).join('')
}
function hill(name,lon,lat,dx,dy,dir='middle'){
 const [x,y]=xy([lon,lat])
 return '<g transform="translate('+pt([x,y])+')"><use href="#ridge"/><text class="peak" x="'+dx+'" y="'+dy+'" text-anchor="'+dir+'">'+name+'</text></g>'
}
function town(name,lon,lat,dx,dy,anchor='start'){
 return '<g transform="translate('+pt(xy([lon,lat]))+')"><circle r="3.3"/><text x="'+dx+'" y="'+dy+'" text-anchor="'+anchor+'">'+name+'</text></g>'
}
// All symbols, lettering and map data travel with the SVG, including the font licence.
const inline=async name=>(await readFile('tools/'+name+'.svg','utf8')).replace(/^<svg[^>]*>|<\/svg>\s*$/g,'')
const font=(await readFile('tools/kalam-latin-700.woff2')).toString('base64')
const license=await readFile('tools/Kalam-LICENSE.txt','utf8')
function draw(id,x,y,s=1,r=0,colour=''){
 return '<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')"'+(colour?' color="'+colour+'"':'')+'/>'
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="710" height="750" viewBox="-72 0 710 750" role="img" aria-labelledby="title desc" stroke-linecap="round" stroke-linejoin="round">
 <title id="title">West Coast Motors in Dalry, Scotland</title>
 <desc id="desc">An illustrated UK road trip to the Dalry showroom. A pink heart marks Inveraray, and the West Coast Motors peaks mark Ben Nevis, Scafell Pike, Yr Wyddfa and Slieve Donard.</desc>
 <metadata>Coastlines adapted from Natural Earth 1:50m, public domain. https://www.naturalearthdata.com/
 <![CDATA[Kalam Bold, Latin subset. ${license}]]></metadata>
 <defs>
  <style>
   @font-face{font-family:Kalam;src:url(data:font/woff2;base64,${font}) format('woff2');font-style:normal;font-weight:700}
   text{font-family:Kalam,'Helvetica Neue',Arial,sans-serif;font-size:23px;fill:#fff2dc;font-weight:700;letter-spacing:-.3px;paint-order:stroke;stroke:#181725;stroke-width:5px;stroke-linejoin:round}
   .peak{font-size:21px;fill:#ffd0da}
   .towns circle{fill:#ffe5b9;stroke:#171522;stroke-width:2}
  </style>
  ${await inline('road-trip-icons')}
  <path id="uk" d="${land('GBR')}"/>
  <path id="isles" d="${land('IRL')+land('IMN')}"/>
  <clipPath id="shore"><use href="#uk"/></clipPath>
  <pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="3" cy="4" r="1" fill="#bbb1cd" opacity=".38"/></pattern>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path stroke="#9e7a9d" stroke-width="1.5" d="M0 0V7"/></pattern>
  <linearGradient id="bank" x1=".1" x2=".9" y1="0" y2="1">
   <stop stop-color="#4e4263"/><stop offset=".62" stop-color="#363850"/><stop offset="1" stop-color="#534260"/>
  </linearGradient>
  <linearGradient id="sun" x1="0" x2="0" y1="0" y2="1">
   <stop stop-color="#ffb76c"/><stop offset=".68" stop-color="#ff3a79"/><stop offset="1" stop-color="#9c2058"/>
  </linearGradient>
  <path id="lanes" d="M475 623C433 588 406 598 401 569S381 550 386 517Q388 506 380 492C361 476 383 468 379 448S367 420 359 410C348 394 321 402 319 378S296 375 283 354
 M283 354Q307 328 338 337C369 349 346 297 361 291Q398 284 395 257C371 232 317 227 291 241Q262 258 274 275C288 296 284 300 293 320L283 354
 M332 338C384 350 386 374 409 394S434 453 425 475C411 503 465 519 448 559S468 587 475 623
 M475 623C416 601 403 639 366 632S327 610 319 637M367 632C365 666 320 647 301 677L265 696
 M402 570Q400 609 366 632M387 515L345 519L311 525M427 467Q414 478 381 493M447 558C493 557 507 577 547 553"/>
 </defs>
 <rect x="-72" width="710" height="750" fill="#101116"/>
 <!-- A cut-paper edge to the islands, with a fine outer tide line. -->
 <g fill="none" stroke="#222537">
  <use href="#uk" stroke-width="24"/><use href="#isles" stroke-width="17"/>
  <use href="#uk" stroke-width="18" stroke="#191b29"/><use href="#isles" stroke-width="14" stroke="#191b29"/>
 </g>
 <use href="#isles" fill="#272739" stroke="#595163" stroke-width="1.6"/>
 <use href="#isles" fill="url(#dots)" opacity=".46"/>
 <use href="#uk" y="5" fill="#a35673" stroke="#815069" stroke-width="1.5"/>
 <use href="#uk" fill="url(#bank)"/>
 <g clip-path="url(#shore)">
  <path d="M180 73H409L350 179Q349 222 313 223L283 268L242 265L194 284Z M225 275L250 276L249 315L276 351L232 392L111 423L201 302Z M221 399L264 443L129 514L131 454Z M309 439L343 387L403 424L397 471L344 499Z M280 497L353 516L326 538L375 552L351 594L338 626L239 588Z M450 579L549 526L602 559L504 611Z M273 652L355 639L365 661L293 716L154 737Z" fill="#564966"/>
  <path d="M164 125L309 163L346 208L214 355L116 374Z M300 384L382 417L352 524L317 519L348 578L251 611Z M456 555L567 495L560 577Z M310 698L260 659L232 701Z" fill="url(#hatch)" opacity=".5"/>
  <use href="#uk" fill="url(#dots)" opacity=".38"/>
  <g fill="none">
   <use href="#lanes" stroke="#171827" stroke-width="9.3"/>
   <use href="#lanes" stroke="#998297" stroke-width="5.8"/>
   <use href="#lanes" stroke="#4b4359" stroke-width="4.4"/>
   <use href="#lanes" stroke="#fae1be" stroke-width="1.5" stroke-dasharray="3 7"/>
  </g>
 </g>
 <use href="#uk" stroke="#cdb1b2" stroke-width="1.9" fill="none"/>
 ${[[142,150],[550,334],[505,448],[413,707],[22,635],[235,490],[504,87],[114,175],[161,703],[573,651],[49,390],[-19,450],[231,566],[310,134]].map(([x,y],i)=>draw('surf',x,y,[.7,.94,.5][i%3],i%2?5:-5)).join('')}
 ${draw('compass',56,116,1.09,0)}
 ${draw('cloud',197,99,.83)}${draw('cloud',502,148,.85)}${draw('cloud',543,394,.72)}${draw('cloud',84,592,.65)}
 ${draw('gulls',222,145,.75,-8)}${draw('gulls',523,171,.68,9)}${draw('gulls',128,626,.9,-8)}${draw('gulls',572,496,.78,7)}
 ${draw('sail',508,216,1.05,6)}${draw('light',200,685,1.02,-6)}
 ${draw('stars',121,75,.86)}${draw('stars',488,334,.83)}${draw('stars',557,471,.74)}${draw('stars',246,614,.8)}${draw('stars',355,82,.73)}
 ${draw('wood',288,193,.65)}${draw('wood',335,264,.7)}${draw('wood',319,315,.72)}
 ${draw('wood',411,457,.88)}${draw('wood',326,584,.83)}${draw('wood',531,574,.82)}
 ${draw('wood',310,678,.65)}${draw('wood',147,409,.6)}
 ${draw('nessie',274,241,.9,-4)}
 ${draw('castle',412,321,.83,-3)}${draw('tyne',448,391,1,-4)}
 ${draw('bigben',496,611,.94,4)}${draw('stonehenge',397,653,.74,-4)}
 ${draw('car',409,552,.85,9,'#ff397b')}${draw('car',341,398,.66,-12,'#ffb458')}
 <!-- Flying in from the west -->
 <path d="M5 672C-49 661 -53 625 -17 603C23 580 28 633 -14 620S-41 532 2 510" fill="none" stroke="#b99092" stroke-width="2.8" stroke-dasharray="6 10"/>
 ${draw('plane',35,495,.92,-24)}
 ${draw('stars',-19,553,.9)}${draw('stars',93,429,.84)}
 <!-- The sign and three cars follow the actual Dalry forecourt photograph. -->
 <g transform="translate(-66 230) scale(.858)">
  <circle cx="100" cy="56" r="52" fill="url(#sun)"/>
  <path d="M46 44H154M46 51H154M45 59H154M48 68H149" stroke="#101116" stroke-width="2.5"/>
  ${await inline('showroom-stamp')}
 </g>
 ${draw('gulls',90,207,.8,-7)}${draw('stars',-45,216,.95)}${draw('stars',130,231,.8)}
 <g class="towns">
  ${town('Aberdeen',-2.095,57.15,10,5)}
  ${town('Edinburgh',-3.19,55.95,10,9)}
  ${town('Belfast',-5.93,54.6,-10,6,'end')}
  ${town('Manchester',-2.242,53.48,10,9)}
  ${town('Cardiff',-3.18,51.48,-10,7,'end')}
  ${town('London',-.12,51.5,13,13)}
 </g>
 ${hill('Ben Nevis',-5.0035,56.79685,34,5,'start')}
 ${hill('Slieve Donard',-5.92,54.18,-35,7,'end')}
 ${hill('Scafell Pike',-3.211,54.454,-9,28)}
 ${hill('Yr Wyddfa',-4.07623,53.06849,-34,7,'end')}
 <g transform="translate(${pt(xy([-5.07474,56.23052]))})">
  <g transform="rotate(-11)">
   <path d="M0 13C-4 10 -16 2 -14 -7C-12 -15 -4 -15 0 -9C4 -16 13 -15 14 -7C16 1 5 10 0 13Z" fill="#ff2878" stroke="#171522" stroke-width="3"/>
   <path d="M-10 -5Q-10 -10 -6 -9" fill="none" stroke="#ffdfda" stroke-width="2.4"/>
   <path d="M-18 -10L-22 -13M-11 -18L-13 -23M16 -14L20 -18" fill="none" stroke="#ffa4ba" stroke-width="2.5"/>
  </g>
  <text x="-18" y="7" text-anchor="end" style="font-size:24px;fill:#ff9ebe">Inveraray</text>
 </g>
 <g transform="translate(${pt(xy([-4.705205,55.711058]))})">
  <path d="M-159 -22C-136 -15 -109 16 -129 20C-148 23 -138 -7 -107 5Q-73 19 -21 3M-37 -1L-20 3L-30 16" stroke="#ff3984" stroke-width="3.7" fill="none"/>
  <circle r="14.5" fill="#ff0c6a" fill-opacity=".28"/>
  <circle r="8.5" stroke="#fff6df" stroke-width="3.4" fill="#ff0c6a"/>
  <text x="-12" y="41" text-anchor="middle" style="font-size:32px;fill:#fff6df" transform="rotate(-7)">Dalry</text>
 </g>
</svg>`
await writeFile('public/assets/west-coast-uk.svg',svg+'\n')
