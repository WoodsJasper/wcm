import fs from'node:fs'
import {chromium}from'playwright'
import{spawn}from'node:child_process'
import{once}from'node:events'
import{build}from'esbuild'
const fps=24,width=1440,height=810
const ff=process.env.FFMPEG||'ffmpeg'
fs.mkdirSync('Deliverables',{recursive:true})
const code=fs.readFileSync('src/stage.js','utf8').replace('return {change,advance:',`return {capture:async(c,f,u)=>{
run=false;full=true;current=c
const o=await fetchShot(c,sequence[f])
if(o!==active){if(active)scene.remove(active.rig);active=o;scene.add(active.rig)}
frame=f;elapsed=shotsLength[f]*u;manual=0;draw()
},change,advance:`)
const entry=`
import{createStage}from'./stage.js'
import{stock}from'./stock.js'
const canvas=document.querySelector('canvas')
const e=createStage(canvas,{ready:()=>{},fail:()=>{},onShot:()=>{}})
const render=document.createElement('canvas');render.width=${width};render.height=${height}
const ctx=render.getContext('2d')
const fade=ctx.createLinearGradient(0,0,0,${height})
for(const [t,c] of [[0,'#07090e89'],[.27,'#0000'],[.61,'#0000'],[1,'#0a0c10d9']])fade.addColorStop(t,c)
window.snap=async(id,frame,t)=>{
 const car=stock.find(c=>c.id===id)
 await e.capture(car,frame,t)
 const w=render.width,h=render.height
 ctx.drawImage(canvas,0,0,w,h);ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
 ctx.fillStyle='#ffffff';ctx.font='bold italic 34px Arial';ctx.letterSpacing='-2px';ctx.fillText('WCM',49,58)
 ctx.font='600 14px "DM Sans Variable"';ctx.letterSpacing='3px';ctx.fillText('WEST COAST MOTORS',149,54)
 ctx.textAlign='right';ctx.fillText('DALRY   /   SCOTLAND',w-54,54);ctx.textAlign='left'
 ctx.fillStyle='#f13067';ctx.fillRect(52,h-95,4,50)
 ctx.fillStyle='#fff';ctx.letterSpacing='2px';ctx.font='bold 15px "DM Sans Variable"';ctx.fillText(car.make.toUpperCase()+'   /   '+car.year,73,h-84)
 ctx.font='500 38px "DM Sans Variable"';ctx.letterSpacing='-1px';ctx.fillText(car.model,72,h-44)
 return render.toDataURL('image/jpeg',.936).split(',')[1]
}
`
const js=(await build({stdin:{contents:entry,resolveDir:process.cwd()+'/src'},plugins:[{name:'capture',setup(b){b.onLoad({filter:/stage\.js$/},()=>({contents:code,loader:'js'}))}}],bundle:true,write:false})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome',args:process.platform==='darwin'?['--use-angle=metal']:[]})
try{
const p=await b.newPage({viewport:{width,height}})
p.on('pageerror',err=>console.log(err.message))
await p.route('**/render',r=>r.fulfill({contentType:'text/html',body:'<html><head><link rel="stylesheet" href="./showroom.css"></head><body><canvas style="width:100%;height:100%"></canvas></body></html>'}))
await p.goto('http://127.0.0.1:4317/render');await p.addScriptTag({content:js})
await p.evaluate(async()=>{await document.fonts.load('500 38px "DM Sans Variable"');await window.snap('8439397',0,0)})
await p.waitForTimeout(750)
const enc=spawn(ff,['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-an','-c:v','libx264','-crf','18','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart','Deliverables/West Coast Motors - Showroom film.mp4'],{stdio:['pipe','ignore','inherit']})
const closed=once(enc,'close')
const sequence=[['8439397',[[0,75],[1,47],[3,44],[6,39],[5,52]]],['8430836',[[0,60],[3,37],[4,43],[1,53]]],['8361107',[[0,62],[6,42],[5,52],[4,47]]],['7921047',[[0,70],[3,58],[4,54],[6,39],[1,56],[5,61]]]]
for(const [id,frames]of sequence){
 for(const [f,count]of frames){
  for(let i=0;i<count;i++){
   const base=await p.evaluate(([id,f,u])=>window.snap(id,f,u),[id,f,i/count])
   const bytes=Buffer.from(base,'base64')
   if(!enc.stdin.write(bytes))await once(enc.stdin,'drain')
  }
  console.log(id,f,Date.now())
 }
}
enc.stdin.end();const [status]=await closed;if(status!==0)throw Error('Video encoding failed');console.log('Film saved in Deliverables')
}finally{await b.close()}
