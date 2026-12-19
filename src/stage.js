// WCM's Dalry bay. Dimensions in metres, the showroom axis runs along Z.
// The lit brick wall is west, the shutter wall east, the glazed lobby north.
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import surfaces from './surfaces.json'
import {models} from './modelInfo.js'

const PI=Math.PI, v=(...a)=>new T.Vector3(...a),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))

function texture(w,h,draw){
 const can=document.createElement('canvas');can.width=w;can.height=h
 draw(can.getContext('2d'),w,h)
 const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function grain(ctx,w,h,a){
 const img=ctx.getImageData(0,0,w,h),d=img.data
 for(let i=0;i<d.length;i+=4){const n=a*(Math.random()-.5);d[i]+=n;d[i+1]+=n;d[i+2]+=n}
 ctx.putImageData(img,0,0)
}
function wall(){
 return texture(2048,768,(c,w,h)=>{
   c.fillStyle='#27282a';c.fillRect(0,0,w,h)
   for(let i=0;i<42;i++)for(let j=-1;j<42;j++){
    const b=Math.floor(46+Math.random()*11)
    c.fillStyle='rgb('+b+','+(b+1)+','+(b+4)+')'
    c.fillRect((j+.5*(i%2))*50,i*19,48.6,17.6)
   }
   for(let i=0;i<4;i++){
    let x=w*(i+.5)/4
    const g=c.createRadialGradient(x,72,5,x,92,510)
    g.addColorStop(0,'#ffe2b43a');g.addColorStop(.62,'#ffefc809');g.addColorStop(1,'#ffda9300')
    c.fillStyle=g;c.fillRect(0,0,w,h)
   }
   let g=c.createLinearGradient(0,0,0,h)
   for(let [n,col] of [[0,'#121620bf'],[.22,'#0000'],[.47,'#ffdbaf11'],[.58,'#ffdbaf44'],[.60,'#ffcea979'],[.63,'#ffdbaf25'],[.78,'#0000'],[1,'#080b0ecb']])g.addColorStop(n,col)
   c.fillStyle=g;c.fillRect(0,0,w,h);grain(c,w,h,15)
 })
}
function wallMark(){
 return texture(1536,430,(c,w,h)=>{
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff'
  c.shadowColor='#ffeeeb';c.shadowBlur=6
  c.strokeStyle='#ef2464';c.lineWidth=19;c.beginPath();c.moveTo(215,209);c.lineTo(543,19);c.lineTo(752,118);c.lineTo(904,54);c.lineTo(1297,222);c.stroke()
  c.font='bold 128px Arial';c.letterSpacing='11px';c.fillText('WEST COAST',w/2,186)
  c.font='500 73px Arial';c.letterSpacing='32px';c.fillText('MOTORS',w/2,317)
 })
}
function shadowMap(){
 return texture(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const r=Math.pow(Math.pow(Math.abs((x-256)/256),3.5)+Math.pow(Math.abs((y-256)/256),3.5),1/3.5)
   image.data[4*(y*w+x)+3]=Math.round(242/(1+Math.exp((r-.585)*17))+12*Math.max(0,1-r))
  }c.putImageData(image,0,0)
 })
}
function floor(renderer,scene,low){
 const shader=Reflector.ReflectorShader
 const glass=new Reflector(new T.PlaneGeometry(14,36),{
   textureWidth:low?288:550,textureHeight:low?180:360,multisample:0,clipBias:.0002,
   shader:{...shader,vertexShader:'varying vec3 wp;\n'+shader.vertexShader.replace('vUv = textureMatrix','wp = (modelMatrix * vec4(position, 1.)).xyz; vUv = textureMatrix'),fragmentShader:`
    uniform sampler2D tDiffuse;
    varying vec4 vUv;
    varying vec3 wp;
    float rand(vec2 p){ return fract(sin(dot(p,vec2(41.33,81.77)))*413.5567); }
    float noise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+vec2(1)),f.x),f.y);}
    void main(){
     vec2 st=wp.xz;
     float grit=noise(st*280.)*.47+noise(st*45.)*.28+noise(st*11.)*.13+noise(st*2.)*.12;
     vec2 uv=vUv.xy/vUv.w+vec2(0.001,0.005)*(grit-.5);
     vec3 reflection=vec3(0.);
     for(int j=-2;j<=2;j++){
       vec2 spread=vec2(cos(float(j)*2.1)*.003,float(j)*.0065);
       reflection+=min(texture2D(tDiffuse,uv+spread).rgb,vec3(1.5))*.2;
     }
     vec2 d=abs(fract((st+.45)/3.)-.5);
     float joint=min(d.x,d.y);
     float lit=.28+.72*exp(-.095*dot(st,st));
     float concrete=.25*lit+.066*(grit-.5)+.028*noise(st*1.3);
     concrete*=1.-.19*(1.-smoothstep(.0003,.0018+fwidth(joint)*.5,joint));
     vec3 pixel=vec3(1.,.97,.91)*concrete*.75+reflection*(.115+.14*grit);
     gl_FragColor=vec4(pixel,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`}})
 glass.rotation.x=-PI/2;glass.position.y=-.012
 scene.add(glass);return glass
}
function construct(scene,renderer,low){
 const group=new T.Group();scene.add(group)
 const mat=(color,other)=>new T.MeshBasicMaterial({color,...other})
 const beams=mat(0x232328),posts=mat(0x313136),slat=mat(0x55555a),light=mat(0xffedcc,{toneMapped:false}),white=mat(0xe2e4e5,{toneMapped:false}),smoke=mat(0x191b22),glass=mat(0x8c9b9e),roof=mat(0x918f8b),down=mat(0x474649),black=mat(0x131418)
 const boxes=new Map()
 function box(m,x,y,z,a,b,c,angle=0){
  if(!boxes.has(m))boxes.set(m,[])
  const geo=new T.BoxGeometry(a,b,c);geo.rotateZ(angle);geo.translate(x,y,z);boxes.get(m).push(geo)
 }
 function plane(m,x,y,z,w,h,ry=0,rx=0){
   const mesh=new T.Mesh(new T.PlaneGeometry(w,h),m)
   mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,0,'YXZ');group.add(mesh);return mesh
 }
 const bricks=wall();bricks.wrapS=T.RepeatWrapping;bricks.repeat.x=2.7
 const brick=mat(0xffffff,{map:bricks})
 plane(brick,-5.74,2.3,0,31,4.6,PI/2)
 plane(brick,5.74,2.3,0,31,4.6,-PI/2)
 const logo=mat(0xffffff,{map:wallMark(),transparent:true,depthWrite:false,toneMapped:false,opacity:.86})
 plane(logo,-5.51,2.99,-5.20,3.78,1.06,PI/2)
 const glowMap=texture(256,256,(c,w,h)=>{const g=c.createRadialGradient(128,128,0,128,128,128)
 ;[[0,'#fff7dfea'],[.1,'#ffdca97e'],[.32,'#ffc88d31'],[.68,'#ffb7730a'],[1,'#ffc98a00']].forEach(([k,v])=>g.addColorStop(k,v));c.fillStyle=g;c.fillRect(0,0,w,h)})
 const shine=mat(0xffdda0,{map:glowMap,blending:T.AdditiveBlending,opacity:.48,transparent:true,depthWrite:false})
 for(let s of [-1,1]){
  box(roof,2.91*s,4.825,0,5.9,.1,31,-s*.115)
  box(smoke,s*5.66,.06,0,.1,.12,31)
  box(slat,s*5.65,4.4,0,.12,.11,31)
  for(let p=0;p<5;p++)box(posts,s*(.35+p*1.15),5.04-p*.135,0,.065,.078,31)
  for(let z=-14;z<=14;z+=3.5){
   box(beams,2.875*s,4.65,z,5.83,.27,.13,-s*.115)
   box(posts,s*5.61,2.24,z,.18,4.48,.16)
   box(beams,s*5.51,2.21,z,.057,4.42,.23)
   box(black,s*5.62,1.9,z+1.7,.09,.1,3.32)
   box(light,s*5.565,1.91,z+1.7,.044,.037,3.32)
   if(z%7===0){box(white,2.87*s,4.75,z+.78,4.7,.045,1.35,-s*.115)}
   for(let x of [1.8,4.92]){
    const y=4.52-x*.104
    box(black,s*x,y+.18,z-.06,.025,.35,.025)
    box(beams,s*x,y,z-.06,.31,.12,.31)
    box(light,s*x,y-.067,z-.06,.265,.025,.26)
    const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,opacity:.44,depthWrite:false,blending:T.AdditiveBlending}));glow.position.set(x*s,y-.132,z-.06);glow.scale.set(1.25,1.25,1);group.add(glow)
   }
  }
 }
 for(const z of [-8.72,5.26]){
  box(smoke,5.46,2,z,.22,4.04,3.4)
  for(let j=0;j<31;j++)box(down,5.32,.06+j*.125,z,.08,.116,3.26)
 }
 for(const z of [-5.2,-1.72,1.75,8.75]){
  box(down,5.5,3.14,z,.13,2.4,3.28)
  box(black,5.39,3.07,z,.12,1.7,2.53)
  box(roof,5.31,3.07,z,.05,1.62,2.44)
 }
 for(const s of [1,-1]){
  box(down,0,2.6,s*15.42,11.6,5.2,.12)
  box(roof,0,3.75,s*15.1,11.5,2.44,.07)
  box(black,-1.8,1.3,s*15,4.4,2.6,.09)
  for(let d=0;d<4;d++)box(glass,-3.45+d*1.09,1.4,s*14.9,1.025,2.28,.08)
  box(posts,2.76,1.4,s*14.52,4,2.8,.3)
  box(white,2.2,1.46,s*14.29,1.12,2.25,.1)
  box(black,4.08,1.81,s*14.27,1.28,.79,.08)
  box(down,2.1,.57,s*13.5,3.2,1.14,.65)
  box(smoke,2.1,1.14,s*13.5,3.23,.07,.68)
 }
 for(const [m,geos] of boxes){group.add(new T.Mesh(mergeGeometries(geos),m));geos.forEach(g=>g.dispose())}
 const reflection=floor(renderer,scene,low)
 const env=null
 const shade=shadowMap()
 function shadow(x,z,width,length,angle){
   const mesh=plane(mat(0x000000,{map:shade,transparent:true,depthWrite:false}),x,.001,z,width,length,angle,-PI/2)
   mesh.renderOrder=2;return mesh
 }
 return {env,reflection,shadow}
}

