// WCM stock 8439397. All fittings are in metres in the original model's frame.
import * as T from 'three'
import {base,paint,std,glazing,plate,interior,mesh,canvas,PI} from './details.js'

// Keep the drilled rotors but remove the ten-spoke wheel faces and 4S reflector.
function maskTriangles(obj,keep){
 const g=obj.geometry,idx=g.index,vertices=g.attributes.position,indices=[]
 const v=new T.Vector3(),a=new T.Vector3()
 for(let i=0;i<idx.count;i+=3){
  v.set(0,0,0)
  for(let j=0;j<3;j++)v.add(a.fromBufferAttribute(vertices,idx.getX(i+j)).applyMatrix4(obj.matrixWorld))
  v.multiplyScalar(1/3)
  if(keep(v))indices.push(idx.getX(i),idx.getX(i+1),idx.getX(i+2))
 }
 g.setIndex(indices)
}
function wheel(car,side,front,crest){
 const group=new T.Group()
 group.name=(front?'Front':'Rear')+' five spoke Carrera wheel'
 group.position.set(front?(side>0?.8497:-.8576):side*.8803,.32825,front?(side>0?1.2721:1.1235):-1.2432)
 if(front){
  const pivot=new T.Vector3(side*.744,.32825,side>0?1.233:1.163)
  group.position.sub(pivot).applyAxisAngle(new T.Vector3(0,1,0),.273).add(pivot)
 }
 group.rotation.y=side*PI/2-(front?PI/9-.273:0)
 car.add(group)
 const silver=std(0xa8a9ab,.69,.31),inside=std(0x28292b,.52,.43),dark=std(0x121317,.24,.42)
 const turn=(name,points,material)=>{
  const g=new T.LatheGeometry(points.map(([r,z])=>new T.Vector2(r,z)),88)
  g.rotateX(PI/2)
  material.side=T.DoubleSide
  mesh(group,name,g,material)
 }
 turn('Inner rim',[[.233,-.228],[.242,-.215],[.239,-.153],[.225,-.115],[.225,-.092],[.23,-.062],[.233,-.03],[.235,-.008]],inside)
 turn('Diamond cut lip',[[.235,-.015],[.237,-.002],[.242,.002],[.252,.003],[.255,.001],[.257,-.001],[.26,.001],[.264,-.002],[.268,-.013],[.265,-.06]],silver)
 turn('Hub',[[0,-.094],[.082,-.094],[.096,-.081],[.096,-.064],[.084,-.057],[.047,-.05],[.038,-.05],[0,-.051]],silver)
 // Rounded loft. Each section follows the rise from the inset cap to the lip.
 const sections=[
  [.051,.038,-.051],[.064,.034,-.047],[.083,.031,-.037],[.105,.029,-.027],
  [.147,.027,-.014],[.187,.026,-.006],[.207,.026,-.0035],[.219,.028,-.002],
  [.226,.032,-.001],[.232,.039,-.0003],[.237,.047,.0003],[.242,.055,.0005]
 ]
 const xyz=[],tris=[]
 for(let k=0;k<sections.length;k++){
  const [r,w,z]=sections[k]
  const profile=[[-w,-.028],[-w,-.014],[-w+.001,-.009],[-w+.004,-.004],[-w+.008,-.001],[-w+.013,0],[0,.0008],[w-.013,0],[w-.008,-.001],[w-.004,-.004],[w-.001,-.009],[w,-.014],[w,-.028],[w-.005,-.034],[.0,-.035],[-w+.005,-.034]]
  const count=profile.length
  for(let j=0;j<count;j++){
    const [x,dz]=profile[j]
    xyz.push(x,Math.sqrt(r*r-x*x*.44),z+dz)
    const a=k*count+j,b=k*count+(j+1)%count
    if(k>0)tris.push(a-count,b-count,b,a-count,b,a)
  }
 }
 const spoke=new T.BufferGeometry()
 spoke.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 spoke.setIndex(tris);spoke.computeVertexNormals()
 const lug=new T.CylinderGeometry(.009,.0095,.009,6).rotateX(PI/2)
 const recess=new T.CylinderGeometry(.015,.012,.005,28).rotateX(PI/2)
 const stud=std(0x505154,.85,.28)
 for(let k=0;k<5;k++){
  const theta=k*2*PI/5+(front?.21:.08),bolt=theta+PI/5
  mesh(group,'Silver spoke',spoke,silver).rotation.z=theta
  const x=-Math.sin(bolt)*.064,y=Math.cos(bolt)*.064
  mesh(group,'Lug seat',recess,dark,x,y,-.049)
  mesh(group,'Bolt',lug,stud,x,y,-.045)
 }
 mesh(group,'Hub lip',new T.TorusGeometry(.036,.002,8,44),dark,0,0,-.049)
 mesh(group,'Centre cap',new T.CircleGeometry(.034,48),std(0x08080a),0,0,-.048)
 if(crest){
  const g=crest.geometry.clone()
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(crest.matrixWorld)
   p.setXYZ(i,-v.x*.49,(1.945-v.z)*.51,0)
  }
  g.computeVertexNormals()
  const cm=crest.material.clone()
  cm.side=T.DoubleSide;cm.metalness=.25;cm.roughness=.42
  mesh(group,'Porsche shield',g,cm,0,0,-.047)
 }
}

