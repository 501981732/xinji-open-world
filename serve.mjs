// Local/offline preview. The single-file build has no other HTTP assets.
import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
const index=new URL('dist/index.html',import.meta.url)
export async function serve(port=4173){
 if(!Number.isInteger(port)||port<0||port>65535)throw Error('端口应为 0 至 65535 之间的整数。')
 try{await stat(index)}catch{throw Error('找不到 dist/index.html，请先执行 npm run build。')}
 const server=createServer(async(req,res)=>{
  const send=code=>{res.writeHead(code);res.end()}
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return send(405)}
  const file=req.url.split('?')[0]
  if(file==='/favicon.ico')return send(204)
  if(file!=='/index.html'&&file!=='/')return send(404)
  try{
   const entry=await stat(index)
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':entry.size,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
   if(req.method==='HEAD')return res.end()
   const stream=createReadStream(index)
   stream.on('error',()=>res.destroy())
   res.on('close',()=>stream.destroy())
   stream.pipe(res)
  }catch{if(!res.headersSent)send(503);else res.destroy()}
 })
 const listen=async p=>{server.listen(p,'127.0.0.1');await once(server,'listening')}
 try{await listen(port)}catch(err){
  if(!port||err.code!=='EADDRINUSE')throw err
  await listen(0)
 }
 return server
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const server=await serve(Number(process.argv[2]??process.env.PORT??4173))
 console.log('归途 · 辛集   http://127.0.0.1:'+server.address().port+'/')
 console.log('按 Ctrl + C 结束本机预览')
}
