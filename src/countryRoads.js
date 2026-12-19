// OSM supplies centre lines. Match those lines to the named villages and
// junctions in public road works notices. Names are inferences between controls.
// The duplicate route IDs refer to portions separated at existing vertices.
const reviews=[
 ['天王线',[785446258,785446259,785446260,785453151,785453152,785453153,785453154,785453155,785453156,785453327,785454107],
 '天宫营、旧城、前营、新城、马庄和王口一线。旧城附近南北两段在 307 国道上错开。',[
 'https://oldszbz.hbfzb.com/images/2018-08/31/04/hbfzb2018083104.pdf#page=1',
 'https://xinji.hebccw.cn/system/2022/07/28/100995914.shtml',
 'https://www.mee.gov.cn/gkml/sthjbgw/dqwr/201708/W020170822402897399681.pdf#page=3']],
 ['西小线',[785453352],'位伯一带向东，经张古庄一带，到天宫营乡天王线。',[
 'https://www.mee.gov.cn/xxgk2018/xxgk/xxgk12/201809/W020181010410613793477.pdf#page=3',
 'https://www.hxchem.net/companydetailhebeijingu.html']],
 ['故前线',[785453302,785453204,785453199,785453209,785453163,785446120],'县道 X002。沿中里厢、军齐到前营方向。北段参照改建招标的 7 米和 7.5 米路面模拟，村内末段未补名。',[
 'https://xinji.hebccw.cn/system/2026/10/29/102238081.shtml',
 'https://hb.zhaobiao.lanyancloud.com/notice/e098fb2c1e994be2']],
 ['小辛庄线',[785453311,785453317],'乡道 Y206。经小辛庄向东，在苏家庄村西侧与故前线相接。',[
 'https://ggzyfw.beijing.gov.cn/xtgghbzbhxr/20250708/5180237.html']],
 ['六前公路',[785432974],'赵望云艺术馆附近向东，通往前营。东段按与天王线相接的开放路网推定。',[
 'https://ggzyfw.beijing.gov.cn/xtgghbzbgg/20260629/5600274.html',
 'https://finance.sina.cn/2025-01-17/detail-inefkqcx4236617.d.html?wm=3049_0015']],
 ['贾大线',[785432768,785457727,1092742487],'从衡井线到回新线，继续向南经东刘家庄、西刘家庄、西曹家庄。南段参考改建报道设为 9 米。',[
 'https://www.visitbeijing.com.cn/article/47QpqidcjWv',
 'https://www.thepaper.cn/newsDetail_forward_24295534',
 'https://www.sohu.com/a/529079155_121106842']],
 ['大宁线',[785462139],'通武线向西至澳森钢厂东侧。改建段长约 2.68 公里，按公开设计设 19.5 米路面和双向四车道。',[
 'https://xinji.hebccw.cn/system/2026/03/30/102166934.shtml',
 'https://xinji.hebccw.cn/system/2026/07/10/102202515.shtml']]
]
const byName=new Map(reviews.map(([name,ids,note,links])=>[name,{note,links}]))
const byWay=new Map(reviews.flatMap(([name,ids])=>ids.map(id=>[id,name])))
export const countryNote=r=>r.review==='country'?byName.get(r.name)?.note+' 路名为推定，范围、路宽及现状可能有偏差。':''
export const countrySources=r=>r.review==='country'?byName.get(r.name).links:[]
export function ruralNames(data){
 const add=[]
 for(const r of data.roads){
  const [label,grade,flags,width,path,id]=r
  if(id===785454209&&label==='X002'){r[3]=7;r[2]&=~32}
  if(label)continue
  const name=byWay.get(id)
  if(!name)continue
  // Keep the eastern continuation beyond Tianwang and the unverified bend at the park unlabelled.
  if(id===785432974&&path[0]!==5289.8)continue
  if(id===1092742487||id===785462139){
   const south=id===1092742487
   const k=south?-4830.4:-200.7
   const i=path.indexOf(k)
   if(i<2||i%2||path[i+1]!== (south?15155.5:17810.3))continue
   const tail=path.slice(i)
   path.length=i+2
   if(south)add.push(['',grade,flags,width,tail,id])
   else{
    add.push([name,3,flags|32,19.5,tail,id,'country'])
    continue
   }
  }
  // The S2 signal discriminates broad trunk roads from the surrounding
  // farmland. It does not resolve lane markings. Widths other than the
  // contracted/built sections are gameplay estimates, never survey data.
  if(!(flags&1)){
   if(name==='故前线'){
    r[3]=7.5
    if(id===785453302){
     // Roughly 4.75 km from the county line, at a vertex of the old bend.
     const j=path.findIndex((v,j)=>!(j%2)&&v===11430.7&&path[j+1]===-17507.4)
     if(j>0){
      add.push([name,grade,flags&~32,7.5,path.slice(j),id,'country'])
      r[3]=7;path.length=j+2
     }
    }
   }
   if(name==='小辛庄线')r[3]=7
   if(name==='贾大线')r[3]=id===785432768?8.1:9
   if(name==='西小线')r[3]=8.5
   if(name==='天王线'&&id!==785446260&&id!==785446258)r[3]=id===785446259?10.4:9.1
   if(r[3]<12)r[2]&=~32
  }
  r[0]=name;r[6]='country'
 }
 data.roads.push(...add)
}
// One atlas outbuilding conflicts with the new four-lane section.
export const daningClearance=(x,z)=>Math.abs(x-1496.2)<.12&&Math.abs(z-17693.5)<.12


export function fitDaning(g,b){
 // With the 2026 widening five old rectangular envelopes would overhang
 // the shoulder. Trim only the side facing the centreline, keep the rear.
 if(b.rings||b.x< -220||b.x>2460||b.z<17620||b.z>17860)return
 const road=g.nearest(b.x,b.z,40,s=>s.r.name==='大宁线')
 if(!road||!road.d)return
 const rx=(b.x-road.x)/road.d,rz=(b.z-road.z)/road.d
 const v=rz*b.co-rx*b.si
 const cut=10.84+b.hw*Math.abs(rx*b.co+rz*b.si)+b.hd*Math.abs(v)-road.d
 if(cut<=0||Math.abs(v)<.82)return
 const shift=cut/(2*v)
 if(b.hd-Math.abs(shift)<.69)return
 b.hd-=Math.abs(shift)
 b.x-=b.si*shift;b.z+=b.co*shift
 b.d=2*b.hd;b.vergeTrim=true
}
export const localLanes=r=>r.review==='country'&&!r.one&&r.w<12||r.name==='X002'
