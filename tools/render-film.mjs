// Render the game's own camera path at a fixed time step and mix its score
// offline. Use only a newly launched, network-isolated Chromium profile.
import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath,pathToFileURL} from 'node:url'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {filmLength,cut,REEL} from '../src/movie.js'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const ff=process.env.FFMPEG_PATH||'ffmpeg'
const flags=process.argv.slice(2)
assert(flags.every(k=>['--check','--1080p'].includes(k)),'Use --check and/or --1080p')
const check=flags.includes('--check'),full=flags.includes('--1080p')
const w=full?1920:1280,h=full?1080:720,fps=check?2:30,story=filmLength,credits=5
assert.equal(cut,5);assert.equal(story,90)
const name=h+'p'+(check?'-check':'')
const dir='.cache/film/'+name+'/'
const prefix=dir+'scene-',audio=dir+'score.pcm',image=dir+'game.mp4'
const dest='dist/辛集的一天-'+name+'.mp4'
const errors=[]
await fs.mkdir(dir,{recursive:true})
await fs.access('dist/index.html')
try{execFileSync(ff,['-version'],{stdio:'ignore'})}
catch{throw Error('需要可执行的 FFmpeg。请将 FFMPEG_PATH 指向包含 libx264 的版本。')}
const bin=process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'}
const args=['--enable-webgl','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling']
if(process.platform==='darwin')args.push('--use-angle=metal')
const browser=await chromium.launch({...bin,headless:true,args})
const begin=Date.now()
try{
 const page=await browser.newPage({viewport:{width:w,height:h}})
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))errors.push(m.text().slice(0,200))})
 await page.route(/^https?:/,req=>{errors.push('Unexpected network request');return req.abort()})
 await page.goto(pathToFileURL('dist/index.html').href+'#test')
 await page.locator('#boot').waitFor({state:'hidden',timeout:40000})
 await page.evaluate(()=>{__game.save=()=>{};__game.suspended=true;__game.open('pause')})
 await page.locator('button[data-act="screenFilm"]:visible').first().click()
 await page.evaluate(()=>{__game.suspended=true;const g=__game;g.sky.finder.pause();g.env.setQuality('high');g.env.time=68.46;g.traffic.clear()})
 const score=await build({entryPoints:['src/score.js'],bundle:true,format:'iife',globalName:'XinjiScore',write:false})
 await page.addScriptTag({content:score.outputFiles[0].text})
 const rate=48000
 const peak=await page.evaluate(async ({story,rate})=>{
  const ctx=new OfflineAudioContext(2,rate*story,rate),vol=ctx.createDynamicsCompressor()
  vol.threshold.value=-14;vol.knee.value=11;vol.attack.value=.021;vol.release.value=.28;vol.ratio.value=3.1
  vol.connect(ctx.destination)
  XinjiScore.soundtrack(ctx,vol)(0,story,0)
  const data=await ctx.startRendering(),L=data.getChannelData(0),R=data.getChannelData(1)
  const pcm=window.reelAudio=new Int16Array(L.length*2)
  let peak=0,amps=0,left=0,right=0
  for(let i=0;i<L.length;i++){peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));amps+=Math.abs(L[i]);left+=L[i]*L[i];right+=R[i]*R[i]}
  const gain=30383/peak
  for(let i=0;i<L.length;i++){pcm[i*2]=Math.round(L[i]*gain);pcm[i*2+1]=Math.round(R[i]*gain)}
  return {peak,average:amps/L.length,gain,left:Math.sqrt(left/L.length),right:Math.sqrt(right/L.length)}
 },{story,rate})
 console.log('sound',peak);assert.ok(peak.peak>.042&&peak.average>.014)
 await fs.writeFile(audio,Buffer.alloc(0))
 for(let i=0;i<story;i+=6){
  const b=await page.evaluate(({i,rate})=>{
   const data=new Uint8Array(reelAudio.buffer,i*rate*4,6*rate*4)
   if(data.toBase64)return data.toBase64()
   let bin='';for(let j=0;j<data.length;j+=32768)bin+=String.fromCharCode(...data.subarray(j,j+32768))
   return btoa(bin)
  },{i,rate})
  await fs.appendFile(audio,Buffer.from(b,'base64'))
 }
 const dims=await page.evaluate(({w,h,fps,full,story,credits})=>{
  window.reelAudio=null
  const d=document.createElement('canvas');d.width=w;d.height=h
  const c=d.getContext('2d',{alpha:false}),g=__game,e=g.env,f=g.sky.finder,r=e.renderer.domElement
  const scale=w/1920,bar=65
  const text=(string,x,y,font,color='#f9eedd',align='center')=>{
   c.fillStyle=color;c.font=font;c.textBaseline='middle';c.textAlign=align;c.fillText(string,x,y)
  }
  const ease=(a,b,t)=>{const s=Math.min(1,Math.max(0,(t-a)/(b-a)));return s*s*(3-2*s)}
  f.jump(0);f.playing=true;f.music.muted=true
  const step=1/fps
  const render=(n)=>{
   const t=n*step,k=Math.floor((t+.000001)/5),t0=t-k*5
   c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#0b0b12';c.fillRect(0,0,1920,1080)
   if(t<story){
    f.clock=Math.max(0,t-step)
    const dt=n?step:0
    const change=f.i!==k
    if(change){
     f.clock=t;f.draw(0)
     for(let j=0;j<64&&g.world.queue.length;j++)g.world.update(f.p,Math.max(1,Math.min(207,f.at.y-g.geo.height(f.at.x,f.at.z))),false)
     f.clock=Math.max(0,t-step)
    }
    f.draw(dt)
    if(k!==f.i)throw Error('clock drift '+n+' '+k+' '+f.i)
    c.drawImage(r,0,0,1920,1080)
    const grad=c.createRadialGradient(960,540,340,960,540,1122)
    grad.addColorStop(0,'#05061900');grad.addColorStop(.63,'#140f1621');grad.addColorStop(1,'#1109115c')
    c.fillStyle=grad;c.fillRect(0,0,1920,1080)
    c.fillStyle='#08080a';c.fillRect(0,0,1920,bar);c.fillRect(0,1080-bar,1920,bar)
    c.globalAlpha=Number(f.nodes[0].style.opacity);c.fillStyle='#080911';c.fillRect(0,0,1920,1080);c.globalAlpha=1
    if(k!==0){
     const b=ease(.07,.59,t0)*(1-ease(3.47,4.36,t0)),x=111
     c.save();c.globalAlpha=b
     const g1=c.createRadialGradient(x,900,0,x,899,523);g1.addColorStop(0,'#120b0ba1');g1.addColorStop(1,'#03040c00')
     c.fillStyle=g1;c.fillRect(0,300,680,780-bar)
     c.shadowColor='#060402cd';c.shadowBlur=4
     text(f.nodes[2].textContent,x,871,'23px Display, Arial','#f8e4b9','left')
     c.fillStyle='#f8e4b9';c.fillRect(x+72,870,86,1.5)
     text(f.v.name,x,927,'700 39px "Songti SC","STSong",serif','#fff6e8','left')
     c.restore()
    }
    if(k===17){
     c.save();c.globalAlpha=+f.nodes[4].style.opacity
     text('到 家 了',960,514,'600 74px "Songti SC","STSong",serif')
     text('归 途　 /　 辛 集',960,607,'500 24px "PingFang SC",sans-serif','#f5d49f')
     c.restore()
    }
   }else{
    const t1=t-story
    c.save();c.globalAlpha=ease(0,.34,t1)*(1-ease(credits-.52,credits,t1))
    text('归  途',960,262,'600 67px "Songti SC","STSong",serif')
    text('辛集的一天　/　游戏实机画面 · 原创配乐',960,357,'500 26px "PingFang SC",sans-serif','#fae5c2')
    c.fillStyle='#dfb674';c.fillRect(920,428,80,2)
    const lines=['三维场景含推定与模拟，仅供个人非商业体验','© OpenStreetMap contributors  ·  openstreetmap.org/copyright  ·  ODbL 1.0',
    'GlobalBuildingAtlas  /  Yang et al.  ·  adapted under CC BY-NC 4.0',
    'CMAB  /  Zhang, Zhao & Long  ·  © ESA WorldCover project 2021  ·  CC BY 4.0',
    'Contains modified Copernicus DEM data 2021 and Sentinel data 2024–2026.']
    for(const [i,s] of lines.entries())text(s,960,518+i*58,i?'24px Arial,sans-serif':'25px "PingFang SC",sans-serif',i?'#d4d0ce':'#f7e8da')
    c.restore()
   }
   return d.toDataURL('image/jpeg',full?.966:.915).split(',')[1]
  }
  window.frameForFilm=render
  return [r.width,r.height]
 },{w,h,fps,full,story,credits})
 assert.deepEqual(dims,[w,h]);console.log('size',dims,'fps',fps)
 const proc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-f','s16le','-ar','48000','-ac','2','-i',audio,'-map','0:v','-map','1:a','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','5','-preset','medium','-crf',check?'23':full?'19.8':'21.6','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','192k','-af','apad','-shortest','-movflags','+faststart','-metadata','title=归途 · 辛集的一天','-metadata','comment=Real-time 3D scenes from Xinji. Personal noncommercial use. See final frame and game credits.',image],{stdio:['pipe','ignore','inherit']})
 const done=once(proc,'close');let err
 proc.stdin.on('error',e=>{err=e})
 for(let n=0;n<(story+credits)*fps;n++){
  if(err)throw err
  const data=Buffer.from(await page.evaluate(n=>frameForFilm(n),n),'base64')
  if(data.byteLength<2000)throw Error('empty frame '+n)
  if(n%(fps*5)===Math.round(fps*2.35)){
   const cut=Math.floor(n/fps/5)
   await fs.writeFile(prefix+cut+'.jpg',data)
   console.log('chapter',cut+1,'of',REEL.length+1,'elapsed',((Date.now()-begin)/1000).toFixed(2),'s')
  }
  if(!proc.stdin.write(data))await once(proc.stdin,'drain')
 }
 proc.stdin.end()
 const [status]=await done
 assert.equal(status,0);assert.deepEqual(errors,[])
 const stats=await fs.stat(image)
 if(!check)await fs.copyFile(image,dest)
 console.log('wrote',check?image:dest,(stats.size/1e6).toFixed(2),'MB')
}finally{await browser.close()}
