const gbp = new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0})
const numeric = value => value !== null && value !== undefined && value !== '' && Number.isFinite(+value)
export const money = value => numeric(value) ? gbp.format(+value) : 'POA'
export const mi = n => numeric(n) ? Number(n).toLocaleString('en-GB')+' miles' : 'Mileage on request'
export const options = (cars,k) => [...new Set(cars.map(c=>c[k]).filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),'en-GB',{numeric:true}))
const drives={'Four-wheel drive':['4wd','4x4','awd'],'Rear-wheel drive':['rwd'],'Front-wheel drive':['fwd']}
const fold = s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9.]/g,'')
export const selectCars = (cars, filters={}) => cars.filter(c=>{
  if(!['make','model','body','fuel','gearbox','colour'].every(k=>!filters[k]||filters[k]===c[k]))return false
  if((filters.max||filters.min) && (!numeric(c.price) || c.price<=0))return false
  if((filters.max&&c.price>+filters.max)||(filters.min&&c.price<+filters.min))return false
  if(filters.miles&&(!numeric(c.miles)||c.miles>+filters.miles))return false
  if(filters.year&&(!numeric(c.year)||c.year<+filters.year))return false
  if(filters.available&&c.status!=='available')return false
  if(!filters.q)return true
  const fields=[c.make,c.model,c.trim,c.year,c.colour,c.fuel,c.body,c.gearbox,c.engine,c.registration,c.id,c.drive,...(drives[c.drive]||[]),
    c.make==='Volkswagen'?'vw':null,c.make==='Mercedes-Benz'?'merc':null,
    c.model.includes('John Cooper Works')?'jcw':null,c.price==null?'poa':null,...(c.features||[])]
    .filter(Boolean).flatMap(field=>[String(field),...String(field).split(/\s+/)]).map(fold)
  const terms=filters.q.trim().split(/\s+/).map(fold).filter(Boolean)
  return terms.every(term=>fields.some(field=>field.startsWith(term)))

})
export const phone='tel:+441294443333', email='mailto:westcoastmotors2020@gmail.com',instagram='https://www.instagram.com/west_coastmotors/', map='https://www.google.com/maps/search/?api=1&query=West+Coast+Motors+Ltd+Carsehead+Old+Row+Dalry+KA24+4HZ'
export const carName = c=>[c.make,c.model].filter(Boolean).join(' ')
export const enquiryHref = car=>{
  const title=[car.year,carName(car),car.registration||'Ref '+car.id].filter(Boolean).join(' ')
  return email+'?subject='+encodeURIComponent('Enquiry about '+title)+'&body='+encodeURIComponent('Hello West Coast Motors,\r\n\r\nIs the '+title+' still available?\r\n'+car.listing+'\r\n\r\n')
}
export const asset = src => globalThis.__WCM?.[src] || src
const variant = (src,type)=>src.startsWith('./cars/')?asset(src.replace('./cars/','./'+type+'/')):src
export const cover = src => variant(src,'covers')
export const thumbnail = src => variant(src,'thumbs')
const basePath=typeof __WCM_BASE_PATH__==='undefined'?'/':__WCM_BASE_PATH__
export function route(){
  if(typeof location==='undefined')return ''
  if(location.hash.startsWith('#/'))return location.hash.slice(2)
  if(location.protocol==='file:')return ''
  const path=location.pathname.startsWith(basePath)?location.pathname.slice(basePath.length):location.pathname
  return path.replace(/(^|\/)index\.html$/,'').replace(/\/+$/,'')+location.search
}
export function hrefFor(path=''){
  if(globalThis.__WCM)return '#/'+path
  const [name,...parts]=path.split('?')
  return basePath+(name?name+'/':'')+(parts.length?'?'+parts.join('?'):'')
}
export function go(path){
  if(route()===path){window.scrollTo(0,0);return}
  const previous=route()
  history.replaceState({...history.state,y:window.scrollY},'',location.href)
  history.pushState({previous},'',hrefFor(path))
  window.dispatchEvent(new Event('wcm:navigate'))
}
export const goCars = filters => {
  const search=new URLSearchParams(Object.entries(filters).filter(([_,v])=>v)).toString()
  go('cars'+(search?'?'+search:''))
}
