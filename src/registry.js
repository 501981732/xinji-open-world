// The 2023 statistical directory and the 2020 city list both count 344
// villages/old streets. A code match is not a boundary or a new coordinate.
const variants={
 '100222':['月儿营村'], '106000':['南智邱镇'],'106201':['南智邱村'],'106202':['北智邱村'],
 '107222':['文郎口村'],'204202':['南傅庄村'],'204205':['北傅庄村'],
 '205206':['马疃一村'],'205207':['马疃二村']
}
const preferred={'100222':'月耳营村','106000':'南智丘镇','205206':'马町一村','205207':'马町二村'}
const digits='一二三四五六七八九十'
// Two OSM points in the built-up area carry place:CN=village plus
// place=neighbourhood. Retain their location, not a generated village.
const urbanPoints=[
 ['100227','杨家方碑村',115.225345,37.9351127], // node 7341748172
 ['100230','抬头村',115.2037808,37.943815]       // node 7341748193
]
const shortNames=['顺城','市政','商场','定安','牌坊','裕民','育才','复康','菜市','文明']
// Reference schools are identified by the enrolment notice. They must
// never be shown as street office coordinates or used as implicit targets.
const serviceIds=[46,48,46,49,49,44,44,45,45,48]
const addAliases=(p,names)=>{
 const set=new Set([...(p.aliases||[]),...names.filter(Boolean)])
 set.delete(p.name);p.aliases=Array.from(set)
}
function villageInfo(q,town,alts){
 const aliases=[q.name,...(q.aliases||[])]
 addAliases(q,['130181'+q.code,q.code,...[town,...alts].flatMap(n=>aliases.map(a=>n+a))])
 q.parent=town
 q.subtitle=town+(q.code.startsWith('500')?' · 开发区':'')
}
export function settlements(g){
 const pts=g.data.places.map(([name,x,z,kind,code])=>({name,x,z,kind,code}))
 for(const [code,name,lon,lat] of urbanPoints){
  if(!pts.some(p=>p.code===code))pts.push({name,kind:0,code,...g.fromLonLat(lon,lat)})
 }
 const towns=new Map()
 for(const p of pts){
  const c=p.code,src=p.name
  if(preferred[c])p.name=preferred[c]
  if(p.kind===1)towns.set(c.slice(0,3),p)
  if(!p.kind||p.kind===1){
   addAliases(p,[src,...(variants[c]||[])])
   if(c.startsWith('105')&&p.kind===0&&/^新城[东南西北]街村$/.test(src))addAliases(p,[src.slice(2)])
  }
 }
 for(const p of pts){
  if(p.kind===1||p.kind===3){
   addAliases(p,[p.code,'130181'+p.code.slice(0,3),'130181'+p.code])
   if(p.code==='106000')p.note='市政府行政区划表作「南智丘镇」，也可搜「南智邱镇」。'
  }
  if(p.kind)continue
  const dev=p.code.startsWith('500')
  const parent=towns.get(dev?'104':p.code.slice(0,3))
  villageInfo(p,parent.name,dev?['辛集经济开发区','开发区']:parent.aliases.filter(n=>/镇$|乡$/.test(n)))
  if(dev)p.note='市政府 2020 年行政区划表列在新垒头镇，2023 年统计代码列在辛集经济开发区。'
  if(p.code.startsWith('20520')&&variants[p.code])p.note='2023 年区划表用「马町」，当地也写作「马疃」。'
  if(urbanPoints.some(([c])=>c===p.code))p.note='已融入城区。图钉按开放地图的居民点定位，只代表大致位置。'
 }
 return pts
}
export function directory(g){
 const out=[]
 for(const p of g.places){
  if(p.kind===2)continue
  if(p.code!=='100237'){out.push({...p,id:'p'+p.code});continue}
  for(let i=0;i<4;i++){
   const code=String(100237+i),name='旧垒头'+digits[i]+'村'
   const q={id:'p'+code,name,x:p.x,z:p.z,kind:0,code,shared:true,directory:i>0,mapLabel:'旧垒头村（共用点）',
    note:'一至四村共用旧垒头村的地图点。导航前往同一片村落，具体村界和村委会位置未核实。'}
   addAliases(q,['旧垒头'+(i+1)+'村',!i&&'旧垒头村'])
   villageInfo(q,p.parent,[])
   q.subtitle='辛集镇 · 共用点'
   out.push(q)
  }
 }
 for(let i=0;i<10;i++){
  const code=String(100201+i),name=shortNames[i]+'街村'
  const street=digits[i]+'街',res=(i===2?'皮店':shortNames[i])+'居'
  const ref=g.districts.find(d=>d.id==='area-'+serviceIds[i])
  if(!ref)continue
  const q={id:'p'+code,code,name,kind:0,directory:true,ref,x:ref.x,z:ref.z,
   note:street+'（'+res+'）还没有独立坐标。图中仅标出招生通告提到的'+ref.name+'，可用它辨认周边。'}
  addAliases(q,[street,street+'村',(i+1)+'街',res,i===3&&'安定街村',i===7&&'康复街村',i===2&&'皮店街'])
  villageInfo(q,'辛集镇',[])
  q.subtitle=street+' · 仅有参照'
  out.push(q)
 }
 return out
}
