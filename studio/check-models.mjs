// Import each standalone delivery in a clean viewer with no access to the studio.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { resolve } from 'node:path'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const folder=resolve('Deliverables/3D models')
const glbs=readdirSync(folder).filter(f=>f.endsWith('.glb'))
assert.equal(glbs.length,4)
const js=(await build({stdin:{contents:`
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 import * as T from 'three'
 window.inspect=async url=>{
   const {scene}=await new GLTFLoader().loadAsync(url)
   let meshes=0,triangles=0
   const textures=new Set()
   scene.traverse(node=>{
     if(!node.isMesh)return
     meshes++
     const geo=node.geometry
     const attr=geo.attributes.position
     if(!attr?.count||!attr.array.every(Number.isFinite))throw Error('Invalid position data')
     triangles+=(geo.index||attr).count/3
     for(const m of [node.material].flat())for(const map of Object.values(m)){
       if(map?.isTexture){
         if(!map.image?.width)throw Error('Missing image')
         textures.add(map)
       }
     }
   })
   const box=new T.Box3().setFromObject(scene,true)
   return {meshes,triangles,textures:textures.size,dimensions:box.getSize(new T.Vector3()).toArray().map(v=>Number(v.toFixed(3))),floor:box.min.y}
 }
 `,resolveDir:process.cwd()},bundle:true,format:'iife',write:false})).outputFiles[0].text
const b=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome'})
try{
 for(const file of glbs){
  const p=await b.newPage()
  await p.route('**/*',route=>{
   const path=new URL(route.request().url()).pathname
   if(path==='/')return route.fulfill({body:'<!doctype html><title>Model inspection</title>',contentType:'text/html'})
   if(path==='/model.glb')return route.fulfill({path:resolve(folder,file),contentType:'model/gltf-binary'})
   return route.abort()
  })
  await p.goto('http://localhost/')
  await p.addScriptTag({content:js})
  const info=await p.evaluate(()=>window.inspect('/model.glb'))
  console.log(file,info)
  assert(info.meshes>1&&info.triangles>10000&&info.textures&&Math.abs(info.floor)<.01)
  const [w,h,l]=info.dimensions
  assert(w>1.5&&w<2.5&&h>1.15&&h<2.25&&l>3.65&&l<5.3)
  await p.close()
 }
}finally{await b.close()}
