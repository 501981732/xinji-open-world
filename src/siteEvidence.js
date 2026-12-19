// Human-readable place checks. Keep URLs separate from search strings and
// from geometry. Nothing in this module is fetched while the game runs.
import {pearHistory,pearRoute,pearStory} from './orchardSite.js'
import {mallPhoto} from './mallSite.js'
import {xyRef,xyAddr,xyPhoto} from './xinyuSite.js'
const register=['辛集发布名单','https://www.thepaper.cn/newsDetail_forward_5057385']
const permit=['商户许可公示转载','https://www.arrbid.com/njxmdetail/2026-94C4A18145A149D099E4C38EF766884C.html']
const estate=['天润家园评估台账','https://zjj.sjz.gov.cn/attachments/1/202509/30/%E9%99%84%E4%BB%B6%EF%BC%9A2.2025%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E5%8F%B0%E8%B4%A620250930134731968.pdf#page=50']
const estate2=['文昌园登记地址','https://www.arrbid.com/njxmdetail/2026-F266332E5D4B4E97A942BA0901AA0762.html']
const listing=['九方文昌园地址','https://m.fang.com/esf/sjz/autogeneration/lplist_4698179.html']
const jinbi=['金碧花园评估台账','https://zjj.sjz.gov.cn/attachments/1/202411/21/%E9%99%84%E4%BB%B62.2024%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520241121114555716.pdf#page=63']
const publicMap=q=>['地图对照','https://map.baidu.com/search/'+encodeURIComponent('辛集市'+q)]
const baseMap=['万达地址','https://www.amap.com/place/B0H3M7A6YG']
const road=['永安街还是文安街？','万达南侧的百度底图用“文安街”，同页商户地址、高德和经营许可公示用“永安街”。游戏采用永安街，文安街只检索文昌路至教育路这段。',permit,baseMap,publicMap('万达广场')]
const street=['商场街的东西两头','西接兴华路，向东走到东华路，再向东是复康街。路名结合公开报道、地图检索和开放路网推定。巷口与七处老景为游戏重构。',['辛集信用网','https://xy.xinji.gov.cn/article-details/qhddt/a08b4467-f1e8-4fec-abd2-201697915a60'],['皮店街走访','https://www.hbswwkg.com/2021-11/15/content_8667013.html'],publicMap('商场街')]
const mall=['隔教育路相望','教育路西是辛集万达广场，路东是辛集国际皮革城。公交图将二者列为同一站。万达北临民安街、南临永安街。万达双塔和北侧楼体分开估建。灯带参考 2022 年开业照，楼高和亮灯时间为估计。商场地上三层，影院在三楼。中庭和取票区参考辛集发布实拍，门位、通道、铺位、扶梯及影厅布局为游戏设计。',['公交站序','https://xinji.hebccw.cn/system/2026/08/28/102217391.shtml'],['万达开业照',mallPhoto],['中庭、影城实拍','https://www.thepaper.cn/newsDetail_forward_26492622'],['开业与楼层','https://m.winshang.com/news706083.html'],['影城地址','https://www.amap.com/place/B0I22S8RNS'],['设计参考','https://m.winshang.com/news703331.html'],['万达项目','https://m.winshang.com/news690408.html'],['皮革城实景','https://www.hebtv.com/2/2gfwz/xw/yw/10871105.shtml'],permit]
const homes=['府北街南侧','辛集发布的名单将柳芳居列在文昌路西，阳光琥珀园列在路东。道路两侧能看到成排屋顶。建筑轮廓、层数和小区门楼按游戏比例估算。',register,publicMap('柳芳居')]
const west=['文昌路西侧','鑫瑞花园有名单与地图双重参照。另有一条金碧花园评估记录，也写文昌路西、原平安街北。无法判定两者关系，金碧花园仅给出文昌路参照点。',register,jinbi,publicMap('鑫瑞花园')]
const addressXf=['小区地址','https://m.fang.com/xiaoqu/xinji/1328811019.html']
const photoXf=['小区实景','https://mfang.58.com/sjz/xinfang/xq100514457/']
const addressAo=['澳森诚园评估台账','https://zjj.sjz.gov.cn/attachments/1/202509/30/%E9%99%84%E4%BB%B6%EF%BC%9A2.2025%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E5%8F%B0%E8%B4%A620250930134731968.pdf#page=79']
const localAo=['住宅区方位','https://www.xinjifangchan.com/house/view?id=795072']
const xingfu=['从农贸街到农化街','京州幸福城与澳森诚园都在农贸街南侧。幸福城在西，诚园在东。农化街和化工路北段的名称是把公开地图上的路名与开放路网对应后的推定。',addressXf,localAo,publicMap('京州幸福城')]
const refs={
 orchard:['六前路北，苗家营村南','活动资料指向六前线向东约五公里的路北。参考前营乡苗家营村、桃园村的相对位置与多季 Sentinel-2 植被变化，只选了一段林带模拟游园。十米像元无法确定树种、园界、入口或古树位置。木门、彩色步道和树姿参考当地照片。',['赏花路线',pearRoute],['央广网 · 古梨树',pearHistory],['辛集发布 · 春景',pearStory]],
 'area-172':['农贸街南的京州幸福城','地块与院路参考开放地图。对照十期卫星影像估计楼群高低。浅黄墙面、深红基座和三开间灰色门楼参考实景。门楼暂放东侧院路，位置与朝向待核。',addressXf,photoXf,publicMap('京州幸福城')],
 'area-chengyuan':['京州幸福城往东','公开登记地址在教育路西、农贸街南。地方房产信息把它记在京州幸福城东边。地块与楼层为估算，卫星影像不能确认的部分保留空地。',addressAo,localAo,publicMap('澳森诚园')],
 'road-农化街':xingfu,'road-化工路':xingfu,
 mall,leather:mall,
 'road-wenan':road,'road-永安街':road,
 'area-198':['孔雀城在文昌路哪一侧？','两份 2024 年评估台账和公开地图支持文昌路东、府北街北。2019 年的名单写作路西，游戏按较新的记录将这里标为孔雀城（推定）。小区四至、楼层和入口未经测绘。',['地宝评估台账','https://zjj.sjz.gov.cn/attachments/1/202502/19/%E9%99%84%E4%BB%B62%EF%BC%9A2024%E5%B9%B4%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520250219135004209.pdf#page=16'],['城宇评估台账','https://zjj.sjz.gov.cn/attachments/1/202411/21/%E9%99%84%E4%BB%B62.2024%E5%B9%B4%E6%88%BF%E5%9C%B0%E4%BA%A7%E4%BC%B0%E4%BB%B7%E4%B8%9A%E7%BB%A9%E6%83%85%E5%86%B520241121114555716.pdf#page=16'],register,publicMap('孔雀城')],
 'area-jiufang':['文昌路往东第一片','九方文昌园在文昌路东侧，民安街和永安街之间。向东是天润家园，再过和谐路到万达。两小区之间的分界、入口和配色按楼群推定。',estate2,listing,estate,publicMap('九方文昌园')],
 'area-tianrun':['和谐路西，永安街北','评估台账把天润家园记在和谐路西。对照附近小区的地址，靠文昌路这一片应为九方文昌园，游戏将两个院子分开表示。边界和门楼为估计位置。',estate,listing,publicMap('天润家园')],
 'area-jinbi':west,'area-xinrui':west,'area-amber':homes,'area-liufang':homes,
 'area-baying':['东巴营的小桥','辛集发布的照片提供了桥、亭与水岸的外形。村北侧两处疑似水面来自不同时期的卫星影像。水位随季节变化，桥位为估算。',['辛集发布村景','https://www.thepaper.cn/newsDetail_forward_19897105']],
 xinyulou:['绿墙与转角玻璃','集团列出的辛集店在兴华路东侧、顺城街北侧。2011 年 9 月 24 日开业。楼体按开放建筑轮廓估建，立面参考集团历史页的辛集店照片。广告、门厅和停车区系游戏创作。2 路站牌另在路边估位。',['集团门店地址',xyAddr],['辛集店照片',xyPhoto],['开业记录',xyRef],['公交站序','https://xinji.hebccw.cn/system/2024/07/30/101357741.shtml']],
 'road-新开街':['新开街的两个路口','兴华路与新开街的交叉口见辛集市公布的商户地址。东华路口见政务公开转载。道路形状来自开放路网，名称对应的起讫点仍属推定。',['辛集发布','https://www.thepaper.cn/newsDetail_forward_10403275'],estate2,publicMap('新开街与兴华路交叉口')],
 beiguo:['兴华路西侧','北国商城辛集店见兴华北路 76 号。2018 年底报道五楼开了金棕榈影城。仅按当时报道设置游戏放映厅，未核实后续营业情况。入口、招牌与室内为模拟。',['商场地址','https://www.amap.com/place/B01370SZNS'],['运动品牌店址','https://www.yuexiangsport.com/tyypls'],['影城开业报道','https://www.sohu.com/a/284453787_265495'],publicMap('北国商城')],
 shangchang:street,'road-商场街':street,'road-复康街':street
}
export function evidence(q){
 if(!q)return null
 if(q.names?.some(t=>t==='农化街'))return xingfu
 if(q.terms?.some(t=>t.includes('文安街')))return road
 return refs[q.siteId||q.id]||null
}
export function referenceText(q){
 const e=evidence(q)
 return e?[e[1],...e.slice(2).map(a=>a.join(' '))].join(' '):''
}