import shots from './shots.json'
import data from './geometry.json'

// Reproject one stock photograph onto the depth grid. The source camera sees
// the original pixels unwarped. Small changes in viewpoint then reveal the
// separation between nearer bodywork, glass, wheels and the far side.
const distance=5.45
function projectView(car,num,photo,mask){
 const info=shots[car.id][num],metric=data[info.id],depth=atob(metric.data)
 const detail=num>=5
 const [left,top,w,h]=detail?[0,0,1,1]:info.rect
 const width=(num===4?2.62:models[car.id].length)*.96
 const height=width*h*.75/w
 const eye=detail?height/2:Math.min(height*.83,1.68)
 const surface=new T.PlaneGeometry(1,1,144,108)
 const p=surface.attributes.position,uv=surface.attributes.uv
 const span=detail?.45:num===3?.52:num===4?.78:1.48
 for(let k=0;k<p.count;k++){
  const x=((uv.getX(k)-left)/w-.5)*width
  const y=height*(1-(1-uv.getY(k)-top)/h)
  const q=clamp((depth.charCodeAt(k)-metric.lo)/Math.max(1,metric.hi-metric.lo),0,1)
  const raw=(1-q)*span
  // Constrain the lower silhouette to the ground plane along each original camera ray.
  const d=detail || y>=eye?raw:Math.min(raw,Math.max(-.32,distance*(y-.018)/(eye-y)))
  const scale=1+d/distance
  p.setXYZ(k,x*scale,detail?eye+(y-eye)*scale:Math.max(-.001,eye+(y-eye)*scale),-d)
 }
 p.needsUpdate=true
 const surfaceMaterial=new T.MeshBasicMaterial({map:photo,alphaMap:mask,alphaTest:mask?.49:0,side:T.DoubleSide,toneMapped:false})
 const mesh=new T.Mesh(surface,surfaceMaterial)
 const rig=new T.Group()
 rig.add(mesh)
 if(!detail){
  const shade=texture(512,256,(c,W,H)=>{
   const line=metric.bottom
   const bottom=i=>line[clamp(i,1,79)]/255
   const layer=c.createImageData(W,H)
   for(let x=0;x<W;x++){
    const u=(x/W-.5)*1.25+.5
    const idx=clamp(u*80,1,79)
    const get=at=>bottom(Math.floor(at))*(1-at%1)+bottom(Math.floor(at)+1)*(at%1)
    let base=0
    for(let k=-7;k<=7;k++)base=Math.max(base,get(idx+k)-.005*Math.abs(k))
    const yBase=H*(.762-(1-base)*1.14)
    const fx=clamp(1-Math.pow(Math.abs((u-.5)*2.1),12),0,1)
    for(let y=0;y<H;y++){
     const center=clamp((y-yBase)/(H*.19),-2,2)
     const falloff=Math.exp(-Math.pow(center*(center>0?3.0:1),2))
     layer.data[(y*W+x)*4+3]=Math.round(255*fx*falloff)
    }
   }
   c.putImageData(layer,0,0)
   const temp=document.createElement('canvas');temp.width=W;temp.height=H;temp.getContext('2d').drawImage(c.canvas,0,0)
   c.clearRect(0,0,W,H);c.filter='blur(7px)';c.drawImage(temp,0,0);c.globalAlpha=.62;c.filter='blur(15px)';c.drawImage(temp,0,0)
  })
  const geo=new T.PlaneGeometry(1,1,64,32)
  const attr=geo.attributes.position
  for(let k=0;k<attr.count;k++){
   const x=attr.getX(k)*width*1.25, f=attr.getY(k)+.26
   const y=Math.max(-.28,Math.min(eye*.7,f*height/1.14))
   const scale=eye/(eye-y)
   attr.setXYZ(k,x*scale,.003,distance*(1-scale))
  }
  const contact=new T.Mesh(geo,new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.94,side:T.DoubleSide,depthWrite:false}));rig.add(contact)
 }
 return {rig,eye,height,width,detail,mesh}
}
function dispose(root){
 root?.traverse(node=>{
  if(!node.material)return
  node.geometry?.dispose()
  for(const m of [node.material].flat()){m.map?.dispose();m.alphaMap?.dispose();m.dispose()}
 })
}
function parked(scene,context,loader){
 const cars=['8389299','8374688','8436204','8356902','8378902','8408735']
 const row=new T.Group();scene.add(row)
 let i=0
 for(const s of [-1,1])for(const z of [-7.9,-10.4,-13.3]){
   const id=cars[i++],x=s*(3.57-.07*(i%3))
   const [left,top,w,h]=surfaces[id][0]
   const width=(z===-7.9?3.1:2.74)/w,height=width*.75
   const map=loader.load('./surfaces/'+id+'.webp')
   map.colorSpace=T.SRGBColorSpace
   const mask=loader.load('./surfaces/'+id+'-1.webp')
   const m=new T.MeshBasicMaterial({map,alphaMap:mask,alphaTest:.5,color:0x606365,side:T.DoubleSide,toneMapped:false})
   const parked=new T.Mesh(new T.PlaneGeometry(width,height),m)
   parked.position.set(x,height*(top+h-.5)-.02,z)
   parked.rotation.y=-s*.76
   row.add(parked);context.shadow(x,z,4.55,2.4,-s*.48)
 }
 return row
}

