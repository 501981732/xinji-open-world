// The existing OSM way is preserved, including the shared node at 东华路.
// These are remembered facades, NOT a survey of extant businesses. The GBA
// and CMAB envelopes disagree here. Keep the replacements narrow, and use
// independent centroids for removal so adjacent courtyard houses survive.
export const oldStreet={x:176.5,z:2219.57,a:.081}
export const streetStart={x:35.15,z:2208.12,h:1.649}
export const walkSource='https://www.fanshouji.com/zou-jin-xin-ji-shang-chang-jie-xun-bai-nian-shi-jing-bian/'
export const streetInfo='https://xy.xinji.gov.cn/article-details/qhddt/a08b4467-f1e8-4fec-abd2-201697915a60'
const removed=[
 [24.1,2214.6],[64.6,2221.2],[91.9,2188.1],[101.8,2227],[117.8,2193.8],
 [120.4,2231.4],[150.1,2226.4],[194.6,2240.6],[225.8,2229.8],[200.6,2182.9],
 [276.1,2236.7],[366.1,2251.7],[343.4,2218],[249,2199.9],[268.6,2205.8]
]
export function oldReplacement(x,z){
 if(x<15||x>367||z<2180||z>2253)return false
 return removed.some(([u,v])=>Math.abs(x-u)<.24&&Math.abs(z-v)<.24)
}
// x, z (centre), frontage, depth, storeys in metres, rotation of east side,
// +1 faces south, -1 faces north. Labels describe the type of trade only.
const lots=[
 [24.2,2215.51,14.1,14,8.1,.073,-1,'shops','机电 五金'],
 [54.85,2220.67,29.77,17.56,14.43,.068,-1,'library'],
 [79.63,2222.42,18.9,17.57,8.05,.068,-1,'shops','轴承 水泵'],
 [101.5,2227.17,11.76,27.2,7.4,.035,-1,'shops','胶管'],
 [120.27,2231.74,11.1,33.05,6.7,.115,-1,'shops','电器'],
 [150.1,2226.65,38.7,17.45,11.93,.078,-1,'tools','日杂 劳保 木器 农具'],
 [195.08,2229.24,25.25,14.79,10.93,.074,-1,'tools','五金 工具 配件'],
 [190.09,2245.1,16.66,16.72,5.69,.073,-1,'back'],
 [225.8,2229.89,19.1,13.39,7.14,.118,-1,'shops','灯具 线缆'],
 [276.1,2236.78,30.19,13.53,10.04,.066,-1,'department','百货公司'],
 [366.1,2251.76,41.68,18.23,11.77,.176,-1,'general','日杂百货'],
 // Gaps where the western facade is visible in the second roof layer.
 [33.27,2182.9,35.82,19.84,12.37,.048,1,'shops','劳保用品 钟表 电料 丝网'],
 [67.3,2188.5,25.46,13.99,7.32,.057,1,'shops','标准件 五金 日杂'],
 [91.9,2188.1,16.57,16.41,6.93,.032,1,'shops','筛网 配件'],
 [117.65,2193.68,25.96,10.45,3.94,.056,1,'book'],
 [165.67,2161.52,20.44,31.67,8.31,.073,1,'stage'],
 [161.79,2196.8,22.48,12.17,4.32,.068,1,'tools','农具 木器'],
 [200.58,2182.85,18.94,11.62,4.6,.069,1,'back'],
 [200.82,2197.68,20.27,14.39,5.48,.072,1,'shops','电线 灯具'],
 [249,2199.75,18.42,20.39,7.27,.074,1,'shops','电料 五金'],
 [268.6,2204.72,11.73,15.65,8.36,.052,1,'shops','灯饰'],
 [343.4,2217.31,19.94,8.89,4.37,.128,1,'shops','日用百货'],
]
export const historicLots=lots.map(([x,z,w,d,h,t,side,style,names])=>({x,z,w,d,h,a:t+(side<0?Math.PI:0),style,names:names?.split(' ')}))
export const oldPlan=historicLots.map(({x,z,a,w,d})=>{
 const co=Math.cos(a),si=Math.sin(a)
 return [[-1,1],[1,1],[1,-1],[-1,-1]].flatMap(([j,i])=>[x+(j*w*co-i*d*si)/2,z+(j*w*si+i*d*co)/2])
})
export const lanePoint=(u,v)=>[oldStreet.x+u*Math.cos(oldStreet.a)-v*Math.sin(oldStreet.a),oldStreet.z+u*Math.sin(oldStreet.a)+v*Math.cos(oldStreet.a)]
export function arcade(x,z){
 if(x<155||x>201||z<2216||z>2310)return false
 const u=(x-oldStreet.x)*Math.cos(oldStreet.a)+(z-oldStreet.z)*Math.sin(oldStreet.a)
 return Math.abs(u)<(z<2260?5.81:3.85)
}
// The OSM passage is longer than the historic lane. Its northern section is
// the game estimate of the arcade. The alley is pedestrian-only in game.
// A game walking path only. Do not export the inferred courtyard passage as
// a mapped street, or reuse the identically named road at 南智丘镇.
export const memoryStops=[
 {x:50.2,z:2208.37,h:2.491,r:18,name:'书页里的老城',text:'看路南的四层楼。老图书馆迁走后，墙上还隐约留着读者熟悉的标语。'},
 {x:111.7,z:2212.51,h:.378,r:16,name:'深红色的屋顶',text:'路北的平房让人想起解放书店。1946 年春天，这里开始印书、发书。'},
 {x:142.4,z:2214.24,h:2.17,r:12,name:'梯子与小板凳',text:'过去来赶集，买得着铁锹、木凳，也能给农具配个新把手。'},
 {x:176.74,z:2217.07,h:3.211,r:8.9,name:'商古巷口',text:'穿过牌坊，沿着屋檐往里走。高低错落的旧铺子，藏着一座小凉亭。'},
 {x:175.43,z:2232.84,h:3.216,r:7.1,name:'凉亭下',text:'这条小巷曾通往影院街。转身回商场街，再往东找老百货的招牌。'},
 {x:267.6,z:2225.14,h:2.194,r:18,name:'老百货',text:'这里曾聚着许多国营商店。再往东，留意路南的白瓷砖和红字。'},
 {x:361.8,z:2237.27,h:2.469,r:22,name:'旧日杂的拱门',text:'从旧日杂继续往东就是东华路口，再过街便是复康街了。'}
]
