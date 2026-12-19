// Reconstruction of the four walls from WCM's Dalry walk-through.
// +Z faces the entrance, -X the painted brick, +X the driveway. Metres are estimates.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
const pi=Math.PI
const solid=(color,metalness=.05,roughness=.65)=>new T.MeshStandardMaterial({color,metalness,roughness})
const lamp=v=>new T.MeshBasicMaterial({color:new T.Color(v,v*1.02,v*1.055)})
const group=new Map()
function atlas(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
function printed(t){return new T.MeshBasicMaterial({map:t})}
export async function createHall(renderer,scene){
 const loader=new T.TextureLoader()
 const [brand,brick,normal,rough,slab,uneven,finish]=await Promise.all(['./public/assets/west-coast-motors.jpg',...['brick_wall_001-Diffuse','brick_wall_001-nor_gl','brick_wall_001-Rough','concrete_floor_02-Diffuse','concrete_floor_02-nor_gl','concrete_floor_02-Rough'].map(n=>'./studio/maps/'+n+'.jpg')].map(path=>loader.loadAsync(path)))
 for(const t of [brick,normal,rough,slab,uneven,finish]){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8}
 brand.colorSpace=T.SRGBColorSpace;brand.anisotropy=8
 const pics=await loader.loadAsync("./studio/maps/handovers.jpg")
 const wall=solid(0x67686b,0,.82)
 wall.map=brick;wall.normalMap=normal;wall.normalScale.set(.92,.92);wall.roughnessMap=rough
 wall.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=0.18+dot(texture2D(map,vMapUv).rgb,vec3(.38,.71,.3));')
 const steel=solid(0x232832,.56,.36),rail=solid(0x4d525b,.61,.39),dark=solid(0x212326),alum=solid(0xa3a5a6,.6,.29),base=solid(0x454950),concrete=solid(0x45464b),pearl=solid(0xd6d5cf,.13,.51),ceiling=solid(0xe6e6e3,.14,.56),joint=solid(0x8c9094), trim=solid(0xb7b8b6), black=solid(0x111319), light=lamp(9),white=lamp(3.7),blueTint=solid(0x394969,.4,.23)
 const room=new T.Group();room.name='Dalry | Unit 4';scene.add(room)
 function piece(m,g,x,y,z,rx=0,ry=0,rz=0){
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz))).translate(x,y,z)
  if(!group.has(m))group.set(m,[]);group.get(m).push(g.index?g.toNonIndexed():g)
 }
 const box=(m,x,y,z,w,h,d,rz=0)=>piece(m,new T.BoxGeometry(w,h,d),x,y,z,0,0,rz)
 const disc=(m,x,y,z,r,h,rx=0,rz=0)=>piece(m,new T.CylinderGeometry(r,r,h,16),x,y,z,rx,0,rz)
 const face=(m,x,y,z,w,h,ry=0,rx=0)=>piece(m,new T.PlaneGeometry(w,h),x,y,z,rx,ry)
 const frame=(m,x,y,z,w,h,d)=>box(m,x,y,z,w,h,d)
 const bays=[-12,-9,-6,-3,0,3,6,9,12],height=x=>5.26-x*.106,slope=-Math.atan(.106)
 const paper=printed(brand)
 // Long brick wall. The repaired bays have larger blockwork among smaller stretcher courses.
 const g=new T.PlaneGeometry(24,6.1)
 const uv=g.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*12.8,uv.getY(i)*3.34)
 piece(wall,g,-6,3.05,0,0,pi/2)
 function blocks(side,start,end,y0,H,mat){
   const right=side>0
   const x=side*5.98
   box(dark,x,y0+H/2,(start+end)/2,.035,H,end-start)
   for(let j=0;j<Math.floor(H/.225);j++){
    for(let z=start-(j%2)*.225;z<end;z+=.45){
     const lo=Math.max(z,start),hi=Math.min(z+.45,end)
     if(hi-lo>.025)box(mat,x-side*.021,y0+.1125+.225*j,(hi+lo)/2,.022,.219,hi-lo-.006)
    }
   }
 }
 blocks(-1,3.05,5.95,0,4.52,concrete);blocks(-1,-8.95,-6.06,0,3.62,base)
 blocks(-1,-11.98,-9.07,0,3.16,base)
 for(let i=0;i<8;i++){
  const a=bays[i],b=bays[i+1],mid=(a+b)/2
  if(i===0||i===4){
    // The pair of shutters are down for filming to keep the car isolated.
    box(steel,6.06,2.02,mid,.14,4.04,2.98)
    for(let n=0;n<48;n++)box(rail,5.976,n*.083+.04,mid,.036,.078,2.87)
    box(dark,5.89,4.064,mid,.29,.26,2.93)
    for(const s of [-1,1])box(steel,5.91,2,mid+s*1.392,.148,4,.085)
    box(black,5.94,.043,mid,.13,.086,2.86)
    box(alum,5.79,1.32,mid+1.38,.074,.24,.13)
    for(let j=0;j<2;j++)disc(rail,5.80-j*.02,2.25,mid+1.28,.007,3.44)
  }else{
    blocks(1,a,b,0,1.585,base)
    box(steel,5.976,1.596,mid,.087,.05,3)
    box(pearl,6.01,3.00,mid,.08,2.855,3)
    for(let j=1;j<30;j++)box(j%10?trim:joint,5.966,3, a+j*.1,.008,2.85,j%10?.004:.012)
  }
 }
 // White panelling, horizontal rails, bright customer entrance and reception partition.
 for(const sign of [-1,1]){
   for(let i=0;i<24;i++){
    const x=-5.75+.5*i, h=height(x)
    box(pearl,x,h*.5,sign*12.1,.498,h,.1)
   }
   box(base,0,.792,sign*11.999,12,1.584,.12)
   for(let k=1;k<7;k++)box(dark,0,k*.225,sign*11.934,12,.008,.014)
   for(let k=0;k<2;k++)box(k?rail:steel,0,k?1.62:3.84,sign*11.93,12,.08,.1)
   for(const x of [-5.86,-3,0,3,5.86])box(steel,x,height(x)/2,sign*11.9,.10,height(x),.12)
 }
 box(solid(0x98734b),0,3.24,-11.91,11.7,.11,.095)
 const daylight=printed(atlas(400,700,(c,w,h)=>{
  const t=c.createLinearGradient(0,0,0,h);t.addColorStop(0,'#e3f0fb');t.addColorStop(.36,'#c1d2d9');t.addColorStop(.53,'#bfcac8');t.addColorStop(.61,'#849a9b');t.addColorStop(.68,'#778780');t.addColorStop(.74,'#adb4b2');t.addColorStop(1,'#dde2e1');c.fillStyle=t;c.fillRect(0,0,w,h);c.fillStyle='#eff4f477';c.fillRect(0,h*.41,w,h*.061);c.fillRect(0,h*.49,w,h*.01);c.fillStyle='#ffffff26';c.fillRect(0,0,17,h);c.fillRect(50,0,45,h)
 }))
 for(let j=0;j<4;j++){
  const x=-3.32+j*.93
  box(steel,x,1.37,11.74,.944,2.74,.15);face(daylight,x,1.38,11.65,.86,2.58,pi)
  box(steel,x,.17,11.63,.86,.19,.06)
  box(rail,x,2.68,11.64,.91,.048,.048)
  for(const side of [-1,1]){box(black,x+side*.422,1.38,11.64,.021,2.58,.02);box(rail,x+side*.438,1.38,11.588,.022,2.63,.065)}
  box(alum,x,1.041,11.62,.85,.027,.048)
  if(j===1||j===2)for(const y of [1.04,1.36])box(alum,x+(j===1?.34:-.34),y,11.57,.045,.041,.105)
  if(j===1||j===2)box(rail,x+(j===1?.35:-.35),1.2,11.59,.038,.4,.08)
 }
 box(rail,-3.84,1.76,-11.83,1.45,1.48,.18)
 face(daylight,-3.84,1.76,-11.73,1.31,1.34)
 box(pearl,3.36,1.67,10.97,5.29,3.34,2.05);box(dark,3.36,3.34,10.97,5.34,.08,2.09)
 box(steel,1.62,1.12,9.88,1.02,2.24,.12);box(trim,1.62,1.10,9.8,.94,2.16,.05)
 box(black,-1.935,2.82,11.7,3.84,.152,.235)
 box(steel,-1.935,.018,11.54,3.75,.034,.34)
 box(rail,3.35,.065,9.897,5.30,.13,.086)
 const wood=solid(0x997052,.01,.49)
 for(const x of [1.126,2.114])box(joint,x,1.1,9.769,.042,2.21,.036)
 for(const y of [.25,1.88])box(steel,1.165,y,9.766,.024,.151,.02)
 disc(alum,1.968,1.065,9.752,.050,.064,pi/2)
 box(rail,1.918,1.065,9.695,.162,.028,.034)
 box(steel,1.626,1.738,9.76,.63,.457,.055)
 face(daylight,1.626,1.738,9.728,.559,.389,pi)
 box(steel,3.86,1.97,9.873,1.72,.99,.092)
 const tv=printed(atlas(800,450,(c,w,h)=>{
  const t=c.createLinearGradient(0,0,w,h);t.addColorStop(0,'#132646');t.addColorStop(.6,'#18446d');t.addColorStop(1,'#0c1926');c.fillStyle=t;c.fillRect(0,0,w,h)
  c.globalCompositeOperation='screen';c.drawImage(brand.image,0,27,150,85,133,62,534,303)
 }))
 face(tv,3.86,1.97,9.817,1.634,.91,pi)
 box(rail,3.97,.62,9.53,2.12,1.24,.63);box(steel,3.97,1.26,9.53,2.22,.06,.71)
 for(let k=0;k<3;k++){
  const x=3.28+.69*k
  box(wood,x,.636,9.196,.667,1.141,.038)
  box(rail,x,.99,9.16,.201,.029,.043)
 }
 box(black,3.97,.108,9.17,2.12,.093,.073)
 for(const k of [1,2,3])box(steel,3.01+.014*k,1.25+.069*k,9.56,.252,.064,.135)
 const paintRed=solid(0xb01529,.26,.32)
 for(const x of [-4.89,-4.57]){
  disc(paintRed,x,.326,11.512,.108,.578);disc(black,x,.036,11.512,.112,.067)
  disc(rail,x,.629,11.51,.041,.076);box(black,x+.04,.69,11.51,.191,.031,.044)
  box(ceiling,x,.428,11.408,.113,.17,.018)
 }
 box(rail,-5.332,1.18,11.38,.643,2.36,.529)
 for(let j=0;j<5;j++)box(dark,-5.332,.30+.435*j,11.10,.559,.389,.06)
 for(const x of [2.69,5.27])disc(steel,x,.392,8.908,.03,.77)
 box(wood,3.98,.804,8.908,2.72,.072,.55)
 const fileGrey=solid(0x818c95)
 for(let j=0;j<7;j++)box(j%3?fileGrey:blueTint,4.52+.078*j,1.002,8.902,.069,.322,.24)
 box(black,3.08,.943,8.91,.34,.04,.19);box(black,3.08,1.111,8.79,.388,.236,.041)
 // Roof, seams, deep I sections, knee plates, fasteners and exposed service runs.
 box(ceiling,0,5.314,0,12.3,.1,24.25,slope)
 for(let k=-19;k<=19;k++){let x=.3*k;box(k%4?trim:rail,x,height(x)-.04,0,k%4?.011:.068,k%4?.012:.106,24,slope)}
 for(const z of bays){
   const y=5.065
   box(steel,0,y,z,12.055,.252,.055,slope)
   for(const s of [-1,1]){
    box(steel,0,y+s*.128,z,12.073,.026,.166,slope)
    const x=s*5.865,h=height(x)-.20
    box(steel,x,h*.5,z,.19,h,.048)
    for(const f of [-1,1])box(steel,x+f*.09,h*.5,z,.026,h,.16)
    box(rail,x,.057,z,.34,.114,.32)
    box(steel,x-s*.33,h-.32,z,.88,.12,.151,-s*.70)
    box(steel,x-s*.11,h-.26,z,.05,.50,.202)
    for(const v of [-1,1])for(const dy of [.09,.38])disc(alum,x-s*.145,h-dy,z+v*.074,.016,.026,0,pi/2)
   }
 }
 for(const s of [-1,1]){
  const x=s*5.72
  for(const z of (s<0?[-9.65,-4.3,1.5,7.75,10.59]:[-6.0,-1.5,7.5,10.5])){
   let length=s<0?(z===10.59?1.92:4.75):(z===-6?5.73:2.74)
   box(alum,x,1.635,z,.048,.091,length)
   box(light,x-s*.033,1.639,z,.019,.041,length-.046)
   for(const k of [-1,1])box(dark,x,1.637,z+k*length/2,.071,.092,.036)
  }
 }
 box(rail,-5.765,1.63,0,.031,.027,23.85)
 for(let z=-11.5;z<12;z+=.48)box(black,-5.749,1.63,z,.03,.05,.014)
 for(const z of [-10,-4,2,8]){box(rail,-5.705,1.43,z,.084,.15,.084);box(dark,-5.718,1.54,z,.012,.12,.02)}
 for(let z=-10.5;z<12;z+=3){
  for(const x of [-4.6,0,4.6]){
    const y=height(x)-.24
    disc(steel,x,y+.025,z,.101,.12);disc(alum,x,y-.038,z,.137,.02);disc(light,x,y-.054,z,.119,.015)
   }
  for(const x of [-2.38,2.38]){
    const h=height(x)-.147
    box(rail,x,h,z,.21,.075,2.59,slope);box(light,x,h-.04,z,.175,.022,2.49,slope)
  }
 }
 // The dealer's own high-contrast badge, with a backlit sign and framed wall photographs.
 box(steel,-5.658,3.35,.52,.125,2.158,4.21)
 const board=printed(atlas(800,420,(c,w,h)=>{c.fillStyle='#18181a';c.fillRect(0,0,w,h);c.drawImage(brand.image,0,28,150,84,21,0,754,422)}))
 face(board,-5.59,3.35,.52,4.14,2.087,pi/2)
 box(dark,1.48,2.594,-11.774,3.1,1.53,.12);face(board,1.48,2.594,-11.70,3,1.48)
 for(const z of [-4.5,4.5,7.5]){
   box(black,5.86,2.705,z,.09,1.195,1.96)
   const art=atlas(640,380,(c,w,h)=>{
    c.fillStyle='#15191c';c.fillRect(0,0,w,h)
    c.filter="grayscale(48%) brightness(74%)";c.drawImage(pics.image,0,z<0?0:z<6?105:200,972,651,9,9,622,362)
   })
   face(printed(art),5.803,2.705,z,1.879,1.108,-pi/2)
 }
 for(const [m,gs] of group){detailBuilding(m);const mesh=new T.Mesh(mergeGeometries(gs,false),m);room.add(mesh);gs.forEach(g=>g.dispose())}group.clear()
 const hemi=new T.HemisphereLight(0xf4f7ff,0xd6d0ca,.83)
 const key=new T.DirectionalLight(0xfffefa,1.49);key.position.set(-4,8,3)
 const fill=new T.DirectionalLight(0xe5f1ff,.46);fill.position.set(5,4,-3)
 scene.add(hemi,key,fill)
 // Bake this hall's reflections at the centre of the car. Only the light sources enter this capture.
 const softboxes=[]
 for(const s of [-1,1]){
   for(const [x,y,z,w,h,d,b] of [[3.5,4.1,0,1,.11,12,4.1],[5.61,2.9,0,.035,.18,14,4.9],[0,3.85,8,7,.69,.04,6.7],[0,1.56,8,9,.16,.04,3.2]]){
    const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),lamp(b))
    mesh.position.set(s*x,y,s*z);scene.add(mesh);softboxes.push(mesh)
   }
 }
 const cube=new T.WebGLCubeRenderTarget(1024,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const probe=new T.CubeCamera(.05,45,cube);probe.position.set(0,1.02,0)
 const lower=new T.Mesh(new T.PlaneGeometry(12.3,24.3),lamp(.145));lower.rotation.x=-pi/2;scene.add(lower)
 probe.update(renderer,scene)
 scene.remove(lower,...softboxes)
 const gen=new T.PMREMGenerator(renderer);scene.environment=gen.fromCubemap(cube.texture).texture;gen.dispose();cube.dispose()
 scene.environmentIntensity=.72
 return (car,ratio)=>addFloor(scene,renderer,car,slab,uneven,finish,ratio)
}

