// A companion file for visual inspection in e.g. Earth, QGIS or another
// KML viewer. Does not access a player's save data or fetch any map tiles.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {marketOutline} from '../src/groundTruth.js'
import {mallPoint,mallPlans,towerSites} from '../src/mallSite.js'
import {hallPoint} from '../src/concourse.js'
import {trailLines,groveWalk} from '../src/orchardSite.js'
import {bayPool,bayCrossing} from '../src/pondSite.js'
import {stationsOf,busRoute,transfer} from '../src/service503.js'
import {parkMarkers} from '../src/parkSport.js'
import {readWorld} from '../src/geo.js'
import {placesFor,POIS,byId,pinOf} from '../src/places.js'
import {countrySources} from '../src/countryRoads.js'
import {canalTargets,roadNote} from '../src/roadNames.js'
import {inPoly} from '../src/math.js'
import {referenceText} from '../src/siteEvidence.js'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
globalThis.XJ_FILES=Object.fromEntries(['osm','cover','gba','dem','green','furrows','shape','fill','roof'].map(k=>['map/'+k+'.gz',readFileSync('map/'+k+'.gz').toString('base64')]))
const g=await readWorld(),all=placesFor(g)
const places=all.filter(q=>q.kind===0),single=places.filter(p=>!p.shared&&!p.ref)
assert.equal(places.length,344)
assert.equal(single.length,330)
assert.equal(new Set(places.map(p=>p.code)).size,344)
assert.equal(places.filter(p=>p.shared).length,4)
assert.equal(places.filter(p=>p.ref).length,10)
assert.equal(g.towns.length,15)
assert.equal(g.villages.length,331)
assert.ok(pinOf(byId.mall).x<1446&&pinOf(byId.leather).x>1480)
assert.ok(pinOf(byId.magnolia).x<1448&&pinOf(byId.magnolia).z< -2357)
assert.ok(pinOf(byId.express).x<1446&&pinOf(byId.express).z> -1925.9&&pinOf(byId.mall).z< -1925.9)
for(const q of [byId.leather,byId.mall,byId.express,byId.magnolia]){
 assert.ok(q.areas.some(a=>inPoly(a.p,q.anchor.x,q.anchor.z)))
}
const uses=['教育路','民安街','和谐路','永安街','府北街','古城大街','文昌路','市府大街']
const ll=p=>{
 const pair=g.toLonLat(p.x,p.z).map(v=>+v.toFixed(7)),test=g.fromLonLat(...pair)
 assert.ok(Math.hypot(test.x-p.x,test.z-p.z)<.01)
 return pair
}
const layers=Object.fromEntries(['教育路两侧与府北街','附近道路 · 开放底图','附近道路 · 游戏补绘','其他探索地标','城区公共设施和小区','十五个乡镇','居民点 · 含旧垒头共用点','街村目录 · 无独立坐标','辛中公园 · 设施估位','503 路北行 · 模拟线路与站牌','503 路南行 · 模拟线路与站牌','工业路以东 · 游戏补绘','游戏识别范围 · 非用地红线','全域有名道路 · 开放底图','全域补绘路段 · 位置推定','站前广场及支路','教育路与 307 国道 · 分层','路口 · 游戏导航点','教育路附近楼群 · 游戏体块','清河湾楼群 · 游戏体块','城东楼群 · 游戏体块','润泽湖南侧 · 游戏体块','教育路中段 · 游戏体块','推定水面 · 四期影像','徐家庄村南 · 底图差异','农贸街两侧 · 游戏体块','2 路北行 · 模拟线路与站牌','2 路南行 · 模拟线路与站牌','万达与皮革城 · 游戏体块和入口估位'].map(key=>[key,[]]))
const add=(index,geometry,name,source,description,more={})=>{
 const layer=Object.keys(layers)[index]
 layers[layer].push({type:'Feature',geometry,properties:{layer,name,source,description,...more}})
}
const point=(index,p,...other)=>add(index,{type:'Point',coordinates:ll(p)},...other)
const origin='开放地图 + 公开地址资料校对，图钉为游戏参照点'
const credit='© OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0'
const bayRef='辛集发布 2022 年村景与 Sentinel-2 水色、村路及屋顶间隙推定。https://www.thepaper.cn/newsDetail_forward_19897105'
const oldStory='https://www.fanshouji.com/zou-jin-xin-ji-shang-chang-jie-xun-bai-nian-shi-jing-bian/'
const oldRef='https://xy.xinji.gov.cn/article-details/qhddt/a08b4467-f1e8-4fec-abd2-201697915a60'
const location=p=>referenceText(p)||(p.id==='area-baying'?bayRef:p.id==='area-coach'?'OpenStreetMap 785439009，图钉落在站场内。https://www.openstreetmap.org/way/785439009':
 p.id==='area-railhotel'?'酒店公开地址与沿街照片估位。https://m.ctrip.com/html5/hotel/hoteldetail/19586627.html':
 p.id==='area-first'?'辛集发布 2020 年图片与开放建筑数据，近似点位。https://www.thepaper.cn/newsDetail_forward_8962252':
 p.id==='area-newhospital'?'迁建位置参考项目设计资料与卫星屋顶，启用状态待核。https://www.sdjzsj5y.com/news/717.html':
 p.id==='area-198'||p.id==='area-192'?'公开地址推定地块':p.kind===4?origin:'开放地图或地址推定')
