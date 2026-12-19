import {PI,wrap,abs,ahead,round,max,clamp} from './math.js'

// The passengers, stopping places and requests are original fiction. Each
// anchor is attached to the local road it faces, not to a POI centroid.
const anchors=[
 [['leather','皮革城西门',1481,-2089,0],['s503-22','国际皮革城北',1482,-2294,0]],
 [['mall','万达东门',1446,-2018,3],['sakura','府北街东口',1445,-1683,3]],
 [['school','辛集中学',1442,3640,0],['area-park6','辛中公园西门',1460,2410,0]],
 [['station','辛集站北',-8,2665,0],['tower','电视塔旁',-33,67,0]],
 [['aosen','澳森南广场',539,-3366,-1.57],['north','清河湾公园',-744,-2809,3]],
 [['garden','浣溪园北门',2209,1465,-1.57],['yiji','河北一集',-307,1401,-1.57]],
 [['ice','滑冰馆东侧',1967,-440,0],['lake','润泽湖公园',-744,-1065,3]],
 [['station','辛集站北',-8,2665,0],['leather','皮革城西门',1481,-2089,0]],
 [['stag','金鹿腾飞南',454,-5620,0],['s503-42','小白店站附近',791,-13647,0]],
 [['south','辛集南站北',-335,5000,0],['mall','万达东门',1446,-2018,3]]
]
// A local errand, its request, a greeting, a glimpse of the street, and a note.
const stories=[
 ['一块样皮','小满',20,'练习接送','稳',
 '师傅，捎我到皮革城北吧。就顺着这条辅路走。',
 '今天头一回自己挑料，来回跑了三趟。',
 '师傅说，皮子的正反面都得摸一摸。谢谢你，今天我也算出师了！'],
 ['一盒蛋糕','梁姐',3,'路口前停','稳',
 '到府北街口就行。蛋糕在我膝盖上，咱慢点儿。',
 '过了永安街就快了。我闺女还不知道我回来了。',
 '小寿星许的愿是明年还吃这一家，连奶油上的小花都没歪。'],
 ['球场见','阿远',9,'换到辅路','时',
 '能赶上开场吗？我跟老同学约了打球。',
 '毕业以后，总算又凑齐了十个人。',
 '头一个球投短了，大家笑得跟上学那会儿一样。'],
 ['老地方','周叔',787,'沿兴华路','稳',
 '去电视塔那边吧。头回离开家，我也是从这个站走的。',
 '那时候我爸等我下车，口袋里总揣一把炒瓜子。',
 '今天轮到我去等儿子了。你说，买五香的还是原味的？'],
 ['留一盏灯','小青',4,'路口转弯','稳',
 '您要往清河湾那边去，能带上我吗？',
 '今天练到最后一个才走。回去又得给我妈热一遍饭。',
 '楼上的灯还亮着，我一抬头就看见她在阳台招手。'],
 ['一集找布','许姨',8,'沿建设大街','稳',
 '去河北一集，停在路北就中。我想给小孙子做个布老虎。',
 '以前领他爸赶集，光怕人多走散了，手都不敢松。',
 '给你留了个小布虎，眼睛是两颗旧扣子，缝得可牢实了。'],
 ['冰上第一步','大川',12,'穿过市中心','时',
 '到润泽湖公园吧，我姐在那边等我看她拍的照片。',
 '她今天上冰，摔了三跤，滑出两米远，笑了一路。',
 '拍了几十张虚的，她愣是挑那张摔在冰上的洗出来了。'],
 ['给爸的皮衣','阿宁',17,'车站接人','时',
 '从站里一出来就闻到烧饼香了。咱先去皮革城，挑件皮衣。',
 '爸在电话里还嘱咐我，家里啥都不缺。',
 '他穿着站在镜子前转了半天，嘴上还说我乱花钱。'],
 ['还差一站','老冯',19,'到位伯镇','稳',
 '往北走，过了位伯，到小白店站附近就行。',
 '我俩说好今年把院里的葡萄架再搭高点。',
 '下了车大老远就看见老伴儿朝我挥手，说葡萄藤都爬过墙了。'],
 ['赶上这场电影','晓禾',26,'从南到北','时',
 '去万达东门。头一回跟我妈一起进电影院。',
 '她总说在家看电视也中，今天居然比我先买了票。',
 '我妈说，看完电影还要跟我过马路，去皮革城逛一圈。']
]
export const RIDES=stories.map(([name,who,seed,tag,wish,hi,chat,note],i)=>({
 id:'share-'+i,name,who,seed,tag,wish,hi,chat,note,i,anchors:anchors[i]
}))
export const rideById=id=>RIDES.find(o=>o.id===id)
function stop(g,[link,name,X,Z,direction]){
 const hit=g.nearest(X,Z,36,s=>s.r.w>=5&&s.r.name&&(!s.r.one||abs(wrap(direction-s.h))<1))
 if(!hit)return null
 const {s}=hit
 const h=s.r.one||abs(wrap(direction-s.h))<1?s.h:wrap(s.h+PI)
 const p=ahead(hit,h,0,s.r.w*.5-1.84)
 const walk=ahead(p,h,0,2.59)
 const lead=ahead(p,h,-29)
 return {...p,name,link,h,road:s.r.name,radius:8.3,walk,lead:{...lead,h}}
}
export function planRide(g,story){
 if(!story)return null
 const [start,end]=story.anchors.map(a=>stop(g,a))
 if(!start||!end)return null
 const route=g.plan(start,end)
 if(!route||route.reverseFallback)return null
 const length=round(route.len),goal=round(22+length/(length>4000?14.6:12.4))
 return {...story,type:'ride',start,end,length,goal}
}
export function scoreRide(m){
 const punctual=m.elapsed<=m.goal
 const calm=m.comfort>=87
 const safe=m.hits===0
 const met=safe&&(m.wish==='稳'?calm:punctual)
 const rating=clamp(round(m.comfort*.77+13*Number(safe)+10*Number(punctual)-max(0,m.elapsed-m.goal)*.081),10,100)
 const stars=rating>=94&&met?5:rating>=80?4:rating>=63?3:rating>=42?2:1
 return {rating,stars,punctual,calm,safe,met}
}
export function recordRide(book,m){
 const old=book[m.id],q=scoreRide(m)
 const best=!old||q.rating>old.rating||q.rating===old.rating&&m.elapsed<old.time
 book[m.id]={...(best?{rating:q.rating,stars:q.stars,time:m.elapsed}:old),met:!!old?.met||q.met,runs:(old?.runs||0)+1}
 return {...q,best}
}
export function nextRide(book,id){
 const index=RIDES.findIndex(r=>r.id===id)
 for(let step=1;step<=RIDES.length;step++){
  const r=RIDES[(index+step)%RIDES.length]
  if(!book[r.id])return r
 }
 return RIDES[(index+1)%RIDES.length]
}
