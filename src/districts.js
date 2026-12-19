import {routeSearch,canalTargets} from './roadNames.js'
import {BAY,poolToWorld,parkBoundary} from './pondSite.js'
import {INN,innPerimeter} from './coachSite.js'
import {dist2,dist,bearing,bound,inPoly,abs,min,max,hypot,round,cos,sin} from './math.js'

// Registry names and aliases are editorial. A named parcel is not evidence
// of a measured 3-D model, a current shop tenant or a public entrance.
// The ID and label guard against shuffling or changes on the next OSM import.
const sites=[
 // area id, original label, public label, road to approach from, aliases, location detail
 [220,'辛集市政府','辛集市人民政府','市府大街',['市政府','辛集市政府','市府机关'],'市府大街北侧，与市府广场隔街相望。'],
 [34,'辛集市教育局','','市府大街',['教育局','市府东大街93号'],'市府东大街 93 号，文昌路以东。'],
 [33,'辛集市人民法院','','市府大街',['市法院','法院','市府大街105号'],'市府大街北侧，和谐路以东。'],
 [54,'辛集职教中心','辛集市职业技术教育中心','方碑大街',['职教中心','职教','职业技术教育中心','方碑大街87号'],'方碑大街 87 号。'],
 [75,'辛集市实验学校','辛集市实验小学','东华路',['实验小学','市实验小学','实小','东华北路420号'],'东华北路 420 号，市府广场东侧。'],
 [172,'幸福城','京州幸福城','农贸街',['幸福城','幸福城小区','京州·幸福城','京州幸福城小区'],'化工路以东，东邻澳森诚园。从农贸街向南可进院。门楼参考实景，暂放在东侧通道口。'],
 [323,'和谐家园小区','和谐家园','农贸街',['和谐家园小区','辛集和谐家园'],'农贸街北、复康街南，隔街与幸福城相望。门楼为估位。'],
 [324,'华宇帝景','','复康街',['华宇帝景小区'],'复康街北，教育路西。入口和楼层数为估算。'],
 [170,'辛集育红中学','辛集镇育红中学','育红街',['辛集育红中学','育红中学','育红街西段1号'],'育红街西段 1 号。'],
 [187,'清河湾学校','辛集市清河湾学校','永安街',['清河湾学校','清河湾小学','清河湾中学'],'妍园路与永安街交叉口东北侧。'],
 [236,'鹿城学校建华中学','辛集市建华中学','安定大街',['建华中学','安定东大街89号'],'安定东大街 89 号。'],
 [238,'辛集镇三中','辛集镇第三中学','束鹿大街',['辛集镇三中','镇三中','束鹿东大街164号'],'束鹿东大街 164 号。'],
 [239,'辛集市育才中学','','建设大街',['育才中学'],'建设大街与工业路交叉口东侧，路北。'],
 [240,'辛集市第二实验学校','','束鹿大街',['二实','第二实验学校','市二实','束鹿东大街133号'],'束鹿东大街 133 号。'],
 [241,'辛集信德中学(南校区)','辛集市信德中学','束鹿大街',['信德中学','信德南校区'],'束鹿大街与宴城路交叉口东南侧。'],
 [316,'辛集市育德学校','','教育路',['育德中学','教育南路3号'],'教育南路 3 号。'],
 [318,'辛集市方碑街小学','','方碑大街',['方碑小学','方碑街小学'],'方碑大街与宴西路交叉口西北侧，滑冰馆以南。'],
 [48,'辛集镇第一小学','','西华路',['镇一小','一小']],
 [44,'辛集镇第二小学','','东华路',['镇二小','二小']],
 [49,'辛集镇第三小学','','兴华路',['镇三小','三小']],
 [45,'辛集镇第四小学','','文昌路',['镇四小','四小']],
 [46,'辛集镇第五小学','','东华路',['镇五小','五小']],
 [43,'辛集镇第八小学','','文昌路',['镇八小','八小']],
 [88,'辛集镇第十小学&辛集镇第二中学','镇十小、镇二中','育红街',['辛集镇第十小学','辛集镇第二中学','镇十小','十小','镇二中'],'两所学校在底图上共用一个地块标注。'],
 [156,'辛集市第二医院','','建设大街',['二院','市二院','建设街57号'],'建设街 57 号。'],
 [168,'辛集市中医院','','安定大街',['中医院','市中医院'],'安定大街西段。'],
 [74,'鑫苑丽景','','教育路',['鑫苑丽景小区'],'方碑大街以南、教育路以东。按小区西侧支路位置设置步行入口。'],
 [78,'碧桂园天誉','','宴西路',['碧桂园·天誉'],'宴西路东、永安街北。两栋高层按航拍与季节阴影估位。'],
 [218,'','鑫苑国际城','永安街',['鑫苑国际'],'永安街南、教育路东。按登记地址和皮都国际酒店东侧住宅地块推定范围。'],
 [191,'时代华府','','安定大街',['时代华府东区'],'润泽湖公园南面，安定大街以南、朝阳路以西。临湖南岸的一排高楼与西美相邻。门楼为估位。'],
 [193,'格林印象','','教育路',['格林印象小区'],'教育路东，安定大街以南。东侧楼群延伸到滑冰馆边。门楼位置为近似。'],
 [194,'达沃斯小镇','','方碑大街',[],'方碑大街东段北侧，格林印象以南、方碑街小学以西。门楼位置为近似。'],
 [197,'百合东苑','','育红街'],
 [198,'','孔雀城','府北街',['康华孔雀城','孔雀城小区','孔雀城三期','孔雀城二期'],'文昌路东、府北街北，北侧临永安街。两份 2024 年评估台账与三期地址支持路东。2019 年一份名单写作路西，游戏保留位置推定提示。'],
 [199,'公园首府','','教育路',['辛集公园首府'],'教育路西侧、永安街南侧，万达广场以南。'],
 [216,'翡翠园','','教育路',[],'府北街南侧，教育路西侧。'],
 [235,'奥林盛园','','市府大街'],
 [242,'芳华小区','','育红街'],
 [246,'锦绣江南','','育红街'],
 [315,'鑫苑·翠景名邸','','束鹿大街',['翠景名邸']],
 [317,'时代华府西美','','安定大街',['时代华府·西美','西美'],'润泽湖西南，妍园路以东。西边和北边为高楼，靠里的几排较低。门楼位置为近似。'],
 [319,'尚璟公馆','','束鹿大街',[],'束鹿大街北侧，教育路以东。未区分建设分期，门楼为近似。'],
 [320,'佰盈御园','','教育路'],
 [321,'森林公园','森林公园小区','建设大街',['森林公园住宅区'],'当地小区名。'],
 [325,'瀚唐九章','','教育路'],
 [60,'润城悦府','','古城大街',['润城·悦府'],'古城大街南侧、宴西路以东。楼群高度依据屋顶与季节阴影估计。'],
 [80,'卓玺公馆','','民安街',[],'万达广场以北，民安街北侧。'],
 [185,'清河湾','清河湾 A / B 区','市府大街',['清河湾小区','清河湾','清河湾A','清河湾A区','清河湾B','清河湾B区'],'平安街以南、市府大街以北，朝阳路西。A、B 区沿用同一地块，分界未核实。'],
 [186,'清河湾','清河湾 C 区','平安街',['清河湾C','清河湾C区','清河湾C1区','清河湾C2区'],'永安街以南、朝阳路西，隔平安街与南面的 A / B 区相对。'],
 [183,'清河湾D区','清河湾 D 区','永安街',['清河湾D','清河湾D区'],'朝阳路以东、永安街以南，地块东部沿支路向南延伸。'],
 [182,'清河湾','清河湾 E 区','平安街',['清河湾E','清河湾E区'],'平安街以南、朝阳路东。古城大街北面的清河湾东区另设图钉。'],
 ['park34','芳华公园西园','','教育路',['芳华西园','芳华公园西区'],'教育路西侧。'],
 ['park35','芳华公园','','教育路',['芳华公园东园'],'教育路东侧，芳华小区西边。'],
]
const category={residential:'小区',school:'学校',construction:'小区',commercial:'公共建筑',hospital:'医院',park:'公园'}
const rectOf=pts=>({...bound(pts),p:pts})
const center=q=>{
 if(inPoly(q.p,q.x,q.z))return {x:q.x,z:q.z}
 // Find a label position within concave sites, away from its perimeter.
 let best=-1,at
 for(let i=1;i<16;i++)for(let j=1;j<16;j++){
  const x=q.x0+(q.x1-q.x0)*i/16,z=q.z0+(q.z1-q.z0)*j/16
  if(!inPoly(q.p,x,z))continue
  let d=Infinity
  for(let t=0;t<q.p.length-2;t+=2){
   const X=q.p[t],Z=q.p[t+1],u=q.p[t+2]-X,v=q.p[t+3]-Z
   const h=max(0,min(1,((x-X)*u+(z-Z)*v)/(u*u+v*v||1)))
   d=min(d,(x-X-u*h)**2+(z-Z-v*h)**2)
  }
  if(d>best){best=d;at={x,z}}
 }
 return at||{x:q.x,z:q.z}
}
export function districts(g){
 const out=[]
 const add=(id,name,anchor,road,sub,aliases=[],location='',areas=[],drop=null)=>{
  const q=(drop&&g.nearest(drop.x,drop.z,5,s=>s.r.id===drop.road&&s.a.comp===g.connected))||
    g.nearest(anchor.x,anchor.z,330,s=>s.r.name===road&&s.a.comp===g.connected&&!s.r.bridge&&!(s.r.flags&4))||
    g.nearest(anchor.x,anchor.z,390,s=>s.r.name&&s.a.comp===g.connected&&s.r.grade>0&&!s.r.bridge&&!(s.r.flags&4))||g.snap(anchor)
  if(!q||!g.within(q.x,q.z))return
  const curb=q.s.r.name||(drop?.road===q.s.r.id?drop.label:'')
  const note=location+(curb&&id!=='jinbi'&&id!==172?'沿'+curb+'停靠。':'')+(areas.length?'范围与楼体为估算。':id==='jinbi'||location.includes('推定')||location.includes('估算')?'':'图钉只标出大致方位。')
  out.push({id:'area-'+id,name,searchOnly:id==='jinbi',mapLabel:id==='jinbi'?'金碧花园（仅路段）':[198,'amber','xinrui','jiufang','liufang','tianrun','chengyuan'].includes(id)?name+'（推定）':null,x:q.x,z:q.z,h:q.s.h,view:bearing(q,anchor),anchor,subtitle:sub,aliases,note,radius:8.4,kind:7,areas})
 }
 for(const [id,src,name,road,aliases,loc,extra=[]] of sites){
  const park=typeof id==='string'
  const area=park?g.data.parks[+id.slice(4)]:g.data.land[id]
  if(!area||area[0]!==src)continue
  const areas=[rectOf(area[2])]
  for(const [other,expect] of extra)if(g.data.land[other]?.[0]===expect)areas.push(rectOf(g.data.land[other][2]))
  const label=name||src
  if(id===198)areas.push(rectOf([818,-1916,1115,-1911,1112,-1862,818,-1862]))
  const gate=({172:[823.8,2619.6],323:[939.7,2566.4],324:[1079.6,2389.3],198:[971.4,-1675.6],199:[1403.6,-1801.9],216:[1422.4,-1586],80:[1265,-2163],191:[-873.8,-811],317:[-1107,-814.8],193:[1554.6,-472.6],194:[1727.34,-144],74:[1503.65,89.3],319:[1715.4,419.4],182:[-602,-1659],183:[-611,-1931],185:[-998,-1399],186:[-995,-1696]})[id]
  add(id,label,gate?{x:gate[0],z:gate[1]}:center(areas[0]),road,category[park?'park':area[1]]||'街区',aliases,loc,areas)
 }
 if(g.data.land[184]?.[2]?.[0]===-970.9){
  add('qhn','清河湾北区',{x:-877,z:-2358},'古城大街','小区',['清河湾小区北区'],'妍园路以东、古城大街以南。根据高层楼群与学校的位置推定范围。外墙颜色与屋顶参考北区实景，门楼方位为估计。',[rectOf([-1224,-2369,-762,-2365,-762,-1974,-971,-1975,-971,-2224,-1224,-2226])])
 }
 add('qhe','清河湾东区',{x:-589,z:-2417},'古城大街','小区',['清河湾小区东区'],'古城大街北、朝阳路东。结合公开地址和长短季节阴影推定，具体界线与门楼位置待核。',[rectOf([-692,-2725,-398,-2722,-401,-2404,-695,-2406])])
 // West and east of Wenchang are distinguished by the 2024 public address
 // tables. Only use the street side and an estimated footprint, never units.
 add('chengyuan','澳森诚园',{x:1183.4,z:2612.2},'农贸街','小区 · 位置推定',['澳森诚园一期','澳森诚园小区','澳森·诚园'],'农贸街南、教育路西，京州幸福城东侧。仅按多期屋顶和阴影重建一部分住宅，北部空地和小区分界待核。',[rectOf([1065,2606,1409,2596,1400,2921,1064,2899])])
 add('jiufang','九方文昌园',{x:962.8,z:-1946.65},'永安街','小区 · 位置推定',['文昌园','九方文昌苑'],'文昌路东、永安街北，东邻天润家园。小区之间的分界和南侧入口为估算。',[rectOf([835,-2137,1025,-2134,1022,-1944,832,-1948])])
 add('tianrun','天润家园',{x:1110.5,z:-2013.5},'和谐路','小区 · 位置推定',['天润家园小区','辛集天润家园'],'万达广场往西，隔和谐路就是天润家园，再往西是九方文昌园。分界和东侧入口为估算。',[rectOf([1033,-2134,1119,-2133,1116,-1942,1030,-1943])])
 add('liufang','柳芳居',{x:780,z:-1588.4},'文昌路','小区 · 位置推定',['柳芳居小区'],'府北街南、文昌路西。隔文昌路与阳光琥珀园相望。入口按住宅间隙估算。')
 add('xinrui','鑫瑞花园',{x:781,z:-1812.5},'文昌路','小区 · 位置推定',['鑫瑞花园小区','鑫瑞'],'文昌路西、府北街北，隔文昌路与孔雀城相望。大门为估算。',[rectOf([695,-1919,787,-1918,785,-1675,692,-1676])])
 add('jinbi','金碧花园',{x:803,z:-1788},'文昌路','只能定位到路段',['金碧花园小区'],'仅查到文昌路西、原平安街北的记录，与鑫瑞花园的地址范围重合。未确认独立位置，图钉指向文昌路。')
 add('amber','阳光琥珀园',{x:825,z:-1583},'文昌路','小区 · 位置推定',['琥珀园','阳光琥珀园小区'],'名单记为市府北街南、文昌路东，地图取靠近文昌路的住宅作参照，范围和入口待核。')
 // Quadrant from published addresses, envelope estimated from block shadows.
 add('baiheeast','百合御景城东区',{x:1250,z:-2429.6},'古城大街','小区',['百合御景城','百合御景城东','百合东区'],'古城大街以北、教育路以西。东区范围为游戏估计，不含西区。',[rectOf([1144,-2714,1383,-2710,1379,-2452,1341,-2415,1340,-2385,1145,-2388])])
 add('furs','原辅材料市场（一期）',{x:1782.5,z:-2450},'古城大街','市场',['皮毛交易中心','皮毛交易中心原辅材料市场','原辅料市场','原辅材料交易中心','辅料市场'],'古城大街北侧，教育路以东，靠近宴西路。商铺和出入口按公开路网与屋顶分布估计。',[rectOf([1642,-2541,1921,-2539,1921,-2375,1641,-2377])],{x:1783.45,z:-2385.8,road:785432184,label:'市场南侧通道'})
 if(g.data.land[57]?.[0]==='辛集镇第十二小学'){
  const sch=rectOf(g.data.land[57][2])
  add(57,g.data.land[57][0],center(sch),'育红街','学校',['镇十二小','十二小','辛集第十二小学','十二小学'],'工业路以东，裴辛庄新民居一带。楼群参考公开屋顶数据，校门、立面和南侧通道为游戏估建。',[sch],{x:3502,z:828.12,road:0,label:'校区南侧通道'})
  const group=g.data.land[192]
  if(group?.[1]==='residential'&&group[2][0]===3350.8){
   const strip=[rectOf([3359,495,3656,500,3653,756,3353,753]),rectOf([3353,753,3433,755,3432,822,3352,821]),rectOf([3568,758,3652,761,3651,824,3568,823]),rectOf([3353,832,3636,835,3636,961,3351,956])]
   add(192,'裴辛庄新民居',{x:3504.74,z:628},'束鹿大街','小区',['裴辛庄新民居小区','裴辛庄小区'],'束鹿大街南侧、工业路以东，靠近镇十二小。范围与北侧入口依据学校、道路和住宅轮廓推定。与东边的裴辛庄村分开标注。',strip)
  }
 }
 add('railhotel','都市118（辛集火车站店）',{x:INN.x,z:INN.z},'兴华路','酒店',['都市118','都市118连锁酒店','都市118火车站店','辛集火车站店','都市118连锁酒店辛集火车站店'],'农贸街与兴华路交口南侧，沿街立面参考酒店公开照片。楼体位置、层高与邻铺布置为推定，店招可能变化。',[rectOf(innPerimeter)])
 const q=poolToWorld(0,19.79)
 out.push({id:'area-baying',name:'东巴营村小游园',mapLabel:'东巴营小游园（推定）',...q,h:BAY.a+Math.PI/2,view:BAY.a,anchor:{x:BAY.x,z:BAY.z},subtitle:'新垒头镇 · 位置推定',aliases:['东巴营小游园','东巴营村双塘','小游园','双塘石桥','东巴营村游园'],note:'参考 2022 年辛集发布的村景和多期卫星影像，暂放在村路北侧、两处疑似水面之间。位置、桥亭尺寸和水位均为游戏估算。',radius:7.4,kind:7,areas:[rectOf(parkBoundary)]})
 return out
}

