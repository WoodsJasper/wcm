// Geometry and UK plate maker shared by the two adapted cars. Units are metres.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export const PI=Math.PI
export function std(color,metalness=.05,roughness=.4,opts={}){return new T.MeshStandardMaterial({color,metalness,roughness,...opts})}
export function paint(color,metalness=.36,roughness=.3){return new T.MeshPhysicalMaterial({name:'paint',color,metalness,roughness,clearcoat:.84,clearcoatRoughness:.12})}
export function glazing(opacity){return new T.MeshPhysicalMaterial({name:'Smoked safety glass',color:0x15232e,metalness:.12,roughness:.084,transparent:true,opacity,clearcoat:1,clearcoatRoughness:.07,depthWrite:false,side:T.FrontSide})}
export function mesh(group,name,g,m,x=0,y=0,z=0,ry=0,rx=0){
 const obj=new T.Mesh(g,m)
 obj.name=name;obj.position.set(x,y,z);obj.rotation.set(rx,ry,0,'YXZ')
 group.add(obj)
 return obj
}
export function soft(group,name,m,size,position,radius,ry=0,rx=0){
 return mesh(group,name,new RoundedBoxGeometry(...size,3,radius),m,...position,ry,rx)
}
export function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
export async function base(folder,model){
 const car=new T.Group();car.name=folder
 const source=(await new GLTFLoader().loadAsync('./studio/'+folder+'/'+model+'.glb')).scene
 car.add(source)
 const bounds=new T.Box3().setFromObject(source,true)
 source.position.sub(bounds.getCenter(new T.Vector3()))
 source.position.y+=bounds.getSize(new T.Vector3()).y/2
 car.updateMatrixWorld(true)
 return {car,source}
}
export function plate(group,text,front,y,z,rx=0,w=.506){
 const h=.109,ry=front?0:PI
 soft(group,'Plate backing',std(0x101012),[w+.005,h+.005,.011],[0,y,z],.006,ry,rx)
 const map=canvas(1040,220,(c,w,h)=>{
  c.fillStyle=front?'#f4f4f2':'#ffb91a';c.beginPath();c.roundRect(0,0,w,h,10);c.fill()
  c.fillStyle='#0a0b0c';c.textAlign='center';c.textBaseline='middle'
  c.font='bold 213px Arial, sans-serif'
  // Keep seven equally spaced character cells including the narrow numeral one.
  for(const [i,s] of [...text.replace(' ','')].entries()) c.fillText(s,w/2+(i-3)*122+(i>=4?20:-20),h*.55,108)
 })
 mesh(group,'Registration '+text,new T.PlaneGeometry(w,h),std(0xffffff,.07,.29,{map,alphaTest:.35}),0,y-Math.sin(rx)*.006,z+(front?1:-1)*.0065,ry,rx)
}
export function interior(car,suv){
 const black=std(0x131519,.04,.65),leather=std(0x282b2e,.02,.53),clad=std(0x373b3e,.06,.52)
 const head=suv?1.587:.961,dash=suv?1.245:.789,seat=suv?.315:-.29,w=suv?.436:.334
 for(const s of [-1,1]){
   const x=s*w
   for(const row of suv?[0,-.81]:[0]){
    const p=seat+row
    soft(car,'Leather cushion',leather,[.49,.48,.145],[x,head-.343,p],.055,0,-.17)
    soft(car,'Headrest',leather,[suv?.27:.239,.194,.147],[x,head,p-.07],.055,0,-.14)
    for(const side of [-1,1])soft(car,'Seat bolster',leather,[.102,.381,.168],[x+side*.19,head-.342,p+.049],.046,0,-.21)
    soft(car,'Cushion centre',clad,[.285,.391,.07],[x,head-.359,p+.049],.032,0,-.17)
   }
   soft(car,'Door card',black,[.086,.433,suv?2.48:1.34],[s*(suv?.795:.652),dash-.217,suv?-.4:-.095],.04)
 }
 soft(car,'Dashboard',black,[suv?1.61:1.31,.25,.475],[0,dash-.105,suv?.916:.535],.058)
 soft(car,'Parcel shelf',black,[suv?1.568:1.16,.22,suv?.84:.672],[0,dash-.054,suv?-1.37:-.997],.052)
 soft(car,'Rear view mirror',black,[.22,.069,.034],[0,suv?1.68:1.101,suv?.753:.275],.015)
 const wx=-w,wy=dash-.035,wz=suv?.674:.249
 mesh(car,'Right hand drive',new T.TorusGeometry(.164,.016,10,64),black,wx,wy,wz,0,.438)
 soft(car,'Steering hub',black,[.298,.065,.062],[wx,wy,wz],.021,0,.438)
 soft(car,'Cabin floor',black,[suv?1.64:1.24,.248,suv?2.64:1.766],[0,dash-.44,suv?-.36:-.25],.06)
}
