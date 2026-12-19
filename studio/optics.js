import * as T from 'three'
// An offline, multi-sampled linear pass. Use actual camera depth for focus roll-off,
// a soft halo on bright bulbs and restrained contrast at the sides of the frame.
export function makeLens(renderer,scene,camera,w,h){
 const target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType),samples:4,type:T.HalfFloatType})
 const material=new T.ShaderMaterial({
  uniforms:{picture:{value:target.texture},distances:{value:target.depthTexture},focus:{value:4.6},ratio:{value:w/h}},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   uniform sampler2D picture,distances;uniform float focus,ratio;
   varying vec2 st;
   float depth(vec2 u){float z=texture2D(distances,u).r;return (65.*.06)/(65.-z*(65.-.06));}
   void main(){
     float z=depth(st);
     vec3 c=texture2D(picture,st).rgb;
     float coc=smoothstep(focus+1.35,focus+7.2,z)*.005+(1.-smoothstep(1.4,2.9,z))*.002;
     vec2 aspt=vec2(1./ratio,1.);
     vec3 bloom=vec3(0.);
     float count=1.;
     for(int j=0;j<24;j++){
       float ang=float(j)*2.39996;
       float t=(float(j)+.5)/24.;
       vec2 ring=vec2(cos(ang),sin(ang))*aspt;
       if(coc>.0001){
         vec2 p=st+ring*sqrt(t)*coc;
         float weight=smoothstep(-.85,-.2,depth(p)-z);
         c+=texture2D(picture,p).rgb*weight;count+=weight;
       }
       vec3 v=texture2D(picture,st+ring*(.001+t*t*.021)).rgb;
       bloom+=max(v-vec3(1.75),vec3(0.))*(1.-t);
     }
     c/=count;
     c+=bloom*.0067;
     vec2 centred=(st-.5)*2.;
     c*=1.02-.17*dot(centred,centred);
     c*=vec3(.974,.994,1.026);
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     gl_FragColor.rgb+=.0042*exp(-gl_FragColor.rgb*11.);
     #include <colorspace_fragment>
   }`
 })
 const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return focus=>{
   material.uniforms.focus.value=focus
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   renderer.setRenderTarget(null);renderer.render(screen,ortho)
 }
}
