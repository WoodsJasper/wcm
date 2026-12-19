const gbp = new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:0})
export const money = value => gbp.format(value)
export const monthly = (price,deposit=price*.1,months=48,apr=10.9) => {
  const principal = Math.max(0,price-deposit)
  const rate = Math.pow(1+apr/100,1/12)-1
  return rate ? principal*rate/(1-Math.pow(1+rate,-months)) : principal/months
}
export const mi = n => n.toLocaleString('en-GB')+' miles'
export const options = (cars,k) => [...new Set(cars.map(c=>c[k]))].sort()
export const selectCars = (cars, filters) => cars.filter(c=>
  ['make','model','body','fuel','gearbox','colour'].every(k=>!filters[k]||filters[k]===c[k]) &&
  (!filters.max || c.price<=+filters.max) && (!filters.min || c.price>=+filters.min) &&
  (!filters.budget || Math.round(monthly(c.price))<=+filters.budget) &&
  (!filters.miles || c.miles<=+filters.miles) && (!filters.year || c.year>=+filters.year) &&
  (!filters.available || c.status==='available') &&
  (!filters.q || filters.q.toLowerCase().trim().split(/\s+/).every(term=>[c.make,c.model,c.trim,c.year,c.colour,c.fuel,c.body,c.gearbox,c.engine].join(' ').toLowerCase().includes(term))))
export const phone='tel:+441294443333', email='mailto:westcoastmotors2020@gmail.com',instagram='https://www.instagram.com/west_coastmotors/', map='https://www.google.com/maps/search/?api=1&query=West+Coast+Motors+Ltd+Carsehead+Old+Row+Dalry+KA24+4HZ'
export const pad = n => String(n).padStart(2,'0')
export const carName = c=>c.make+' '+c.model
export const go = path => {
  const next='#/'+path
  if (location.hash===next) window.scrollTo(0,0)
  else location.hash=next
}
export const goCars = filters => {
  const search=new URLSearchParams(Object.entries(filters).filter(([_,v])=>v))
  go('cars'+(search.size?'?'+search:''))
}
export function distance(lat,lon){
  const rad=Math.PI/180, a=(lat-55.711055)*rad/2,b=(lon+4.705186)*rad/2
  return Math.round(7917.6*Math.asin(Math.sqrt(Math.sin(a)**2+Math.cos(lat*rad)*Math.cos(55.711055*rad)*Math.sin(b)**2)))
}