const sequence=[0,1,4,5,3,2,6,0]
// A long establishing pass, tight rear and bonnet details, a wheel cut,
// a side tracking pass and the cabin. Every loop comes back to the wide.
const shotsLength=[9,4.4,4.2,3.7,4.8,4,3.9,6.5]
export function createStage(canvas,{ready,fail,onShot}){
 let w=1,h=1,active=null,disposed=false,dirty=true,raf,previous=0,run=true,frame=0,elapsed=0,manual=0,drag=false,full=false
 let token=0,current,loading=false
 const phone=matchMedia('(max-width:760px)').matches
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(42,1,.08,64)
 scene.background=new T.Color('#2c2c2d')
 scene.fog=new T.FogExp2(0x242934,.036)
 const room=construct(scene,renderer,phone)
 const manager=new T.LoadingManager()
 if(window.__WCM)manager.setURLModifier(url=>window.__WCM[url]||url)
 const loader=new T.TextureLoader(manager)
 const lot=parked(scene,room,loader)
 const cache=new Map()
 const empty=()=>{for(const item of cache.values())item.then(obj=>dispose(obj.rig)).catch(()=>{});cache.clear()}
 const lost=e=>{e.preventDefault();fail()}
 canvas.addEventListener('webglcontextlost',lost)
 function fetchShot(car,n){
   const id=shots[car.id][n].id
   if(!cache.has(id)){
    const base='./shots/'+id
    const promise=Promise.all([loader.loadAsync(base+'.webp'),n<5?loader.loadAsync(base+'-shape.webp'):null]).then(([map,mask])=>{
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     return projectView(car,n,map,mask)
    })
    cache.set(id,promise)
   }
   return cache.get(id)
 }
 function show(f,p=0){
  if(!current)return
  const n=sequence[f],t=++token
  
  loading=true
  fetchShot(current,n).then(obj=>{
   if(t!==token||disposed)return
   if(active)scene.remove(active.rig)
   active=obj;scene.add(obj.rig);frame=f;elapsed=p*shotsLength[f];manual=0
   active.rig.rotation.y=0
   dirty=true;loading=false;previous=performance.now()
   draw();onShot(f,shotsLength[f]);ready(current.id)
  }).catch(()=>{if(t===token){loading=false;fail()}})
 }
 function change(c){
  if(current?.id===c.id)return
  if(active)scene.remove(active.rig)
  active=null;empty();current=c;frame=elapsed=0;show(0)
 }
 function draw(){
  if(!active||disposed)return
  const a=active,detail=a.detail,aspect=w/h,mobile=w<=760
  const u=clamp(elapsed/shotsLength[frame],0,1)
  const s=u-.5
  const dolly=[
   [.092,.092,.06],[.083,-.09,.04],[.052,.055,-.04],[.049,.05,.05],
   [.137,-.08,.012],[.078,.045,.015],[.066,-.05,-.04],[.053,-.055,.03]
  ][frame]
  const displacement=(manual+s*dolly[0])*distance
  let magnification=1+s*dolly[1]
  let aimY=a.height/2
  let aimX=0
  let centre=full?0:mobile?0:.342
  let targetY=full?0:mobile?-.146:-.088
  let fill=full?.80:mobile?.89:.57
  if(frame===1||frame===5){
    magnification*=full?1.12:mobile?1:1.01;aimX=frame===1?-.02*a.width:.02*a.width
  }
  if(frame===2){fill=full?.67:mobile?.72:.435;magnification*=1.02}
  if(detail){aimX=s*a.width*(current.id==='7921047'?.15:.105);magnification*=1.18}
  const maxH=full?.77:mobile?.40:.58
  if(detail){centre=full||mobile?0:.10;targetY=full||mobile?0:-.052}
  if(full&&frame===2)magnification*=1.48
  if(full&&frame===1)magnification*=1.14
  const screenWidth=detail?Math.min(a.width,a.height*aspect)*.81:Math.max(a.width/fill,a.height*aspect/maxH)/magnification
  const z=distance
  const x=displacement
  const y=a.eye+s*dolly[2]*1.8
  const az=(detail?0:[.82,.28,-.55,0,.1,1.04,.12,.67][frame])+(drag?0:s*.012)
  const co=Math.cos(az),si=Math.sin(az)
  a.rig.rotation.y=az
  camera.position.set(x*co+z*si,y,-x*si+z*co)
  camera.rotation.set(0,az,0)
  camera.aspect=aspect
  camera.fov=2*Math.atan(screenWidth/(2*aspect*distance))*180/PI
  camera.updateProjectionMatrix()
  camera.projectionMatrix.elements[8]=-centre+2*(aimX-x)/screenWidth
  camera.projectionMatrix.elements[9]=-targetY+2*(aimY-y)*aspect/screenWidth
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  lot.visible=!detail;room.reflection.visible=!detail
  renderer.render(scene,camera)
  dirty=false
 }
 let activeScreen=true
 const spy=new IntersectionObserver(entries=>{activeScreen=entries[0].isIntersecting;previous=performance.now();dirty=true},{rootMargin:'30px'})
 spy.observe(canvas)
 function tick(time){
  if(disposed)return
  raf=requestAnimationFrame(tick)
  if(!activeScreen||document.hidden||!active||loading)return
  if(!dirty&&(!run||drag||time-previous<1000/30))return
  if(run&&!drag){elapsed+=Math.min(.135,Math.max(0,(time-previous)/1000))}
  previous=time
  if(elapsed>=shotsLength[frame]&&run){show((frame+1)%sequence.length);return}
  if(run&&elapsed>shotsLength[frame]*.4)fetchShot(current,sequence[(frame+1)%sequence.length]).catch(()=>{})
  draw()
 }
 const resize=()=>{
   w=canvas.clientWidth;h=canvas.clientHeight
   if(!w||!h)return
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,phone?1.55:1.35,2100/w))
   renderer.setSize(w,h,false);dirty=true
 }
 const size=new ResizeObserver(resize);size.observe(canvas);resize()
 raf=requestAnimationFrame(tick)
 return {change,advance:step=>show((frame+step+sequence.length)%sequence.length),
   play:b=>{run=b;previous=performance.now();dirty=true},
   scrub:x=>{manual=clamp(x,-.09,.09);dirty=true},
   start:()=>{drag=true},end:()=>{drag=false;previous=performance.now()},
   full:b=>{full=b;dirty=true},
   destroy:()=>{disposed=true;token++;cancelAnimationFrame(raf);spy.disconnect();size.disconnect();canvas.removeEventListener('webglcontextlost',lost)
    if(active)scene.remove(active.rig);empty();room.reflection.dispose();dispose(scene);renderer.dispose()}
 }
}
