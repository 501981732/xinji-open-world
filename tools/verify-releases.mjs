// Optional integrity check for a full Git clone with its tags. The regular
// npm test and build also run from a source ZIP without any Git objects.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const git=(...args)=>execFileSync('git',args,{maxBuffer:48*1024*1024})
const hash=b=>createHash('sha256').update(b).digest('hex')
const rows=JSON.parse(readFileSync('docs/releases.json','utf8'))
let source=0
for(const [index,r] of rows.entries()){
 const n=index+1
 assert.equal(r.version,n)
 assert.match(r.playable,/^[0-9a-f]{40}$/)
 if(r.source){
  assert.match(r.source,/^[0-9a-f]{40}$/)
  git('cat-file','-e',r.source+':src/main.js');source++
 }
 const ref=git('rev-parse','refs/tags/v'+n+'^{commit}').toString().trim()
 assert.equal(ref,r.source||r.playable,'v'+n+' tag')
 if(index)assert.equal(git('rev-parse',r.playable+'^').toString().trim(),rows[index-1].playable,'v'+n+' parent')
 const b=git('show',r.playable+':index.html')
 assert.equal(b.length,r.bytes,'v'+n+' size')
 assert.equal(hash(b),r.sha256,'v'+n+' HTML digest')
}
console.log('Verified',rows.length,'playable files and tags, including',source,'source releases')
if(process.argv.includes('--current')){
 const item=rows.at(-1)
 assert.equal(hash(readFileSync('dist/index.html')),item.sha256,'Build differs from the most recent recorded release')
 console.log('The local build matches v'+item.version,item.sha256)
}
