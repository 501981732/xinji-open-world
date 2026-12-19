import {eastBlocks,inEast} from './citySlabs.js'
import {qingBlocks,inQing} from './qinghe.js'
import {PI,hash,rect,abs} from './math.js'

// Hand-corrected residential envelopes in the Wenchang–Jiaoyu corridor.
// Projected centre, width, depth, approximate floors, optional shop fronts.
// The bands of summer roofs, autumn shade and published floor ranges constrain
// the massing. None of the rows below is a parcel survey or a door number.
const south=.012,east=south-PI*.5
// South of the eastern extension of Shulu. Four high roof runs cast
// long winter shadows. Shorter rows wrap around the school grounds.
function southRows(){
 const flats=[]
 for(let [i,x] of [3399,3468,3541,3610].entries())flats.push([x,512.9+i*1.445,i===2?49:54,15.88,i>1?15:14])
 for(let [i,x] of [3396,3611].entries())flats.push([x,568+3.4*i,i?53:54,14.45,i?8:7])
 flats.push([3504,587,79,17.42,5])
 // Keep the original playground and primary school at x3434–3567, z758–822.
 for(const [row,z] of [618,655,693,730,768,804,844,877,910,941].entries()){
  for(const [col,x] of [3395,3464,3543,3612].entries()){
   if(row>3&&row<6&&col!==0&&col!==3||row===9&&col>1)continue
   const w=col===1?60:col===0&&row<6?56:54
   flats.push([x-(z-600)*.018,z+col*1.143,w,row>5?10.26:11.86,row<6?6:5])
  }
 }
 return flats
}
export const blocks=[
 ...qingBlocks,
 [13,southRows()],
 // Wenchang east, between Yong'an and Fubei. Taller ends and open centre.
 [1,[
  [870,-1886,58,17,28],[1071,-1867,55,17.8,28],
  [868,-1837,51,15.5,17],[1072,-1798,51,16,26],
  [867,-1783,48,17,18],[1073,-1733,49,17,18],
  [862,-1729,36,15,11],[1073,-1685,46,14.7,7],
  [951,-1881,80,13,7],[954,-1825,88,14,7],
  [955,-1783,90,13.3,7],[961,-1726,92,14.5,7],
  [929,-1688.3,42,13.6,11],[870,-1689,36,13,7],
  [882,-1909,104,9,2,1,south+PI],[1015,-1907.4,136,9.1,2,1,south+PI],
  [1105.8,-1858,80,10.2,2,1,east],[1104.4,-1734,97,11,2,1,east],
  [890,-1673.94,131,8.1,2,1],[1047,-1672.25,111,8.2,2,1]
 ]],
 // Gongyuan Shoufu. The brightest horizontal bands are about 100 m apart.
 [2,[
  [1188,-1865,62,17.7,27],[1266,-1864,57,17.7,27],[1346,-1863,66,17.7,26],
  [1184,-1769,64,16.6,26],[1262,-1768,58,15.9,11],[1343,-1767,65,16.6,26],
  [1181,-1722,55,14.8,11],[1262,-1721,58,14.8,11],[1341,-1720,62,14.8,11],
  [1186,-1683,63,13,7],[1264,-1682,59,13,7],[1337,-1681,56,13,7],
  [1190,-1899,80,11.9,2,1,south+PI],[1341.29,-1897,91.58,11.9,2,1,south+PI],
  [1403.9,-1844.42,41.84,17,3,1,east],[1402.4,-1733,114,17,3,1,east]
 ]],
 // Feicui Yuan on the south side, opposite the blossom walk.
 [3,[
  [1193,-1624,68,15.2,11],[1270,-1623,66,15.2,11],
  [1373,-1616,84,18,24],[1383,-1556,69,16,18],
  [1223,-1544,114,17.5,18],[1302,-1543,33,16,18],
  [1198,-1502,79,14,11],[1284,-1501,70,14,11],[1390,-1500,67,14,11]
 ]],
 // Zhuoxi Gongguan, north of Min'an. Mixed slab heights.
 [4,[
  [1198,-2287,82,17,27],[1320,-2285.5,87,17,26],
  [1192,-2227,59,16,18],[1327,-2225,65,16,18],
  [1186,-2177,66,16,11],[1243,-2176.3,36,16,11],[1332,-2175,72,16,11],
  [1198,-2160.1,109,10.4,2,1],[1326,-2158.6,103,10.4,2,1],
  [1398,-2294,72,16,3,1,east],[1396.6,-2194,54,16,3,1,east]
 ]],
 // West of the mall. Avoid extending a landmark name to adjacent blocks.
 [5,[
  [871,-2027,44,15.2,16],[872,-1969,52,15.9,18],[931,-1968,47,16,18],
  [989,-1967,43,16,18],[1068,-1966,61,16.8,26],
  [1079,-2032,49,16.8,26],[1080,-2098,49,16.8,26],
  [934,-2054,56,14.1,7],[996,-2053,43,14.1,7],
  [935,-2011,56,14.1,7],[993,-2010,42,14.1,7],
  [886,-2094,66,15.1,11],[978,-2093,60,15.1,11],
  [939,-2120,167,14,3,1,south+PI],
  [1111,-2075,104,10.6,2,1,east],[1109.7,-1974,60,10.6,2,1,east]
 ]],
 // Baihe east. Shadow lengths from multiple Sentinel-2 passes place
 // taller paired slabs around shorter central rows. Roof heights are
 // constrained by the published neighbourhood range, not floor plans.
 [6,[
  [1193,-2424.4,46.6,17,26],[1321,-2424,46.2,17.1,26],
  [1272,-2470,62.18,15,13],
  [1181,-2497,37,17.3,28],[1329,-2496,38,17.3,28],
  [1180,-2582,33,16.6,28],[1332,-2581,36,16.6,28],[1266,-2590,46,14,13],
  [1187,-2674,49,18,32],[1335,-2673,55,18,33],[1268,-2678,47,14,11],
  // Education Rd shopfronts. The two taller volumes are visible above
  // the podium in the west forecourt photo. Storeys are approximate.
  [1389.3,-2473.04,39.4,23.71,15,2,east],
  [1393.02,-2540.05,93.18,19.84,5,2,east],
  [1391.36,-2611.37,48.67,23.1,15,2,east],
  [1396.67,-2655.8,39.31,20.22,5,2,east],
  [1195,-2707.5,84,11.42,2,1,south+PI],[1327,-2706.04,115,11.4,2,1,south+PI],
  [1193.4,-2404.8,87,13.4,2,1],[1303,-2403.4,83.2,13.4,2,1]
 ]],
 // Low blocks north of the wholesale market. Do not infer a community
 // name from real-estate listings for the larger commercial complex.
 [7,[
  [1681,-2678,70.4,17.7,7],[1776,-2677,82.7,18.1,7],[1870,-2676,81.4,17.2,7],
  [1680,-2629,70.1,18.2,7],[1775,-2628,87.9,17.4,7],[1864,-2627,65.78,17.4,7],
  [1679.6,-2582,70.2,16.5,7],[1775,-2581,85.76,17.2,7],[1860.13,-2580,57.48,17.1,7],
  [1907.5,-2603,61.88,14.7,6,0,east],[1908.25,-2648.8,25.33,16.32,6,0,east]
 ]],
 // Three groups of four, inset between the OSM access lanes. The
 // extracted roofs on the two edges are joined, the lanes must stay open.
 [8,[
  [1690.4,-2406.1,67.46,25.42,3,3,.009],[1783.71,-2405.07,85.31,25.77,3,3,.009],[1874.16,-2404.28,65.71,25.74,3,3,.009],
  [1690.9,-2444.49,67.55,25.13,3,3,.009],[1784.05,-2443.74,85.93,25.67,3,3,.009],[1870.56,-2442.82,54.81,25.5,3,3,.009],
  [1691.22,-2482.2,67.24,25.64,3,3,.009],[1784.29,-2481.35,85.43,25.6,3,3,.009],[1870.8,-2480.43,54.67,25.14,3,3,.009],
  [1691.62,-2518.13,65.99,21.19,3,3,.009],[1784.74,-2517.24,75.14,21.46,3,3,.009],[1879.85,-2516.66,58.18,20.18,3,3,.009],
  [1904.61,-2461.37,86.61,11.986,3,3,east],
  [1683,-2553.47,77.84,14.11,2,3,.009],[1766,-2552.82,69.26,13.47,2,3,.009],[1862.61,-2552.58,84.12,13.7,2,3,.009]
 ]],
 // Yong'an Street south of the market. 2019 district directory #167
 // and the OSM block are consistent. Facade grouping along Yong'an
 // is constrained by the west aerial and the three long shadow bands.
 [9,[
  [1710.3,-1891.7,91.42,18.51,19],[1818.5,-1890.3,66.41,18.49,19],[1915.53,-1889,66.4,18.5,19],
  [1606.52,-1828.4,54,13.7,6],[1694.75,-1841.2,68.07,14.55,11],
  [1830.2,-1841.7,56.81,15.19,11],[1922.8,-1840.1,55.51,15.44,11],
  [1602.2,-1796.3,56.11,12.1,6],[1667.55,-1795.4,54.11,12.4,6],[1727.8,-1794.5,53.35,12.1,6],
  [1806.3,-1793.5,53.38,12.31,6],[1863.3,-1792.7,52.64,12.36,6],[1932,-1791.7,53.34,12.6,6],
  [1601.22,-1747.7,56.44,12,6],[1667.63,-1746.81,54,12.33,6],[1723,-1746,46.2,12.54,6],
  [1809,-1744.9,43.34,12.2,6],[1858.55,-1744.2,46.24,12.22,6],[1932.4,-1743.2,52.2,12.28,6],
  [1602.88,-1708.32,55.23,12.6,6],[1667.3,-1707.61,54,12.2,6],[1728,-1707,55.2,12.61,6],
  [1803.6,-1706.2,50.2,12.6,6],[1860.21,-1705.64,51.3,12.3,6],[1931.9,-1704.81,54.2,12.64,6],
  [1603.31,-1676.3,54.77,12.8,6],[1668.73,-1675.4,54.6,13.04,6],[1729.2,-1674.9,56.1,12.81,6],
  [1804.23,-1674.08,51.04,12.75,6],[1860.5,-1673.44,50.88,12.5,6],[1930.3,-1672.72,54.3,12.66,6]
 ]],
 // YANXI, south. Two taller towers viewed edge-on across the mall.
 [10,[
  [2054.8,-2128.5,91.61,17.45,34],[2050.7,-2062.73,62.96,17.69,34],
  [2106.7,-2093.4,43.2,14.22,15],[2052.3,-1973.18,46.39,14.57,15],[2103.1,-1961.47,43.22,15,15],
  [2002.6,-2041.8,142.8,12.26,2,1,east+PI],
  [2054.1,-1941.9,102.64,10.12,2,1]
 ]],
 // Runcheng Yuefu. Three tall bars along Gucheng, short central rows.
 [11,[
  [2040,-2305.2,58.4,17.31,30],[2125.9,-2304.2,52.8,16.23,30],[2209.86,-2303.4,49.71,17.1,30],
  [2274.1,-2302.7,34.31,16,21],
  [2039.2,-2250.1,63.6,14.27,7],[2126.4,-2249.13,48.23,14.57,7],[2228.4,-2247.94,54.76,14.49,7],
  [2040.2,-2195.71,68.3,14.05,7],[2126.4,-2194.71,51.81,13.7,7],[2225.9,-2193.46,56.21,14.1,7],[2280.46,-2192.72,30.12,14.25,7]
 ]],
 // Neighbouring eastern row. Lower-confidence labels omitted.
 [12,[
  [2162.89,-2123.2,43.28,16.17,16],[2258.12,-2122.07,53.32,16.39,16],
  [2165.1,-2068.55,45.67,15.65,11],[2260.41,-2067.4,48.64,15.12,11],
  [2165.22,-2009,46.22,15.3,18],[2261.9,-2007.85,43.55,15.44,11],
  [2165.61,-1965.4,43.91,15.38,16],[2263.93,-1964.2,48.77,15.03,16]
 ]],
 ...eastBlocks
]
export function inRevision(x,z){
 if(inEast(x,z))return true
 if(x<0)return inQing(x,z)
 // Two old GBA sheds at the end of the Shulu road project intersect
 // the realigned carriageways. Clear them together with the old rows.
 if(x>3351&&x<3651&&z>455&&z<955){
  return true
 }
 if(z>=-1916.7&&z< -1659&&x>(z< -1851?1652:z< -1786?1568:1547)&&x<1965)return true
 if(z>=-2339&&z< -1925&&x>1987&&x<2308)return true
 if(x>1625&&x<1934&&z> -2703&&z< -2379)return true
 if(z< -2371&&z>=-2717&&x>1130&&x<1444)return true
 if(z> -1488||z< -2360||x<809||x>1442)return false
 if(z> -1663)return x>1135
 if(z> -1926)return true
 if(z> -2152)return x>826
 return x>1100
}
export function revisedBuilding(b,g){
 if(b.x>725&&b.x<1460&&b.z> -2490&&b.z< -2305){
  // Keep older edges that are still clear of the wider Gucheng carriageway.
  const d=abs(b.hw*b.si)+abs(b.hd*b.co)
  if(b.z-d<-2349&&b.z+d>-2403){
   for(let i=0;i<4;i++){
    const n=Math.ceil((i%2?b.hd:b.hw)*.83)
    for(let j=0;j<n;j++){
     const u=[2*j/n-1,1,1-2*j/n,-1][i]*b.hw
     const v=[-1,2*j/n-1,1,1-2*j/n][i]*b.hd
     const x=b.x+u*b.co-v*b.si,z=b.z+u*b.si+v*b.co
     if(g.nearest(x,z,7.2,s=>s.r.name==='古城大街'&&s.r.flags&64))return true
    }
   }
  }
 }
 if(inRevision(b.x,b.z))return true
 if(b.x<740||b.x>1150||b.z< -2410||b.z> -1900)return false
 // Clear overhangs into the two missing approaches.
 const x0=b.x-abs(b.hw*b.co)-abs(b.hd*b.si),x1=b.x*2-x0
 const z0=b.z-abs(b.hw*b.si)-abs(b.hd*b.co),z1=b.z*2-z0
 return (x1>=840&&z1>-2158&&z0<-2137)||(x1>1122&&x0<1143&&z1>-2376&&z0< -1918)
}
export function addHomes(g){
 let total=0
 for(const [scheme,list] of blocks){
  for(const [x,z,w,d,floors,stores=0,a=south] of list){
   const step=stores===3?4.27:stores===2?3.64:stores?3.69:scheme===3?2.96:floors>12?3.055:3.095
   const h=floors*step+.71
   const b=Object.assign(rect(x,z,w,d,a,h),{w,d,type:floors>12?4:3,seed:hash(x*10,z*10),scheme,floors,step,stores})
   g.addCollider(b);g.tile(x,z).buildings.push(b)
   if(stores===3)g.addCollider(rect(x,z,w-.36,d+2.09,a,1.411,'商铺门廊'))
   total++
  }
 }
 return total
}

