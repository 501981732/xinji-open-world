import {groveCenter,groveStop,groveZone,GROVE} from './orchardSite.js'
import {xyArrival,xyBounds} from './xinyuSite.js'
import {shopFootprint,shopStop} from './pictureHouse.js'
import {roadNote,canalTargets} from './roadNames.js'
import {onFlowerWalk} from './blossom.js'
import {directory} from './registry.js'
import {districts,streetAliases,crossings,matchesSite} from './districts.js'
import {nearPlaza} from './groundTruth.js'
import {PI,bound,abs,min,max,hypot,dist,dist2,clamp} from './math.js'

import {hospitalOld,hospitalEast} from './medicalSites.js'
import {coachParcel,stationForecourt} from './coachSite.js'
export const HOME={x:1514.66,z:-2089.08,h:.00592}
export const title='归途 · 辛集'
export const POIS=[
 ['leather','辛集国际皮革城',1513.46,-2089.08,.00592,'皮都的橱窗','教育路东侧，向西隔路可见辛集万达广场。从西侧中门步行进场，左侧扶梯上行，右侧下行。中庭布局按照片推测。',95,1.05],
 ['tower','辛集电视塔',-36.7,43,-.018,'城市的坐标','兴华路与方碑大街在塔下交会。沿兴华路往北走，天黑后更好认。',178,-.018],
 ['square','市府广场',67,-1352.5,1.58,'穿城东西','市府大街横穿城区。广场北侧是市政府，向西可以去润泽湖。',85,2.97],
 ['lake','润泽湖公园',-741,-1086,3.14,'桥边听风','在市府大街和朝阳路交叉口西南角。沿东侧步道进园，穿过广场，白石桥就在湖湾边。',315,-1.57],
 ['station','辛集站',-36.9,2800.9,3.026,'老站台','从兴华路南端穿过车站街，沿站前车道进广场。石德铁路从车站后方斜穿城区。',126,3.841],
 ['south','辛集南站',-434.1,5246.5,5.07,'下一站，家乡','沿盛辛路向南，富强大街以南是站前广场。越过站房，能看见石济客专的高架。',172,3.5],
 ['bridge','辛中桥',1444,4076,0,'越过铁道','从河北辛集中学附近向南，跨越石德铁路，通往衡井线。全段约 961 米，双向六车道。',110,0],
 ['aosen','澳森全民健身中心',538,-3458.7,-1.56,'体育馆南广场','澳森大街以北、文昌路以西。主馆西边是足球场，东边是停车场。沿南广场的石阶走上二层。',124,-.32],
 ['wetland','锦绣湿地',4539.1,-1356,.01,'木栈道','从市府大街与东外环路的西北角进入西区。沿小路向西北走，木栈桥通向芦苇丛。',345,-.66],
 ['garden','浣溪园',2209,1462,1.58,'云水间','建设街与宴城路交叉口西南角。从北侧穿过门廊，沿曲径走过白石桥，绕水榭看夜景。',181,3.43],
 ['painting','王下村',17536,-12464,1.57,'墙上的丰年','天宫营乡的农民画小镇。沿村路找到彩色壁画，拍下田野的颜色。',155,0],
 ['mall','辛集万达广场',1434,-2000.3,.003,'教育路西侧','永安街以北，教育路西侧。隔教育路就是辛集国际皮革城。进东门后左手上行扶梯通往三楼影院，室内为模拟。',68,-1.262],
 ['peace','和平公园',-52.6,-19,3.13,'松柏之间','从兴华路向西进入辛集市烈士陵园。纪念碑在南侧，东侧是碑林。请在路边下车，步行参观。',40,-1.57],
 ['school','河北辛集中学',1449,3652,.01,'放学路上','教育南路一号，辛中桥北侧。黄白校门内的石头上刻着“学不忘国，学不忘民”。',134,1.57],
 ['north','清河湾公园',-736,-2806,.008,'城北树影','朝阳路以西、妍园路以东的绿地。公园名沿用地图标注，内部园路为游戏近似。',63,-1.56],
 ['football','澳森足球场',424.7,-3502,0,'跑道边','全民健身中心西侧的室外场地。从体育馆向西，穿过通道便是跑道和草坪。',101,-.78],
 ['hotel','皮都国际酒店',1542,-1883,-.012,'皮革城南侧','从教育路东侧进酒店前的停车场。从这里向北看是皮革城侧门。',72,1.525],
 ['yiji','河北一集市场',-310.2,1392.1,-1.55,'一集钟声','建设大街路北，正对金鹿公园。钟楼东边是旭门，西边是霞门。走进门洞，可以逛逛市场里的街巷。',101,-.008],
 ['ice','辛集滑冰馆',1966.7,-457.9,3.14,'白色穹顶','宴西路以西，方碑街小学北侧。到橙色门廊下车，步行穿过北面入口，向前走上冰面。',66,3.989],
 ['jinlu','金鹿公园',-313,1420.6,1.59,'树荫下的喷泉','建设大街与西华路交叉口东南角。向北望是河北一集，往南沿小路走到喷泉和林荫道。',115,3.157],
 ['yizhong','辛集市第一中学',1738.27,-1349.6,.005,'市府东大街 109 号','沿市府大街向东走，过教育路往北看。校门右侧是金色校名，正对红砖教学楼。2004 年，学校搬到这里。',65,.008],
 ['sakura','府北街 · 赏樱段',1198.4,-1655.38,1.583,'和谐路至教育路','沿府北街从和谐路向东走，公园首府在北，翡翠园在南。选「赏樱」步行看春花，设置里可切换季节。',32,1.583],
 ['stag','金鹿腾飞',460.3,-5733.4,.049,'城北市标','沿兴华路往北，石津运河南岸、307 国道路口。按辛集发布记载，金鹿市标 1995 年迁到这里。雕塑约 5 米，八棱柱基座约 10 米。岛位与朝向按资料估算。',55,-.108],
 ['area-qingli','清利寺',3680.14,-1030.13,1.5654,'六郎营 · 清利禅音','市府大街东段以南，毗邻六郎坊。沿中轴走过放生池，能看到大雄宝殿的两层檐。南侧入口和院内步道为游戏推定。',55,-.03],
 ['area-park6','辛中公园',1459.61,2446.7,.005,'学府书香','教育路与农贸街交叉口东北角。沿西门进园，经过「教泽宏深」水景就到中心广场。球场在广场东南，现校址再往南约 1.2 公里。',93,1.62],
 ['art','赵望云艺术馆',5104.95,-1923.29,-.114,'锦绣湿地北区','六前公路北侧，主馆和两座副馆呈品字形。沿中央通道步行进馆，墙上会展出你最近拍的八张照片。外观按公开资料近似，影展和内景为游戏创作。',59,-.114],
 ['magnolia','白玉兰酒店',1422.2,-2357.65,-1.554,'百合 SOHO · 教育中路','古城大街与教育路交口西北侧，斜切的门厅朝向路口。酒店位置参考公开地址和街角形状，楼群布局与高度为估计。',74,-.607],
 ['express','辛集中心智选假日酒店',1446.1,-1897.5,3.146,'永安街西南角','教育路和永安街交口西南角。向北隔永安街就是万达广场，往东隔教育路可见皮都国际酒店。门前有金色的镂空球和两片绿篱。位置及立面按资料估计。',62,-1.843],
 ['area-first','辛集市第一医院（束鹿西大街）',-114.6,447.55,1.6378,'市一院 · 双弧门楼','束鹿西大街 2 号，在兴华路西侧。门楼造型参考辛集发布的 2020 年路口照片。这里只作城市地标展示。',74,3.174],
 ['area-newhospital','辛集市第一医院（新院区）',3242.08,457,-1.557,'工业路以东 · 迁建项目','束鹿大街以北、方碑大街以南。根据项目选址与卫星屋顶位置估建。外观、出入口为模拟，未核实启用状态。',121,.004],
 ['area-coach','辛集客运站',-15.262,2679.07,-3.12282,'车站街北 · 兴华路西','位于农贸街与车站街之间，往南可到辛集站。站场范围取自开放地图，站房、进出口和车辆为模拟，未核实现行班次。',67,-1.38], 
 ['shangchang','商场街 · 老城',176.69,2213.96,1.654,'商古巷 · 旧址估位','兴华路以东，东华路以西。沿街找找老图书馆、红顶平房和商古巷。旧址按走访记录和建筑轮廓重构，位置、外观和店铺为推测。',62,3.223],
 ['beiguo','北国商城',shopStop.x,shopStop.z,shopStop.h,'兴华北路 76 号','兴华路西侧，束鹿大街以北。楼体按开放建筑轮廓估位。五楼影城见 2018 年开业报道。外立面和室内为游戏创作，未核实现时营业情况。',54,-1.5726],
 ['xinyulou','信誉楼商厦',xyArrival.x,xyArrival.z,xyArrival.h,'兴华路东 · 顺城街北','沿兴华路从老城往北过顺城街，右侧的浅绿商厦就是信誉楼。转角玻璃和主入口参考集团门店照片。门前广场、陈列和周围楼高为估建。',56,.966],
 ['orchard','苗家营百年梨园',groveStop.x,groveStop.z,groveStop.h,'前营乡 · 位置推定','六前公路以北，桃园村以东。可沿小路穿过木门，走到梨树下。这里按植被和节庆路线选景，入口与游园范围为模拟。',65,GROVE.a],
].map(([id,name,x,z,h,subtitle,note,r,view],i)=>({id,name,x,z,h,subtitle,note,r,view,index:i,kind:4}))
// A destination is a safe place to arrive, its label marks the actual site.
// Keep the two apart especially on wide, divided roads.
const anchors={
 orchard:[groveCenter.x,groveCenter.z],
 xinyulou:[54.9,1771.8],beiguo:[-97.6,268.2],
 shangchang:[176.5,2219.57],
 'area-coach':[-69.4,2666.2],
 'area-first':[-117.5,508],'area-newhospital':[3245,289],
 'area-qingli':[3676.4,-1159.9],bridge:[1437.9,4076],
 'area-park6':[1578,2450],
 art:[5099.9,-1967.4],
 stag:[455.7,-5775.7],
 sakura:[1283,-1656.69],leather:[1693,-2124],mall:[1276,-2016],hotel:[1594,-1883],express:[1401,-1886],magnolia:[1385,-2410],
 tower:[-40.31,-114.12],square:[82,-1258],lake:[-997,-1104],
 station:[-82.4,2854.7],south:[-462.8,5323.1],
 aosen:[518,-3565],football:[365,-3567],wetland:[4434,-1542],garden:[2192,1610],
 peace:[-177,-14],north:[-997,-2812],school:[1490.2,3651.8],
 yizhong:[1739,-1447],yiji:[-310.2,1371],jinlu:[-314,1478],ice:[1920,-391]
}
for(const q of POIS){
 const a=anchors[q.id]
 if(a)q.anchor={x:a[0],z:a[1]}
}
export const pinOf=q=>q?.anchor||q
function bindSites(g){
 const area=(p)=>({...bound(p),p})
 const box=(x,z,u,v)=>area([x,z,u,z,u,v,x,v])
 const land=(i,name)=>g.data.land[i]?.[0]===name?[area(g.data.land[i][2])]:[]
 const park=name=>g.data.parks.filter(p=>p[0]===name).map(p=>area(p[2]))
 const assigned={
  orchard:[area(groveZone)],
  xinyulou:[area(xyBounds)],beiguo:[area(shopFootprint)],
  shangchang:[area([14,2189,170,2200,235,2204,316,2214,397,2227,394,2248,311,2239,235,2230,197,2227,180,2226,176,2260,166,2259,171,2224,15,2215])],
  'area-first':[area(hospitalOld)],'area-newhospital':[area(hospitalEast)],
  leather:land(145,'辛集国际皮革城'),mall:land(58,'辛集万达广场'),hotel:land(77,'皮都国际酒店'),magnolia:[area([1342,-2414,1380,-2414,1380,-2453,1428,-2453,1428,-2373,1342,-2373])],express:[box(1386.8,-1916,1443.2,-1865.2)],
  school:land(178,'河北辛集中学'),yizhong:land(219,'辛集市第一中学'),
  wetland:[7,30,31].map(i=>area(g.data.parks[i][2])),
  ice:[box(1886,-445,1957,-346)],
  aosen:[box(428,-3681,791,-3404)],football:[box(296,-3661,422,-3468)],
  yiji:[box(-465,1127,-169,1386)],
  'area-qingli':[area([3645,-1227,3702,-1229,3706,-1051,3688,-1050,3687,-1026,3673,-1026,3672,-1049,3650,-1049])],
  art:[box(5047,-1993,5156,-1911)],
  stag:[box(451,-5781,461,-5770)],
  tower:[box(-65,-138,-17,-87)],
  'area-coach':[area(coachParcel)],
  station:[area(stationForecourt)],
  south:[area([-615,5301,-543,5082,-268,5179,-355,5405])],
  bridge:[box(1425,3690,1454,4604)]
 }
 for(const p of POIS)p.areas=assigned[p.id]||park(p.name)
}
// A shop or park label must not jump across an arterial. Use the parcel on
// the ground, the correct forecourt, or a narrow stop at a marked entrance.
export function siteAt(g,p){
 const {x,z}=p,key=nearPlaza(x,z)
 if(onFlowerWalk(x,z))return {poi:byId.sakura,road:'府北街'}
 if(x>5047&&x<5156&&z>-1993&&z< -1911)return {poi:byId.art}
 if(key==='road'){
  const nearby=g.districts.find(t=>!t.searchOnly&&dist2(p,t)<10.6**2)
  return {road:'教育路',nearby}
 }
 if(key==='jianshe')return {road:'建设大街'}
 if(key)return {poi:byId[key]}
 if(x>1440&&x<1522&&z> -5650&&z< -5420){
  if(g.onCanalBridge(p))return {road:'教育路 · 跨线段'}
  if(g.nearest(x,z,7,s=>s.r.id===785445335||s.r.id===785445336))return {road:'G307 / G230 共线段'}
 }
 if(x>1423&&x<1457&&z>3690&&z<4604){
  const road=g.nearest(x,z,12)
  if(g.onXinBridge(p))return {poi:byId.bridge}
  if(road?.s.r.name&&!road.s.r.xinBridge)return {road:road.s.r.name}
 }
 for(const q of POIS){
  if(q.id==='bridge')continue
  if(q.areas?.some(a=>matchesSite(a,x,z)))return {poi:q}
 }
 for(const q of g.districts){
  if(q.areas.some(a=>matchesSite(a,x,z)))return {district:q}
 }
 const near=closestPlace(POIS,p,168)
 if(near){
  const d=dist(near,p)
  if(near.id==='painting'&&d<near.r)return {poi:near}
  if(near.id==='school'&&x>=1443&&x<=1493&&Math.abs(z-3652)<18)return {poi:near}
  if(near.id==='yizhong'&&x>1705&&x<1777&&z<-1342&&z>=-1368)return {poi:near}
  if(near.id==='peace'&&x< -50&&x> -99&&Math.abs(z+19)<15)return {poi:near}
  if(near.id==='tower'&&Math.abs(x+41)<14&&z> -91&&z<55)return {poi:near}
  if(!['mall','leather','jinlu','yiji','bridge'].includes(near.id)&&d<11.45)return {poi:near}
 }
 // A roadside pull-off is intentionally small. A projected point such as a
 // terminal has no inferred parcel boundaries.
 for(const t of g.districts)if(!t.searchOnly&&(dist2(p,t)<10.6**2||!t.areas.length&&dist2(p,t.anchor)<32**2))return {district:t}
 return {}
}
const keys={
 orchard:['百年梨园','梨园','苗家营村百年梨园','前营乡百年梨园','苗家营梨园','古梨园','古梨树','鸭梨','梨花节','梨花','梨乡','赏梨花','摘梨','采摘'],
 xinyulou:['信誉楼','辛集信誉楼','信誉楼百货','辛集信誉楼商厦','信誉楼商厦辛集店','辛集信誉楼百货有限公司','信誉楼百货辛集店','顺城街1号'],
 beiguo:['辛集北国','北国','北国商城辛集店','北国电器','北国超市','金棕榈国际影城','金棕榈','影城','电影院','电影','兴华北路76号','北国商城兴华路','放映厅','看电影'],
 shangchang:['商场街','商古巷','老街','老城','逛老街','雍殿巷','老图书馆','老日杂','老百货','解放书店','华北新华书店','老戏园子','商场街51号'],
 'area-coach':['辛集汽车站','辛集市汽车站','石运集团辛集客运站','客运站','汽车站','长途汽车站','长途站','辛集长途汽车站'],
 'area-first':['辛集市第一医院','市一院','市医院','一院','县医院','第一医院','辛集市一院','老一院','辛集第一医院','束鹿西大街2号','市一院老院区'],
 'area-newhospital':['新一院','市一院新院区','辛集新院区','市第一医院新址','新医院','第一医院新院区','辛集市第一医院新院区'],
 'area-qingli':['清利禅寺','辛集市清利寺','福林寺','清利禅音','金水桥','大雄宝殿','六郎营清利寺'],
 'area-park6':['辛中旧址','辛中体育公园','辛中公园篮球场','辛中公园足球场','教泽宏深','篮球场','羽毛球场','辛中砖墙','辛中学府书香'],
 art:['艺术馆','望云艺术馆','趙望雲藝術館','赵望云','我的影展','家乡影像展','照片墙','摄影展'],
 stag:['市标','金鹿市标','金鹿雕塑','辛集市标','金鹿路口','金鹿腾飞','307国道兴华路口','兴华路与307国道交叉口'],
 sakura:['府北街樱花路','樱花路','樱花街','樱花大道','赏樱','府北街樱花','和谐路到教育路'],
 leather:['皮革城','国际皮革城','皮革城西门','箱包','皮都文创','皮草','皮艺手作','手作','皮贴画','皮艺','皮都手作'],station:['火车站','老火车站','辛集火车站','站前广场'],south:['高铁站','辛集高铁站','辛集南高铁站'],
 magnolia:['白玉兰','白玉兰酒店辛集国际皮革城万达广场店','百合SOHO','百合办公楼','教育中路168号','magnotel'],express:['假日酒店','智选假日','辛集智选','holidayinn','ihg','holidayinnexpress'],hotel:['皮都酒店','皮都国际大酒店'],tower:['广电塔','电视塔'],square:['市府','市府街广场'],lake:['润泽湖','润泽湖畔'],
 ice:['辛集市气膜滑冰馆','气膜滑冰馆','辛集市滑冰馆','真冰场','滑冰场','冰场'],peace:['辛集市烈士陵园','辛集烈士陵园','烈士纪念馆','烈士陵园'],north:['清河湾公园'],
 yizhong:['辛集一中','辛集市一中','市一中','一中','束鹿中学','市府街东段109号','市府东大街109号'],school:['教育南路1号','辛集中学','辛中','河北辛中'],painting:['农民画小镇','农民画村'],wetland:['锦绣湿地公园'],football:['澳森体育场','足球场','田径场']
}
for(const [id,aliases] of Object.entries(keys))POIS.find(p=>p.id===id).aliases=aliases
POIS.find(p=>p.id==='orchard').mapLabel='苗家营百年梨园（推定）'
POIS.find(p=>p.id==='orchard').radius=8
POIS.find(p=>p.id==='area-coach').radius=5.62
POIS.find(p=>p.id==='area-first').radius=6.5
POIS.find(p=>p.id==='area-newhospital').radius=9
POIS.find(p=>p.id==='leather').radius=14
POIS.find(p=>p.id==='mall').radius=5.5
for(const key of ['xinyulou','shangchang','jinlu','yiji','yizhong','art','area-park6','area-qingli'])POIS.find(p=>p.id===key).radius=5.8
POIS.find(p=>p.id==='aosen').aliases=['体育馆','澳森体育馆','澳森全民健身中心体育馆']
POIS.find(p=>p.id==='mall').aliases=['天润广场','万达广场','万达','wanda','wandaplaza','万达影城','夹娃娃','娃娃机','梨宝','梨宝夹夹乐']
export const byId=Object.fromEntries(POIS.map(x=>[x.id,x]))
export const TRIPS=[
 {id:'north',type:'sprint',name:'古城街冲刺',tag:'街头计时',start:{x:1467.6,z:-2089,h:.003,name:'皮革城西门'},end:{x:1472.35,z:-3160,h:.003,name:'澳森大街南口'},goal:38,text:'沿教育路向北，冲过古城大街。直道上攒足速度，最后一段再用加速。',reward:'梨花白',color:1},
 {id:'night',type:'parcel',name:'赶上末班车',tag:'限时接送',start:{x:-44.1,z:-49,h:3.119,name:'电视塔南侧'},end:{x:-13,z:2711,name:'辛集站'},goal:112,text:'一位旅客要去老火车站。顺着兴华路往南，稳稳开到车站街。碰撞会扣时间。',reward:'湖水蓝',color:2,hour:18.8},
 {id:'river',type:'tour',name:'一卷辛集',tag:'摄影采风',stops:['leather','square','lake','tower','south'],start:HOME,end:byId.south,text:'带着相机走一趟老城。在五个指定地点附近拍照，把风景收进相册。旅途可使用领航和快速移动。',reward:'月光银',color:3},
 {id:'east',type:'parcel',name:'一封皮都来信',tag:'同城速递',start:{x:1458,z:-1418,h:3.148,name:'教育路'},end:{x:-667,z:-1368,name:'润泽湖北门'},goal:99,text:'把新做好的皮样送到湖边。从教育路转入市府大街，向西穿过市府广场。',reward:'石榴红',color:4},
 {id:'cross',type:'sprint',name:'穿城而过',tag:'长途计时',start:{x:1458,z:-1810,h:3.142,name:'教育北路'},end:{x:1433,z:4568,name:'辛中桥南'},goal:228,text:'从城北出发沿教育路南行，在辛中桥上越过铁道。注意路口的横向车流。',reward:'松柏绿',color:5},
 {id:'pear',type:'parcel',name:'给王下村送画',tag:'乡间长途',start:{x:1467,z:-2062,h:.009,name:'国际皮革城'},end:byId.painting,goal:1560,text:'把一幅农民画送回天宫营乡。驶入村道前记得减速，鸣笛可以提醒前车让行。',reward:'鎏金黄',color:6},
 {id:'flight',type:'air',name:'俯瞰冀中',tag:'空中穿环',start:{x:1508,z:-2011,h:-.67,name:'皮革城上空'},end:byId.lake,goal:133,text:'驾驶动力伞，依次穿过天空中的七个光圈。空格爬升，Ctrl 下降，转向时提前留出弧线。',reward:'曜石黑',color:7},
 {id:'rink',type:'skate',name:'冰上两圈',tag:'短道滑冰',start:{x:1929,z:-391,h:0,name:'辛集滑冰馆'},end:{x:1929,z:-391,name:'两圈 · 24 个标记'},goal:68,text:'在白色穹顶下，沿逆时针方向滑两圈。穿过橙色标记，弯前松开蹬冰键，向左压弯。碰到围挡会减速。',reward:'冰川青',color:8}
]
export const RINGS=[
 [1300,-2250,138],[989,-2285,158],[514,-2094,182],[117,-1698,151],[-367,-1437,125],[-711,-1318,91],[-996,-1143,79]
].map(([x,z,alt],i)=>({x,z,alt,name:'空中环 '+(i+1)}))
export function placesFor(g){
 const streets=[]
 for(const [name,roads] of g.streetNames){
  if(!name||name==='皮革城广场'||name==='市府广场')continue
  const road=roads.reduce((a,b)=>!a||a.len<b.len?b:a,null)
  let seg=road.segs.find(s=>s.start+s.len>=road.len*.5)
  if(!seg||!g.within(seg.x,seg.z))seg=road.segs.find(s=>g.within(s.x,s.z))
  if(seg)streets.push({id:'road-'+name,aliases:streetAliases[name],name,subtitle:name==='故前线'?'县道 X002':name==='X002'?'故前线北段':name==='小辛庄线'?'乡道 Y206':undefined,x:seg.x,z:seg.z,kind:5,h:seg.h,note:roadNote(road)})
 }
 // Limit this conflicting label to the segment where it appeared.
 const local=g.nearest(1283,-1927.57,14,s=>s.r.name==='永安街')
 if(local)streets.push({id:'road-wenan',name:'永安街 · 万达段',subtitle:'文安街 · 地图异名',aliases:['文安街','万达文安街','文安街万达','万达永安街','永安街万达','万达南侧'],x:local.s.x,z:local.s.z,h:local.s.h,kind:5,note:'万达广场南侧。百度底图这里写作文安街，同页地址、高德和商户登记资料使用永安街。游戏沿用永安街。'})
 g.districts=districts(g);g.crossings=crossings(g)
 bindSites(g)
 return [...POIS,...directory(g),...streets,...canalTargets,...g.districts]
}
export const catName=['村庄','乡镇','城区','园区','地标','道路','地图标记','街区']
export function closestPlace(a,p,limit=Infinity){
 let b=limit**2,out=null
 for(const q of a){const d=dist2(q,p);if(d<b){b=d;out=q}}
 return out
}
export function roadHint(p,step,g){
 if(!step)return ''
 const r=step.s?.r
 return r?.name||g.locality(p).name
}
