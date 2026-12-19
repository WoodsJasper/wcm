// WCM stock 8361107. Shared scale is metres, +Z points to the front.
import * as T from 'three'
import {base, paint, std, glazing, plate, interior, mesh, soft, canvas, PI} from '../porsche/details.js'

// Derive local surface normals from the original tyre atlas so the sipes
// and moulded sidewall lettering follow each light as the camera moves.
function rubberRelief(diffuse){
 const {width:w,height:h}=diffuse.image
 const map=canvas(w,h,c=>{
  c.drawImage(diffuse.image,0,0)
  const img=c.getImageData(0,0,w,h),src=img.data.slice()
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4
   const dx=(src[i+(x? -4:0)]-src[i+(x+1<w?4:0)])*.057
   const dy=(src[i+(y? -4*w:0)]-src[i+(y+1<h?4*w:0)])*.057
   const scale=127/Math.hypot(dx,dy,1)
   img.data[i]=128+dx*scale;img.data[i+1]=128+dy*scale
   img.data[i+2]=128+scale;img.data[i+3]=255
  }
  c.putImageData(img,0,0)
 })
 map.colorSpace=T.NoColorSpace;map.flipY=diffuse.flipY
 return map
}
export async function loadCar(){
 const {car,source}=await base('defender','defender-110')
 car.name='Defender 110 | FM21 OMX'
 const deleteList=[]
 const charcoal=std(0x171a1d,.33,.275)
 source.traverse(obj=>{
  if(!obj.isMesh)return
  const mat=obj.material,short=mat.name.split('2020').at(-1)
  if(short==='material'||short.includes('d240_se_logo')){deleteList.push(obj);return}
  if(short==='paint')obj.material=paint(0x706555,.645,.324)
  if(short==='silver')obj.material=charcoal
  if(short==='chrome_wheel_logo')obj.material=std(0x595e64,.69,.29)
  if(short==='silver_d'||short==='rims_bump')obj.material=std(0x414348,.42,.295)
  if(short==='black_matt')obj.material=std(0x161819,.06,.42)
  if(short==='interior')obj.material=std(0x131619,.04,.53)
  if(short==='body_2')obj.material=paint(0x111315,.43,.24)
  if(short==='d_glass')obj.material=glazing(.83)
  if(short==='glass')obj.material=glazing(.44)
  if(short==='r_glass')obj.material=std(0x9f0b14,.18,.13,{emissive:0x300004})
  if(short==='r_glass_bump')obj.material=std(0xbb0614,.26,.245,{emissive:0x480005})
  if(short==='glass_bump')obj.material=std(0xcad2d7,.63,.23)
  if(short==='brakes1'){mat.color.setHex(0x888889);mat.metalness=.46;mat.roughness=.43}
  if(short==='tire_mat1'){
   mat.color.setHex(0xacacac);mat.roughness=.655;mat.envMapIntensity=.82
   if(mat.map){mat.map.anisotropy=8;mat.normalMap=rubberRelief(mat.map);mat.normalScale.set(.72,.72)}
  }
 })
 for(const obj of deleteList)obj.removeFromParent()
 plate(car,'FM21 OMX',true,.525,2.515)
 plate(car,'FM21 OMX',false,.623,-2.204)
 interior(car,true)
 const black=paint(0x101216,.42,.28)
 soft(car,'Rear roof lip',black,[1.48,.074,.218],[0,1.898,-2.053],.023,0,.043)
 for(const side of [-1,1]){
  soft(car,'Lip end',black,[.087,.089,.174],[side*.696,1.878,-2.062],.024,0,.048)
  soft(car,'Lower running board',charcoal,[.22,.048,2.053],[side*.883,.322,.141],.015)
  soft(car,'Step mounting rail',charcoal,[.129,.084,1.962],[side*.827,.36,.141],.018)
  soft(car,'Sill brightwork',std(0x656c75,.82,.21),[.009,.008,1.893],[side*.989,.329,.141],.003)
 }
 const crest=canvas(256,256,(ctx,w,h)=>{
  ctx.fillStyle='#121418';ctx.fillRect(0,0,w,h)
  ctx.beginPath();ctx.ellipse(128,128,102,59,0,0,Math.PI*2)
  ctx.fillStyle='#172d24';ctx.fill();ctx.lineWidth=5;ctx.strokeStyle='#b9bdbd';ctx.stroke()
  ctx.font='italic bold 43px Arial';ctx.textAlign='center';ctx.fillStyle='#dbdbdb';ctx.fillText('LAND',128,125);ctx.fillText('ROVER',128,165)
 })
 const caps=std(0xffffff,.25,.28,{map:crest})
 for(const side of [-1,1])for(const z of [-1.361,1.655])mesh(car,'Centre cap',new T.CircleGeometry(.03,36),caps,side*.948,.4098,z,side*PI/2)
 mesh(car,'Spare centre cap',new T.CircleGeometry(.03,36),caps,0,1.178,-2.464,PI)
 const badge=canvas(500,110,(ctx,w,h)=>{
   ctx.fillStyle='#121317';ctx.fillRect(0,0,w,h)
   ctx.fillStyle='#e3e6e8';ctx.textAlign='center';ctx.font='bold 81px Arial';ctx.fillText('D300',250,84)
 })
 mesh(car,'D300 badge',new T.PlaneGeometry(.077,.017),std(0xffffff,.25,.35,{map:badge}),.401,.866,-2.158,PI-.134)
 return car
}
