// Exercise the release HTML in a temporary Chrome profile. No host account,
// API access, stored player state or open tabs are used by this test.
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {serve} from '../serve.mjs'

const phone=process.argv.includes('--phone')
const server=await serve(0)
const origin='http://127.0.0.1:'+server.address().port
const issues=[]
let browser
try{
 const opt=process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'}
 const args=['--enable-webgl','--enable-gpu','--ignore-gpu-blocklist']
 if(process.platform==='darwin')args.push('--use-angle=metal')
 browser=await chromium.launch({...opt,args,headless:true})
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1360,height:768},hasTouch:phone})
 const page=await ctx.newPage()
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>issues.push(String(e)))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('GL_INVALID'))issues.push(m.text().slice(0,400))})
 await ctx.route(/^https?:/,request=>{
  if(new URL(request.request().url()).origin===origin)return request.continue()
  issues.push('Unexpected external request')
  return request.abort()
 })
 const ready=async()=>{
  await page.waitForFunction(()=>document.documentElement.dataset.live==='1'||!!document.querySelector('#problem')?.textContent)
  assert.equal(await page.locator('#problem').textContent(),'')
  await page.locator('#boot').waitFor({state:'hidden'})
 }
 const press=k=>page.keyboard.press(k)
 const type=async s=>{await page.locator('#search').fill(s)}
 const action=async(act,value)=>{
  const q=page.locator(`[data-act="${act}"]`+(value==null?'':`[data-val="${value}"]`)+':visible').first()
  await (phone?q.tap():q.click())
 }
 const place=pattern=>page.locator('#location').filter({hasText:pattern}).waitFor({state:'visible'})
 await page.goto(origin)
 await ready();await place(/国际皮革城/)
 const moving=()=>page.waitForFunction(()=>Number(document.querySelector('#velocity').innerText)>4)
 if(phone){
  const cdp=await ctx.newCDPSession(page)
  const finger=async(code,id)=>{
   const r=await page.locator('[data-hold="'+code+'"]').boundingBox()
   return {x:r.x+r.width/2,y:r.y+r.height/2,id}
  }
  const bolt=await finger('ShiftLeft',1),turn=await finger('KeyD',2)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[bolt]})
  await moving()
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[bolt,turn]})
  assert.deepEqual(await page.locator('#touch .held').evaluateAll(nodes=>nodes.map(n=>n.dataset.hold).sort()),['KeyD','ShiftLeft'])
  await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
  assert.equal(await page.locator('#touch .held').count(),0)
  await cdp.detach()
 }else{
  await page.keyboard.down('w')
  await moving()
  await page.keyboard.up('w')
 }
 await press('m')
 await type('https://earth.google.com/web/@37.94542483,115.22068637,39.55a,716.40d,35y,0h,0t,0r')
 await action('aerial');await page.locator('#flyover').waitFor({state:'visible'})
 await press('g')
 await page.locator('#airSwipe').waitFor({state:'visible'})
 await press('g');await page.locator('#airSwipe').waitFor({state:'hidden'})
 await action('skyAction','back')
 await type('万达广场');await press('Enter')
 await action('aerial');await action('skyAction','travel')
 await place(/万达广场/)
 await press('6')
 await page.locator('#pearRadar').waitFor({state:'visible'})
 const r=await page.locator('#pearRadar').boundingBox()
 const coords=[r.x+r.width*(.5-.459/1.54),r.y+r.height*(.5-.267/1.14)]
 if(phone)await page.touchscreen.tap(...coords)
 else await page.mouse.click(...coords)
 await page.locator('#pearGame[data-mode="ready"]').waitFor({state:'visible'})
 await action('pearGrip')
 await page.locator('#pearGame[data-mode="won"]').waitFor({state:'visible'})
 await press('Escape');await place(/万达广场/)
 await page.reload()
 await ready();await place(/万达广场/)
 await press('2')
 assert.equal(await page.locator('.garagePears [aria-pressed=true]').getAttribute('data-val'),'0')
 await action('charmView');await page.locator('#meter').waitFor({state:'visible'})
 await press('m');await type('梨园村');await press('Enter')
 await page.locator('#chart').waitFor({state:'visible'})
 await type('百年梨园');await press('Enter')
 await action('orchard','1');await place(/苗家营百年梨园/)
 await press('m');await type('前营乡苗家营村');await press('Enter')
 await action('orchard','0');await place(/苗家营百年梨园/)
 assert.deepEqual(issues,[])
 console.log('OK',phone?'phone':'desktop','drive, Earth, compare, Wanda, crane, saved prize, cockpit, orchard, no external requests')
}finally{
 await browser?.close()
 server.closeAllConnections()
 server.close()
}
