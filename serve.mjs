import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
const dist=resolve('dist')
const mime={'.glb':'model/gltf-binary','.txt':'text/plain; charset=utf-8','.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'}
const port=Number(process.env.PORT||4317)
createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const file=resolve(dist,'.'+(pathname==='/'?'/index.html':pathname))
    if(!file.startsWith(dist+sep))throw Error()
    const contents=await readFile(file)
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-cache'})
    res.end(contents)
  }catch{res.writeHead(404);res.end('File unavailable')}
}).listen(port,'127.0.0.1',()=>console.log('Local http://127.0.0.1:'+port+'/'))
