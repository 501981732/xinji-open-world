import {build} from 'esbuild'
import {packLayer} from './tools/shrink.mjs'
import {readFile,writeFile,mkdir,readdir,stat} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const preview=process.argv.includes('--dev')
const test=process.argv.includes('--scene')
const target=test?'../../work/scene':preview?'../../work/preview':'dist'
await mkdir(target,{recursive:true})
const files={}
for(const folder of ['map','media']){
 for(const f of (await readdir(folder)).sort()){
  if(!f.endsWith('.gz')&&!f.endsWith('.webp')&&!f.endsWith('.woff2'))continue
  const k=folder+'/'+f
  const input=await readFile(k)
  files[k]=(folder==='map'&&!preview&&!test?packLayer(f,input):input).toString('base64')
 }
}
const bundle=await build({absWorkingDir:process.cwd(),
 entryPoints:[test?'../../work/scene-entry.js':'src/main.js'],
 bundle:true,format:'iife',platform:'browser',target:['safari16','chrome109'],minify:!(preview||test),write:false,legalComments:'inline',charset:'utf8',
 define:{'__TEST__':JSON.stringify(test||preview)}
})
const script=bundle.outputFiles[0].text.replaceAll('</script','<\\/script')
const shell=await readFile(test?'../../work/stage.htm':'src/index.htm','utf8')
const style=test?'':await readFile('src/style.css','utf8')
const credits=(await Promise.all((await readdir('licenses')).filter(n=>n.endsWith('.txt')).sort().map(async k=>'\n'+k+'\n'+await readFile('licenses/'+k,'utf8')))).join('\n')
const html=shell.replace('</body>',()=>'<script type="text/plain" id="third-party">'+credits.replaceAll('</script','<\\/script')+'</script></body>').replace('/*STYLE*/',()=>style).replace('/*PACKED*/',()=>('globalThis.XJ_FILES='+JSON.stringify(files)+';\n'+script))
await writeFile(target+'/index.html',html)
console.log(target+'/index.html', (Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')

