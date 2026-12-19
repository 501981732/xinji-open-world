// Build from the same local game as the offline edition. Only explicitly
// listed files go to the hosting repository. Do not copy dist/ wholesale.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir,readdir,lstat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
import {zipSync} from 'fflate'
import {files as packed,render} from '../build.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const out='.cache/site/'
const hash=data=>createHash('sha256').update(data).digest('hex')
// Small, independent downloads. Keep both survey dates and the exhibition
// out of the startup packs. The offline edition still embeds every layer.
const assets={},downloads={}
function publish(path,bytes){
 const sha256=hash(bytes)
 assets[path]=bytes
 downloads[path]={size:bytes.length,sha256}
}
const binary=path=>Buffer.from(packed[path],'base64')
const pack=paths=>Buffer.from(zipSync(Object.fromEntries(paths.map(k=>[k,binary(k)])),{
 level:0,mtime:new Date(2020,0,1)
}))
publish('data/map.zip',pack(Object.keys(packed).filter(k=>k.startsWith('map/'))))
publish('data/surface.zip',pack(['afternoon','sunset','cloudy','asphalt','meadow','concrete'].map(k=>'media/'+k+'.webp')))
for(const name of ['satellite','satellite-lite','latecounty','latecounty-lite','exhibit','guaiguai','guaiguai-curls']){
 const path='media/'+name+'.webp'
 publish(path,binary(path))
}
const fonts=Object.fromEntries(Object.entries(packed).filter(([k])=>k.endsWith('.woff2')))
const html=render('globalThis.XJ_DOWNLOADS='+JSON.stringify(downloads)+';globalThis.XJ_FILES='+JSON.stringify(fonts))
for(const key of ['map/gba.gz','media/satellite.webp','media/latecounty.webp']){
 assert(!html.includes(packed[key]),'Unexpected inline asset: '+key)
}
const credits=await readFile('tools/pages-credits.txt','utf8')
const osm=await readFile('map/osm.gz')
assert(JSON.parse(gunzipSync(osm)).roads.length>500)
assert(html.includes('id="third-party"')&&html.includes('© OpenStreetMap contributors'))
assert(!/\/Users\/|\/private\/var\/|PRIVATE KEY|gh[pousr]_[a-z0-9]{20,}|github_pat_|127\.0\.0\.1|localhost:|\.env\.local|@users\.noreply\.github\.com|[?&]sid=/i.test(html))
const run=process.env.GITHUB_RUN_NUMBER||'0'
assert(/^\d+$/.test(run))
const page=html.replace('<head>',`<head>
<meta name="referrer" content="no-referrer">
<meta name="description" content="从辛集国际皮革城出发，驾车、骑行、漫步和俯瞰家乡。免费非商业体验，手机与电脑浏览器可玩。">
<meta name="application-name" content="归途 · 辛集">
<meta name="xinji-release" content="${run}">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`)
 .replace('<div id="logo">',`<div style="position:absolute;bottom:max(8px,env(safe-area-inset-bottom));left:6px;right:6px;text-align:center;line-height:1.7;font-size:11px;color:#b5c0bc"><a style="color:inherit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>　·　<a style="color:inherit" href="./credits.txt" target="_blank" rel="noopener">非商业体验与署名</a></div><div id="logo">`)
const files={
 ...assets,
 'index.html':page,
 '.nojekyll':'',
 'credits.txt':credits,
 'map/osm.gz':osm
}
// The short film has a separate URL. It is never transferred on game load.
for(const file of ['index.html','poster.jpg','xinji-day.mp4']){
 files['film/'+file]=await readFile('docs/film/'+file)
}
const film=files['film/xinji-day.mp4']
assert(film.subarray(4,8).toString()==='ftyp'&&film.indexOf('moov')<film.indexOf('mdat'))
const version={release:Number(run),sha256:hash(page),bytes:Buffer.byteLength(page),filmSha256:hash(film),assets:downloads}
files['version.json']=JSON.stringify(version)+'\n'
for(const [name,data] of Object.entries(files)){
 const dest=out+name
 await mkdir(dest.slice(0,dest.lastIndexOf('/')),{recursive:true})
 await writeFile(dest,data)
}
const contents=await readdir(out,{recursive:true})
for(const file of contents){
 const entry=await lstat(out+file)
 assert(!entry.isSymbolicLink())
 if(!entry.isDirectory())assert(Object.hasOwn(files,file.replaceAll('\\','/')),'Unexpected file in site output: '+file)
}
console.log('Pages',Object.keys(files),version)