const reference=g.fromLonLat(115.22068637,37.94542483)
point(0,reference,'府北街 · 分享视角中心','分享的相机参数。'+referenceText({id:'area-198'}),'北纬 37.94542483，东经 115.22068637。在游戏中文昌路以东、府北街以北，向北约 220 米是永安街。')
for(const p of [...POIS,...g.districts]){
 const focus=['mall','leather','hotel','express','magnolia','area-baiheeast','sakura','area-198','area-199','area-216','area-80','area-xinrui','area-liufang','area-jiufang','area-tianrun','area-amber','area-jinbi'].includes(p.id)
 point(focus?0:p.kind===4?3:4,pinOf(p),p.mapLabel||p.name,location(p),p.note,{game_id:p.id})
 for(const a of p.areas||[]){
  const ring=[]
  for(let j=0;j<a.p.length;j+=2){
   const xy=ll({x:a.p[j],z:a.p[j+1]})
   if(!ring.length||ring.at(-1)[0]!==xy[0]||ring.at(-1)[1]!==xy[1])ring.push(xy)
  }
  if(ring.length<3)continue
  if(ring.at(-1)[0]!==ring[0][0]||ring.at(-1)[1]!==ring[0][1])ring.push(ring[0])
  let area=0
  for(let j=1;j<ring.length;j++)area+=(ring[j][0]-115)*(ring[j-1][1]-37)-(ring[j-1][0]-115)*(ring[j][1]-37)
  if(area>0)ring.reverse()
  add(12,{type:'Polygon',coordinates:[ring]},p.mapLabel||p.name,location(p),'此面只用于游戏内到达判定，含估计区域，不代表实际用地边界。'+p.note,{game_id:p.id})
 }
}
const pairsToWorld=a=>Array.from({length:a.length/2},(_,i)=>ll({x:a[2*i],z:a[2*i+1]}))
// Allow the supplied Google Earth view to be compared with the game at
// street level. No satellite images or map service assets are included.
const pairSource=location(byId.mall)
const modelNote='图层用于对比游戏位置。轮廓、厚度、高度和入口均为估计值，未使用实测图纸。'
function pairShape(name,coords,h){
 const ring=pairsToWorld(coords)
 let a=0
 for(let i=0;i<ring.length;i++){
  const p=ring[i],q=ring[(i+1)%ring.length]
  a+=(p[0]-115)*(q[1]-37)-(q[0]-115)*(p[1]-37)
 }
 assert(Math.abs(a)>1e-10)
 if(a<0)ring.reverse()
 add(28,{type:'Polygon',coordinates:[[...ring,ring[0]]]},name,pairSource,modelNote,{game_height_m:h,inferred:true,vertical_reference:'above_ground'})
}
pairShape('辛集国际皮革城 · 主体估位',marketOutline,20.7)
mallPlans.forEach((ring,i)=>pairShape(i?'万达北侧 · 楼体估位 '+i:'辛集万达广场 · 主体估位',ring,i?14.78:20.72))
for(const [u,v,w,d,h] of towerSites){
 const coords=[[-1,-1],[-1,1],[1,1],[1,-1]].flatMap(([a,b])=>{
  const {x,z}=mallPoint(u+w*a/2,v+d*b/2)
  return [x,z]
 })
 pairShape('万达'+(u>0?'北':'南')+'塔 · 游戏估位',coords,h)
}
for(const [name,p] of [['万达东门',mallPoint(0,1.124)],['万达南门',mallPoint(-55.293,-148)],['国际皮革城西侧中庭入口',hallPoint(0,.996)]]){
 point(28,p,name+' · 游戏入口估位',pairSource,modelNote,{inferred:true})
}
const orchardRef=location(byId.orchard)
const orchardNote='游戏参照物，未核实园界、入口或园内道路。不可用于现实导航。'
point(3,byId.orchard,'苗家营百年梨园 · 车辆抵达点（模拟）',orchardRef,orchardNote,{game_id:'orchard-road'})
point(3,groveWalk,'苗家营百年梨园 · 游园起点（模拟）',orchardRef,orchardNote,{game_id:'orchard-walk'})
for(const [i,line] of trailLines.entries())add(12,{type:'LineString',coordinates:pairsToWorld(line)},'苗家营百年梨园 · '+['主园路','西步道','东步道'][i]+'（模拟）',orchardRef,orchardNote)
const pB=pairsToWorld(bayPool).reverse()
add(12,{type:'Polygon',coordinates:[[...pB,pB[0]]]},'东巴营村小游园 · 池岸估位',bayRef,'游戏场景的上岸线。范围、尺度与实景可能有差异。')
add(12,{type:'LineString',coordinates:pairsToWorld(bayCrossing)},'东巴营村小游园 · 石桥估位',bayRef,'位置、水位及桥亭尺寸未实测。')
for(const q of g.basins){
 const outline=pairsToWorld(q.water).reverse()
 const ref='含经处理的 Copernicus Sentinel-2 数据（2024 至 2026 年），波段分辨率约 10 米。'
 add(23,{type:'Polygon',coordinates:[[...outline,outline[0]]]},q.nearest+'附近水面（推定）',ref,'可见岸线近似轮廓，地名仅用于说明相对位置。无水深、用途或实际出入信息。',{ndwi_dates:['2025-06-10','2026-11-22','2026-09-10','2024-07-20'],ndwi:q.ndwi,approximate:true})
}
add(24,{type:'LineString',coordinates:pairsToWorld([-2914.9,-2902.7,-2912.2,-2651.2,-2909.7,-2465.7])},'底图断头路 · 游戏截去的部分','https://www.openstreetmap.org/way/785432660','与水面位置冲突。游戏中已截断，保留原始记录用于核对。')
for(const p of parkMarkers)point(8,p,'辛中公园 · '+p.name,'河北省体育局 2024 年公园航拍与开放地图园路','按游戏中的布局标示，非实测坐标。')
for(const a of g.roads){
 if(!a.id&&(a.flags&64)&&a.segs[0].a.x>3000&&a.segs[0].a.z>-170&&a.segs[0].a.z<912){
  const coords=[ll(a.segs[0].a),...a.segs.map(s=>ll(s.b))]
  const label=a.name?a.name+'东延':a.w<6?'镇十二小附近通道（推定）':'游戏掉头段'
  const source=a.name==='方碑大街'?'长城网 2025 年 2 月路段报道。https://xinji.hebccw.cn/system/2025/02/28/102036187.shtml':'公开道路与遥感图估位'
  add(11,{type:'LineString',coordinates:coords},label,source,'中心线为游戏补绘。未确认实际交叉口、通行方向及开放状态。')
 }
 const manual=!!(a.flags&64)||!a.id
 const plaza=a.id>=785432015&&a.id<=785432019||a.id===785432045
 if(plaza||manual||a.name){
  const coords=[ll(a.segs[0].a),...a.segs.map(s=>ll(s.b))]
  const idx=plaza?15:manual?14:13
  const attrs={game_width_m:a.w,...(a.id?{osm_way:a.id}:{}),inferred:manual,name_inferred:!!a.review||a.name.endsWith('辅路'),route_refs:(a.numbers||[]).join(';')}
  const extra=a.review==='nongmao'?' '+referenceText({id:'road-'+a.name}):a.name==='永安街'&&(a.id===785433046||a.flags&64)?' '+referenceText({id:'road-wenan'}):a.review==='oldTown'?' '+oldRef+' '+oldStory+' https://www.hbswwkg.com/2021-11/15/content_8667013.html https://xinji.hebccw.cn/system/2024/07/30/101357741.shtml https://www.sohu.com/a/1055840350_121123992 https://map.baidu.com/search/'+encodeURIComponent('辛集市'+a.name):a.review==='country'?' '+countrySources(a).join(' '):a.review==='brewery'?' https://m.thepaper.cn/newsDetail_forward_32563054 https://www.thepaper.cn/newsDetail_forward_5057385':''
  const desc=roadNote(a)+extra+' 分车道、匝道分别表示。游戏简化了曲线，路宽和方向均不可用于现实导航。'
  add(idx,{type:'LineString',coordinates:coords},a.name||(plaza?'站前路段（未命名）':'补绘通道'),manual?'按公开资料和通行需求推定':'© OpenStreetMap contributors，部分路名调整',desc,attrs)
  if(a.review==='north'||a.numbers?.length===2&&a.numbers.includes('G307')){
   const up=a.review==='north'
   add(16,{type:'LineString',coordinates:coords},up?'上层 · 教育路':'下层 · G307 / G230','https://www.openstreetmap.org/way/'+a.id,desc,{...attrs,level:up?'over':'under'})
  }
 }
 if(!uses.includes(a.corridor))continue
 // Clip only the presentation window. The subset is not a city road survey.
 let line=[]
 const flush=()=>{
  if(line.length>=2){
   const custom=!!(a.flags&64)
   add(custom?2:1,{type:'LineString',coordinates:line},a.name,custom?'游戏补绘':'OSM 道路几何，部分路名已调整',
    custom?'依据公开地址关系近似补绘，形状、路口和宽度未测绘。':roadNote(a)+' 只显示教育路北段附近的路网，存在分车道和历史数据。',{...(a.id?{osm_way:a.id}:{}),name_inferred:!!a.review||a.name.endsWith('辅路'),route_refs:(a.numbers||[]).join(';')})
  }
  line=[]
 }
 for(const s of a.segs){
  if(s.x<514||s.x>2386||s.z< -2832||s.z> -1011){flush();continue}
  if(!line.length)line.push(ll(s.a))
  line.push(ll(s.b))
 }
 flush()
}
for(const p of canalTargets)point(16,p,p.name,'开放路网与游戏车道入口',p.note,{game_id:p.id,level:p.layerKey})
for(const p of g.crossings)point(17,p,p.name,'相交道路的共用节点，非测量中心',p.note,{game_id:p.id,road_a:p.names[0],road_b:p.names[1],side_count:p.sides})
for(const p of g.towns)point(5,p,p.name,'OpenStreetMap',p.note||'乡镇居民点坐标，不表示乡镇政府或边界。',{code:'130181'+p.code})
for(const p of g.villages){
 const share=p.code==='100237'
 const codes=share?places.filter(a=>a.shared).map(a=>'130181'+a.code).join(','):'130181'+p.code
 point(6,p,p.name,'OpenStreetMap，区划表校名',share?'旧垒头一至四村共用一个居民点，无法细分。':p.note||'居民点附近，不代表村委会或门牌。',{code:codes,town:p.parent})
}
for(const p of places.filter(a=>a.ref))add(7,null,p.name,'市政府区划表及 2023 年统计目录',p.note,{code:'130181'+p.code,town:p.parent})
for(const code of [503,2])for(const dir of [1,-1]){
 const i=(code===2?26:9)+(dir===1?0:1)
 const line=busRoute(g,dir,code)
 const stations=stationsOf(g,dir,code)
 const source=code===2?'2 路公开站表与本站路网 · https://www.modiauto.com.cn/cx/bus_81506.html · https://www.icauto.com.cn/chuxing/bl_71511.html':'辛集公交 2026-08 试运行线路图 · https://xinji.hebccw.cn/system/2026/08/28/102217391.shtml'
 const note='按公开站序匹配游戏道路，实际站位不详。'+(code===2?'范家庄终点暂放在工业路北端。':'只模拟辛集段。')+'不能用于现实出行。'
 const points=[]
 for(let u=0;u<line.len;u+=7)points.push(ll(line.at(u)))
 points.push(ll(line.at(line.len)))
 add(i,{type:'LineString',coordinates:points},code+' 路 · '+line.heading,source,note,{line:code,direction:dir,stops:stations.length})
 for(const q of stations){
  assert(q.marker)
  const order=String(q.index+1).padStart(2,'0')
  point(i,q.marker,order+'  '+q.name,source,line.heading+'。'+note,{game_id:q.id,line:code,order:q.index+1,direction:dir,stop_name:q.name,interchange:transfer(q)?.code||null})
 }
}
// Model elevations are metres above the local ground in the game.
const floors=[]
for(const cell of g.tiles.values())for(const b of cell.buildings){
 if(!b.scheme)continue
 const corners=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,v])=>ll({x:b.x+a*b.hw*b.co-v*b.hd*b.si,z:b.z+a*b.hw*b.si+v*b.hd*b.co}))
 const t=b.scheme>=28&&b.scheme<=31?25:b.scheme>=18?b.x<0?21:22:b.x<0?19:b.x>3000?20:18
 const title=b.stores?'临街商铺':b.scheme===8?'原辅料商铺':'楼体'
 const source='游戏建模 · 地址关系和遥感阴影估计（Copernicus Sentinel-2）。形体含程序生成部分。'
 const shape={type:'Polygon',coordinates:[corners]}
 const props={game_floors:b.floors,game_height_m:+b.h.toFixed(2),inferred:true,vertical_reference:'above_ground'}
 const description='模拟高度约 '+Math.round(b.h)+' 米。此图层用于对照游戏天际线，不表示实际层数、门牌、权属或实测界址。'
 add(t,shape,title+' · 游戏 '+b.floors+' 层',source,description,props)
 floors.push(b.floors)
}
assert.equal(floors.length,g.homeCount)
// No automatic links, network overlays, routing endpoints or third-party imagery.
const xml=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const title='归途 · 辛集　地理核对图'
const desc='仅核对游戏近似位置。青色为开源路网，橙色为补绘路段。默认展开教育路北段，可按需开启村镇与其他地标。楼群为自制示意体块，默认隐藏。图钉和道路均不能作为实际导航或行政区划依据。'+credit
const style=(id,color)=>'<Style id="'+id+'"><LineStyle><color>'+color+'</color><width>3</width></LineStyle></Style>'
const markers=Object.entries(layers).map(([key,list],i)=>{
 const visible=i<3?1:0
 const body=list.filter(f=>f.geometry).map(({geometry:geo,properties:p})=>{
  const coords=geo.coordinates
  const geometry=p.game_height_m?'<styleUrl>#model</styleUrl><Polygon><extrude>1</extrude><altitudeMode>relativeToGround</altitudeMode><outerBoundaryIs><LinearRing><coordinates>'+coords[0].map(x=>x.join(',')+','+p.game_height_m).join(' ')+'</coordinates></LinearRing></outerBoundaryIs></Polygon>':geo.type==='Polygon'?'<styleUrl>#'+(i===23?'water':'area')+'</styleUrl><Polygon><outerBoundaryIs><LinearRing><coordinates>'+coords[0].map(x=>x.join(',')).join(' ')+'</coordinates></LinearRing></outerBoundaryIs></Polygon>':
   geo.type==='Point'?'<Point><coordinates>'+coords.join(',')+'</coordinates></Point>':'<styleUrl>#line'+i+'</styleUrl><LineString><tessellate>1</tessellate><coordinates>'+coords.map(x=>x.join(',')).join(' ')+'</coordinates></LineString>'
  const view=p.name==='府北街 · 分享视角中心'?'<LookAt><longitude>115.22068637</longitude><latitude>37.94542483</latitude><range>716.40216666</range><tilt>0</tilt><heading>0</heading><altitudeMode>clampToGround</altitudeMode></LookAt>':''
  return '<Placemark><name>'+xml(p.name)+'</name><visibility>'+visible+'</visibility>'+view+'<description>'+xml([p.town,p.code,p.source,p.description,credit].filter(Boolean).join(' · '))+'</description>'+geometry+'</Placemark>'
 }).join('\n')
 return !body?'':'<Folder><name>'+xml(key)+'</name><visibility>'+visible+'</visibility>\n'+body+'\n</Folder>'
})
const kml='<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>'+title+'</name><description>'+desc+'</description>'+
 '<LookAt><longitude>115.2254</longitude><latitude>37.94739</latitude><range>2000</range><tilt>0</tilt><heading>0</heading></LookAt>'+
 '<Style id="model"><LineStyle><color>d6acdcfd</color><width>1</width></LineStyle><PolyStyle><color>9d78ace3</color></PolyStyle></Style>'+
 '<Style id="area"><LineStyle><color>f2b7effc</color><width>2</width></LineStyle><PolyStyle><color>30b7effc</color></PolyStyle></Style>'+
 '<Style id="water"><LineStyle><color>ffe8d164</color><width>2</width></LineStyle><PolyStyle><color>68c79d24</color></PolyStyle></Style>'+
 style('line26','ff71adff')+style('line27','ffecc75f')+style('line24','ea4274ff')+style('line16','f567b9ee')+style('line13','e1ddf366')+style('line14','ea4274ff')+style('line15','efc4ecfb')+
 style('line1','edddf366')+style('line2','ed4274ff')+style('line9','ff96d93f')+style('line10','ff5197e3')+style('line11','ed4274ff')+'\n'+markers.join('\n')+'\n</Document></kml>'
assert.ok(layers['附近道路 · 游戏补绘'].length>3)
assert.equal(layers['工业路以东 · 游戏补绘'].length,7)
const features=Object.values(layers).flat()
mkdirSync('survey',{recursive:true})
writeFileSync('survey/辛集地理核对.kml',kml)
writeFileSync('survey/辛集地理核对.geojson',JSON.stringify({type:'FeatureCollection',name:title,description:desc,features}))
console.log(Object.fromEntries(Object.entries(layers).map(([k,v])=>[k,v.length])))
console.log('Map points',features.filter(f=>f.geometry?.type==='Point').length,'crossings',g.crossings.length,'buildings',g.count)

