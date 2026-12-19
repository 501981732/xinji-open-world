import {countryNote,ruralNames} from './countryRoads.js'
// A label for navigation is distinct from the legal designation of a lane.
// The 23 one-way sides below follow the same named corridor for most of
// their length. Retain way IDs and the original street geometry.
const sides=[
 ['教育路',32970,32971,32568,32569],
 ['兴华路',32963,32964,31939,31940,31965,31966],
 ['束鹿大街',33015,32348],
 ['澳森大街',32595,32570,32593,32594],
 ['方碑大街',31963,31964,31937,31893,31941],
 ['市府大街',32975,32351]
]
const near=new Map(sides.flatMap(([name,...ids])=>ids.map(id=>[785400000+id,name])))
export function reviewedNames(data){
 ruralNames(data)
 for(const r of data.roads){
  const [label,grade,flags,w,path,id]=r
  if(label)continue
  // Treat the narrow arch as a pedestrian route in the game. The real
  // access mode of this unnamed way (and its southern end) is unknown.
  if(id===785432805){
   r[1]=0;r[2]|=8;r[3]=3.4;r[6]='arcade'
   continue
  }
  // The OSM centreline continues under two names. Its actual junction
  // with 东华路 is the split, without translating a commercial basemap.
  if(id===785433077){
   const j=path.findIndex((v,i)=>i%2===0&&v===411.1&&path[i+1]===2240.8)
   if(j<=0||j>=path.length-2)continue
   data.roads.push(['复康街',grade,flags,w,path.slice(j),id,'oldTown'])
   path.length=j+2
   r[0]='商场街';r[6]='oldTown'
   continue
  }
  if(id===785433078||id===785433023){
   r[0]=id===785433078?'农化街':'化工路';r[6]='nongmao'
   continue
  }
  if(id===785432756||id===785432993){
   r[0]='新开街';r[6]='oldTown'
   continue
  }
  if(id===785433058||id===785432845){
   r[0]=id===785433058?'顺城街':'皮店街';r[6]='oldTown'
   continue
  }
  if(id===785433100||id===785433101){
   r[0]='教育路';r[6]='north'
   continue
  }
  if(id===785432952||id===785433036){
   r[0]='酒厂路';r[6]='brewery'
   continue
  }
  const road=near.get(id)
  if(!road||grade!==1||!(flags&1))continue
  if(id===785432975){
   // Stop at the last surveyed vertex before the named arterial bends.
   // Do not assign its name to the approach east of the wetlands.
   const j=path.indexOf(4241)
   if(j<=0||j%2||path[j+1]!==-1297)continue
   const next=[label,grade,flags,w,path.slice(j),id]
   path.length=j+2
   data.roads.push(next)
  }
  r[0]=road+'辅路';r[6]='frontage'
 }
}
// Concurrent route numbers on each actual OSM way (including overlaps).
const refs=new Map()
for(const [ref,ids] of [
 ['G230 G307',[785445335,785445336]],
 ['G230 S392',[785431967,785431998,1448255653]],
 ['G230 S233',[785433006,785433007,785433008,785433009,785454211,785462512,1569870706,1569870707,1569870708]]
])for(const id of ids)refs.set(id,ref.split(' '))
const routeNumbers={'故前线':['X002'],'小辛庄线':['Y206'],'工业路':['G230'],'通武线':['G230'],'黄石高速':['G1811'],'石衡高速':['S78'],'回新线':['X058']}
export function roadInfo(r){
 r.numbers=refs.get(r.id)||routeNumbers[r.name]||(/^[GSX]\d+$/.test(r.name)?[r.name]:null)
 r.canalApproach=r.id===785433114||r.id===785433115||r.id===785433099||r.id===785433102||r.review==='north'
 r.corridor=r.name==='X002'?'故前线':r.name.endsWith('辅路')?r.name.slice(0,-2):r.name
}
export function roadNote(r){
 if(r.name==='农化街')return '化工路以东、教育路以西，经过京州幸福城和澳森诚园南侧。根据路名和街区位置推定。'
 if(r.name==='化工路')return '途经车站街东口、农化街西口，农贸街至农化街一段的路名按周边位置推定。'
 if(r.review==='country')return countryNote(r)
 if(r.review==='oldTown')return ({
  商场街:'兴华路向东到东华路，过路口接复康街。皮店街在它北面。街道按公开路名与开放底图对应，旧址和商古巷为估位。',
  皮店街:'老城皮店街从兴华路往东，南边隔街是商场街。名称与路段按街道位置和公开报道推定。',
  复康街:'东华路以东接商场街，沿路往东南到华宇帝景南侧、农贸街附近。按公开地址推定，非导航资料。',
  新开街:'位于建设大街和顺城街之间，兴华路东口和西口稍有错位。参照当地公布的商户地址推定名称及范围。',
  顺城街:'从兴华路向东，经东华路、镇第四小学北侧，到教育路。名称对应的范围按路口和学校位置推定。'
 })[r.name]||'按公开地址推定。'
 if(r.review==='north')return '教育路北端的游戏跨线段。上下两层道路不在这里相接。'
 if(r.name.endsWith('辅路'))return '按与'+r.corridor+'并行的外侧车道标注。辅路名称、通行方向按游戏路网推定。'
 if(r.name==='酒厂路')return '按公开地址补名，范围为朝阳路至东华路。兴华路东西两段路口略有错位。'
 if(r.name==='温成街')return '沿用底图写法。公开地址中也有温城路、温城街等写法。'
 if(r.name==='X002')return '故前线北段。底图提供了县道编号，往南的路名按沿途位置推定。'
 if(r.name==='工业路')return '工业路是 230 国道（通武线）的组成路段。'
 if(r.numbers?.length>1)return '共线路段 · '+r.numbers.join(' / ')+'。标记位置依据开放路网。'
 if(r.numbers?.length===1&&r.name!==r.numbers[0])return '路网编号 · '+r.numbers[0]
 return ''
}
export function routeSearch(q){
 return q.toLowerCase().replace(/[\s　·]/g,'').replace(/(?:国道|g)(\d+)|(\d+)国道/g,(_,a,b)=>'g'+(a||b))
  .replace(/(?:省道|s)(\d+)|(\d+)省道/g,(_,a,b)=>'s'+(a||b))
  .replace(/(?:县道|x)(\d+)|(\d+)县道/g,(_,a,b)=>'x'+(a||b))
  .replace(/(?:乡道|y)(\d+)|(\d+)乡道/g,(_,a,b)=>'y'+(a||b))
  .replaceAll('晏城路','宴城路').replaceAll('建设街','建设大街').replace(/教育[北中南]路/g,'教育路')
}

