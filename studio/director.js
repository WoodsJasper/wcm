import {soften} from './soft-shadows.js'
import {makeLens} from './optics.js'
import * as T from 'three'
import {createHall} from './dalry.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import {loadCar} from 'vehicle'
const canvas=document.querySelector('canvas')
const w=canvas.width,h=canvas.height
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.setSize(w,h,false)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.02
const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,w/h,.06,65)
scene.background=new T.Color('#9a9da2')
const to64=buffer=>new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob([buffer]))})
async function prepare(){
 const [floor,car]=await Promise.all([createHall(renderer,scene),loadCar()])
 car.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(car,true),dim=bounds.getSize(new T.Vector3())
 console.log('Size',JSON.stringify(dim),'Box',JSON.stringify(bounds))
 car.position.x-=(bounds.min.x+bounds.max.x)*.5;car.position.y-=bounds.min.y;car.position.z-=(bounds.min.z+bounds.max.z)*.5
 car.name='West Coast Motors · '+document.title
 scene.add(car)
 floor(car,w/h)
 soften(renderer,car)
 window.glb=async()=>to64(await new GLTFExporter().parseAsync(car,{binary:true,onlyVisible:true,maxTextureSize:4096,trs:true}))
 const lens=makeLens(renderer,scene,camera,w,h);const PI=Math.PI
 const main=async(t,quality=.95)=>{
  // A smooth closed track with a changing height, radius and lens. The car stays fixed.
  let a=2*PI*t,theta=.76+a-.195*Math.sin(a*2)+.062*Math.sin(3*a)
  const side=Math.sin(theta)**2
  const size=(dim.z-4.2)
  const y=1.19+.41*Math.sin(2*a+.37)+.30*Math.sin(3*a-1.10)+.14*Math.cos(a-.2)+.43*(dim.y-1.4)
  const radius=4.74+.69*side+.45*size+.18*Math.sin(a*3+.8)
  const dist=radius-.083*Math.log1p(Math.exp((radius-5.48)/.083))
  const lift=.10*Math.sin(3*a-.36)
  const fov=38.3+size*1.85+(dim.y-1.4)*3.85+3.2*side-2.2*Math.sin(a*2+.38)
  camera.fov=fov*radius/dist
  if(w<h){
   camera.fov=360/Math.PI*Math.atan(Math.tan(camera.fov*Math.PI/360)*1.6*.86*h/w)
   camera.setViewOffset(w,h,0,-h*.045,w,h)
  }
  camera.updateProjectionMatrix()
  camera.position.set(Math.sin(theta)*dist,y,Math.cos(theta)*dist)
  camera.lookAt(.048*Math.sin(a*3),dim.y*.454+lift, .068*Math.cos(a*2+.53))
  lens(dist-.38)
  return canvas.toDataURL('image/jpeg',quality).split(',')[1]
 }
 window.grab=main
 document.body.dataset.ready='yes'
}
prepare().catch(err=>{window.fail=err.stack||String(err);console.error(window.fail)})
