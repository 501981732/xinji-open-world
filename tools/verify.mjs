// Run in a clean process so expensive worlds can be reclaimed between tests.
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readdirSync} from 'node:fs'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const specs=readdirSync('tools').filter(k=>k.endsWith('-check.mjs')||k==='check-sun.mjs').sort()
const failed=[]
for(const name of specs){
 const t=Date.now()
 const r=spawnSync(process.execPath,['tools/'+name],{encoding:'utf8',timeout:130000})
 const ok=r.status===0
 console.log((ok?'OK  ':'FAIL')+' '+name+'   '+((Date.now()-t)/1000).toFixed(1)+'s')
 if(!ok)failed.push(name)
 if(!ok||process.argv.includes('-v'))console.log(r.stdout,r.stderr,r.error??'')
}
if(failed.length){console.error(failed);process.exitCode=1}
