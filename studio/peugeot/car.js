// Metric sectional model for WCM 7921047. The longitudinal station d runs nose to tail.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as G from './graphics.js'
const {sin,cos,PI,sqrt,abs,exp,pow,max,min}=Math
const list=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
const mix=(a,b,t)=>a+(b-a)*t, sat=t=>max(0,min(1,t)), bump=(u,c,w)=>exp(-(((u-c)/w)**2))
const S=t=>sat(t)**2*(3-2*sat(t))
const Z=d=>1.94-d
const V=(x,y,d)=>new T.Vector3(x,y,Z(d))
const smooth=arr=>x=>{
 if(x<arr[0][0])return arr[0][1]
 for(let i=1;i<arr.length;i++)if(x<=arr[i][0]){
  const [a,b]=arr[i-1],[c,d]=arr[i],t=(x-a)/(c-a),[u,v]=arr[max(0,i-2)],[w,q]=arr[min(arr.length-1,i+1)]
  return mix(b,d,S(t))+t*(1-t)*(c-a)*((1-t)*(d-v)/(c-u)-t*(q-b)/(w-a))
 }
 return arr.at(-1)[1]
}
const stations=[.695,3.137]
const archAt=d=>min(...stations.map(c=>abs(d-c)))
const halfWidth=smooth([[0,.876],[.25,.866],[.67,.887],[.92,.877],[1.16,.831],[1.58,.825],[2.12,.826],[2.39,.84],[2.7,.865],[3.12,.892],[3.42,.89],[3.65,.876],[3.88,.867]])
const waist=smooth([[0,.556],[.13,.659],[.31,.759],[.61,.837],[.88,.878],[1.06,.888],[1.61,.894],[2.16,.9],[2.56,.914],[3,.936],[3.40,.951],[3.6,.926],[3.88,.875]])
const crown=smooth([[0,.032],[.25,.061],[.64,.072],[1,.058],[1.5,.046],[2.9,.045],[3.45,.055],[3.88,.044]])
const sill=smooth([[.10,-.042],[.13,-.022],[.15,-.019],[.161,-.012],[.172,-.018],[.212,-.035],[.269,-.034],[.42,-.008],[.475,-.006],[.491,-.001],[.509,-.001],[.524,-.007],[.6,-.004],[.659,-.005],[.709,-.011],[.75,-.018],[.8,-.031],[.85,-.047],[.91,-.061],[.95,-.076]])
const edge=d=>waist(d)-.045
const hoodEnd=1.045, bootStart=3.644
const wheelY=.32124
const yBottom=d=>{
 const h=archAt(d),base=.136+.022*S((d-3.48)/.4)
 return h>.387?base:h<.383?.31+sqrt(max(0,.383**2-h*h)) :mix(.31,base,(h-.383)/.004)
}
function sideX(d,y){
 const h=archAt(d), r=Math.sqrt(h*h+max(0,y-.315)**2)
 return halfWidth(d)+sill(y)-.126*(1-sat(d/.338))**2.19-.137*sat((d-3.529)/.351)**2.22+.013*bump(r,.398,.027)+.007*bump(r,.395,.071)-.004*bump(r,.424,.01)
}
function sideD(d,y){
 const q=(1-sat(d/.356))**1.16,k=sat((d-3.64)/.24)**1.05
 return d+q*.182-k*.171
}
const sideP=(s,d,y,o=0)=>V(s*(sideX(d,y)+o),y,sideD(d,y))
const sideUV=(x,y,d)=>[(d*334+2)/1300,1-(564-y*325)/600]
const widthTop=d=>sideX(d,waist(d))-.030
function edgeP(s,d,t){
 const y=waist(d)-.045*(1-sin(t*PI/2))
 return V(s*(mix(sideX(d,edge(d)),widthTop(d),1-cos(t*PI/2))),y,sideD(d,edge(d)))
}
function topP(t,d){
 let y=waist(d)+(1-t*t)*crown(d)
 y+=bump(abs(t),.705,.056)*.009*(1-S((d-.14)/.86))*S(d/.24)
 return V(t*widthTop(d),y,mix(d-.076*S((d-3.645)/.235),sideD(d,edge(d)),t*t))
}
const frontProfile=smooth([[.11,.04],[.135,.007],[.154,.002],[.182,.026],[.23,.029],[.275,.033],[.327,.024],[.382,.018],[.408,.006],[.47,.017],[.49,.026],[.503,.035],[.528,.024],[.555,.017],[.572,.008],[.60,0]])
const rearProfile=smooth([[.11,.068],[.16,.024],[.185,.011],[.231,.025],[.251,.042],[.277,.018],[.34,.012],[.42,.009],[.452,.026],[.491,.07],[.503,.061],[.58,.036],[.694,.031],[.791,.043],[.90,.073],[.95,.092]])
function endP(t,k,rear=false,o=0){
 const d=rear?3.88:0,side=abs(t),sgn=rear?-1:1
 const p=topP(t,d),hi=edge(d)+(crown(d)+.045)*(1-side**2)
 const y=mix(yBottom(d),hi,min(1,k/.945)),wd=sideX(d,y)
 const offset=rear?rearProfile(y):frontProfile(y)
 const z=mix(offset,abs(sideD(d,y)-d),side**2.21)
 const base=V(t*wd,y,d+sgn*z)
 if(k>.945){
  let f=(k-.945)/.055
  base.lerp(p,f)
  if(side>.9){
    const want=edgeP(Math.sign(t),d,f)
    const e=sideP(Math.sign(t),d,edge(d)).lerp(topP(Math.sign(t),d),f)
    base.add(want.sub(e).multiplyScalar(S((side-.9)/.10)))
  }
 }
 base.z+=o*sgn
 return base
}

