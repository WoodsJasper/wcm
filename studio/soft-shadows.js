// The cars are stationary. Sample visibility from a sphere of distant points
// once, then reuse the depth atlas for every frame including floor reflections.
import * as T from 'three'
export function soften(renderer,car){
 const viewport=renderer.getViewport(new T.Vector4())
 const n=6, tile=832, count=n*n, size=n*tile
 const target=new T.WebGLRenderTarget(size,size,{format:T.RedFormat,depthTexture:new T.DepthTexture(size,size,T.UnsignedIntType)})
 const atlas=target.depthTexture
 atlas.compareFunction=T.LessEqualCompare
 atlas.magFilter=T.LinearFilter
 atlas.minFilter=T.LinearFilter
 const axis=new T.Vector3(0,.91,0), camera=new T.OrthographicCamera(-3,3,3,-3,.1,7.1)
 const world=new T.Scene(),parent=car.parent,transmissive=[],materials=new Set(),matrices=[],rays=[]
 world.add(car)
 car.traverse(node=>{
   if(!node.isMesh||!node.visible)return
   const set=Array.isArray(node.material)?node.material:[node.material]
   if(set.every(m=>m.transparent||m.isMeshBasicMaterial)){
     node.visible=false;transmissive.push(node)
   }else for(const m of set)if(m.isMeshStandardMaterial)materials.add(m)
 })
 world.overrideMaterial=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 renderer.setRenderTarget(target);renderer.clear()
 const auto=renderer.autoClear;renderer.autoClear=false
 for(let i=0;i<count;i++){
   const y=(i+.5)*2/count-1, r=Math.sqrt(1-y*y)
   const dir=new T.Vector3(r*Math.cos(i*2.39996323),y,r*Math.sin(i*2.39996323))
   camera.position.copy(dir).multiplyScalar(3.58).add(axis)
   camera.lookAt(axis);camera.updateMatrixWorld()
   const m=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   matrices.push(m);rays.push(dir)
   renderer.setViewport(tile*(i%n),tile*Math.floor(i/n),tile,tile)
   renderer.render(world,camera)
 }
 renderer.autoClear=auto;renderer.setRenderTarget(null);renderer.setViewport(viewport)
 parent.add(car);transmissive.forEach(mesh=>mesh.visible=true)
 world.overrideMaterial.dispose()
 for(const m of materials){
   const original=m.onBeforeCompile
   const key=m.customProgramCacheKey()
   m.customProgramCacheKey=()=>key+'-sphere'
   m.onBeforeCompile=(s,r)=>{
    original.call(m,s,r)
    Object.assign(s.uniforms,{occlusionAtlas:{value:atlas},sun:{value:rays},lightMatrix:{value:matrices}})
    s.vertexShader='varying vec3 studioPoint;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n studioPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
    s.fragmentShader=`
    varying vec3 studioPoint;
    uniform highp sampler2DShadow occlusionAtlas;
    uniform vec3 sun[${count}];
    uniform mat4 lightMatrix[${count}];
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    vec4 point=vec4(studioPoint+wn*.0043,1.);
    float visible=0., totalEnergy=.00001;
    for(int sampleIndex=0;sampleIndex<${count};sampleIndex++){
      vec3 ray=sun[sampleIndex];
      float angle=max(0.,dot(ray,wn));
      float energy=angle*(.74+.47*ray.y);
      if(angle>.001){
        vec3 p=(lightMatrix[sampleIndex]*point).xyz*.5+.5;
        vec2 offset=vec2(float(sampleIndex%${n}),float(sampleIndex/${n}));
        vec2 uvAtlas=(p.xy+offset)/${n}.;
        float v=texture(occlusionAtlas,vec3(uvAtlas,p.z-.00031));
        visible+=v*energy;
      }
      totalEnergy+=energy;
    }
    float ambient=clamp(visible/totalEnergy,0.,1.);
    float bounce=smoothstep(.01,.55,studioPoint.y);
    float edgeShade=1.-.29*clamp(-wn.y,0.,1.)-.135*(1.-bounce);
    // Falloff between the lower walls, bright light rails and the banks of ceiling lamps.
    float horizon=smoothstep(.07,1.07,studioPoint.y);
    vec3 lowerWall=vec3(.68,.72,.77);
    vec3 overhead=vec3(1.02,1.015,1.);
    vec3 spill=mix(lowerWall,overhead,horizon);
    vec3 reflected=reflect(-normalize(cameraPosition-studioPoint),wn);
    float whiteBand=smoothstep(.06,.19,reflected.y)*(1.-smoothstep(.2,.48,reflected.y));
    float darkBand=smoothstep(-.52,-.12,reflected.y)*(1.-smoothstep(-.13,.08,reflected.y));
    float lightRail=1.+whiteBand*.117-darkBand*.11;
    outgoingLight*=mix(.16,1.,pow(ambient,1.26))*edgeShade*spill*lightRail;
    #include <opaque_fragment>`)
   }
   m.needsUpdate=true
 }
}