export const matchesSite=(area,x,z)=>x>=area.x0&&z>=area.z0&&x<=area.x1&&z<=area.z1&&inPoly(area.p,x,z)
export const streetAliases={
 '黄石高速':['G1811','黄石高速公路'],'石衡高速':['S78','石衡高速公路'],'回新线':['X058'],
 '工业路':['G230工业路段','沧辛过境路'],'温成街':['温城路','温城街','温成路'],'酒厂路':['酒厂路西段'],
 '天王线':['天王公路','天王路'],'西小线':['西小公路'],'贾大线':['贾大公路'],'大宁线':['大宁公路'],
 '小辛庄线':['Y206','乡道206'],'故前线':['X002','县道002','故前公路'],'X002':['故前线北段'],
 '六前公路':['六前线','六前路'],'农贸街':['农贸大街'],
 '教育路':['教育北路','教育中路','教育南路','辛中路'],
 '兴华路':['兴华北路','兴华南路'],
 '建设大街':['建设街','建设东大街','建设西大街'],
 '府北街':['市府北街','府北街东段'],
 '妍园路':['安新线','妍园北路','妍园南路'],
 '东华路':['东华北路','东华南路'],
 '方碑大街':['方碑西大街','方碑东大街','方碑街'],
 '束鹿大街':['束鹿东大街','束鹿西大街','束鹿街'],
 '安定大街':['安定东大街','安定西大街','安定街'],
 '市府大街':['市府街','市府东大街','市府西大街'],
 '宴城路':['晏城路'],'宴西路':['晏西路'],'通武线':['G230','230国道'],'衡井线':['衡井公路'],'S392':['衡井线','衡井线东段'],'G307':['307国道','国道307','黄山线']
}
// Match a crossing only when both named ways really share a routable node.
// Overpasses, near misses and nearby alleys are intentionally absent.
export function crossings(g){
 const list=[]
 const aliases=r=>Array.from(new Set([r.corridor,...(streetAliases[r.corridor]||[]),...(r.numbers||[])]))
 // Prefer a shared main-road node. A frontage-road junction is still
 // searchable where no primary pair exists. Grade-separated roads do not share nodes.
 const merge=(item,first,second)=>{
  const both=[first,second]
  if(first.corridor!==item.names[0])both.reverse()
  for(let i=0;i<2;i++)for(const n of aliases(both[i]))if(!item.terms[i].includes(n))item.terms[i].push(n)
 }
 for(const pt of g.nodes){
  if(pt.comp!==g.connected||!pt.junction)continue
  const ways=pt.spokes.filter(s=>s.r.name&&s.r.grade>=1&&s.r.name!=='市府广场'&&s.r.name!=='皮革城广场')
  for(let j=0;j<ways.length-1;j++)for(let v=j+1;v<ways.length;v++){
   const a=ways[j],b=ways[v]
   if(a.r.corridor===b.r.corridor)continue
   // A small-angle T on an existing shared node can be a genuine junction.
   // Both named routes must be present and one must continue past the fork.
   const ruralT=ways.length===3&&(a.r.review==='country'||b.r.review==='country')
    &&ways.every(s=>s.r.grade>=2&&(s.r.corridor===a.r.corridor||s.r.corridor===b.r.corridor))
   if(!ruralT&&abs(a.dx*b.dz-a.dz*b.dx)<.32)continue
   const names=[a.r.corridor,b.r.corridor].sort()
   const name=names.join(' × ')
   const other=list.find(n=>n.name===name&&dist2(n,pt)<75*75)
   const sides=Number(a.r.name.endsWith('辅路'))+Number(b.r.name.endsWith('辅路'))
   if(other){
    merge(other,a.r,b.r)
    if(other.sides<=sides)continue
   }
   const point=other||{name,names,terms:[[],[]],kind:6,radius:10.1,subtitle:'交叉口'}
   Object.assign(point,{x:pt.x,z:pt.z,h:a.h,id:'cross-'+pt.index+'-'+name,sides,note:sides?'交点位于平行辅路上。位置按游戏路网估算。':'路口由游戏路网中的相交道路确定。'})
   if(!other){merge(point,a.r,b.r);list.push(point)}
  }
 }
 // Routes which meet more than once need a direction in both the list
 // and the destination title. Preserve names and IDs for matching.
 const forks={
  'G307 × 天王线':q=>q.x>15390?'往天宫营':'往前营',
  '回新线 × 贾大线':q=>q.x> -3310?'往郭永庄':'往东刘家庄',
  '故前线 × 西小线':q=>q.x>11730?'往军齐':'往中里厢',
  '工业路 × 通武线':q=>q.z>0?'南口':'北口'
 }
 for(const q of list){
  const qualifier=forks[q.name]?.(q)
  if(qualifier){
   q.mapLabel=q.name
   q.name+='（'+qualifier+'）'
   q.subtitle='交叉口 · '+qualifier
  }
  if(q.names.some(k=>g.streetNames.get(k)?.some(r=>r.review==='country'||r.review==='oldTown'||r.review==='nongmao')))q.note+=' 部分路名按公开资料推定。'
  if(q.names.includes('永安街')&&q.x>799&&q.x<1500){
   q.terms[q.names.indexOf('永安街')].push('文安街')
   q.note+=' 万达一带也能搜到“文安街”，游戏沿用登记地址的“永安街”。'
  }
  const numbers=[...new Set(q.terms.flat().filter(a=>/^[GSXY]\d+$/.test(a)))]
  if(numbers.length)q.note+=' 途经 '+numbers.join(' / ')+'。'
 }
 return list
}


// Consider "路口" as both a suffix and a final 路 followed by 口.
export function findCrossings(text,items,origin){
 const query=routeSearch(text).replace(/交叉路口|交叉口|十字路口|十字口|交汇处|交口|和(?!谐)|与|及|[×＋+,，、\/]/g,'')
 const tests=new Set([query,query.replace(/口$/,''),query.replace(/路口$/,'')])
 const out=[]
 const overlap=['g307','g230','通武线'].some(n=>['教育路','教育路北段'].some(m=>[...tests].some(q=>q===n+m||q===m+n||q===n+'x'+m||q===m+'x'+n)))
 if(overlap&&query.includes('g307'))return canalTargets
 for(const q of items){
  const [a,b]=q.terms.map(list=>list.map(routeSearch))
  if(query!==routeSearch(q.name).replace('×','')&&!a.some(l=>b.some(r=>l!==r&&(tests.has(l+r)||tests.has(r+l)||tests.has(l+'x'+r)||tests.has(r+'x'+l)))))continue
  if(out.some(z=>dist2(z,q)<45**2))continue
  out.push(q)
 }
 if(overlap)out.push(...canalTargets)
 return out.sort((a,b)=>dist2(a,origin)-dist2(b,origin))
}
