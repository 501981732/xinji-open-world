// Replay the actual Pages build in a disposable Chrome profile. No connection
// to GitHub or a player's browser. Use --screens for local visual inspection.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {chromium} from 'playwright-core'

const root='.cache/site/',origin='https://test.invalid/xinji-play/'
const version=JSON.parse(await readFile(root+'version.json'))
const shots=process.argv.includes('--screens')
if(shots)await mkdir('.cache/delivery',{recursive:true})
const args=['--enable-webgl','--enable-gpu','--ignore-gpu-blocklist']
if(process.platform==='darwin')args.push('--use-angle=metal')
const browser=await chromium.launch({...process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'},headless:true,args})
const issues=[]
let page
async function shot(label){
 if(shots)await page.screenshot({path:'.cache/delivery/'+label+'.jpg',quality:89})
}
async function open({phone=true,fail=false,init}={}){
 const ctx=await browser.newContext(phone?{viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:1344,height:768}})
 const counts={},events=[]
 await ctx.route(/^https?:/,async route=>{
  const url=new URL(route.request().url())
  if(!url.href.startsWith(origin)){issues.push(url.origin);return route.abort()}
  const path=url.pathname.slice(new URL(origin).pathname.length)||'index.html'
  counts[path]=(counts[path]||0)+1
  if(path!=='index.html'&&!Object.hasOwn(version.assets,path)){issues.push(path);return route.abort()}
  if(fail&&counts[path]===1&&(path==='data/map.zip'||path.includes('latecounty')))return route.fulfill({status:503,body:'offline'})
  return route.fulfill({path:root+path})
 })
 page=await ctx.newPage()
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>issues.push(String(e).slice(0,200)))
 page.on('console',m=>{
  if(m.type()==='error'&&!m.text().includes('503'))issues.push(m.text().slice(0,180))
  if(m.text().startsWith('event:'))events.push(m.text().slice(6))
 })
 if(init)await page.addInitScript(init)
 await page.addInitScript(()=>{
  for(const name of ['webglcontextlost','webglcontextrestored'])window.addEventListener(name,()=>console.log('event:'+name),true)
 })
 const tap=sel=>phone?page.locator(sel).first().tap():page.locator(sel).first().click()
 await page.goto(origin+'#test',{waitUntil:'domcontentloaded'})
 return {ctx,counts,events,tap}
}
async function ready(){
 await page.waitForFunction(()=>document.documentElement.dataset.live==='1'||!!document.querySelector('#problem').textContent)
 assert.equal(await page.locator('#problem').textContent(),'')
 await page.locator('#boot').waitFor({state:'hidden'})
 return page.evaluate(()=>{
  const g=window.__game
  return [g.geo.count,g.geo.refined,g.geo.courtyards,g.env.maps.satellite.image.width,g.env.quality,g.env.lite]
 })
}
async function interrupt(tap,counts,events,i){
 const before=await page.evaluate(()=>{
  const g=window.__game,gl=g.env.renderer.getContext()
  window.ext=gl.getExtension('WEBGL_lose_context')
  window.ext.loseContext()
  return {distance:g.profile.distance,mode:g.p.mode}
 })
 await page.waitForFunction(()=>window.__game.graphicsPaused)
 await page.waitForTimeout(720)
 await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
 assert(await page.evaluate(()=>window.__game.suspended))
 if(i===1)await shot('lost')
 await page.evaluate(()=>window.ext.restoreContext())
 await page.waitForFunction(()=>document.querySelector('#restart').textContent==='继续游戏')
 if(i===1)await shot('restored')
 const ticks=await page.evaluate(()=>window.__game.ticks)
 await page.waitForTimeout(400)
 assert.equal(await page.evaluate(()=>window.__game.ticks),ticks)
 assert.equal(counts['index.html'],1)
 assert.equal(events.length,2*i)
 assert.deepEqual(await page.evaluate(()=>{
  const q=JSON.parse(localStorage.getItem('xj.return.v1'))
  return {distance:q.distance,mode:q.last.mode}
 }),before)
 await tap('#restart')
 await page.waitForFunction(n=>window.__game.ticks>n+3,ticks)
 await page.locator('#boot').waitFor({state:'hidden'})
 assert(await page.evaluate(()=>!window.__game.crash&&!window.__game.suspended))
}
try{
 {
  const {ctx,counts,events,tap}=await open({fail:true,init:()=>{
   localStorage.setItem('xj.return.v1',JSON.stringify({quality:'high',distance:5110,favorites:['mall']}))
  }})
  await page.waitForFunction(()=>document.querySelector('#phase').textContent==='下载中断')
  await shot('retry')
  await tap('#restart')
  const state=await ready()
  console.log('phone',state,counts)
  assert.deepEqual(state,[196302,49274,1088,1195,'low',true])
  assert.deepEqual(counts,{'index.html':1,'data/map.zip':2,'data/surface.zip':1,'media/satellite-lite.webp':1})
  await shot('phone')
  for(let i=1;i<=2;i++)await interrupt(tap,counts,events,i)
  assert.deepEqual(events,['webglcontextlost','webglcontextrestored','webglcontextlost','webglcontextrestored'])
  await page.keyboard.down('w')
  await page.waitForFunction(()=>Number(document.querySelector('#velocity').innerText)>5)
  await page.keyboard.up('w')
  await shot('driving')
  await tap('.minibtn');await tap('#reviewMap');await tap('#compareBtn')
  const late='#surveyDates [data-val="1"]'
  await tap(late)
  await page.waitForFunction(()=>!window.__game.ui.atlas.survey.loading)
  assert.equal(await page.evaluate(()=>window.__game.ui.atlas.survey.late),null)
  await tap(late)
  await page.waitForFunction(()=>window.__game.ui.atlas.survey.pick===1)
  await tap('#surveyDates [data-val="2"]')
  assert.equal(await page.evaluate(()=>window.__game.ui.atlas.survey.late.width),1195)
  assert.equal(counts['media/latecounty-lite.webp'],2)
  await shot('dates')
  assert.equal(counts['index.html'],1)
  assert.deepEqual(await page.evaluate(()=>{
   window.__game.save()
   const q=JSON.parse(localStorage.getItem('xj.return.v1'))
   return [q.quality,q.distance>=5110,q.favorites.includes('mall')]
  }),['high',true,true])
  console.log('2 context recoveries, 0 reloads, selective retry, both map dates, retained quality and progress')
  await ctx.close()
 }
 {
  const {ctx,counts,tap}=await open({phone:false,init:()=>{
   sessionStorage.setItem('xj.boot.v1',JSON.stringify({at:Date.now(),count:2}))
  }})
  await page.waitForFunction(()=>document.querySelector('#phase').textContent==='已暂停反复启动')
  assert.deepEqual(counts,{'index.html':1})
  await shot('guard')
  await tap('#alternative')
  assert.deepEqual(await ready(),[196302,49274,1088,3584,'auto',false])
  await shot('desktop')
  assert.equal(counts['index.html'],1)
  assert.equal(counts['media/satellite.webp'],1)
  assert(!counts['media/satellite-lite.webp'])
  await ctx.close()
 }
 assert.deepEqual(issues,[])
 console.log('OK startup guard, normal & compact rendering, no external requests')
}catch(e){
 console.error(issues,await page?.locator('#problem').textContent({timeout:2000}).catch(()=>''),await page?.locator('#phase').textContent({timeout:2000}).catch(()=>''))
 await shot('failed').catch(()=>{})
 throw e
}finally{await browser.close()}