async function doorScript(car,source){
 // Project only the lettering ink from the dealer's detail photograph.
 const photo=await new T.ImageLoader().loadAsync('./studio/porsche/door-reference.jpg')
 const map=canvas(856,112,(ctx,w,h)=>{
  ctx.setTransform(2,.371,0,2,-788,-1116)
  ctx.drawImage(photo,0,0)
  const img=ctx.getImageData(0,0,w,h)
  for(let i=0;i<img.data.length;i+=4){
   const v=img.data[i]
   img.data[i+3]=Math.min(255,Math.max(0,Math.round((156-v)*2.5)))*img.data[i+3]/255
   img.data[i]=img.data[i+1]=img.data[i+2]=20
  }
  ctx.putImageData(img,0,0)
 })
 const ink=std(0xffffff,.05,.45,{map,transparent:true,alphaTest:.28,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-1})
 const panels=[]
 source.traverse(o=>{if(o.isMesh&&o.material.name==='paint')panels.push(o)})
 for(const side of [-1,1]){
  const g=new T.PlaneGeometry(.351,.046,13,2),p=g.attributes.position
  const ray=new T.Raycaster()
  for(let i=0;i<p.count;i++){
   const v=new T.Vector3(side*1.24,.307+p.getY(i),.381-side*p.getX(i))
   ray.set(v,new T.Vector3(-side,0,0))
   const hit=ray.intersectObjects(panels,false)[0]
   p.setXYZ(i,(hit?.point.x||side*.824)+.001*side,v.y,v.z)
  }
  g.computeVertexNormals()
  mesh(car,'911 Carrera S door script',g,ink)
 }
}

