import {chromium} from 'playwright'
import {build} from 'esbuild'
import fs from 'node:fs'
import {resolve,extname} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
const names={porsche:8439397,peugeot:7921047,golf:8430836,defender:8361107}
const [mode='test',...list]=process.argv.slice(2)
const output='work/director'
for(const d of [output,'public/films','Deliverables/3D models'])fs.mkdirSync(d,{recursive:true})
const ff=process.env.FFMPEG||'ffmpeg'
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:process.platform==='darwin'?['--use-angle=metal','--disable-background-timer-throttling']:[]})
const mime={'.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.glb':'model/gltf-binary','.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml'}
async function produce(name){
 if(!(name in names))throw new Error(name)
 const portrait=mode==='portrait'||mode==='phoneTest'
 const start=Date.now(),id=names[name]+(portrait?'-phone':'')
 const w=Number(process.env.WIDTH)||(portrait?864:mode==='film'?1728:960),h=portrait?w*1.5:Math.round(w*5/8)
 const js=(await build({entryPoints:['studio/director.js'],alias:{vehicle:resolve('studio/'+name+'/car.js')},bundle:true,write:false,format:'iife'})).outputFiles[0].text
 const p=await b.newPage({viewport:{width:w,height:h}})
 p.on('console',v=>{if(v.type()!=='warning')console.log(v.text().slice(0,650))})
 p.on('pageerror',e=>console.error(e))
 await p.route('**/*',async route=>{
  const {pathname}=new URL(route.request().url())
  if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>'+name+'</title><body style="margin:0"><canvas width="'+w+'" height="'+h+'"></canvas></body>'})
  const file=resolve('.'+decodeURIComponent(pathname))
  if(!file.startsWith(process.cwd()+'/')||!fs.existsSync(file)){console.log('missing',pathname);return route.abort()}
  await route.fulfill({path:file,contentType:mime[extname(file)]||'application/octet-stream'})
 })
 await p.goto('http://localhost/')
 await p.addScriptTag({content:js})
 await p.waitForFunction(()=>window.grab||window.fail,null,{timeout:65000})
 const err=await p.evaluate(()=>window.fail);if(err)throw Error(err)
 const snap=async(t)=>Buffer.from(await p.evaluate(t=>window.grab(t),t),'base64')
 if(mode==='film'||mode==='export'){
 const data=await p.evaluate(()=>window.glb())
 fs.writeFileSync('Deliverables/3D models/'+id+'-'+name+'.glb',Buffer.from(data,'base64'))
 console.log(name,'exported',Math.round(data.length*.75/1e5)/10,'MB')
 }
 if(mode==='test'||mode==='phoneTest'){
  for(let i=0;i<8;i++)fs.writeFileSync(output+'/'+name+(portrait?'-phone-':'-')+i+'.jpg',await snap(i/8))
 }else if(mode==='film'||mode==='portrait'){
  const fps=Number(process.env.FPS||30),frames=Number(process.env.SECONDS_FILM||28)*fps
  const path=output+'/'+id+'.mp4'
  const enc=spawn(ff,['-y','-nostdin','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-profile:v','high','-crf','17','-maxrate',portrait?'1690k':'3440k','-bufsize',portrait?'2870k':'6280k','-g',String(fps*2),'-preset','fast','-threads','5','-pix_fmt','yuv420p','-movflags','+faststart','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-vf','scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709',path],{stdio:['pipe','ignore','inherit']})
  const closed=once(enc,'close')
  for(let i=0;i<frames;i++){
   const data=await snap(i/frames)
   if(!portrait&&i%Math.ceil(frames/8)===0){console.log(name,i,Math.round((Date.now()-start)/1000),'s');fs.writeFileSync(output+'/'+name+'-'+i+'.jpg',data)}
   if(!i)fs.writeFileSync('public/films/'+id+'.jpg',data)
   if(!enc.stdin.write(data))await once(enc.stdin,'drain')
  }
  enc.stdin.end();const [status]=await closed;if(status!==0)throw Error('Encoding failed')
  fs.copyFileSync(path,'public/films/'+id+'.mp4')
 }
 await p.close();console.log(name,'complete',(Date.now()-start)/1e3,'s')
}
try{for(const name of list.length?list:Object.keys(names))await produce(name)}finally{await b.close()}