// Bake the real underbody and wheel footprints into a contact map. Several widths
// of the same silhouette approximate light coming from different parts of the bay.
function footprint(renderer,car){
 const scene=new T.Scene(),n=768,centre=new T.Vector3()
 const flat=new T.ShaderMaterial({side:T.DoubleSide,
 vertexShader:'varying float h;void main(){vec4 p=modelMatrix*vec4(position,1.);h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:'varying float h;void main(){float v=exp(-max(h,0.)*3.9);gl_FragColor=vec4(vec3(v),1.);}'})
 const camera=new T.OrthographicCamera(-4,4,4,-4,.01,6)
 camera.position.set(0,-1,0);camera.up.set(0,0,1);camera.lookAt(centre)
 const target=new T.WebGLRenderTarget(n,n),parent=car.parent
 scene.add(car);scene.overrideMaterial=flat;scene.background=new T.Color(0)
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 const pixels=new Uint8Array(n*n*4);renderer.readRenderTargetPixels(target,0,0,n,n,pixels)
 renderer.setRenderTarget(null);parent.add(car);target.dispose()
 const stamp=document.createElement('canvas');stamp.width=stamp.height=n
 stamp.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),n,n),0,0)
 const result=atlas(n,n,(ctx,w,h)=>{
   ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter'
   for(const [blur,opacity] of [[1.5,.22],[6,.42],[16,.68],[32,.71],[53,.86]]){
     ctx.globalAlpha=opacity;ctx.filter='blur('+blur+'px)';ctx.drawImage(stamp,0,0)
   }
 })
 result.colorSpace=T.NoColorSpace;result.flipY=false;result.needsUpdate=true
 return result
}
function addFloor(scene,renderer,car,slab,uneven,finish,ratio){
 const ao=footprint(renderer,car)
 const src=Reflector.ReflectorShader
 const shader={...src,vertexShader:'varying vec3 world;\n'+src.vertexShader.replace('vUv = textureMatrix','world=(modelMatrix*vec4(position,1.)).xyz;vUv = textureMatrix'),
 fragmentShader:`varying vec3 world;
 uniform sampler2D concrete,smallNormals,finish,occlusion;
 `+src.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',`
 vec2 p=world.xz;
 vec2 st=p/4.1;
 float d=texture2D(concrete,st).g;
 vec2 nm=texture2D(smallNormals,st).xy-.5;
 float r=texture2D(finish,st).r;
 vec2 v=abs(fract((p+vec2(1.5,1.1))/vec2(3.,3.8))-.5);
 vec2 fw=fwidth(p)/vec2(3.,3.8);
 float seam=max(1.-smoothstep(.00055,.0006+fw.x,v.x),1.-smoothstep(.0004,.0005+fw.y,v.y));
 float shade=texture2D(occlusion,clamp((p/8.)+.5,0.,1.)).r;
 float edge=1.-smoothstep(4.6,6.2,abs(p.x));
 float dusk=1.-smoothstep(9.2,12.4,abs(p.y));
 float roomAO=.65+.35*edge*dusk;
 float pools=.84+.16*cos(p.x*.82)+.086*cos(p.y*1.61+.25);
 float diffuse=(.142+d*.32)*(.61+.39*roomAO)*pools;
 vec2 ref=vUv.xy/vUv.w;
 vec3 reflected=vec3(0.);
 float radius=(.00055+.0037*r)*(1.-shade*.76);
 for(int i=0;i<12;i++){
   float a=float(i)*2.3999632;
   vec2 o=vec2(cos(a),sin(a)*2.5)*sqrt((float(i)+.3)/12.)*radius;
   reflected+=min(vec3(1.6),texture2D(tDiffuse,ref+nm*.006+o).rgb);
 }
 reflected/=12.;
 float fres=pow(1.-abs(normalize(cameraPosition-world).y),4.);
 float strength=(.24+.27*fres)*(.82+.18*r);
 vec3 coat=mix(vec3(.93,.967,1.01)*diffuse,reflected,strength);
 vec2 point=abs(p);
 float body=exp(-pow(point.x/.99,3.)-pow(point.y/2.18,4.));
 coat*=roomAO*(1.-shade*.87)*(1.-body*.35)*(1.-.26*seam);
 gl_FragColor = vec4(coat,1.);
 `)}
 const mirror=new Reflector(new T.PlaneGeometry(13,25),{shader,textureWidth:1024,textureHeight:Math.round(1024/ratio),clipBias:.00007,multisample:0})
 Object.assign(mirror.material.uniforms,{concrete:{value:slab},smallNormals:{value:uneven},finish:{value:finish},occlusion:{value:ao}})
 mirror.rotation.x=-pi/2;mirror.position.y=-.001;scene.add(mirror)
}

// Occlusion under the roof and along the steel flanges. A continuous falloff
// keeps the joint between the wall and the light strip visible at shallow angles.
function detailBuilding(m){
 if(!m.isMeshStandardMaterial)return
 const prior=m.onBeforeCompile
 m.customProgramCacheKey=()=>m.map?'masonry':'interior'
 m.onBeforeCompile=(s,r)=>{
  prior.call(m,s,r)
  s.vertexShader='varying vec3 surface;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surface=position;')
  s.fragmentShader='varying vec3 surface;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float fromPost=abs(fract(surface.z/3.+.5)-.5)*3.;
   float fromFloor=max(surface.y,0.);
   float fromRoof=abs(5.26-.106*surface.x-surface.y);
   float fromEnd=abs(11.90-abs(surface.z));
   float occlusion=1.-.51*exp(-fromPost*5.);
   occlusion*=1.-.65*exp(-fromFloor*4.6);
   occlusion*=1.-.5*exp(-fromRoof*3.9);
   occlusion*=1.-.28*exp(-fromEnd*7.5);
   float strip=exp(-abs(surface.y-1.634)*5.)*smoothstep(5.4,5.91,abs(surface.x))*(surface.x>0.&&((surface.z>0.&&surface.z<3.)||surface.z< -9.)?0.:1.);
   float pool=exp(-pow(abs(fromPost-1.5)*1.65,2.))*smoothstep(2.3,4.55,surface.y);
   float roof=smoothstep(3.8,5.6,surface.y);
   outgoingLight=outgoingLight*mix(.58,.98,roof)*occlusion*(.82+.27*fromPost*.52+.76*pool)+vec3(.133,.142,.16)*strip;
   #include <opaque_fragment>`)
 }
}