export async function loadCar(){
 const loader=new T.TextureLoader()
 const [frontOptics,rearOptics]=await Promise.all(['front','rear'].map(async which=>{
  const texture=await loader.loadAsync('./studio/peugeot/'+which+'-optics.jpg')
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;return texture
 }))
 const car=new T.Group();car.name='WCM • 206 GTi 180 • X400 WRC'
 const mat=(name,color,roughness=.35,metalness=.18,extra={})=>{
  const C=extra.clearcoat?T.MeshPhysicalMaterial:T.MeshStandardMaterial
  return new C({name,color,roughness,metalness,...extra})
 }
 const paint=(name,map=null)=>mat(name,'#e8e9ea',.225,.245,{clearcoat:.73,clearcoatRoughness:.136,map})
 const ivory=paint('Blanc Banquise'),black=mat('Carbon trim',0x100f13,.33,.24),dark=mat('Seals',0x100f12,.65,.05),inner=mat('Wheel well',0x0a0a0c,.89,.05),tyre=mat('Michelin rubber',0x18191b,.74,.02),gun=mat('Gunmetal',0x4d5055,.28,.73),chrome=mat('Polished aluminium',0xceced0,.17,.87),metal=mat('Brushed aluminium',0xabaeb2,.37,.77)
 const white=mat('Wheel enamel',0xcbced1,.31,.23),red=mat('Red anodised',0xaf0715,.3,.32),orange=mat('Indicator',0xf88a01,.27,.2)
 const glass=mat('Smoked laminated glass',0x19303b,.09,.19,{clearcoat:.91,clearcoatRoughness:.035,transparent:true,opacity:.74,depthWrite:false,side:T.FrontSide,envMapIntensity:.86})
 const mesh=(name,geo,m,p,par=car)=>{
  const ob=new T.Mesh(geo,m);ob.name=name
  ob.castShadow=!m.transparent;ob.receiveShadow=true
  if(p)ob.position.copy(p);par.add(ob);return ob
 }
 const oval=(name,m,x,y,d,w,h,l)=>{const a=mesh(name,new T.SphereGeometry(1,32,18),m,V(x,y,d));a.scale.set(w,h,l);return a}
 const box=(name,m,x,y,d,w,h,l,r=.005)=>mesh(name,r?new RoundedBoxGeometry(w,h,l,3,min(w,h,l,r*2)/2):new T.BoxGeometry(w,h,l),m,V(x,y,d))
 const tube=(name,m,r,pts,closed=false,linear=false)=>{
  const pp=pts.map(p=>p.isVector3?p:V(...p))
  const path=new T.CatmullRomCurve3(pp,closed,'catmullrom',linear?0:.45)
  return mesh(name,new T.TubeGeometry(path,linear?pp.length:Math.max(12,pp.length*4),r,r>.009?12:7,closed),m)
 }
 const grid=(name,m,n,k,pos,target,uv=(u,v)=>[u,v])=>{
  let vtx=[],idx=[],tex=[],a,b,c,flip=false
  const vec=t=>new T.Vector3().fromArray(vtx,3*t)
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/k,p=pos(u,v)
   vtx.push(p.x,p.y,p.z);tex.push(...uv(u,v,p))
  }
  let mid=Math.floor(k/2)*(n+1)+Math.floor(n/2)
  a=vec(mid);b=vec(mid+1);c=vec(mid+n+1)
  flip=b.sub(a).cross(c.sub(a)).dot(new T.Vector3(...target))<0
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){
   a=j*(n+1)+i;b=a+1;c=a+n+1
   if(flip)idx.push(a,c,b,b,c,c+1);else idx.push(a,b,c,b,c+1,c)
  }
  const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(vtx,3));geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.computeVertexNormals()
  return mesh(name,geo,m)
 }
 const mm=(name,map)=>mat(name,0xffffff,.42,.08,{map,transparent:true,alphaTest:.22,depthWrite:false})
 const Ytop=1.363
 const frontD=t=>1.045+.590*t+.297*t*t*t*t
 const rearD=t=>3.644-.57*t+.090*t*t-.062*t*t*t
 const winY=(d,t)=>mix(waist(d),Ytop+.028*sin(PI*(d-1.93)/1.17),t)
 const winX=(d,t)=>mix(widthTop(d),.565-.045*(d-2.34)**2,t)+.031*sin(t*PI)
 const winP=(s,d,t,o=0)=>V(s*(winX(d,t)+o),winY(d,t),d)
 const cap=(u,d,o=0)=>V(u*winX(d,1),winY(d,1)+.051*(1-u*u)+o,d)
 const screen=(u,t,rear,o=0)=>{
  const d=rear?rearD(t):frontD(t), f=1-u*u
  return V(u*winX(d,t),winY(d,t)+f*mix(crown(d),.051,t),d+(rear?1:-1)*(f*.06*sin(t*PI)+o))
 }
 const hd=paint('Bonnet • asymmetric blue lion',G.hood()), nose=paint('Front apron • Magneti Marelli',G.nose()),boot=paint('Hatch • Esso',G.boot())
 const flank={}
 // Side panels have their own wheel openings to avoid occlusion tricks at the arches.
 for(const s of [-1,1]){
  const body=flank[s]=paint('Panizzi • '+(s>0?'left':'right')+' flank',G.sideMap(s))
  const xs=[0,.306,.3119,.316,.66,.99,1.078,1.082,1.091,1.74,2.255,2.742,2.75,2.754,3.08,3.45,3.520,3.524,3.535,3.88]
  const ds=xs.flatMap((d,i)=>!i?[d]:list(Math.ceil((d-xs[i-1])/.008)+3,t=>mix(xs[i-1],d,S(t))).slice(1))
  grid('Flared wings, door and sill',body,ds.length-1,64,(u,v)=>{
   const d=ds[Math.round(u*(ds.length-1))]
   return sideP(s,d,mix(yBottom(d),edge(d),v))
  },[s,0,0],(u,v,p)=>sideUV(p.x,p.y,1.94-p.z))
  grid('Shoulder radius',body,200,10,(u,v)=>edgeP(s,3.88*u,v),[s,.5,0],(u,v,p)=>sideUV(p.x,p.y,1.94-p.z))
  for(const c of stations){
   const d0=c-.387,d1=c+.387
   const arch=(u,v)=>{
    let d=c-.383*cos(PI*u),y=.31+.383*sin(PI*u)
    if(u<0){d=d0;y=mix(.31,.14,-u)}
    if(u>1){d=d1;y=mix(.31,.14,u-1)}
    const p=sideP(s,d,y);p.x-=s*v*.313;return p
   }
   const runs=[[-1,0],[0,1],[1,2]]
   for(const [a,b] of runs){
    const panel=grid('Wheel arch liner',inner,64,2,(u,v)=>arch(mix(a,b,u),v),[0,-1,0]);panel.material.side=T.DoubleSide
   }
   tube('Rolled wheel opening',ivory,.004,list(64,t=>arch(t,0)))
   box('Arch inner',inner,s*.548,.431,c,.023,.56,.81,.043)
  }
  // The side window contours are defined as longitudinal sections in height.
  const offset=t=>.006+.069*t**5+.029*(1-t)**18
  const a=t=>frontD(t)+.061+offset(t)
  const b=t=>2.251+.081*t
  const c=t=>b(t)+.083
  const e=t=>2.925+.106*(1-(2*t-1)**4)-.022*t-.086*(1-sqrt(max(0,1-(2*t-1)**2)))
  const from=t=>frontD(t),to=t=>rearD(t)
  const wall=(title,ma,from,to,lo=0,hi=1,out=0)=>{
   return grid(title,ma,56,38,(u,v)=>{
   const t=mix(lo,hi,v),d=mix(from(t),to(t),u)
   return winP(s,d,t,out)
   },[s,.3,0],(u,v,p)=>sideUV(p.x,p.y,1.94-p.z))
  }
  wall('A pillar',body,from,a)
  wall('B pillar',body,b,c)
  wall('C pillar',body,e,to)
  wall('Upper door rim',body,a,e,.905,1)
  wall('Waist rail',body,a,e,0,.048)
  for(const [j,k]of [[a,b],[c,e]]){
   const start=t=>j(t)+.012+.019*(t/.905)**16+.018*(1-t)**21,finish=t=>k(t)-.012-.022*(t/.905)**14-.015*(1-t)**18
   wall('Glass seal',dark,j,start,.048,.905,.001)
   wall('Glass seal',dark,finish,k,.048,.905,.001)
   wall('Glass seal',dark,start,finish,.048,.075,.001)
   wall('Glass seal',dark,start,finish,.888,.905,.001)
   wall('Window',glass,start,finish,.075,.888)
   if(j===c)wall('G. and H. Panizzi',mm('Rally numbers',G.names(s)),start,finish,.075,.888,.003)
  }
  grid('Rapide rail',paint('Rapide',G.rapide()),32,3,(u,v)=>winP(s,mix(c(1)-.016,e(1)+.14,s>0?u:1-u),mix(.912,.994,v),.002),[s,0,0])
  tube('Rain gutter',dark,.0035,list(45,t=>cap(s*.93,mix(frontD(1),rearD(1),t),.001)))
  tube('Door joint',dark,.0029,[...list(24,t=>winP(s,b(t)+.034,t,.002)),...list(20,u=>winP(s,mix(b(1)+.034,frontD(1),u),1,.002))])
  // Door handles and mirror assemblies
  oval('Door recess',gun,s*.814,.784,2.192,.022,.037,.066)
  oval('Door pull',ivory,s*.838,.79,2.192,.025,.024,.069)
  oval('Keyhole',chrome,s*.834,.708,2.211,.011,.012,.012)
  oval('Key slot',dark,s*.844,.708,2.211,.003,.006,.002)
  oval('Mirror plinth',dark,s*.743,.932,1.287,.062,.057,.109)
  tube('Mirror stalk',black,.031,[[s*.722,.946,1.233],[s*.807,.946,1.267],[s*.846,.975,1.266]])
  oval('Mirror body',black,s*.875,.989,1.273,.123,.066,.069)
  oval('Mirror inset',gun,s*.877,.99,1.316,.093,.045,.026)
  if(s<0){oval('Fuel filler',chrome,-.839,.835,3.144,.015,.057,.059);oval('Fuel lid',metal,-.85,.835,3.144,.012,.049,.049)}
 }
 // Bodywork caps and lights
 grid('Bonnet',hd,128,86,(u,v)=>topP(u*2-1,v*hoodEnd),[0,1,.2])
 grid('Roof',ivory,52,42,(u,v)=>cap(u*2-1,mix(frontD(1),rearD(1),v)),[0,1,0])
 grid('Hatch lip',paint('Continuing lion graphic',G.hatchCap()),52,12,(u,v)=>topP(u*2-1,mix(bootStart,3.88,v)),[0,1,0])
 for(const rear of [true,false]){
  const dir=rear?-1:1
  const surface=(name,m,a,b,lo,hi,o=0)=>grid(name,m,72,32,(u,v)=>screen(mix(a,b,u)*dir,mix(lo,hi,v),rear,o),[0,.45,dir])
  surface('Glass',glass,-.973,.973,.035,.963)
  for(const s of [-1,1])surface('Window edging',dark,.973*s,s,0,1)
  surface('Window edging',dark,-.973,.973,0,.035)
  surface('Window edging',dark,-.973,.973,.963,1)
  if(!rear){
   surface('GEFCO sun strip',paint('GEFCO',G.banner()),-.969,.969,.84,.962,.002)
   for(const h of [-1,1])tube('Wiper blade',black,.008,list(16,q=>screen(mix(-.39,.39,q)+h*.424,.061+.084*q,false,.007)))
  }
  grid(rear?'Rear bumper and boot':'Front apron',rear?boot:nose,160,84,(u,v)=>endP(dir*(u*2-1),v,rear),[0,0,dir])
  // The cap's edge follows the rolled shoulder and bonnet profile exactly.
 }
 for(const s of [-1,1])tube('Bonnet edge',gun,.0023,list(36,v=>topP(s*mix(.900,.92,v),mix(.265,1.045,v))))
 box('Undertray',inner,0,.172,1.94,1.18,.059,3.28)
 box('Interior floor',dark,0,.27,1.99,1.27,.17,2.11,.03)
 const tools={screen,frontOptics,rearOptics,car,mat,mesh,grid,tube,box,oval,black,dark,chrome,gun,white,ivory,tyre,inner,metal,red,orange,paint,glass,mm}
 wheels(tools);cabin(tools);trim(tools)
 // Round the valance, swept front corner and tail together. Apply the same
 // continuous correction to colour surfaces, lamps and trim to keep them aligned.
 const world=new T.Vector3(),local=new T.Vector3(),inv=new T.Matrix4()
 car.updateMatrixWorld(true)
 car.traverse(ob=>{
  if(!ob.isMesh||ob.parent!==car)return
  const g=ob.geometry,attr=g.attributes.position
  if(!attr)return
  inv.copy(ob.matrixWorld).invert()
  let moved=false
  for(let i=0;i<attr.count;i++){
   world.fromBufferAttribute(attr,i).applyMatrix4(ob.matrixWorld)
   const x=abs(world.x),z=abs(world.z),y=world.y,front=world.z>0
   if(front&&x<.10&&/shield|lion/i.test(ob.name)){
    const taper=S((y-.49)/.10)
    world.x*=.77+.32*taper
    world.z-=.012+.008*(1-taper)
    local.copy(world).applyMatrix4(inv)
    attr.setXYZ(i,local.x,local.y,local.z);moved=true
    continue
   }
   if(z<1.58||x<.31||y>1.09)continue
   const corner=S((z-1.58)/.34)*S((x-.31)/.59)*(1-S((y-.87)/.22))
   world.z-=Math.sign(world.z)*corner*(front?.117:.105)
   world.x-=Math.sign(world.x)*corner*(front?.036:.033)
   world.y+=corner*.013
   local.copy(world).applyMatrix4(inv)
   attr.setXYZ(i,local.x,local.y,local.z);moved=true
  }
  if(moved){attr.needsUpdate=true;g.computeVertexNormals()}
 })
 return car
}
function wheels({car,mat,mesh,grid,tube,box,oval,black,dark,chrome,gun,white,ivory,tyre,inner,metal,red,orange,paint,glass}){
 const spokes=new T.Shape()
 spokes.moveTo(-.064,.034);spokes.bezierCurveTo(-.032,.089,-.025,.125,-.029,.171)
 spokes.quadraticCurveTo(-.03,.187,-.045,.196);spokes.lineTo(.045,.196);spokes.quadraticCurveTo(.03,.187,.029,.171)
 spokes.bezierCurveTo(.025,.125,.032,.089,.064,.034);spokes.closePath()
 const spoke=new T.ExtrudeGeometry(spokes,{depth:.014,bevelEnabled:true,bevelThickness:.005,bevelSize:.003,bevelSegments:4,curveSegments:9})
 function lathe(points,n=80){const g=new T.LatheGeometry(points.map(([y,x])=>new T.Vector2(y,x)),n);g.rotateZ(-PI/2);return g}
 const rubber=lathe([[.209,.067],[.218,.095],[.245,.104],[.278,.106],[.30,.096],[.312,.082],[.314,.071],[.314,.06],[.308,.057],[.308,.052],[.314,.05],[.314,.021],[.307,.019],[.307,.015],[.314,.013],[.314,-.013],[.307,-.015],[.307,-.019],[.314,-.021],[.314,-.05],[.308,-.052],[.308,-.057],[.314,-.06],[.314,-.071],[.312,-.082],[.30,-.096],[.278,-.106],[.245,-.104],[.218,-.095],[.209,-.067],[.209,.067]],120)
 const rim=lathe([[.202,-.088],[.211,-.093],[.222,-.081],[.224,.088],[.219,.099],[.212,.104],[.206,.1],[.202,.091],[.202,-.088]])
 const recess=lathe([[.077,.093],[.062,.099],[.05,.086],[.047,.075],[.046,.059],[.023,.059],[.019,.073],[.019,.08],[.016,.084],[.014,.06],[0,.06],[0,.026],[.085,.026],[.077,.093]])
 tyre.side=white.side=T.DoubleSide
 const tread=new T.BoxGeometry(.026,.002,.003),n=76
 for(const s of [1,-1])for(const d of stations){
  const group=new T.Group();group.name='Five spoke competition wheel';car.add(group);group.position.copy(V(s*.742,wheelY,d));if(s===-1)group.rotation.y=PI
  const cyl=(name,ma,r,x,depth,steps=52,y=0,z=0)=>{let o=mesh(name,new T.CylinderGeometry(r,r,depth,steps),ma,new T.Vector3(x,y,z),group);o.rotation.z=-PI/2;return o}
  const ring=(name,ma,r,x,h=.001)=>{let o=mesh(name,new T.TorusGeometry(r,h,6,96),ma,new T.Vector3(x,0,0),group);o.rotation.y=PI/2;return o}
  mesh('Rubber',rubber,tyre,null,group);mesh('Enamel lip',rim,white,null,group);group.scale.set(1,1.023,1.023)
  ring('Moulded tyre bead',dark,.237,.102);ring('Sidewall ring',tyre,.272,.105,.0016);ring('Mould ring',dark,.291,.101,.0011)
  ring('Wheel lip',white,.206,.098,.003)
  cyl('Ventilated brake disc',gun,.160,.009,.025)
  ring('Outer brake groove',gun,.156,.023)
  cyl('Disc centre',gun,.092,.026,.023);cyl('Barrel liner',inner,.2,-.082,.012)
  const caliper=mesh('Brake caliper',new RoundedBoxGeometry(.047,.113,.044,4,.014),red,new T.Vector3(.019,.024,.146),group)
  const grooves=new T.InstancedMesh(tread,dark,n*2)
  const q=new T.Object3D()
  for(let i=0;i<2*n;i++){
   const a=2*PI*i/n
   q.position.set(i<n?.067:-.067,.314*cos(a),.314*sin(a));q.rotation.set(a,i<n?.37:-.37,0);q.updateMatrix()
   grooves.setMatrixAt(i,q.matrix)
  }
  group.add(grooves)
  for(let i=0;i<5;i++){
   const o=mesh('Cast spoke',spoke,white,null,group);o.position.x=.063;o.quaternion.setFromEuler(new T.Euler(2*PI*i/5+(d>1?.65:.16),PI/2,0))
  }
  mesh('Wheel centre',recess,white,null,group)
  cyl('Hub bore',inner,.0195,.081,.008,32)
  ring('Centre lip',gun,.0195,.082,.001)
  for(let i=0;i<4;i++){
   let a=i*PI/2+.2,y=.036*cos(a),z=.036*sin(a)
   cyl('Lug recess',gun,.012,.083,.009,20,y,z);cyl('Wheel nut',chrome,.009,.092,.016,6,y,z)
  }
 }
}
function cabin({mat,box,oval,tube,black,dark,gun,white,ivory,inner,red,paint}){
 const upholstery=mat('Competition fabric',0x17191c,.81,.04)
 box('Parcel shelf',dark,0,.706,3.25,1.49,.04,.73)
 box('Instrument panel',dark,0,.806,1.277,1.46,.204,.389,.069)
 box('Tunnel',black,0,.418,1.884,.197,.196,1.28,.055)
 for(const s of [1,-1]){
  const x=.351*s
  box('Door card',dark,.728*s,.576,2.12,.047,.489,1.72,.028)
  box('Bucket cushion',upholstery,x,.443,1.937,.481,.151,.522,.065)
  box('Seat shell',upholstery,x,.779,2.182,.45,.656,.162,.072).rotation.x=-.173
  box('Headrest',upholstery,x,1.056,2.246,.33,.291,.138,.062).rotation.x=-.15
  box('Embroidered OMP',paint('OMP',G.tag('OMP','#202127','#e5e4e1',128,58)),x,1.124,2.183,.106,.045,.009,.002).rotation.x=-.2
  for(const i of [-1,1]){
   oval('Side bolster',upholstery,x+i*.199,.585,1.959,.056,.116,.288)
   oval('Bolster',upholstery,x+i*.2,.895,2.098,.06,.191,.113)
   box('Shoulder harness',black,x+i*.101,.856,2.034,.065,.458,.031,.01).rotation.x=-.166
   box('Harness buckle',gun,x+i*.101,.872,2.014,.071,.086,.016)
  }
  tube('Roll cage main hoop',white,.024,[[s*.633,.307,2.454],[s*.625,.907,2.454],[s*.52,1.236,2.457],[s*.434,1.285,2.456],[0,1.294,2.456]])
  tube('Rear cage brace',white,.021,[[s*.531,1.224,2.454],[-s*.497,.436,2.454]])
  tube('Rear down tube',white,.023,[[s*.48,1.263,2.459],[s*.64,.595,3.308]])
  tube('A pillar tube',white,.019,[[s*.522,1.239,2.449],[s*.527,1.235,2.104],[s*.57,1.171,1.84],[s*.612,.861,1.297]])
 }
 const arc=(x,y,d,r)=>list(48,t=>[x+r*cos(t*PI*2),y+r*sin(t*PI*2),d+.03*sin(t*PI*2)])
 tube('Right hand drive wheel',black,.018,arc(-.34,.838,1.564,.165))
 oval('Steering hub',gun,-.34,.838,1.56,.055,.054,.039)
 for(let i=0;i<3;i++)tube('Spoke',black,.016,[[-.34,.838,1.553],[-.34+.156*cos(i*PI*2/3+.49),.838+.156*sin(i*PI*2/3+.49),1.565]])
 box('Mirror',dark,0,1.207,1.864,.227,.063,.047,.021)
}
function trim({screen,frontOptics,rearOptics,mat,mesh,grid,tube,box,oval,black,dark,chrome,gun,white,ivory,tyre,inner,metal,red,orange,paint,glass,mm}){
 
 const ruby=mat('Tail light diffuser',0xb50821,.18,.25,{clearcoat:1,clearcoatRoughness:.05})
 const fb=(x,k,o=.004)=>endP(x,k,false,o)
 const rb=(x,k,o=.004)=>endP(x,k,true,o)
 for(const s of [-1,1]){
  // WCM lamp reflector and tail-light colours via UV coordinates from photographs 56 and 54.
  // Both surfaces cross panel seams. Geometry follows the paint surface along its entire edge.
  const headMat=mat('H4 reflector',0xe2e6e9,.18,.23,{map:frontOptics,clearcoat:1,clearcoatRoughness:.067,side:T.DoubleSide})
  const tailMat=mat('Tail lens',0xffcad1,.22,.12,{map:rearOptics,clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide})
  const ht=smooth([[0,489],[.12,455],[.36,404],[.61,358],[.86,323],[1,300]])
  const hb=smooth([[0,490],[.1,500],[.36,500],[.6,485],[.82,445],[1,360]])
  const tt=smooth([[0,461],[.09,419],[.2,397],[.5,379],[.8,369],[.93,369],[1,381]])
  const tb=smooth([[0,479],[.05,497],[.22,500],[.5,483],[.82,433],[.93,411],[1,383]])
  const hUV=(u,v)=>[(546-510*u)/1280,1-mix(hb(u),ht(u),v)/960]
  const tUV=(u,v)=>[(606+278*u)/1280,1-mix(tb(u),tt(u),v)/960]
  const head=(u,v)=>{
   const t=.399+.503*(1-(1-u)**1.72)
   const a=-.058+.005*u+.326*u**4.46,b=-.055+.5*u-.169*u**7
   const l=mix(a,b,v)
   const p=l<0?endP(s*t,1+l/.54,false):topP(s*t,l),w=.008+.024*sin(v*PI)*sin(u*PI)
   p.y+=w*.66;p.z+=w*.8;p.x+=s*.003*u;return p
  }
  grid('H4 headlamp',headMat,74,29,head,[s*.42,.5,1],hUV)
  tube('Lens seals',dark,.0054,[...list(64,t=>head(t,0)),...list(64,t=>head(1-t,1))],true)
  const tail=(u,v)=>{
   const h=(.105*(1-.49*u))*(1-(2*u-1)**6)**.59
   const y=.693+.086*u+h*(2*v-1)
   const t=.670+.587*u
   let p
   if(t<1){
    const hi=edge(3.88)+(crown(3.88)+.045)*(1-t*t)
    p=endP(s*t,.945*(y-yBottom(3.88))/(hi-yBottom(3.88)),true)
   }else p=sideP(s,3.88-(t-1)*1.64,y)
   let r=.009+.014*sin(v*PI)*sin(u*PI)
   return p.add(new T.Vector3(s*r*(.38+.62*u),0,-r*(1-.7*u)))
  }
  grid('Tail lamp',tailMat,76,26,tail,[s,0,-1],tUV)
  tube('Tail lamp gasket',dark,.004,[...list(52,t=>tail(t,0)),...list(52,t=>tail(1-t,1))],true)
  const pin=topP(s*.65,.424);oval('Bonnet pin',chrome,pin.x,pin.y+.001,.424,.023,.007,.023)
  tube('Hood pin',metal,.005,[[pin.x,pin.y,.42],[pin.x,pin.y+.029,.421]])
  const fitting=rb(s*.60,.539,.004)
  oval('Hatch fastener',chrome,fitting.x,fitting.y,1.94-fitting.z,.029,.028,.009)
  tube('Hatch fastener clip',metal,.005,[fitting.clone().add(new T.Vector3(0,0,-.01)),fitting.clone().add(new T.Vector3(s*.058,0,.002))])
  tube('Tailgate shut line',gun,.0023,list(16,t=>rb(s*mix(.68,.74,t),mix(.46,.603,t),.003)))
  grid('Rear bumper joint',dark,28,2,(u,v)=>rb(s*u,.462+.003*v,.003),[0,0,-1])
 }
 // Intake and Peugeot grille
 const low=(u,v)=>fb(u*(.618+.156*(1-(1-v)**2)),mix(.205+.128*u*u,.448+.041*u*u,v),.006)
 grid('Lower air intake',inner,86,22,(u,v)=>low(2*u-1,v),[0,0,1])
 tube('Front intake lip',dark,.006,list(56,t=>low(t*2-1,0)))
 for(const s of [-1,1]){
  const fin=(t,v)=>low(s*(.801+.038*(1-t)+.039*v),t).add(new T.Vector3(0,0,.013))
  grid('Intake divider',ivory,18,4,fin,[0,0,1])
  tube('Intake radiused edge',ivory,.006,list(19,t=>fin(t,0)))
  tube('Intake aperture',gun,.0037,list(23,t=>low(s*.994,t)))
 }
 for(let i=-3;i<=3;i++)tube('Grille vane',black,.006,[low(i/5,.05),low(i/5,.993)])
 grid('Upper grille',dark,40,6,(u,v)=>fb((u*2-1)*.434,mix(.909,.939,v),.005),[0,0,1])
 grid('Bonnet joint',dark,64,2,(u,v)=>fb(u*1.96-.98,.787+.013*v,.002),[0,0,1])
 box('Front registration bracket',dark,0,.193,.018,.512,.104,.063,.006)
 box('Front number plate',paint('X400 WRC',G.plate(false)),0,.193,-.014,.517,.112,.008,.003)
 box('Registration recess',ivory,0,.635,3.839,.598,.162,.057,.022)
 box('Rear plate',paint('X400 WRC rear',G.plate(true)),0,.632,3.866,.522,.112,.012,.005)
 box('Tailgate grip',ivory,0,.718,3.845,.627,.029,.048,.014)
 box('Peugeot shield base',dark,0,.54,.013,.144,.102,.055,.009)
 box('Peugeot shield',chrome,0,.54,-.013,.148,.104,.028,.01)
 box('Lion inset',black,0,.54,-.026,.138,.092,.009,.003)
 grid('Lion shield',mat('Lion',0xffffff,.26,.15,{map:frontOptics}),10,8,(u,v)=>V((u-.5)*(.117+.031*v),.496+v*.09,-.033),[0,0,1],(u,v)=>[(771+u*59)/1280,1-(489-v*56)/960])
 tube('Tow eye stem',red,.007,[fb(-.527,.37,.004),fb(-.527,.37,.038)])
 const crest=G.crest()
 grid('Raised lion',mm('Silver lion',crest),6,6,(u,v)=>V((u-.5)*.091,.501+v*.078,-.034),[0,0,1])
 const ring=mesh('Tow eye',new T.TorusGeometry(.035,.006,8,36),red,fb(-.527,.37,.038));ring.rotation.x=.38
 oval('Rear fog surround',dark,0,.293,3.871,.09,.035,.016)
 oval('Rear fog light',ruby,0,.293,3.875,.085,.029,.018)
 const hook=rb(-.515,.218,.009)
 oval('Webbing anchor',red,hook.x,hook.y,1.94-hook.z,.018,.015,.014)
 const recovery=grid('Woven red recovery strap',red,19,3,(u,v)=>V(hook.x+.072*u-.012*v,hook.y-.064*u+.013*sin(u*PI)+.02*(v-.5),1.94-hook.z+.074*u+.023*sin(u*PI)),[0,0,-1])
 recovery.material.side=T.DoubleSide
 const outlet=mesh('Rear exhaust',new T.CylinderGeometry(.047,.048,.21,36,1,true),gun,V(.46,.151,3.732));outlet.rotation.x=PI/2
 oval('Tailpipe',inner,.46,.151,3.838,.044,.044,.002)
 // Roof fittings and rear wing
 const scoop=box('Roof scoop',black,0,1.453,2.072,.236,.076,.249,.037)
 oval('Vent aperture',inner,0,1.439,1.953,.109,.037,.016)
 oval('Event identifier',mat('Yellow sticker',0xe4f000),0,1.491,2.046,.036,.002,.043)
 box('Roof vent',ivory,-.312,1.435,2.073,.08,.038,.235,.017)
 box('Vent inlet',black,-.312,1.435,1.955,.062,.019,.009)
 tube('Aerial',black,.0031,[[0,1.371,2.921],[0,1.608,3.008]])
 box('Hatch spoiler',ivory,0,1.349,3.119,1.078,.063,.184,.024)
 box('Top brake',ruby,0,1.348,3.21,.29,.026,.008)
 const decal=mm('PEUGEOT script',G.tag('PEUGEOT',null,'#ffffff'))
 const wing=(u,t)=>V(u*.708,1.347-.050*u*u+.025*t*t+.015*sin(t*PI),3.536+t*.24+.092*(1-u*u))
 grid('Carbon wing',mat('Carbon lay-up',0xffffff,.27,.38,{map:G.carbon()}),78,16,wingUV(wing),[0,1,0])
 function wingUV(f){return (u,v)=>f(2*u-1,v)}
 const wmat=mat('Carbon underside',0x141418,.25,.55,{side:T.DoubleSide})
 grid('Wing underside',wmat,68,6,(u,v)=>wing(2*u-1,v).add(new T.Vector3(0,-.021,0)),[0,-1,0])
 for(let i of [0,1])tube('Wing cap',black,.013,list(28,t=>wing(2*t-1,i).add(new T.Vector3(0,-.01,0))))

 for(const s of [-1,1]){
  const support=(u,v,o=0)=>V(s*(.534+.163*v+o),.972+.329*v+.011*u,3.421+.19*u+.139*v+.023*v*u+.06*sin(v*PI))
  grid('Wing side plate',wmat,24,14,support,[s,0,0])
  for(const j of [0,1])tube('Wing edge',black,.012,list(21,t=>support(j,t)))
  grid('Wing logo',mm('Esso',G.wingEsso()),14,14,(u,v)=>support(.49+s*(u-.5)*.64,.62+(v-.5)*.252,.008),[s,0,0])
  const foot=screen(s*.754,.105,true,.005)
  tube('Wing mounting bracket',black,.025,[foot,[s*.544,1.018,3.492],[s*.603,1.113,3.627]])
  tube('Wing riser',black,.008,[[s*.537,.982,3.511],[s*.596,1.113,3.624],[s*.673,1.284,3.682]])
  oval('Wing foot',black,s*.536,.984,3.557,.052,.047,.105).rotation.x=-.47
 }
 const secondary=(u,v)=>V(.623*u,1.126+.063*(1-u*u)-.071*v,3.524+.207*v+.102*(1-u*u))
 const lower=grid('Secondary wing',wmat,78,8,(u,v)=>secondary(2*u-1,v),[0,1,-1])
 for(let j of [0,1])tube('Rolled wing edge',black,.015,list(58,u=>secondary(2*u-1,j)))
 grid('Wing lettering',decal,40,6,(u,v)=>secondary((.5-u)*1.515,1-(.152+v*.70)).add(new T.Vector3(0,.004,-.002)),[0,1,-1])
 for(let n=-2;n<=2;n++){
  const fin=grid('Carbon fin',wmat,19,2,(u,v)=>{
    const p=wing(n*.31,.05+.91*u)
    return p.add(new T.Vector3(0,v*(.008+.042*sin(PI*u)),0))
  },[1,0,0])
 }
 for(const [x,w] of [[-.408,.073],[-.312,.073],[.432,.145]]){
  grid('Bonnet vent',inner,10,20,(u,v)=>{
   const d=.586+v*.237;return topP((x+(u-.5)*w*(x>0?.22+.78*v:1))/widthTop(d),d).add(new T.Vector3(0,.004,0))
  },[0,1,0])
 }
}
