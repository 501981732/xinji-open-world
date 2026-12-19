import {build} from 'esbuild'
import {packLayer} from './tools/shrink.mjs'
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const preview=process.argv.includes('--dev')
const test=process.argv.includes('--scene')
const target=test?'.cache/scene':preview?'.cache/preview':'dist'
await mkdir(target,{recursive:true})
export const files={}
for(const folder of ['map','media']){
 for(const f of (await readdir(folder)).sort()){
  if(!f.endsWith('.gz')&&!f.endsWith('.webp')&&!f.endsWith('.woff2'))continue
  const k=folder+'/'+f
  const input=await readFile(k)
  files[k]=(folder==='map'&&!preview&&!test?packLayer(f,input):input).toString('base64')
 }
}
const bundle=await build({absWorkingDir:process.cwd(),
 entryPoints:[test?'tools/scene-entry.js':'src/main.js'],
 bundle:true,format:'iife',platform:'browser',target:['safari16','chrome109'],minify:!(preview||test),write:false,legalComments:'inline',charset:'utf8',
 define:{'__TEST__':JSON.stringify(test||preview)}
})
const script=bundle.outputFiles[0].text.replaceAll('</script','<\\/script')
const shell=await readFile(test?'tools/stage.htm':'src/index.htm','utf8')
const style=test?'':await readFile('src/style.css','utf8')
const credits='Original code · https://github.com/501981732/xinji-open-world\n'+await readFile('LICENSE','utf8')+'\nMap data and third-party assets have separate licenses: https://github.com/501981732/xinji-open-world/blob/main/NOTICE.md\n'+(await Promise.all((await readdir('licenses')).filter(n=>n.endsWith('.txt')).sort().map(async k=>'\n'+k+'\n'+await readFile('licenses/'+k,'utf8')))).join('\n')
export const render=prefix=>shell.replace('</body>',()=>'<script type="text/plain" id="third-party">'+credits.replaceAll('</script','<\\/script')+'</script></body>').replace('/*STYLE*/',()=>style).replace('/*PACKED*/',()=>prefix+';\n'+script)
const html=render('globalThis.XJ_FILES='+JSON.stringify(files))
await writeFile(target+'/index.html',html)
console.log(target+'/index.html', (Buffer.byteLength(html)/1048576).toFixed(2)+' MiB')