// Distinct targets on two levels. Keep the upper target away from the
// crossing itself so plain map coordinates resolve to the correct deck.
export const canalTargets=[
 {id:'canal-over',name:'教育路 · 307 国道上方',subtitle:'上层 · 南北通行',kind:5,x:1488,z:-5542,h:0,radius:22.6,layerKey:'over',
  note:'沿教育路北行，上跨 307 国道与石津总干渠。桥面不能直接转入下方道路。桥名和坡度未核实。',
  aliases:['教育路桥','教育北路桥','教育路跨线','教育路立交','教育路北端','教育路上跨307国道','石津总干渠桥']},
 {id:'canal-under',name:'307 国道 · 教育路下方',subtitle:'下层 · 东西通行',kind:5,x:1498,z:-5520,h:1.633,radius:15.6,layerKey:'under',
  note:'桥下为 G307 与 G230 共线路段。两层道路通过外围匝道衔接。按开放路网估位。',
  aliases:['教育路桥下','教育路立交','国道307桥下','通武线桥下','G307桥下','教育路与307国道桥下']}
]
// Highlight only source ways which actually carry the selected name/number.
// A staggered connection does not colour the intervening main road.
export function selectedWays(g,q){
 if(!q?.id?.startsWith('road-')||q.kind!==5)return []
 if(q.id==='road-wenan')return (g.streetNames.get('永安街')||[]).filter(r=>r.id===785433046||r.flags&64)
 const code=q.name==='通武线'?'G230':q.name==='故前线'?'X002':q.name==='衡井线'?'S392':/^[SGXY]\d+$/.test(q.name)?q.name:null
 if(!code)return g.streetNames.get(q.name)||[]
 return g.roads.filter(r=>r.name===q.name||r.numbers?.includes(code))
}
export const levelGoal=q=>q?.id==='bridge'||!!q?.layerKey
export function rightLevel(g,p,q){
 if(q.id==='bridge')return g.onXinBridge(p)
 if(q.layerKey==='over')return g.onCanalBridge(p)
 if(q.layerKey==='under')return Math.abs(p.y-g.height(p.x,p.z))<2&&!!g.nearest(p.x,p.z,7.2,s=>s.r.id===785445335||s.r.id===785445336)
 return true
}
