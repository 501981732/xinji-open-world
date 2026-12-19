// Keep generated games off main, but retain a downloadable HTML at each
// release. This command never pushes, rewrites an old tag or checks out a
// branch. The caller reviews and commits the updated docs on main.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const run=(args,input)=>execFileSync('git',args,{input,maxBuffer:48*1024*1024}).toString().trim()
const git=(...args)=>run(args)
const blob=bytes=>run(['hash-object','-w','--stdin'],bytes)
const base='https://github.com/501981732/xinji-open-world'
const archive='refs/heads/archive/playable'
const list='docs/releases.json',index='docs/versions.md'
const rows=JSON.parse(readFileSync(list,'utf8'))
const last=rows.at(-1)
const [arg,description,...extra]=process.argv.slice(2)
const version=Number(arg)
assert(version===last.version+1 && description?.trim()===description && description.length>0 &&
 !/[\n\r|<>[\]`\\]/.test(description) && !extra.length,
 `Usage: npm run record:version -- ${last.version+1} "本次更新摘要"`)
assert.equal(git('branch','--show-current'),'main','Run from the main branch')
assert.equal(git('status','--porcelain'),'','Commit changes before tagging a version')
const source=git('rev-parse','HEAD')
assert.notEqual(source,last.source,'No source change since the last release')
git('merge-base','--is-ancestor',last.source,source)
const tag='refs/tags/v'+version
assert.equal(git('tag','--list','v'+version),'','Tag already exists')
const prev=git('branch','--list','--format=%(objectname)','archive/playable')
if(prev){
 assert.equal(prev,last.playable,'Local archive does not match the previous release')
 assert(!git('worktree','list','--porcelain').includes('branch '+archive),'Archive is checked out in another worktree')
}else{
 assert.equal(git('rev-parse','refs/remotes/origin/archive/playable'),last.playable,'Fetch origin before archiving')
}
const md=readFileSync(index,'utf8')
const start=md.indexOf('| [v'+last.version+'](')
assert(start>0,'Previous row missing from versions.md')
const lastRef=last.playable
const previousReadme=git('show',lastRef+':README.md')
const credits=previousReadme.slice(previousReadme.lastIndexOf('仅供个人非商业游戏体验。'))
assert(credits.includes('OpenStreetMap'),'Missing credits')
execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'})
const html=readFileSync('dist/index.html'),bytes=html.length
const sha256=createHash('sha256').update(html).digest('hex')
assert.notEqual(sha256,last.sha256,'The game binary is unchanged. A regular commit is sufficient.')
const readme=`# 归途 · 辛集

**第 ${version} 版**　${description}

[下载本版游戏](./index.html)　·　[本版源码](${base}/tree/${source})　·　[版本记录](${base}/blob/main/docs/versions.md)

在 GitHub 预览页选择 **Download raw file**，用启用图形加速的桌面浏览器打开下载的 HTML。全部游戏资源都在这个文件中。存档留在浏览器本地。试玩旧版本时请使用单独的浏览器个人资料。

独立游戏文件有 ${bytes.toLocaleString('en-US')} 字节。SHA-256 校验值为 \`${sha256}\`。

${credits}
`
const tree=run(['mktree'],[
 ['.gitattributes',git('rev-parse',lastRef+':.gitattributes')],
 ['README.md',blob(readme)],['index.html',blob(html)]
].map(([name,id])=>'100644 blob '+id+'\t'+name+'\n').join(''))
const playable=run(['commit-tree',tree,'-p',lastRef],`归档第 ${version} 版 · ${description}\n\nSource: ${source}\nSHA-256: ${sha256}\n`)
const row=`| [v${version}](${base}/tree/v${version}) | ${description} | [试玩](${base}/blob/${playable}/index.html) | [\`${source.slice(0,7)}\`](${base}/tree/${source}) | \`${sha256.slice(0,12)}\` |\n`
rows.push({version,description,source,playable,sha256,bytes})
// Advance both refs in one compare-and-swap transaction. Never overwrite a
// concurrent release, even if the branch did not exist at initial inspection.
run(['update-ref','--stdin'],[
 'verify refs/heads/main '+source,
 'create '+tag+' '+source,
 prev?'update '+archive+' '+playable+' '+prev:'create '+archive+' '+playable,
 ''
].join('\n'))
writeFileSync(list,JSON.stringify(rows,null,2)+'\n')
writeFileSync(index,md.slice(0,start)+row+md.slice(start))
console.log(`Recorded v${version} locally. Review and commit docs/versions.md and docs/releases.json before pushing.`)