export async function loadCar(){
 const {car,source}=await base('porsche','carrera-4s')
 car.name='Porsche 911 Carrera S | RF13 DZO'
 const body=paint(0xe0e2e2,.225,.279),cab=glazing(.645),red=std(0xa8040d,.31,.285),trim=std(0x111214,.08,.43)
 const del=[],fittings=[]
 function separate(obj,name,test,material){
  const part=obj.clone(false)
  part.name=name;part.geometry=obj.geometry.clone();part.material=material
  maskTriangles(part,test)
  maskTriangles(obj,v=>!test(v))
  fittings.push([obj.parent,part]);return part
 }
 const grille=canvas(128,128,(ctx,w,h)=>{
   ctx.fillStyle='#030405';ctx.fillRect(0,0,w,h)
   ctx.lineWidth=3;ctx.strokeStyle='#26272a'
   for(let k=-128;k<256;k+=32){
    ctx.beginPath();ctx.moveTo(k,0);ctx.lineTo(k+128,128)
    ctx.moveTo(k,0);ctx.lineTo(k-128,128);ctx.stroke()
   }
 })
 grille.wrapS=grille.wrapT=T.RepeatWrapping
 function grilleMaterial(obj){
   const g=obj.geometry,p=g.attributes.position,uv=new T.Float32BufferAttribute(new Float32Array(p.count*2),2)
   const v=new T.Vector3()
   for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld)
     uv.setXY(i,v.x/.0625,v.y/.0625)
   }
   g.setAttribute('uv',uv)
   obj.material=new T.MeshPhysicalMaterial({map:grille,specularIntensity:.035,roughness:.76,envMapIntensity:.5})
 }
 const shield=source.getObjectByName('boot007_0')
 source.traverse(obj=>{
  if(!obj.isMesh)return
  const mat=obj.material,key=mat.name,n=obj.name
  if(key==='coat'||key==='license'||/Cylinder00[01]_1/.test(n)||n==='boot003_0'){del.push(obj);return}
  if(key==='paint') obj.material=body
  if(key==='glass')obj.material=glazing(.268)
  if(key==='window')obj.material=cab
  if(key==='plastic')obj.material=trim
  // The reference car uses black intake vanes and black quad outlets.
  if(n==='boot010_0'){
   grilleMaterial(separate(obj,'Centre diamond mesh',v=>v.z>1.935&&v.y>.215&&v.y<.379&&Math.abs(v.x)<.304,trim))
   separate(obj,'Satin black intake vanes',v=>v.z>1.86&&v.y>.226&&v.y<.39,new T.MeshPhysicalMaterial({color:0x101115,specularIntensity:.16,roughness:.48,envMapIntensity:.41}))
  }
  if(n==='boot009_0')separate(obj,'Black exhaust finish',v=>v.z< -1.91&&v.y<.34,std(0x171617,.65,.37,{envMapIntensity:.63}))
  if(n==='boot_0')grilleMaterial(separate(obj,'Flank grille mesh',v=>v.z>1.5,trim))
  if(key==='Material.001')obj.material=red
  if(key==='rubber'){mat.metalness=.018;mat.roughness=.655;mat.roughnessMap=null;mat.metalnessMap=null;mat.color.setHex(0x18191a)}
  if(key==='tex_shiny'){mat.metalness=.25;mat.roughness=.277;mat.alphaTest=.14}
  if(n==='Plane001_0')maskTriangles(obj,v=>v.y<.719||Math.abs(v.x)>.399)
  if(/^Cylinder00[01]_0/.test(n))obj.material=std(0x5d5d5c,.63,.45)
  if(n==='Cylinder000_0')maskTriangles(obj,v=>Math.abs(v.x)<.776)
  if(n==='Cylinder001_0')maskTriangles(obj,v=>{
   const side=Math.sign(v.x)
   return side*((v.x+.004)*Math.cos(PI/9)+(v.z-1.198)*Math.sin(PI/9))<.759
  })
  if(n.startsWith('Cylinder001_')){
   const g=obj.geometry,p=g.attributes.position,N=g.attributes.normal
   const orient=new T.Vector3(Math.cos(PI/9),0,Math.sin(PI/9)),up=new T.Vector3(0,1,0)
   const inv=obj.matrixWorld.clone().invert()
   const pos=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
   const normals=new T.Float32BufferAttribute(new Float32Array(p.count*3),3)
   for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld)
    const normal=new T.Vector3().fromBufferAttribute(N,i).transformDirection(obj.matrixWorld)
    const pivot=new T.Vector3(v.x>0?.744:-.744,.32825,v.x>0?1.233:1.163)
    if(n==='Cylinder001_3'){
     v.sub(pivot).applyAxisAngle(orient,PI).add(pivot)
     normal.applyAxisAngle(orient,PI)
    }
    v.sub(pivot).applyAxisAngle(up,.273).add(pivot).applyMatrix4(inv)
    normal.applyAxisAngle(up,.273).transformDirection(inv)
    pos.setXYZ(i,v.x,v.y,v.z)
    normals.setXYZ(i,normal.x,normal.y,normal.z)
   }
   g.setAttribute('position',pos);g.setAttribute('normal',normals)
   g.computeBoundingSphere();g.computeBoundingBox()
  }
 })
 for(const obj of del)obj.removeFromParent()
 for(const [parent,part] of fittings)parent.add(part)
 plate(car,'RF13 DZO',true,.374,2.171,-.08)
 plate(car,'RF13 DZO',false,.456,-2.169,-.104)
 for(const side of [-1,1])for(const front of [true,false])wheel(car,side,front,shield)
 interior(car,false)
 await doorScript(car,source)
 const wordmark=canvas(1520,100,(c,w,h)=>{
  c.font='bold 97px Arial';c.textBaseline='middle';c.textAlign='center';c.fillStyle='#17191a'
  for(let i=0;i<7;i++){c.save();c.translate(111+i*216,56);c.scale(2.08,.78);c.fillText('PORSCHE'[i],0,0,85);c.restore()}
 })
 const g=new T.PlaneGeometry(.577,.035,24,1)
 const p=g.attributes.position, caster=new T.Raycaster()
 const panels=[]
 source.traverse(o=>{if(o.isMesh&&o.material===body)panels.push(o)})
 for(let i=0;i<p.count;i++){
  const v=new T.Vector3(-p.getX(i),.695+p.getY(i),-2.44)
  caster.set(v,new T.Vector3(0,0,1))
  const hit=caster.intersectObjects(panels,false)[0]
  p.setXYZ(i,v.x,v.y,(hit?.point.z||-2.158)-.0015)
 }
 g.computeVertexNormals()
 mesh(car,'Porsche decklid lettering',g,std(0xffffff,.12,.34,{map:wordmark,alphaTest:.4}))
 return car
}
