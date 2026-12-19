// WCM stock 8430836 • metres • Y up • front +Z
// See README.md for shell attribution. Detail assemblies use the dealer's photographs as templates.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const PI=Math.PI, tau=PI*2, V=T.Vector3
const metal=(name,color,metalness,roughness,extra={})=>new T.MeshStandardMaterial({name,color,roughness,metalness,side:T.DoubleSide,...extra})
function mesh(par,geo,mat,x=0,y=0,z=0){
 const m=new T.Mesh(geo,mat);m.name=mat.name;m.position.set(x,y,z);par.add(m);return m
}
function group(par,name,x,y,z){const g=new T.Group();g.name=name;g.position.set(x,y,z);par.add(g);return g}
function box(p,m,x,y,z,w,h,d,r=.001){
 return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
function cyl(p,m,x,y,z,r,d,rs=64){
 const a=mesh(p,new T.CylinderGeometry(r,r,d,rs),m,x,y,z);a.rotation.x=PI/2;return a
}
function ring(p,m,x,y,z,r,w){
 return mesh(p,new T.TorusGeometry(r,w,8,80),m,x,y,z)
}
function line(p,m,r,pts){
 const path=new T.CatmullRomCurve3(pts.map(k=>new V(...k)))
 return mesh(p,new T.TubeGeometry(path,Math.max(8,pts.length*4),r,8,false),m)
}
function field(p,m,nu,nv,fn){
 const pts=[],index=[]
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  pts.push(...fn(2*i/nu-1,j/nv))
  if(i&&j){const a=j*(nu+1)+i;index.push(a-nu-2,a-nu-1,a,a-nu-2,a,a-1)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(index);geo.computeVertexNormals()
 return mesh(p,geo,m)
}
function extr(p,m,profile,z,d,bev=.001){
 const s=new T.Shape(profile.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelSize:bev,bevelThickness:bev,bevelSegments:2}),m,0,0,z)
}
function flatten(par){
 // Combine small repeating hardware by material for lightweight playback.
 par.updateWorldMatrix(true,true)
 const inv=par.matrixWorld.clone().invert(),sets=new Map()
 par.traverse(o=>{if(!o.isMesh)return
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.deleteAttribute('uv');geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  if(!sets.has(o.material))sets.set(o.material,[]);sets.get(o.material).push(geo)
 })
 par.clear()
 for(const [m,set] of sets)mesh(par,mergeGeometries(set,false),m)
}
export async function loadCar(){
 const car=new T.Group();car.name='Golf R • VO69 NFX'
 car.userData.attribution='Golf 7 shell adapted from “Volkswagen Golf 7 how I would have it” by Daniel-YT, CC BY 4.0. https://sketchfab.com/3d-models/volkswagen-golf-7-how-i-would-have-it-f028f920528d47fc80a40c8bf1d8ca87 • https://creativecommons.org/licenses/by/4.0/'
 car.userData.changes='Shell realigned, resized, segmented, repaired and re-shaded. New alloys, lighting, R trim, cabin, glazing and plates based on the dealer photos.'
 const paint=new T.MeshPhysicalMaterial({name:'Pure white',color:0xd7e0eb,metalness:.15,roughness:.24,clearcoat:.72,clearcoatRoughness:.12,side:T.DoubleSide})
 const alloy=metal('Diamond-cut aluminium',0xcdd1d7,.80,.22)
 const bright=metal('Chrome',0xdfe2ea,.90,.14)
 const gloss=metal('Black gloss',0x0d1016,.57,.20)
 const tire=metal('Sidewall',0x151619,.02,.78)
 const tread=metal('Tyre shoulder',0x1e1d1e,.09,.62)
 const black=metal('Black recesses',0x07080b,.05,.68)
 const disc=metal('Brake disc',0x585d62,.74,.44)
 const glass=metal('Solar glass',0x172630,.76,.119,{envMapIntensity:.63})
 const frontglass=glass.clone();frontglass.name='Front glass';frontglass.roughness=.135;frontglass.envMapIntensity=.47;const frontlens=metal('Smoked headlamps',0x17212b,.79,.17)
 const red=metal('Ruby lens',0x6c0715,.56,.17,{emissive:0x3a0000})
 const led=metal('Daytime LEDs',0xfff3cf,.05,.18,{emissive:0xfff0ce,emissiveIntensity:1.9})
 const ledRed=metal('Tail LEDs',0x9c0411,.31,.16,{emissive:0xff0012,emissiveIntensity:1.2})
 const sideglass=glass.clone();sideglass.name='Front side glass'
 for(const [m,opacity] of [[frontglass,.56],[sideglass,.637],[glass,.81]]){
  m.transparent=true;m.opacity=opacity;m.side=T.FrontSide;m.depthWrite=false
 }
 const mats=[paint,alloy,gloss,glass,frontlens,red,frontglass,sideglass]
 const shell=(await new GLTFLoader().loadAsync('./studio/golf/shell.glb')).scene
 shell.traverse(n=>{if(n.isMesh){n.material=mats[+n.material.name]||paint;n.name=n.material.name}})
 car.add(shell)
 function badge(p,r,x,y,z,dir){
  const b=group(p,'VW roundel',x,y,z);b.rotation.y=dir===1?0:PI;b.scale.setScalar(r)
  cyl(b,gloss,0,0,-.065,1,.29);ring(b,bright,0,0,.085,.901,.069)
  for(const s of [-1,1]){
   for(const [x1,y1,x2,y2] of [[0,.085,.4,.82],[0,-.08,.30,-.79],[.30,-.79,.755,.44]]){
    const a=box(b,alloy,s*(x1+x2)/2,(y1+y2)/2,.125,.141,Math.hypot(x2-x1,y2-y1)+.045,.055,.011)
    a.rotation.z=-Math.atan2((x2-x1)*s,y2-y1)
   }
  }
 }
 function wheel(){
  const w=new T.Group()
  const contour=[[.234,-.105],[.277,-.113],[.304,-.105],[.316,-.092],[.32,-.08],[.322,-.055],[.322,.04],[.321,.081],[.317,.095],[.303,.106],[.279,.114],[.264,.115],[.247,.113],[.234,.108],[.234,-.105]]
  const profile=contour.map(e=>new T.Vector2(...e))
  mesh(w,new T.LatheGeometry(profile,112),tire).rotation.x=PI/2
  for(let i=0;i<62;i++){
   const a=i*tau/62
   for(const s of [-1,1]){
    const k=box(w,black,.319*Math.cos(a),.319*Math.sin(a),s*.060,.003,.007,.060,.0008)
    k.rotation.z=a;k.rotateX(s*.30)
   }
  }
  for(const z of [-.032,.008,.04])ring(w,black,0,0,z,.319,.003)
  for(const r of [.257,.266,.297])ring(w,tread,0,0,.112-(r>.28?.005:0),r,.0014)
  cyl(w,gloss,0,0,-.055,.245,.107)
  const inner=mesh(w,new T.CylinderGeometry(.233,.233,.124,96,1,true),gloss,0,0,.057);inner.rotation.x=PI/2
  cyl(w,disc,0,0,.041,.17,.032)
  for(const r of [.092,.116,.124,.131,.149,.162])ring(w,disc,0,0,.057,r,.00068)
  cyl(w,gloss,0,0,.057,.079,.018)
  box(w,gloss,-.147,0,.066,.062,.153,.059,.023)
  ring(w,gloss,0,0,.103,.238,.011);ring(w,bright,0,0,.113,.24,.004)
  for(let i=0;i<5;i++){
   const g=group(w,'Double-cut spoke',0,0,0);g.rotation.z=i*tau/5+.5
   extr(g,gloss,[[-.04,.04],[-.041,.201],[-.065,.229],[.061,.232],[.04,.202],[.037,.041]],.069,.038,.003)
   extr(g,alloy,[[-.029,.01],[-.035,.193],[-.042,.209],[-.064,.223],[-.02,.234],[.056,.227],[.033,.207],[.027,.01]],.104,.007,.0015)
   extr(g,gloss,[[-.021,.051],[-.023,.218],[-.003,.229],[.021,.216],[.017,.051],[.012,.04],[0,.037],[-.014,.04]],.111,.002,.0002)
   extr(g,alloy,[[-.019,.064],[-.019,.211],[.013,.221],[.016,.069],[.011,.063]],.113,.001,.0002)
   box(g,gloss,-.003,.141,.115,.008,.14,.002,.00085)
   cyl(g,black,0,.052,.114,.009,.004,16);cyl(g,disc,0,.052,.116,.006,.003,6)
  }
  cyl(w,alloy,0,0,.107,.04,.015);badge(w,.032,0,0,.116,1)
  flatten(w);return w
 }
 const wh=wheel()
 for(const s of [-1,1])for(const z of [1.278,-1.359]){
  const holder=group(car,'19 inch wheel',s*.743,.3221,z);holder.rotation.y=s*PI/2
  holder.add(wh.clone())
  // The donor shell is open behind the turning front tyres. Close the side of
  // each well behind the exterior fender lip, then turn the liner inward.
  const mat=metal('Wheel liner',0x08090b,0,.98,{envMapIntensity:.08})
  const rear=z<0, radius=rear?.386:.408
  field(holder,mat,64,2,(a,t)=>{
   const theta=a*2.045
   const x=radius*Math.sin(theta),y=.392*Math.cos(theta)
   return [x*t,y*t,.082]
  })
  field(holder,mat,64,2,(a,t)=>{
   const theta=a*2.045
   return [radius*Math.sin(theta),.392*Math.cos(theta),.082-.35*t]
  })
  field(holder,mat,16,2,(a,t)=>[a*radius*.89,-.178*t,.082])
  cyl(holder,black,0,0,-.2,.302,.068)
 }
 // Glass replacement. All highlights come from the current environment.
 const rear=(a,t)=>{
  const x=a*(.615-.132*t), y=.994+t*.303-.009*a*a
  const z=-1.987+.23956*t+.01765*t*t+.02349*t*t*t+.079*a*a-.00362*a**4+.0388*a**8-.0098*a*a*t-.03712*a**4*t+.00138*a*a*t*t
  return [x,y,z]
 }
 const backGlass=glass.clone();backGlass.transparent=false;backGlass.opacity=1;backGlass.side=T.DoubleSide;backGlass.depthWrite=true;field(car,backGlass,42,14,rear)
 for(const a of [-1,1])line(car,gloss,.006,[0,.25,.5,.75,1].map(t=>rear(a,t)))
 for(const t of [0,1])line(car,gloss,.007,[-1,-.75,-.5,-.25,0,.25,.5,.75,1].map(a=>rear(a,t)))
 box(car,black,-.125,1.015,-1.983,.26,.021,.027,.008).rotation.y=.075
 line(car,gloss,.006,[0,-.2,-.4,-.62].map(a=>{const [x,y,z]=rear(a,.09);return [x,y,z-.018]}))
 // Front roof transition
 field(car,paint,40,12,(a,t)=>[a*.568,1.422-.074*t*t-.04*a*a,.02+(.288-.066*a*a)*t])
 line(car,ledRed,.009,[[-.217,1.305,-1.757],[0,1.305,-1.778],[.217,1.305,-1.757]])
 box(car,gloss,0,1.40,-1.28,.041,.036,.124,.015)
 box(car,gloss,0,1.44,-1.30,.017,.072,.045,.008).rotation.x=-.43
 // Number plates use original lettering confirmed against photos 12 and 22.
 for(const s of [-1,1]){
  const front=s>0
  const p=group(car,front?'Front plate':'Rear plate',0,front?.417:.412,front?2.135:-2.132)
  p.rotation.y=front?0:PI
  box(p,gloss,0,0,0,.535,.123,.018,.006)
  const canvas=document.createElement('canvas');canvas.width=1040;canvas.height=222
  const ctx=canvas.getContext('2d');ctx.fillStyle=front?'#f5f6f9':'#ffbb09';ctx.fillRect(0,0,1040,222)
  ctx.fillStyle='#070709';ctx.font='bold 188px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.scale(.92,1.12)
  ctx.fillText('VO69 NFX',520/.92,106/1.12,946/.92)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  const material=metal('VO69 NFX',0xffffff,.1,.38,{map:tex})
  mesh(p,new T.PlaneGeometry(.52,.111),material,0,0,.0095)
  for(const d of [-1,1])cyl(p,front?alloy:black,d*.245,0,.010,.0045,.005,12)
 }
 // Behind the raised emblem, close the gap to the sloping grille.
 cyl(car,gloss,0,.559,2.042,.074,.079)
 badge(car,.077,0,.559,2.084,1);badge(car,.064,0,.889,-2.043,-1)
 // Dark cloth sport seats, sculpted headrests, dash, mirror and RHD wheel.
 const seat=metal('Graphite fabric',0x23262a,.03,.82)
 const insert=metal('Seat centre',0x42484f,.06,.72)
 const cabin=group(car,'Right hand drive interior',0,0,0)
 box(cabin,black,0,.4,-.3,1.28,.12,2.12,.035)
 box(cabin,black,0,.774,.645,1.39,.217,.53,.078)
 box(cabin,black,0,.845,.758,1.393,.068,.352,.028)
 box(cabin,black,0,1.275,-.598,1.073,.048,1.605,.022)
 box(cabin,black,0,1.215,.376,.245,.068,.054,.016)
 box(cabin,black,0,1.251,.375,.047,.091,.12,.012)
 box(cabin,black,0,.65,-1.35,1.285,.559,.178,.07)
 box(cabin,black,0,.986,-1.575,1.158,.75,.082,.04).rotation.x=.71
 box(cabin,black,0,.868,-1.487,1.36,.124,.56,.044)
 for(const s of [-1,1]){
  const x=s*.36
  box(cabin,black,.684*s,.68,-.335,.117,.48,2.08,.043)
  box(cabin,seat,x,.56,.029,.494,.148,.504,.07)
  const back=group(cabin,'Sports seat',x,.846,-.177)
  back.rotation.x=-.182
  box(back,seat,0,0,0,.405,.526,.12,.057)
  box(back,insert,0,.051,.049,.264,.394,.077,.027)
  for(const q of [-1,1]){
   box(back,seat,q*.172,.019,.053,.109,.441,.153,.042).rotation.z=q*.082
   cyl(back,disc,q*.060,.271,0,.009,.104,12).rotation.x=0
  }
  box(back,seat,0,.335,0,.242,.161,.135,.055)
  box(cabin,seat,x,.996,-1.308,.223,.16,.118,.048)
 }
 const steer=group(cabin,'Steering wheel',-.358,.839,.33)
 steer.rotation.x=-.33
 ring(steer,seat,0,0,0,.166,.018)
 box(steer,seat,0,0,0,.141,.123,.063,.03)
 box(steer,seat,0,-.014,0,.30,.044,.035,.01)
 box(steer,seat,0,-.084,0,.038,.159,.037,.01)
 flatten(cabin)
 const chromeR=(x,y,z,side,angle)=>{
  const r=group(car,'R trim',x,y,z);r.rotation.y=side*angle
  const profile=[[-.028,-.012],[-.019,.011],[.019,.011],[.026,.008],[.024,.001],[.013,-.003],[.021,-.012],[.006,-.012],[-.003,-.001],[.012,.003],[-.01,.004],[-.017,-.012]]
  extr(r,gloss,profile,0,.002,.0016)
  extr(r,bright,profile,.003,.002,.0002)
 }
 chromeR(-.346,.556,2.042,-1,.165)
 chromeR(.486,.737,-2.007,1,PI-.27)
 // Locate light elements on the curved lenses using their actual surface depth.
 shell.updateMatrixWorld(true)
 const ray=new T.Raycaster()
 const panels=shell.children.filter(c=>c.isMesh)
 if(!panels.length)shell.traverse(c=>{if(c.isMesh)panels.push(c)})
 const lenses=panels.filter(k=>k.material===frontlens||k.material===red)
 function depth(x,y,side,subset=panels){
  ray.set(new V(x,y,3*side),new V(0,0,-side))
  const hit=ray.intersectObjects(subset,false)[0]
  return hit?hit.point.z:0
 }
 const infill=metal('Bumper mesh',0x111317,.44,.45)
 const ribs=metal('Grille ribs',0x303238,.56,.33)
 const trims=group(car,'Exterior detailing',0,0,0)
 for(const s of [-1,1]){
  const lensLine=(m,r,sign,points,d=.004)=>{
   const pts=points.map(([x,y])=>[s*x,y,d*sign+depth(s*x,y,sign,lenses)])
   if(pts.some(p=>p[2]*sign<1.48))return
   line(trims,m,r,pts)
  }
  lensLine(led,.0047,1,[[.442,.526],[.468,.528],[.506,.53],[.536,.535],[.566,.54],[.573,.544],[.576,.59]],.008)
  lensLine(led,.0052,1,[[.569,.541],[.621,.549],[.683,.559],[.716,.567],[.736,.574],[.745,.594],[.746,.621]],.008)
  for(const [xi,yi,ri] of [[.499,.564,.026],[.670,.602,.036]]){
   const p=group(trims,'Projector',s*xi,yi,depth(s*xi,yi,1,lenses)+.006)
   p.rotation.y=s*(xi>.6?.84:.45);p.rotateX(-.39)
   cyl(p,gloss,0,0,0,ri,.007)
   ring(p,disc,0,0,.005,.93*ri,.002)
   ring(p,bright,0,0,.005,.61*ri,.0015)
   mesh(p,new T.SphereGeometry(ri*.58,24,12),glass,0,0,.006).scale.z=.39
  }
  lensLine(ledRed,.005,-1,[[.378,.868],[.389,.886],[.409,.901],[.44,.907],[.51,.914],[.561,.92],[.60,.923],[.64,.93],[.683,.934],[.699,.937]],.009)
  lensLine(ledRed,.005,-1,[[.369,.87],[.418,.871],[.489,.873],[.54,.879],[.584,.886],[.608,.893],[.652,.896],[.683,.897],[.711,.896]],.009)
  lensLine(gloss,.003,-1,[[.397,.852],[.464,.846],[.523,.846],[.565,.846],[.59,.846],[.624,.851],[.66,.854],[.695,.857]],.006)
  lensLine(bright,.004,-1,[[.418,.852],[.46,.851],[.493,.854],[.529,.855],[.569,.856]],.006)
  const trim=(m,r,side,points,d=.004)=>{
   let pts=points.map(([x,y])=>[s*x,y,side*d+depth(s*x,y,side)])
   if(pts.some(p=>p[2]*side<1.40))return
   line(trims,m,r,pts)
  }
  trim(bright,.0043,1,[[.085,.53],[.16,.53],[.23,.53],[.31,.53],[.39,.53],[.418,.53]],.005)
  trim(ribs,.003,1,[[.085,.563],[.16,.563],[.23,.563],[.31,.563],[.39,.563],[.418,.563]],.003)
  trim(red,.012,-1,[[.566,.349],[.61,.352],[.68,.355],[.715,.356],[.743,.358],[.762,.359]],.006)
  for(let i=0;i<2;i++){
   const xi=s*(.46+i*.118)
   const ca=group(trims,'Quad exhaust',xi,.188,-1.943+i*.041)
   ca.rotation.y=s*-.22
   const pipe=mesh(ca,new T.CylinderGeometry(.05,.05,.203,48,1,true),disc)
   pipe.rotation.x=PI/2
   cyl(ca,black,0,0,-.098,.049,.01,48)
   ring(ca,bright,0,0,-.106,.05,.004)
  }
  // Golf R side blades, bumper-mounted parking sensors and trim
  const sill=box(trims,paint,s*.821,.2,-.051,.084,.052,1.767,.008)
  sill.rotation.x=.025
  const lip=box(trims,gloss,s*.831,.17,-.051,.077,.012,1.771,.004)
  lip.rotation.x=.025
  for(const [xx,yy,dir] of [[.335,.418,1],[.756,.448,1],[.312,.498,-1],[.745,.477,-1]]){
   const zz=depth(s*xx,yy,dir)
   const sensor=ring(trims,disc,s*xx,yy,zz+.001*dir,.011,.001)
   sensor.rotation.y=s*dir*(xx<.45?.14:.90)
  }
 }
 const frontGrille=(x,y)=>2.132-.106*x*x-.006*(.30-y)
 for(let j=0;j<4;j++){
  const y=.19+.046*j
  line(trims,ribs,.004,[-.48,-.36,-.22,0,.22,.36,.48].map(t=>{const x=t*(1-j*.079);return [x,y,frontGrille(x,y)]}))
 }
 for(let j=-5;j<=5;j++){
  const x=j*.073
  line(trims,infill,.003,[[x,.205,frontGrille(x,.205)],[x,.345,frontGrille(x,.345)]])
 }
 // Bumper, sculpted rear valance and licence plate carrier
 field(trims,paint,44,6,(a,t)=>[a*.336,.277+t*.289,-2.12+a*a*.024+.012*(1-t)])
 field(trims,gloss,56,9,(a,t)=>[a*.769,.125+t*(.151-.058*Math.pow(a,8)),-2.094+.162*a*a+.151*Math.pow(a,6)+.024*(1-t)])
 for(const s of [-1,1])box(trims,gloss,s*.673,.190,-1.808,.124,.063,.16,.03).rotation.y=s*-.29
 for(const y of [.16,.214,.244])line(trims,ribs,.005,[-.4,-.33,-.23,-.13,0,.13,.23,.33,.4].map(x=>[x,y,-2.085+.26*x*x]))
 for(let i=-3;i<=3;i++)box(trims,gloss,i*.094,.131,-1.99+i*i*.003,.009,.052,.192,.003)
 // The R bumper wraps around the corners. The white return and black surround
 // use two separate curved profiles traced from the dealer's front views.
 const ductP=[[0,2.113],[.235,2.108],[.34,2.103],[.411,2.097],[.48,2.080],[.524,2.066],[.559,2.051],[.603,2.029],[.639,2.002],[.68,1.971],[.714,1.936],[.74,1.903],[.772,1.861],[.796,1.818],[.816,1.765],[.843,1.65],[.861,1.55]]
 const dz=x=>{
  x=Math.abs(x)
  const i=Math.max(1,ductP.findIndex(p=>p[0]>=x)), [x0,z0]=ductP[i-1], [x1,z1]=ductP[i]
  return z0+(x-x0)/(x1-x0)*(z1-z0)
 }
 // Front lip with a dark underside and narrow upturned outer edges.
 field(trims,gloss,80,6,(a,t)=>[.85*a,.119+.010*t+.013*a*a,dz(.85*a)-.079+.09*t])
 field(trims,gloss,80,2,(a,t)=>[.85*a,.104+.023*t+.013*a*a,dz(.85*a)+.009*t])
 field(trims,paint,80,2,(a,t)=>[.85*a,.128+.016*t+.011*a*a,dz(.85*a)+.009+.001*t])
 field(trims,gloss,76,6,(a,t)=>{
  const x=a*(.549-.169*t),y=.146+.209*t
  return [x,y,dz(x)+.011]
 })
 for(const s of [-1,1]){
  const sweep=(m,keys,off)=>{
   for(let i=1;i<keys.length;i++){
    const [x0,b0,t0]=keys[i-1],[x1,b1,t1]=keys[i]
    field(trims,m,6,2,(a,v)=>{
     const t=a*.5+.5,x=x0*(1-t)+x1*t,b=b0*(1-t)+b1*t,h=t0*(1-t)+t1*t
     return [s*x,b+(h-b)*v,dz(x)+off]
    })
   }
  }
  // A continuous return over the old slat recess closes both side contours.
  field(trims,paint,36,9,(a,t)=>{
   const u=(a+1)/2,x=.737+.091*u
   const y=.156+t*.24+.008*u
   const edge=Math.max(0,(u-.79)/.21)
   return [s*x,y,dz(x)+.018+.003*u-.037*edge*edge-.008*(1-t)**5]
  })
  // Continuous paint surface between the centre opening and outboard inlet.
  // The dark perimeter curves back into the lower splitter.
  sweep(paint,[
   [.382,.351,.351],[.402,.332,.363],[.428,.306,.375],[.472,.263,.387],
   [.515,.231,.396],[.543,.216,.403],[.562,.211,.408],[.596,.211,.412],
   [.664,.216,.419],[.743,.222,.422],[.761,.228,.420],[.773,.242,.416],
   [.789,.277,.413],[.803,.297,.403],[.815,.33,.38]
  ],.023)
  sweep(gloss,[
   [.382,.148,.355],[.405,.147,.334],[.427,.15,.316],[.466,.153,.273],
   [.515,.155,.229],[.543,.158,.215],[.563,.160,.211],[.596,.16,.211],
   [.658,.165,.215],[.735,.171,.222],[.752,.175,.227],[.76,.179,.231],
   [.767,.182,.234],[.775,.188,.246],[.783,.196,.265],[.79,.209,.30],
   [.795,.227,.305],[.801,.252,.289],[.804,.266,.278]
  ],.028)
  // Recessed vent with a rounded outer C and painted lower shelf.
  sweep(black,[
   [.562,.314,.316],[.587,.291,.338],[.613,.273,.344],[.626,.265,.347],
   [.643,.261,.35],[.658,.261,.353],[.734,.268,.374],[.746,.268,.375],
   [.761,.263,.363],[.769,.25,.345],[.785,.245,.312],[.79,.244,.286]
  ],.031)
  sweep(gloss,[
   [.712,.356,.368],[.73,.337,.375],[.743,.282,.376],[.748,.22,.374],
   [.755,.221,.37],[.767,.223,.361],[.779,.228,.343],[.787,.233,.326],
   [.794,.235,.311],[.801,.25,.291],[.804,.266,.278]
  ],.033)
  // Blend the surround back into the bumper at oblique viewing angles.
  field(trims,paint,40,6,(a,t)=>{
   const x=.382+(a+1)*.215
   return [s*x,.351+.060*Math.sin((a+1)*1.104)+t*.009,dz(x)+.024-.056*t]
  })
  field(trims,paint,26,6,(a,t)=>{
   const x=.38+(a+1)*.082
   return [s*x,.352-(x-.38)*.845,dz(x)+.022-.053*t]
  })
  // Both tapering vanes have a bright upper chamfer and a dark return.
  const vane=(start,outer,bottom,slope,h)=>{
   const point=(a,t,edge)=>{
    const u=(a+1)/2,x=start+(outer-start)*u,tip=Math.min(1,Math.sqrt(u)*3)
    const y=bottom+slope*u
    return [x*s,y+tip*(edge?h+.007*t:h*t),dz(x)+.027+tip*(edge?.011*(1-t):.009+.002*t)]
   }
   field(trims,gloss,20,2,(a,t)=>point(a,t,false))
   field(trims,ribs,20,2,(a,t)=>point(a,t,true))
   field(trims,gloss,20,2,(a,t)=>{
    const [x,y,z]=point(a,0,false)
    return [x,y,z-.019*t]
   })
   field(trims,ribs,20,2,(a,t)=>{
    const [x,y,z]=point(a,1,true)
    return [x,y,z-.017*t]
   })
  }
  vane(.51,.746,.277,.018,.010)
  vane(.525,.746,.318,.037,.013)
  // Small silver R blade on each front wing.
  const fender=group(trims,'Fender badge',s*.847,.729,.93)
  fender.rotation.y=s*PI/2
  fender.rotateX(-.22)
  box(fender,bright,0,0,0,.148,.024,.008,.002)
  box(fender,gloss,0,0,.005,.115,.014,.005,.002)
  box(fender,bright,s*.043,0,.01,.021,.014,.005,.001)
  // Service joints and panel lines follow each side's real surfaces.
  const sidePath=(pts,r=.0014)=>{
   const path=new T.CatmullRomCurve3(pts.map(([y,z])=>new V(0,y,z)))
   const pp=path.getPoints(26).map(({y,z})=>{
    ray.set(new V(1.44*s,y,z),new V(-s,0,0))
    const hit=ray.intersectObjects(panels,false)[0];return hit?[hit.point.x+s*.0009,y,z]:null
   }).filter(Boolean)
   if(pp.length>=2)line(trims,disc,r,pp)
  }
  sidePath([[.228,-.27],[.35,-.27],[.5,-.274],[.62,-.275],[.79,-.28],[.92,-.28],[.966,-.28]])
  sidePath([[.238,.816],[.34,.822],[.51,.823],[.674,.82],[.735,.81],[.81,.795],[.865,.765]])
  sidePath([[.245,-.875],[.364,-.942],[.48,-.999],[.613,-1.084],[.723,-1.165],[.816,-1.226],[.92,-1.277],[1.007,-1.311]])
  sidePath([[1.022,-1.04],[1.1,-1.042],[1.18,-1.043],[1.225,-1.04],[1.297,-1.045],[1.308,-1.047]],.006)
  sidePath([[.905,.407],[.921,.268],[.942,.021],[.962,-.224],[.974,-.35],[.987,-.541],[1.00,-.73],[1.014,-.933],[1.026,-1.128],[1.032,-1.297]],.003)
  
 }
 flatten(trims)
 return car
}
