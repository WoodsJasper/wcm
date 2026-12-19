import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
const dist=resolve('dist')
const mime={'.mp4':'video/mp4','.txt':'text/plain; charset=utf-8','.js':'text/javascript','.css':'text/css','.html':'text/html','.woff2':'font/woff2','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png'}
const port=Number(process.env.PORT||4317)
createServer(async(req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    let file=resolve(dist,'.'+pathname)
    if(file===dist || file.startsWith(dist+sep)&&!extname(file))file=resolve(file,'index.html')
    if(!file.startsWith(dist+sep))throw Error()
    const info=await stat(file)
    if(!info.isFile())throw Error()
    const {size}=info, headers={'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-cache','Accept-Ranges':'bytes'}
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
    let start=0,end=size-1
    if(range){
      start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
      if(range[2]&&range[1])end=Math.min(end,Number(range[2]))
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return}
      headers['Content-Range']='bytes '+start+'-'+end+'/'+size
    }
    res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1})
    if(req.method==='HEAD'||!size)return res.end()
    const stream=createReadStream(file,{start,end})
    res.on('close',()=>stream.destroy())
    stream.on('error',()=>res.destroy()).pipe(res)
  }catch{res.writeHead(404,{'Content-Type':'text/html;charset=utf-8'});const page=createReadStream(resolve(dist,'404.html'));page.on('error',()=>res.end('Page not found')).pipe(res)}
}).listen(port,'127.0.0.1',()=>console.log('Local http://127.0.0.1:'+port+'/'))
