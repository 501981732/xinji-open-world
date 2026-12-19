import * as T from 'three'
import {GROVE,pearStory} from './orchardSite.js'
import {MALL,mallPhoto} from './mallSite.js'
import {XY,xyPhoto} from './xinyuSite.js'
import {byId,pinOf} from './places.js'
import {clamp,rad,min,max,cos,sin,mod} from './math.js'
import {SEASONS,timeSlot} from './sun.js'
import {clockText} from './album.js'
import {$,btn,key,esc} from './icons.js'

// A fixed viewpoint in the live world. The leather-market lens was fitted
// approximately to an aerial photo. Others are original compositions based
// on the stated landmarks. These are game shots, not imported imagery.
export const VISTAS=[
 {id:'leather',title:'皮革城西广场',line:'朝北看停车区，左边是教育路',credit:'长城网航拍',url:'https://xinji.hebccw.cn/system/2026/11/25/102247127.shtml',
  ref:[1569.398,-1841.082,0],from:[0,52.276,0],to:[-8.96,-1.355,-254.251],hour:14.42,season:2,fov:24.34,size:292,roll:-0.01481},
 {id:'mall',title:'隔街相望',line:'左为万达广场，右为国际皮革城',credit:'万达项目资料',url:'https://m.winshang.com/news690408.html',
  ref:[1482,-2086,0],from:[-1,215,358],to:[-7,0,37],hour:8.55,season:0,fov:52,size:354},
 {id:'mall-evening',place:'mall',title:'永安街 · 万达双塔',line:'从东南侧看东门，灯带参考 2022 年开业照',credit:'万达集团',url:mallPhoto,
  ref:[MALL.x,MALL.z,MALL.a],from:[-93.1,29.8,114.2],to:[5.72,45.5,-12],hour:17.16,season:2,fov:52.1,size:192},
 {id:'express',title:'永安街口',line:'智选假日酒店在万达南侧',credit:'酒店外观',url:'https://jp.trip.com/hotels/xinji-hotel-detail-102397943/holiday-inn-express-xinji-city-center-by-ihg/',
  ref:[1401,-1886,-1.5617963267948967],from:[76,38,101],to:[-30.61,23.96,0],hour:19.86,season:0,fov:38,size:122},
 {id:'magnolia',title:'古城大街夜色',line:'白玉兰酒店面向交叉口',credit:'酒店外观',url:'https://hk.trip.com/hotels/xinji-hotel-detail-112101754/magnotel/',
  ref:[1395,-2400,0.01],from:[24,2.71,24],to:[0,10,0],hour:17.69,season:3,fov:53,size:84},
 {id:'orchard',title:'梨花深处',line:'苗家营村南 · 林间步道估建',credit:'辛集发布',url:pearStory,
  ref:[GROVE.x,GROVE.z,GROVE.a],from:[-.93,1.55,-5.21],to:[2.63,2.64,-19.4],hour:9.43,season:1,fov:54,size:70},
 {id:'sakura',title:'府北街花期',line:'沿北侧人行道向东看',credit:'河北广播电视台',url:'https://www.hebtv.com/0/0rmhlm/qy/zhb/jzzcgq/11829630.shtml',
  ref:[1172,-1658,0.01213],from:[0,1.75,-8],to:[34,4,-8],hour:9.6,season:1,fov:53,size:78},
 {id:'area-baying',title:'东巴营村小游园',line:'沿村路向东望，位置与桥亭为推定',credit:'辛集发布',url:'https://www.thepaper.cn/newsDetail_forward_19897105',
  ref:[3283.4,-2898.4,.097],from:[-53.6,15.6,1.97],to:[-16.15,0,-1.1],hour:13.64,season:0,fov:42,size:94},
 {id:'stag',title:'金鹿腾飞',line:'兴华路向北，远处是石津运河',credit:'辛集发布',url:'https://www.thepaper.cn/newsDetail_forward_2485670',
  ref:[455.7,-5775.7,0],from:[-5,1.88,40],to:[0,8,0],hour:13,season:2,fov:37,size:96},
 {id:'aosen',title:'澳森双场馆',line:'足球场在西，体育馆在东',credit:'赛事交通图',url:'https://m.thepaper.cn/newsDetail_forward_34688129',
  ref:[518,-3565,0],from:[207,106,220],to:[-51,0,0],hour:15.12,season:2,fov:43,size:251},
 {id:'area-185',title:'润泽湖北望',line:'市府大街横贯近景，清河湾在路北',credit:'小区地址',url:'https://www.thepaper.cn/newsDetail_forward_5057385',
  ref:[-1250,-1383,0],from:[-84,146,223],to:[306,25,-340],hour:18.3,season:0,fov:45,size:477},
 {id:'area-186',title:'朝阳路两侧',line:'朝北望，左为清河湾西侧楼群，右为东侧楼群',
  ref:[-728,-1800,0],from:[-3,25,410],to:[0,21,-146],hour:17.62,season:0,fov:46,size:364},
 {id:'area-qhn',title:'清河湾北区',line:'古城大街以南，门楼位置为游戏估计',credit:'北区实景',url:'https://mfang.58.com/sjz/xinfang/xq103973230/huxingtu/',
  ref:[-877,-2358,3.151],from:[1.6,3,32],to:[0,8.9,0],hour:16.33,season:2,fov:51,size:99},
 {id:'area-191',title:'润泽湖南望',line:'从北岸望向时代华府，右侧是西美',credit:'辛集发布湖景',url:'https://www.thepaper.cn/newsDetail_forward_2485670',
  ref:[-897,-1339,0],from:[0,48,0],to:[-234,-32,444],hour:16.9,season:1,fov:58.4,size:524},
 {id:'area-317',title:'时代华府西美',line:'从安定大街看南侧，高低两组楼相接',credit:'小区房源',url:'https://www.xinjifangchan.com/house/view?id=803416',
  ref:[-1107,-814.8,0],from:[1.4,2.61,-21.2],to:[-.1,7.5,.8],hour:15.77,season:2,fov:60,size:88},
 {id:'area-193',title:'格林印象',line:'从教育路东侧的林带看沿街楼群，门楼外观为估计',credit:'地块地址',url:'https://www.thepaper.cn/newsDetail_forward_5057385',
  ref:[1554.6,-472.6,0],from:[-37.6,2.6,0],to:[6.4,9.5,0],hour:15.4,season:0,fov:44,size:121},
 {id:'area-74',title:'方碑大街路口',line:'沿教育路向南看，左边是鑫苑丽景一带',
  ref:[1455,-221,0],from:[0,37,0],to:[-4,27,753],hour:16.73,season:2,fov:54,size:425},
 {id:'lake',title:'润泽湖',line:'从东北角看湖岸与步道',ref:[-997,-1104,0],from:[226,86,-176],to:[0,0,26],hour:17.3,season:1,fov:51,size:314},
 {id:'area-qingli',title:'清利寺中轴',line:'顺着金水桥看向大雄宝殿',credit:'辛集发布',url:'https://www.thepaper.cn/newsDetail_forward_2485670',
  ref:[3676.4,-1159.9,-0.03],from:[0,2.2,57],to:[0,7.3,1],hour:11.3,season:2,fov:42,size:92},
 {id:'art',title:'赵望云艺术馆',line:'主馆与两侧副馆围成前院',credit:'辛集发布',url:'https://www.thepaper.cn/newsDetail_forward_24252007',
  ref:[5099.9,-1967.4,-0.114],from:[18,27,143],to:[-3,6,0],hour:16.48,season:0,fov:39,size:144},
 {id:'tower',title:'电视塔暮色',line:'沿兴华路向北看',ref:[-40.31,-114.12,0],from:[25,9,181],to:[0,71,0],hour:17.42,season:3,fov:59,size:203},
 {id:'shangchang',title:'商古巷口',line:'向南看商古巷牌坊 · 按老城走访记录估位重构',credit:'老城走访',url:'https://www.fanshouji.com/zou-jin-xin-ji-shang-chang-jie-xun-bai-nian-shi-jing-bian/',
  ref:[176.5,2219.57,.081],from:[-.54,1.83,-13.52],to:[0,3.57,1.22],hour:15.71,season:2,fov:44,size:48},
 {id:'yiji',title:'河北一集',line:'隔建设大街看市场南门',credit:'辛集发布',url:'https://www.thepaper.cn/newsDetail_forward_2485670',
  ref:[-310.2,1371,0],from:[0,7.6,38],to:[0,15.12,-3],hour:11.8,season:1,fov:59,size:84},
 {id:'area-park6',title:'辛中公园',line:'西侧入口向东连接广场和运动场',credit:'河北省体育局',url:'https://sport.hebei.gov.cn/tuji/xinji/2024/0517/24083.html',
  ref:[1587,2452,0],from:[-205,137,162],to:[0,0,0],hour:14,season:0,fov:44,size:213},
 {id:'south',title:'南站蓝调',line:'从站前广场看向候车厅',ref:[-462.8,5323.1,0],from:[-13,6,-111],to:[0,12,0],hour:19.96,season:0,fov:37,size:154},
 {id:'area-furs',title:'原辅料街巷',line:'向东看市场内街，店面和货品为模拟',credit:'市场资料',url:'https://www.hebeilyxh.com/show-490.html',
  ref:[1784,-2425,.009],from:[-40,1.87,1.65],to:[-12,3.41,-3.5],hour:15.5,season:2,fov:59,size:76},
 {id:'area-first',title:'束鹿西大街',line:'向南望市一院的双弧门楼，造型参考 2020 年照片',credit:'辛集发布',url:'https://www.thepaper.cn/newsDetail_forward_8962252',
  ref:[-115.4,469.9,.032],from:[.751,1.812,-33.5],to:[.1,4.19,0],hour:13.6,season:0,fov:40.67,size:85},
 {id:'area-newhospital',title:'市一院新院区',line:'由束鹿大街向北望，布局推定，启用情况待核',credit:'选址资料',url:'https://www.sdjzsj5y.com/news/717.html',
  ref:[3245.5,219,.011],from:[-184,116,368],to:[-15,14,74],hour:10.41,season:2,fov:45.8,size:298},
 {id:'area-railhotel',title:'兴华路南段',line:'农贸街以南的箱包店。招牌依照片复原，店址推定',credit:'沿街照片',url:'https://m.ctrip.com/html5/hotel/hoteldetail/19586627.html',
  ref:[-33.34,2633.4,-1.4567963],from:[-11.75,1.795,20.214],to:[-2.123,3.485,6.776],hour:9.72,season:1,fov:48.7,size:62},
 {id:'xinyulou',title:'兴华路转角',line:'从顺城街向东北看。绿墙与玻璃参考店照，细节为模拟',credit:'集团门店照片',url:xyPhoto,
  ref:[XY.x,XY.z,XY.a],from:[49.21,1.81,18.6],to:[21.95,10.146,.36],hour:15.31,season:1,fov:52.9,size:83},
 {id:'beiguo',title:'兴华路夜场',line:'北国商城五楼影城见 2018 年开业报道，外观和内景为模拟',credit:'开业报道',url:'https://www.sohu.com/a/284453787_265495',
  ref:[-65.55,268.4,-1.5725926536],from:[-.1,2.06,22.66],to:[0,9,0],hour:20.15,season:0,fov:56,size:73},
 {id:'area-172',title:'京州幸福城',line:'穿过三开间门楼向西看，门楼位置与朝向为估算',credit:'小区实景',url:'https://mfang.58.com/sjz/xinfang/xq100514457/',
  ref:[1034.3,2764.56,-1.5678],from:[-8.8,1.854,25.9],to:[0,4.56,0],hour:8.51,season:2,fov:44.3,size:65},
 {id:'area-chengyuan',title:'农贸街南',line:'左为京州幸福城，右为澳森诚园。塔楼位置及高度按日照推算',credit:'小区相对位置',url:'https://www.xinjifangchan.com/house/view?id=795072',
  ref:[1046,2740,0],from:[3,302,616],to:[-6,19,-15],hour:12.61,season:0,fov:43.8,size:551},
 {id:'area-coach',title:'辛集客运站',line:'从兴华路向西看，后方为站场，站房为估建',credit:'站场范围',url:'https://www.openstreetmap.org/way/785439009',
  ref:[-47.1,2672.1,-1.3807963],from:[-9.67,3.61,48.08],to:[-.52,4.318,7.1],hour:9.985,season:0,fov:38.6,size:92},
 {id:'station',title:'两站之间',line:'近处是辛集客运站。向南穿过车站街，就是石德铁路辛集站',credit:'站房照片',url:'https://commons.wikimedia.org/wiki/File:Xinji_Railway_Station_20250703.jpg',
  ref:[-47.1,2672.1,0],from:[41,96,-114],to:[-4,0,71],hour:10.24,season:2,fov:46.8,size:206},
 {id:'station-side',place:'station',title:'站台上的辛集',line:'隔着铁轨看红色站名和假山花池，参考 2025 年照片',credit:'站台原景',url:'https://commons.wikimedia.org/wiki/File:Xinji_Railway_Station_20250703.jpg',
  ref:[-82.4,2854.7,3.86559265],from:[-1.9,4.34,-47.541],to:[.57,5.615,-10.65],hour:10.593,season:0,fov:53.48,size:97},
 {id:'leather-front',place:'leather',title:'皮革城正面',line:'从教育路西侧向东看，远处是宴西路东侧楼群',credit:'辛集发布航拍',url:'https://www.thepaper.cn/newsDetail_forward_24252007',
  ref:[1406.2,-2126,0],from:[0,37.96,0],to:[270,32.5,0],hour:15.3,season:0,fov:60.4,size:452}
]
const labelPosition=new T.Vector3()
export const hasVista=id=>VISTAS.some(v=>v.id===id)
const control=(id,name,icon,detail,cls='')=>btn('skyAction',name,icon,cls,id,detail)
export class Viewfinder{
 constructor(sky,q){
  this.sky=sky;this.game=sky.game
  const e=this.game.env
  this.original={season:e.season,hour:e.hour,weather:e.weather,cloud:e.cloud,wet:e.U.xjWet.value,snow:e.U.xjSnow.value}
  this.select(max(0,VISTAS.findIndex(a=>a.id===q.id)))
 }
 restore(){
  const e=this.game.env,s=this.original
  e.setSeason(s.season)
  e.hour=s.hour;e.weather=s.weather;e.cloud=s.cloud;e.U.xjWet.value=s.wet;e.U.xjSnow.value=s.snow
  const g=this.game
  g.traffic.clear();g.traffic.parked=g.motion.parked
  for(const t of g.traffic.trains)t.jump=true
  g.traffic.update(g.p,0,g.p.mode==='fly'?g.p.alt:0)
 }
 select(i){
  const g=this.game,e=g.env
  this.i=mod(i,VISTAS.length)
  const v=this.v=VISTAS[this.i]
  this.place=byId[v.place||v.id]||g.places.find(p=>p.id===v.id)
  const [x,z,angle]=v.ref,y=g.geo.height(x,z)
  const local=([u,h,d])=>new T.Vector3(x+u*cos(angle)-d*sin(angle),h+y,z+u*sin(angle)+d*cos(angle))
  this.at=local(v.from);this.look=local(v.to)
  const eye=this.at,q=this.look
  this.focus={x:q.x,y:g.geo.height(q.x,q.z),z:q.z,h:0,beam:false,mode:'fly'}
  this.alt=max(1,eye.y-g.geo.height(eye.x,eye.z))
  this.heading=-Math.atan2(q.x-eye.x,eye.z-q.z)
  this.pitch=Math.atan2(q.y-eye.y,Math.hypot(q.x-eye.x,q.z-eye.z))
  this.dx=this.dy=0;this.zoom=1
  e.setSeason(v.season);e.hour=v.hour;e.weather=0;e.cloud=0;e.U.xjWet.value=0;e.U.xjSnow.value=0
  this.warm=true;this.prev=0;this.pending=0
  // Populate the street from the viewfinder's location. The actual driver,
  // parked car, visits, trips and map position remain at their origin.
  g.traffic.clear()
  this.hud()
  g.dirty=true
 }
 hud(){
  const g=this.game,v=this.v
  const pin=pinOf(this.place),[lon,lat]=g.geo.toLonLat(pin.x,pin.z)
  const earth=`https://earth.google.com/web/@${lat.toFixed(8)},${lon.toFixed(8)},${(g.geo.height(pin.x,pin.z)+32).toFixed(2)}a,${v.id==='mall'?1185:815}d,35y,0h,0t,0r?hl=zh-cn`
  const names=v.id==='mall'?'<div class="sitePair"><span>万达广场</span><span>国际皮革城</span></div>':''
  const source=v.url?`<a href="${v.url}" target="_blank" rel="noreferrer noopener">${v.credit} ↗</a>`:''
  $('flyover').innerHTML=`<div class="postcards">${names}
   <div class="shotBar">
    ${control('back','返回地图','chevronL','返回地图')}
    <div class="shotHalf">
     ${control('time','<span id="shotHour"></span>','sun','更换时段')}
     ${control('weather','<span id="shotSky"></span>','cloudy','更换天气')}
     ${control('reset','','refresh','恢复取景')}
    </div>
   </div>
   <div class="shotSide">${control('plus','','plus','拉近')}${control('minus','','minus','拉远')}</div>
   <div class="shotBottom">
    <div class="shotDetail">
     <div class="shotNumber">辛集取景　${String(this.i+1).padStart(2,'0')} / ${VISTAS.length}　·　模拟画面</div>
     <h2>${esc(v.title)}</h2>
     <p>${esc(v.line)}</p>
     <div class="shotLinks">参考　<a href="${earth}" target="_blank" rel="noreferrer noopener">Google Earth ↗</a>${source}</div>
    </div>
    <div class="shotActions">
     <div class="shotKeys">拖动调角度　${key('U')} 隐藏界面　${key('空格')} 拍照</div>
     <div class="shotHalf">${control('prev','','chevronL','上一处机位')}${control('capture','拍照','photo','拍到相册','primary')}${control('next','','chevronR','下一处机位')}</div>
    </div>
   </div>
  </div>`
  this.pins=Array.from($('flyover').querySelectorAll('.sitePair span'))
  this.clock()
 }
 mark(cam){
  if(!this.pins.length)return
  const pts=[[1374,26,-2014],[1621,27,-2067]]
  for(let j=0;j<pts.length;j++){
   const [x,y,z]=pts[j],el=this.pins[j]
   const point=labelPosition.set(x,y+this.game.geo.height(x,z),z).project(cam)
   const u=(.5+.5*point.x)*innerWidth,h=(.5-.5*point.y)*innerHeight
   el.hidden=point.z>1||point.z< -1||u<6||u>innerWidth-6||h<116||h>innerHeight-42
   if(!el.hidden)el.style.transform=`translate(${Math.round(clamp(u,60,innerWidth-76))}px,${Math.round(h)}px) translate(-50%,-100%)`
  }
 }
 clock(){
  const e=this.game.env
  $('shotHour').textContent=SEASONS[e.season].name+' '+clockText(e.hour)
  $('shotSky').textContent=e.skies[e.weather]
 }
 orbit(dx,dy){
  const scale=rad*this.v.fov/(innerHeight*this.zoom)
  this.dx=clamp(this.dx+dx*scale,-1.4,1.4)
  this.dy=clamp(this.dy+dy*scale,-1.19,1.19)
  this.game.dirty=true
 }
 wheel(d){this.zoom=clamp(this.zoom*Math.exp(-d*.00172),.752,3.57);this.game.dirty=true}
 act(cmd){
  const g=this.game,e=g.env
  if(cmd==='back'){
   const old=this.sky.saved
   g.open('map');$('search').value=old.search
   if(this.place!==this.sky.source)$('search').value=''
   g.ui.tab=old.tab;g.ui.places(false);g.ui.choose(this.place)
  }
  else if(cmd==='reset')this.select(this.i)
  else if(cmd==='prev'||cmd==='next')this.select(this.i+(cmd==='next'?1:-1))
  else if(cmd==='minus'||cmd==='plus')this.wheel(cmd==='minus'?186:-186)
  else if(cmd==='time'){
   const sun=e.sunlight(this.focus)
   e.hour=sun.presets[(timeSlot(e.hour,sun)+1)%4];this.clock()
  }else if(cmd==='weather'){e.weather=(e.weather+1)%3;this.clock()}
  else if(cmd==='capture'){
   this.draw(0,{})
   g.album.shoot({name:this.v.title,x:this.at.x,z:this.at.z,vista:this.v.id})
  }else if(cmd==='download')g.album.save(g.profile.album[0])
  g.dirty=true
 }
 draw(dt,input){
  const g=this.game,e=g.env,c=e.camera,p=this.focus,v=this.v
  if(input.rx||input.ry)this.orbit(input.rx*690*dt,input.ry*690*dt)
  this.pending+=dt
  const now=performance.now()
  if(!this.warm&&dt>0&&!g.dirty&&now-this.prev<30)return
  this.prev=now
  const f=clamp(1.59/c.aspect,1,2.12)
  c.position.copy(this.at)
  c.rotation.set(clamp(this.pitch+this.dy,-1.54,1.54),this.heading+this.dx,v.roll||0,'YXZ')
  c.fov=min(103,2*Math.atan(Math.tan(v.fov*rad*.5)*f/this.zoom)/rad)
  c.near=clamp(this.alt*.016,.12,4.1);c.far=7400
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
  this.mark(c)
  p.h=-c.rotation.y
  g.world.update(p,min(207,this.alt),this.warm)
  e.survey={x:p.x,z:p.z,y:this.look.y,size:v.size}
  const elapsed=min(this.pending,.088);this.pending=0
  e.update(elapsed,p,this.alt)
  g.traffic.update(p,elapsed,this.alt)
  e.draw()
  this.warm=false
 }
}
