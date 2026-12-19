// Deliberately use two unrelated temporary contexts. This test never connects
// to the player's browser. All screenshots and generated saves are synthetic.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {serve} from '../serve.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {unpackJourney} from '../src/journeyFile.js'
import {KEY} from '../src/profile.js'
import {fixture,sandbox} from './viewer-fixture.mjs'

const server=await serve(0)
const origin=process.argv.includes('--file')?pathToFileURL('dist/index.html').href:'http://127.0.0.1:'+server.address().port
const issues=[]
const viewer=process.argv.includes('--viewer')
const capture=process.argv.includes('--screens')
if(capture)await mkdir('.cache/transfer',{recursive:true})
let browser
try{
 const bin=process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'}
 const args=['--enable-webgl','--enable-gpu','--ignore-gpu-blocklist']
 if(process.platform==='darwin')args.push('--use-angle=metal')
 browser=await chromium.launch({...bin,args,headless:true})
 async function device(phone){
  const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1390,height:800},hasTouch:phone,acceptDownloads:true})
  const snapshot=viewer?await fixture(ctx):null
  await ctx.route(/^https?:/,r=>new URL(r.request().url()).origin===origin?(viewer?sandbox(r):r.continue()):(issues.push('External fetch'),r.abort()))
  const page=await ctx.newPage()
  page.setDefaultTimeout(16000)
  page.on('pageerror',e=>issues.push(String(e)))
  page.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))issues.push(m.text().slice(0,240))})
  const click=async selector=>phone?page.locator(selector).first().tap():page.locator(selector).first().click()
  const action=(a,v)=>click(`[data-act="${a}"]${v==null?'':'[data-val="'+v+'"]'}:visible`)
  const key=k=>page.keyboard.press(k)
  const press=async k=>{await key(k);await page.waitForTimeout(180)}
  const snap=async name=>{if(capture)await page.screenshot({path:'.cache/transfer/'+name+'.jpg',quality:87})}
  const ready=async pattern=>{
   await page.locator('#boot').waitFor({state:'hidden',timeout:35000})
   await page.locator('#location').filter({hasText:pattern}).waitFor({state:'visible'})
  }
  const open=async ()=>{
   await press('k');await action('saves')
   await page.locator('#journeySaves').waitFor({state:'visible'})
   if(viewer)await page.waitForTimeout(220)
  }
  const close=async ()=>{
   await press('Escape');await page.locator('#journeySaves').waitFor({state:'hidden'})
   await press('k')
  }
  const start=async (name,cmd,v)=>{
   await press('m');await page.locator('#search').fill(name);await press('Enter');await action(cmd,v)
   await ready(new RegExp(name))
  }
  const exportFile=async ()=>{
   const [download]=await Promise.all([page.waitForEvent('download'),click('#saveExport')])
   const bytes=await readFile(await download.path())
   assert.match(download.suggestedFilename(),/\.zip$/)
   return {bytes,data:await unpackJourney(bytes)}
  }
  const choose=bytes=>page.locator('#chooseJourney').setInputFiles({name:'test.zip',mimeType:'application/zip',buffer:bytes})
  const profile=()=>viewer?snapshot():page.evaluate(k=>JSON.parse(localStorage.getItem(k)),KEY)
  const load=async name=>{
   await Promise.all([page.waitForEvent('load',{timeout:35000}),click('#saveApply')])
   await ready(name)
  }
  await page.goto(origin)
  await ready(/国际皮革城/)
  if(viewer)assert.deepEqual(await page.evaluate(()=>{
   let denied=false
   try{localStorage.getItem('a')}catch{denied=true}
   return [denied,!!globalThis.crypto?.subtle]
  }),[true,true])
  return {ctx,page,key,press,click,action,open,close,exportFile,choose,snap,profile,start,load}
 }
 const a=await device(false)
 await a.start('百年梨园','orchard',1)
 await a.press('p');await a.page.locator('#fov').waitFor({state:'visible'})
 await a.press('Space')
 if(viewer){
  for(let i=0;i<64&&!(await a.profile())?.album?.length;i++)await a.page.waitForTimeout(150)
  assert.equal((await a.profile())?.album?.length,1)
 }else await a.page.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.album?.length===1,KEY)
 await a.press('p');await a.open()
 await a.snap('export')
 const save=await a.exportFile()
 assert.equal(save.data.photos.size,1)
 if(viewer)assert.equal(save.data.profile.distance,2195)
 assert.equal(save.data.profile.season,1)
 await a.page.locator('#fullPhotos').uncheck()
 const lite=await a.exportFile()
 assert.equal(lite.data.photos.size,0)
 assert.equal(lite.data.profile.album[0].thumb,save.data.profile.album[0].thumb)
 await a.ctx.close()
 const b=await device(true)
 await b.start('万达广场','mallDoor')
 await b.press('6')
 await b.page.locator('#pearRadar').waitFor({state:'visible'})
 await b.press('Escape')
 await b.page.locator('#pearRadar').waitFor({state:'hidden'})
 await b.open()
 await b.snap('phone')
 assert.match(await b.page.locator('.saveTile').textContent(),/万达广场 · 2F/)
 const before=await b.profile()
 assert(before.last.hall>6,JSON.stringify(before.last))
 await b.choose(Buffer.from('not a game'))
 await b.page.locator('#saveStatus.danger').waitFor({state:'visible'})
 assert.deepEqual(await b.profile(),before)
 await b.choose(save.bytes);await b.page.locator('#saveApply').waitFor({state:'visible'})
 assert.match(await b.page.locator('.saveTile').textContent(),/百年梨园/)
 await b.snap('preview')
 assert.deepEqual(await b.profile(),before)
 await b.click('#saveBack')
 // A second tab from the same origin did not initiate the import. Its
 // outgoing pagehide and automatic saves must not roll the game back.
 const other=await b.ctx.newPage()
 other.on('pageerror',e=>issues.push(String(e)))
 await other.goto(origin)
 await other.locator('#boot').waitFor({state:'hidden',timeout:35000})
 await other.locator('#location').filter({hasText:'万达广场'}).waitFor({state:'visible'})
 await b.page.bringToFront()
 await b.choose(save.bytes)
 await b.load(/百年梨园/)
 await other.locator('#notification').filter({hasText:'已暂停保存'}).waitFor({state:'attached',timeout:6000})
 await other.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide')))
 await other.close()
 assert.equal((await b.profile()).album.length,1)
 await b.open()
 const after=await b.exportFile()
 assert.equal(after.data.photos.size,1)
 assert.notEqual(after.data.profile.album[0].id,save.data.profile.album[0].id)
 assert.deepEqual(new Uint8Array(await after.data.photos.get(0).arrayBuffer()),new Uint8Array(await save.data.photos.get(0).arrayBuffer()))
 await b.page.locator('#localTrips').waitFor({state:'visible'})
 await b.snap('archived')
 await b.page.locator('#localTrips').selectOption({index:1})
 await b.load(/万达广场/)
 await b.open()
 const restored=await b.profile()
 assert.equal(restored.album.length,0)
 assert.equal(restored.last.mode,before.last.mode)
 for(const key of ['hall','x','z'])assert(Math.abs(restored.last[key]-before.last[key])<.005,JSON.stringify(restored.last))
 assert.deepEqual(restored.visited,before.visited)
 await b.page.locator('#localTrips').waitFor({state:'visible'})
 await b.page.locator('#localTrips').selectOption({index:1})
 await b.load(/百年梨园/)
 await b.open()
 assert.equal((await b.exportFile()).data.photos.size,1)
 await b.close()
 assert.deepEqual(issues,[])
 console.log('OK',viewer?'sandbox':origin.split(':')[0],'desktop export, full JPEG and thumbnail, phone import, damaged file, preview, simultaneous tab, 2F, two local restores, no external requests')
}finally{
 await browser?.close()
 server.closeAllConnections()
 server.close()
}
